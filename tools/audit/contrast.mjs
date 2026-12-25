// WCAG contrast of the small accent text, before and after, in both modes.
const hex = (value) => value.match(/\w\w/g).map((pair) => parseInt(pair, 16));
const mix = (a, b, share) => a.map((channel, i) => channel * share + b[i] * (1 - share));
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((c) => c / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((high + 0.05) / (low + 0.05)).toFixed(2);
};
const modes = {
  light: { background: "f2efe9", panel: "e9e5dd", muted: "5b6068", productHunt: "8f370c" },
  dark: { background: "0e1115", panel: "161b21", muted: "8f9aa4", productHunt: "ff8a3d" },
};
for (const [mode, c] of Object.entries(modes)) {
  const button = mix(hex("da552f"), hex(c.panel), 0.14);
  const hover = mix(hex("da552f"), hex(c.panel), 0.2);
  const faded = mix(hex(c.muted), hex(c.background), 0.5);
  console.log(mode, {
    "#ff8a3d before": ratio(hex("ff8a3d"), button),
    "product hunt after": ratio(hex(c.productHunt), button),
    "product hunt after, hover": ratio(hex(c.productHunt), hover),
    "11px muted at 50% before": ratio(faded, hex(c.background)),
    "11px muted after": ratio(hex(c.muted), hex(c.background)),
  });
}
