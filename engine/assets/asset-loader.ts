import {
  consumeEmbeddedAsset,
  decodeBase64ToBytes,
  decompressGzip,
  isGzipBytes,
  normalizeAssetId,
  type DocumentLike,
} from './deferred-stream.ts';

interface CachedBinaryEntry {
  readonly bytes: Uint8Array<ArrayBuffer>;
  readonly mimeType: string;
}

const assetCache = new Map<string, Promise<CachedBinaryEntry>>();

const EXT_MIME_MAP: Readonly<Record<string, string>> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  avif: 'image/avif',
  glb: 'model/gltf-binary',
  gltf: 'model/gltf+json',
  json: 'application/json',
  txt: 'text/plain',
  wav: 'audio/wav',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
};

export function inferMimeType(pathOrId: string): string {
  const clean = (pathOrId.split('?')[0] ?? pathOrId).replace(/\.gz$/i, '');
  const dot = clean.lastIndexOf('.');
  if (dot === -1) return 'application/octet-stream';
  const ext = clean.slice(dot + 1).toLowerCase();
  return EXT_MIME_MAP[ext] ?? 'application/octet-stream';
}

function parseDataUrlMeta(dataUrl: string): string {
  const headerEnd = dataUrl.indexOf(',');
  if (headerEnd === -1) return 'application/octet-stream';
  const meta = dataUrl.slice(5, headerEnd);
  const semi = meta.indexOf(';');
  const mime = semi === -1 ? meta : meta.slice(0, semi);
  return mime || 'application/octet-stream';
}

function xhrLoadArrayBuffer(url: string): Promise<ArrayBuffer> {
  return new Promise<ArrayBuffer>((resolve, reject) => {
    if (typeof XMLHttpRequest === 'undefined') {
      reject(new Error(`Cannot load asset "${url}": XMLHttpRequest unavailable`));
      return;
    }
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'arraybuffer';
    xhr.onload = () => {
      if ((xhr.status >= 200 && xhr.status < 300) || (xhr.status === 0 && xhr.response)) {
        resolve(xhr.response as ArrayBuffer);
      } else {
        reject(new Error(`Failed to load asset "${url}" (status ${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error(`Network error loading asset "${url}"`));
    xhr.send();
  });
}

async function fetchBinaryFallback(url: string): Promise<CachedBinaryEntry> {
  let ab: ArrayBuffer | null = null;
  let contentType = '';

  if (typeof fetch === 'function') {
    try {
      const resp = await fetch(url);
      if (!resp.ok && resp.status !== 0) {
        throw new Error(`HTTP ${resp.status} for "${url}"`);
      }
      contentType = resp.headers.get('content-type') ?? '';
      ab = await resp.arrayBuffer();
    } catch (err) {
      const isFileProtocol = typeof location !== 'undefined' && location.protocol === 'file:';
      if (!isFileProtocol) throw err;
    }
  }

  if (!ab) {
    ab = await xhrLoadArrayBuffer(url);
  }

  let bytes: Uint8Array<ArrayBuffer> = new Uint8Array(ab);
  if (url.toLowerCase().endsWith('.gz') && isGzipBytes(bytes)) {
    bytes = await decompressGzip(bytes);
  }

  const mimeType = contentType.split(';')[0]?.trim() || inferMimeType(url);
  return { bytes, mimeType };
}

async function resolveBinaryEntry(idOrUrl: string, doc?: DocumentLike | null): Promise<CachedBinaryEntry> {
  if (idOrUrl.startsWith('data:')) {
    const mimeType = parseDataUrlMeta(idOrUrl);
    const raw = decodeBase64ToBytes(idOrUrl);
    const bytes = isGzipBytes(raw) ? await decompressGzip(raw) : raw;
    return { bytes, mimeType };
  }

  const embedded = await consumeEmbeddedAsset(idOrUrl, doc);
  if (embedded) {
    const mimeType =
      embedded.mimeType !== 'application/octet-stream'
        ? embedded.mimeType
        : inferMimeType(idOrUrl);
    return { bytes: embedded.bytes, mimeType };
  }

  return fetchBinaryFallback(idOrUrl);
}

/**
 * Unified binary asset loader working identically across local dev HTTP servers,
 * inline `data:` URIs, and single-file `file://` builds with gzipped base64 `<script>` streams.
 */
export async function loadBinaryAsset(
  idOrUrl: string,
  doc?: DocumentLike | null
): Promise<Uint8Array<ArrayBuffer>> {
  const key = idOrUrl.startsWith('data:') ? idOrUrl : normalizeAssetId(idOrUrl);
  let pending = doc ? undefined : assetCache.get(key);
  if (!pending) {
    pending = resolveBinaryEntry(idOrUrl, doc);
    if (!doc && !idOrUrl.startsWith('data:')) {
      assetCache.set(key, pending);
      pending.catch(() => {
        if (assetCache.get(key) === pending) assetCache.delete(key);
      });
    }
  }
  const entry = await pending;
  return entry.bytes;
}

export async function loadTextAsset(idOrUrl: string, doc?: DocumentLike | null): Promise<string> {
  const bytes = await loadBinaryAsset(idOrUrl, doc);
  return new TextDecoder('utf-8').decode(bytes);
}

export async function loadJsonAsset<T = unknown>(idOrUrl: string, doc?: DocumentLike | null): Promise<T> {
  const text = await loadTextAsset(idOrUrl, doc);
  return JSON.parse(text) as T;
}

/**
 * Unified image loader creating a revocable same-origin `Blob` URL so WebGL and 2D Canvas
 * textures never hit CORS / tainted-canvas failures on `file://` single-file builds.
 */
export async function loadImageAsset(idOrUrl: string, mimeType?: string): Promise<HTMLImageElement> {
  if (typeof Image === 'undefined' || typeof URL === 'undefined') {
    throw new Error('loadImageAsset requires a browser DOM environment');
  }
  const key = idOrUrl.startsWith('data:') ? idOrUrl : normalizeAssetId(idOrUrl);
  let pending = assetCache.get(key);
  if (!pending) {
    pending = resolveBinaryEntry(idOrUrl);
    if (!idOrUrl.startsWith('data:')) {
      assetCache.set(key, pending);
      pending.catch(() => {
        if (assetCache.get(key) === pending) assetCache.delete(key);
      });
    }
  }
  const entry = await pending;
  const resolvedMime = mimeType ?? (entry.mimeType !== 'application/octet-stream' ? entry.mimeType : inferMimeType(idOrUrl));
  const blob = new Blob([entry.bytes], { type: resolvedMime });
  const objectUrl = URL.createObjectURL(blob);

  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Failed to decode image asset "${idOrUrl}"`));
    };
    img.src = objectUrl;
  });
}

export function releaseCachedAsset(idOrUrl: string): void {
  assetCache.delete(normalizeAssetId(idOrUrl));
}

export function clearAssetCache(): void {
  assetCache.clear();
}
