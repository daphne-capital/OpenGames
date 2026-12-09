export interface EmbeddedScriptNodeLike {
  readonly tagName?: string;
  readonly type?: string;
  textContent: string | null;
  getAttribute(name: string): string | null;
  remove(): void;
}

export interface DocumentLike {
  getElementById(elementId: string): EmbeddedScriptNodeLike | null;
}

export interface EmbeddedAssetEntry {
  readonly id: string;
  readonly bytes: Uint8Array<ArrayBuffer>;
  readonly mimeType: string;
}

export function toArrayBufferBytes(src: Uint8Array): Uint8Array<ArrayBuffer> {
  if (src.buffer instanceof ArrayBuffer && src.byteOffset === 0 && src.byteLength === src.buffer.byteLength) {
    return new Uint8Array(src.buffer);
  }
  const ab = new ArrayBuffer(src.byteLength);
  const out = new Uint8Array(ab);
  out.set(src);
  return out;
}

export function isGzipBytes(bytes: Uint8Array): boolean {
  return bytes.byteLength >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
}

export function normalizeAssetId(idOrUrl: string): string {
  return idOrUrl.trim().replace(/^(\.\/|\/)+/, '');
}

export function encodeBytesToBase64(bytes: Uint8Array): string {
  const CHUNK = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.byteLength; i += CHUNK) {
    const slice = bytes.subarray(i, Math.min(bytes.byteLength, i + CHUNK));
    let chunkStr = '';
    for (let j = 0; j < slice.byteLength; j++) {
      chunkStr += String.fromCharCode(slice[j] ?? 0);
    }
    parts.push(chunkStr);
  }
  return btoa(parts.join(''));
}

export function decodeBase64ToBytes(base64Input: string): Uint8Array<ArrayBuffer> {
  let clean = base64Input.trim();
  const commaIdx = clean.indexOf(',');
  if (clean.startsWith('data:') && commaIdx !== -1) {
    clean = clean.slice(commaIdx + 1);
  }
  clean = clean.replace(/\s+/g, '');
  if (clean.length === 0) {
    return new Uint8Array(new ArrayBuffer(0));
  }
  const binary = atob(clean);
  const ab = new ArrayBuffer(binary.length);
  const out = new Uint8Array(ab);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i) & 0xff;
  }
  return out;
}

export async function compressGzip(raw: Uint8Array): Promise<Uint8Array<ArrayBuffer>> {
  const input = toArrayBufferBytes(raw);
  const stream = new Blob([input]).stream().pipeThrough(new CompressionStream('gzip'));
  const ab = await new Response(stream).arrayBuffer();
  return new Uint8Array(ab);
}

export async function decompressGzip(compressed: Uint8Array): Promise<Uint8Array<ArrayBuffer>> {
  const input = toArrayBufferBytes(compressed);
  const stream = new Blob([input]).stream().pipeThrough(new DecompressionStream('gzip'));
  const ab = await new Response(stream).arrayBuffer();
  return new Uint8Array(ab);
}

function candidateIds(idOrUrl: string): readonly string[] {
  const norm = normalizeAssetId(idOrUrl);
  if (norm === idOrUrl) {
    return [idOrUrl, `asset:${norm}`];
  }
  return [idOrUrl, norm, `asset:${norm}`];
}

function isOctetStreamScript(el: EmbeddedScriptNodeLike): boolean {
  const typeAttr = (el.getAttribute('type') ?? el.type ?? '').toLowerCase();
  if (typeAttr === 'application/octet-stream') return true;
  return el.getAttribute('data-asset-stream') !== null;
}

export function hasEmbeddedAsset(idOrUrl: string, doc?: DocumentLike | null): boolean {
  const targetDoc = doc ?? (typeof document !== 'undefined' ? document : null);
  if (!targetDoc) return false;
  for (const cid of candidateIds(idOrUrl)) {
    const el = targetDoc.getElementById(cid);
    if (el && isOctetStreamScript(el)) return true;
  }
  return false;
}

/**
 * Reads an embedded `<script type="application/octet-stream" id="...">` payload,
 * removes the DOM node immediately to free UTF-16 base64 memory, and decompresses
 * gzip streams natively via `DecompressionStream('gzip')`.
 */
export async function consumeEmbeddedAsset(
  idOrUrl: string,
  doc?: DocumentLike | null
): Promise<EmbeddedAssetEntry | null> {
  const targetDoc = doc ?? (typeof document !== 'undefined' ? document : null);
  if (!targetDoc) return null;

  let matchedEl: EmbeddedScriptNodeLike | null = null;
  let matchedId = idOrUrl;
  for (const cid of candidateIds(idOrUrl)) {
    const el = targetDoc.getElementById(cid);
    if (el && isOctetStreamScript(el)) {
      matchedEl = el;
      matchedId = cid;
      break;
    }
  }
  if (!matchedEl) return null;

  const rawText = matchedEl.textContent ?? '';
  const mimeType = matchedEl.getAttribute('data-mime') ?? 'application/octet-stream';
  const encoding = (matchedEl.getAttribute('data-encoding') ?? '').toLowerCase();

  // Immediately clear and detach the `<script>` element so the browser frees the base64 DOM string.
  matchedEl.textContent = '';
  matchedEl.remove();

  const decoded = decodeBase64ToBytes(rawText);
  const shouldGunzip =
    encoding === 'gzip' ||
    encoding === 'gz' ||
    (encoding !== 'raw' && encoding !== 'identity' && isGzipBytes(decoded));

  const bytes = shouldGunzip ? await decompressGzip(decoded) : decoded;
  return { id: matchedId, bytes, mimeType };
}
