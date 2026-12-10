// Canvas-backed frame statistics, thumbnail downscaling, and 3x3 PNG contact-sheet stitcher.

import fs from 'node:fs';
import path from 'node:path';

/** @type {WeakMap<import('playwright-core').Browser, Promise<import('playwright-core').Page>>} */
const utilPages = new WeakMap();

export async function getUtilPage(browser) {
  let p = utilPages.get(browser);
  if (p) {
    try {
      const page = await p;
      if (!page.isClosed()) return page;
    } catch { /* recreate */ }
    utilPages.delete(browser);
  }
  p = browser.newPage({ locale: 'en-US' });
  utilPages.set(browser, p);
  return p;
}

/** Pure pixel-buffer analyzer shared by unit tests and browser `frameStats`. */
export function analyzeRgbaBuffer(d, width, height) {
  const n = Math.max(1, width * height);
  const seen = new Set();
  const buckets4Bit = new Uint32Array(4096);
  let whiteBlowout = 0;
  let maxBucket = 0;
  let sum = 0;
  let sum2 = 0;
  const cells = new Float64Array(16);
  const counts = new Uint32Array(16);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      seen.add(((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3));
      const b4 = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      const bc = ++buckets4Bit[b4];
      if (bc > maxBucket) maxBucket = bc;
      if (r >= 246 && g >= 246 && b >= 246) whiteBlowout++;
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sum += l;
      sum2 += l * l;
      const ci = Math.min(3, Math.floor((y * 4) / height)) * 4 + Math.min(3, Math.floor((x * 4) / width));
      cells[ci] += l;
      counts[ci]++;
    }
  }
  const mean = sum / n;
  const sig = Array.from(cells, (v, idx) => Math.round(v / Math.max(1, counts[idx])).toString(16).padStart(2, '0')).join('');
  return {
    uniqueColors: seen.size,
    stdev: +Math.sqrt(Math.max(0, sum2 / n - mean * mean)).toFixed(2),
    meanLuma: +mean.toFixed(1),
    whiteBlowoutPct: +((whiteBlowout * 100) / n).toFixed(2),
    dominantBucketPct: +((maxBucket * 100) / n).toFixed(2),
    signature: sig,
  };
}

/** Analyze an already-captured PNG Buffer without taking a second screenshot. */
export async function analyzePngBuffer(browser, pngBuffer) {
  const util = await getUtilPage(browser);
  return util.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const W = 160;
    const H = Math.max(1, Math.round((160 * img.naturalHeight) / Math.max(1, img.naturalWidth)));
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, W, H);
    const d = ctx.getImageData(0, 0, W, H).data;
    const seen = new Set();
    const buckets4Bit = new Uint32Array(4096);
    let whiteBlowout = 0;
    let maxBucket = 0;
    let sum = 0;
    let sum2 = 0;
    const n = W * H;
    const cells = new Float64Array(16);
    const counts = new Uint32Array(16);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        seen.add(((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3));
        const b4 = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        const bc = ++buckets4Bit[b4];
        if (bc > maxBucket) maxBucket = bc;
        if (r >= 246 && g >= 246 && b >= 246) whiteBlowout++;
        const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        sum += l;
        sum2 += l * l;
        const ci = Math.min(3, Math.floor((y * 4) / H)) * 4 + Math.min(3, Math.floor((x * 4) / W));
        cells[ci] += l;
        counts[ci]++;
      }
    }
    const mean = sum / n;
    const sig = Array.from(cells, (v, idx) => Math.round(v / Math.max(1, counts[idx])).toString(16).padStart(2, '0')).join('');
    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
      uniqueColors: seen.size,
      stdev: +Math.sqrt(Math.max(0, sum2 / n - mean * mean)).toFixed(2),
      meanLuma: +mean.toFixed(1),
      whiteBlowoutPct: +((whiteBlowout * 100) / n).toFixed(2),
      dominantBucketPct: +((maxBucket * 100) / n).toFixed(2),
      signature: sig,
    };
  }, Buffer.from(pngBuffer).toString('base64'));
}

/** Capture PNG buffer from `page` and compute `{ width, height, uniqueColors, stdev, meanLuma, whiteBlowoutPct, dominantBucketPct, signature }`. */
export async function frameStats(pageOrDriver) {
  const pwPage = pageOrDriver?.page ?? pageOrDriver;
  const buf = await pwPage.screenshot({ type: 'png' });
  return analyzePngBuffer(pwPage.context().browser(), buf);
}

/** Save a center-cropped JPEG thumbnail (`640x360` default) from a Playwright page. */
export async function saveThumbJpeg(pageOrDriver, outPath, width = 640, height = 360, quality = 0.9) {
  const pwPage = pageOrDriver?.page ?? pageOrDriver;
  const buf = await pwPage.screenshot({ type: 'png' });
  const util = await getUtilPage(pwPage.context().browser());
  const jpegB64 = await util.evaluate(async ([b64, W, H, Q]) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const tAR = W / H;
    const sAR = img.naturalWidth / img.naturalHeight;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (sAR > tAR) { sw = Math.round(sh * tAR); sx = Math.round((img.naturalWidth - sw) / 2); }
    else if (sAR < tAR) { sh = Math.round(sw / tAR); sy = Math.round((img.naturalHeight - sh) / 2); }
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
    return c.toDataURL('image/jpeg', Q).split(',')[1];
  }, [buf.toString('base64'), width, height, quality]);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const outBuf = Buffer.from(jpegB64, 'base64');
  fs.writeFileSync(outPath, outBuf);
  return { outPath, width, height, bytes: outBuf.length };
}

/** Stitch `{ buffer: Buffer, label: string }[]` into a crisp labelled PNG contact sheet (`cols = 3` default). */
export async function stitchContactSheetWithBrowser(browser, frames, outPath, cols = 3) {
  const util = await getUtilPage(browser);
  const payload = frames.map((f, i) => ({ b64: Buffer.from(f.buffer).toString('base64'), label: f.label || `#${i + 1}` }));
  const res = await util.evaluate(async ([items, C]) => {
    const colsN = Math.max(1, C);
    const rowsN = Math.ceil(items.length / colsN);
    const TW = 480, TH = 270, GAP = 10, PADN = 12;
    const W = PADN * 2 + colsN * TW + (colsN - 1) * GAP;
    const H = PADN * 2 + rowsN * TH + (rowsN - 1) * GAP;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < items.length; i++) {
      const col = i % colsN;
      const row = Math.floor(i / colsN);
      const x = PADN + col * (TW + GAP);
      const y = PADN + row * (TH + GAP);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, y, TW, TH);
      const img = new Image();
      img.src = `data:image/png;base64,${items[i].b64}`;
      await img.decode();
      const scale = Math.min(TW / img.naturalWidth, TH / img.naturalHeight);
      const dw = Math.round(img.naturalWidth * scale);
      const dh = Math.round(img.naturalHeight * scale);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, x + Math.floor((TW - dw) / 2), y + Math.floor((TH - dh) / 2), dw, dh);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, TW - 1, TH - 1);
      ctx.font = '600 12px ui-monospace, SFMono-Regular, Consolas, monospace';
      const label = String(items[i].label).slice(0, 54);
      const tw = Math.min(TW - 20, Math.ceil(ctx.measureText(label).width) + 18);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
      ctx.fillRect(x + 8, y + 8, tw, 22);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x + 8, y + 8, 3, 22);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, x + 16, y + 23);
    }
    return { pngB64: c.toDataURL('image/png').split(',')[1], width: W, height: H };
  }, [payload, cols]);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const pngBuf = Buffer.from(res.pngB64, 'base64');
  fs.writeFileSync(outPath, pngBuf);
  return { outPath, width: res.width, height: res.height, count: frames.length, bytes: pngBuf.length };
}
