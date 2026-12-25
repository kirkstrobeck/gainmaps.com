// Gainmaps by Kirk Strobeck – https://gainmaps.com

/**
 * `gainmap extract-sdr` returns a byte-exact slice of the primary image, which
 * still carries the gain map XMP and an MPF index pointing at an image that is
 * no longer there. Drop both segments, losslessly, so the file is plain SDR.
 */
const APP1 = 0xe1;
const APP2 = 0xe2;
const SOS = 0xda;

function isGainMapSegment(marker: number, segment: Buffer): boolean {
  const header = segment.subarray(4, 33).toString("latin1");
  if (marker === APP1) return header.startsWith("http://ns.adobe.com/xap/1.0/") && segment.includes("hdrgm");
  return marker === APP2 && header.startsWith("MPF\0");
}

function keptSegments(jpeg: Buffer, at: number): Buffer[] {
  if (jpeg[at] !== 0xff) throw new Error(`malformed JPEG at byte ${at}`);
  const marker = jpeg[at + 1]!;
  if (marker === SOS) return [jpeg.subarray(at)];
  const end = at + 2 + jpeg.readUInt16BE(at + 2);
  const segment = jpeg.subarray(at, end);
  const rest = keptSegments(jpeg, end);
  return isGainMapSegment(marker, segment) ? rest : [segment, ...rest];
}

export function toPlainSdr(jpeg: Buffer): Buffer {
  return Buffer.concat([jpeg.subarray(0, 2), ...keptSegments(jpeg, 2)]);
}
