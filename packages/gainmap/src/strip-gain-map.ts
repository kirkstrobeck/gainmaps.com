/**
 * Losslessly drop the segments that announce a gain map: the hdrgm XMP, the
 * ISO 21496-1 block, and the MPF index that points past the primary image.
 */

const MARKER_SOS = 0xda;
const MARKER_EOI = 0xd9;
const APP1 = 0xe1;
const APP2 = 0xe2;
const MARKER_TEM = 0x01;
const MARKER_RST0 = 0xd0;
const MARKER_RST7 = 0xd7;

const XMP = "http://ns.adobe.com/xap/1.0/";
const MPF = "MPF" + String.fromCharCode(0);
const ISO_GAIN_MAP = "urn:iso:std:iso:ts:21496";

/** Takes one complete, already validated JPEG (SOI..EOI). */
export function stripGainMapMetadata(jpeg: Uint8Array): Uint8Array {
  return Buffer.concat([jpeg.subarray(0, 2), ...keptSegments(jpeg, 2)]);
}

function keptSegments(jpeg: Uint8Array, at: number): Uint8Array[] {
  const marker = jpeg[at + 1]!;
  if (marker === 0xff) return [jpeg.subarray(at, at + 1), ...keptSegments(jpeg, at + 1)];
  if (marker === MARKER_SOS || marker === MARKER_EOI) return [jpeg.subarray(at)];
  if (hasNoLength(marker)) return [jpeg.subarray(at, at + 2), ...keptSegments(jpeg, at + 2)];
  const end = at + 2 + ((jpeg[at + 2]! << 8) | jpeg[at + 3]!);
  const segment = jpeg.subarray(at, end);
  const rest = keptSegments(jpeg, end);
  return announcesGainMap(marker, segment) ? rest : [segment, ...rest];
}

function hasNoLength(marker: number): boolean {
  return marker === MARKER_TEM || (marker >= MARKER_RST0 && marker <= MARKER_RST7);
}

function announcesGainMap(marker: number, segment: Uint8Array): boolean {
  const body = Buffer.from(segment.subarray(4)).toString("latin1");
  if (marker === APP1) return body.startsWith(XMP) && body.includes("hdrgm");
  if (marker !== APP2) return false;
  return body.startsWith(MPF) || body.startsWith(ISO_GAIN_MAP);
}
