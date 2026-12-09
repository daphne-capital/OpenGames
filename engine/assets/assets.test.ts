import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  compressGzip,
  consumeEmbeddedAsset,
  decodeBase64ToBytes,
  decompressGzip,
  encodeBytesToBase64,
  hasEmbeddedAsset,
  isGzipBytes,
  type DocumentLike,
  type EmbeddedScriptNodeLike,
} from './deferred-stream.ts';
import {
  clearAssetCache,
  inferMimeType,
  loadBinaryAsset,
  loadJsonAsset,
  loadTextAsset,
} from './asset-loader.ts';

class MockScriptNode implements EmbeddedScriptNodeLike {
  readonly id: string;
  textContent: string | null;
  removed = false;
  private readonly attrs: Readonly<Record<string, string>>;
  private readonly onRemove: (id: string) => void;

  constructor(
    id: string,
    content: string,
    attrs: Readonly<Record<string, string>>,
    onRemove: (id: string) => void
  ) {
    this.id = id;
    this.textContent = content;
    this.attrs = attrs;
    this.onRemove = onRemove;
  }

  getAttribute(name: string): string | null {
    return this.attrs[name] ?? null;
  }

  remove(): void {
    this.removed = true;
    this.onRemove(this.id);
  }
}

function createMockDoc(): {
  doc: DocumentLike;
  addScript(id: string, base64: string, attrs?: Readonly<Record<string, string>>): MockScriptNode;
} {
  const nodes = new Map<string, MockScriptNode>();
  return {
    doc: {
      getElementById(elementId: string): EmbeddedScriptNodeLike | null {
        return nodes.get(elementId) ?? null;
      },
    },
    addScript(id: string, base64: string, attrs?: Readonly<Record<string, string>>): MockScriptNode {
      const merged: Record<string, string> = {
        type: 'application/octet-stream',
        ...(attrs ?? {}),
      };
      const node = new MockScriptNode(id, base64, merged, (remId) => {
        nodes.delete(remId);
      });
      nodes.set(id, node);
      return node;
    },
  };
}

describe('engine/assets deferred-stream & asset-loader', () => {
  it('roundtrips arbitrary binary bytes through base64 with multiline whitespace', () => {
    const original = new Uint8Array(70_000);
    for (let i = 0; i < original.byteLength; i++) {
      original[i] = (i * 73 + 19) & 0xff;
    }

    const b64 = encodeBytesToBase64(original);
    const formattedWithNewlines = `\n  ${b64.slice(0, 120)}\r\n  ${b64.slice(120)}\n`;
    const decoded = decodeBase64ToBytes(formattedWithNewlines);

    assert.equal(decoded.byteLength, original.byteLength);
    assert.deepEqual(decoded, original);
  });

  it('roundtrips binary payloads through CompressionStream + DecompressionStream("gzip")', async () => {
    const raw = new Uint8Array(16_384);
    for (let i = 0; i < raw.byteLength; i++) {
      raw[i] = (i % 64) ^ ((i >> 6) & 0x0f);
    }

    const compressed = await compressGzip(raw);
    assert.equal(isGzipBytes(compressed), true);
    assert.ok(compressed.byteLength < raw.byteLength, 'expected repetitive payload to compress smaller');

    const b64 = encodeBytesToBase64(compressed);
    const restoredCompressed = decodeBase64ToBytes(b64);
    const decompressed = await decompressGzip(restoredCompressed);

    assert.equal(decompressed.byteLength, raw.byteLength);
    assert.deepEqual(decompressed, raw);
  });

  it('consumes embedded <script type="application/octet-stream">, decompresses gzip, and removes DOM node', async () => {
    const payload = {
      mesh: 'starfighter-mk2',
      vertices: [1, 2, 3, 4, 5, 6, 7, 8],
      hdr: true,
    };
    const rawBytes = new TextEncoder().encode(JSON.stringify(payload));
    const gzBytes = await compressGzip(rawBytes);
    const b64 = encodeBytesToBase64(gzBytes);

    const { doc, addScript } = createMockDoc();
    const scriptNode = addScript('models/fighter.json', `\n${b64}\n`, {
      'data-mime': 'application/json',
      'data-encoding': 'gzip',
    });

    assert.equal(hasEmbeddedAsset('./models/fighter.json', doc), true);
    const entry = await consumeEmbeddedAsset('./models/fighter.json', doc);
    assert.ok(entry !== null);
    assert.equal(entry.mimeType, 'application/json');
    assert.deepEqual(entry.bytes, rawBytes);

    // Verify progressive cleanup: base64 text cleared and node detached from DOM.
    assert.equal(scriptNode.removed, true);
    assert.equal(scriptNode.textContent, '');
    assert.equal(hasEmbeddedAsset('models/fighter.json', doc), false);
  });

  it('loads JSON, text, and inline data: URLs seamlessly through unified asset-loader', async () => {
    clearAssetCache();
    const textSource = 'OpenGames Progressive Single-File HDR Stream!';
    const gz = await compressGzip(new TextEncoder().encode(textSource));
    const b64 = encodeBytesToBase64(gz);

    const { doc, addScript } = createMockDoc();
    addScript('docs/banner.txt', b64, { 'data-encoding': 'gzip' });

    const loadedText = await loadTextAsset('./docs/banner.txt', doc);
    assert.equal(loadedText, textSource);

    const jsonDoc = createMockDoc();
    const levelBytes = await compressGzip(new TextEncoder().encode('{"wave":3,"boss":"orbital-core"}'));
    jsonDoc.addScript('levels/w3.json', encodeBytesToBase64(levelBytes));
    const parsed = await loadJsonAsset<{ readonly wave: number; readonly boss: string }>('levels/w3.json', jsonDoc.doc);
    assert.equal(parsed.wave, 3);
    assert.equal(parsed.boss, 'orbital-core');

    const dataUri = `data:application/octet-stream;base64,${b64}`;
    const fromDataUri = await loadBinaryAsset(dataUri);
    assert.equal(new TextDecoder().decode(fromDataUri), textSource);
    assert.equal(inferMimeType('textures/ship.png.gz'), 'image/png');
  });
});
