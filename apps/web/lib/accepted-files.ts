export const ACCEPTED_FORMATS = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/heic",
  "image/heif",
  "image/svg+xml",
];

export const ACCEPTED_EXT_PATTERN = /\.(png|jpe?g|webp|avif|gif|heic|heif|svg)$/i;

/** Extensions only: `image/*` would let the picker offer files the converter refuses. */
export const ACCEPT_ATTRIBUTE = ".png,.jpg,.jpeg,.webp,.avif,.gif,.heic,.heif,.svg";

/** The one list of input formats shown to people. */
export const FORMAT_NAMES = ["JPEG", "PNG", "WebP", "AVIF", "GIF", "HEIC", "SVG"] as const;

export const FORMAT_LABEL = FORMAT_NAMES.join(" · ");

export const FORMAT_SENTENCE = `${FORMAT_NAMES.slice(0, -1).join(", ")} and ${FORMAT_NAMES.at(-1)}`;

export function isAcceptedFile(file: File): boolean {
  return ACCEPTED_FORMATS.includes(file.type) || ACCEPTED_EXT_PATTERN.test(file.name);
}

export function splitAcceptedFiles(list: FileList | File[]): { accepted: File[]; rejected: File[] } {
  const all = Array.from(list);
  return {
    accepted: all.filter(isAcceptedFile),
    rejected: all.filter((file) => !isAcceptedFile(file)),
  };
}

/**
 * Read a picker's selection and clear it, so choosing the same file again still
 * fires `change`. The copy comes first: clearing empties the live FileList.
 */
export function takePickedFiles(input: HTMLInputElement): File[] {
  const files = Array.from(input.files ?? []);
  input.value = "";
  return files;
}
