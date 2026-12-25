export const HOW_IT_WORKS_SECTIONS = [
  ["What changes", "#what-changes"],
  ["Pipeline", "#pipeline"],
  ["Formats", "#formats"],
  ["Privacy", "#privacy"],
  ["Limits", "#limits"],
];

export const PIPELINE_STEPS = [
  "Files arrive via drag-and-drop or the file picker.",
  "The page sends each file to /hdr-service-worker.js over a MessageChannel.",
  "The worker detects the format: JPEG, PNG, WebP, AVIF, GIF or HEIC. SVG is rasterized on the page first.",
  "Pixels are decoded to RGBA. Transparent areas are flattened onto white, and that is the SDR base.",
  "In linear light, highlights are brightened by up to the chosen gain while shadows stay put.",
  "The ratio between the two versions is stored as the gain map.",
  "The result is written as an Ultra HDR JPEG and returned for download.",
];
