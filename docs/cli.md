# gainmap CLI

Convert photos, logos, and other images into Ultra HDR JPEG files with an embedded gain map (ISO/TS 21496-1 / Android Ultra HDR / Apple Adaptive HDR). This is the same keep-base encoder as [gainmaps.com](https://gainmaps.com) convert.

A gain-map JPEG is still a normal JPEG: every app can open the SDR base. HDR displays expand highlights using the second layer.

## Install

### Homebrew

```sh
brew install kirkstrobeck/tap/gainmap
```

Or install `--HEAD` from this repo:

```sh
brew install --HEAD --formula ./Formula/gainmap.rb
```

> **Note:** `brew install gainmap` (without the tap prefix) requires a homebrew-core submission, which is planned for a future release.

Homebrew installs Node for you. The formula does not need libvips, ImageMagick, or Python.

### Without Homebrew

Node.js 24+ and npm or pnpm. From this repository:

```sh
pnpm install
pnpm --filter gainmap build
pnpm --filter gainmap exec node dist/cli.js --help
```

Or a global binary without Homebrew:

```sh
cd packages/gainmap
npm install
npm run build
npm link
gainmap --help
```

`npx` from that directory after build: `node dist/cli.js photo.jpg`.

### npm (curl)

```sh
curl -fsSL https://gainmaps.com/install.sh | sh
```

Installs to `$HOME/.local/bin/gainmap` by default. Override with `GAINMAP_INSTALL_DIR`, set on `sh`: `curl -fsSL https://gainmaps.com/install.sh | GAINMAP_INSTALL_DIR=~/bin sh`. The curl installer bundles Node 24 into `$HOME/.gainmap/runtime`; no Node install is needed. Homebrew installs Node for you. `npm install -g` is enough.

### Docker

Debian (glibc), not Alpine. The Dockerfile is multi-stage: it compiles inside the image. Sharp ships a prebuilt libvips — no extra apt packages.

```sh
docker build -t gainmap packages/gainmap
docker run --rm -v "$PWD:/work" gainmap photo.jpg
docker run --rm -v "$PWD:/work" gainmap -R ./shots -o ./out
```

Install paths are tested in Docker; see [CONTRIBUTING.md](../packages/gainmap/CONTRIBUTING.md#end-to-end-tests).

## Requirements

**Runtime**

- Node.js 24+ for npm and source installs (`hdrify` declares `>=24`). Homebrew installs Node for you. The curl installer bundles Node 24 into `$HOME/.gainmap/runtime`. The Docker image includes Node.
- Sharp's platform binary, downloaded at `npm install` (needs network at **install** time, not when converting)
- `heic-decode` is bundled (HEIC does **not** need system libheif)

**Not required**

- libvips, ImageMagick, Python, macOS `sips`, a GPU, or a browser

**Limits / extras**

- Install-time network for npm + sharp prebuilds. Offline convert works after install.
- Alpine/musl is unsupported by the Dockerfile. Use `node:24-bookworm-slim` (or another glibc image).
- Animated GIF: first frame only.
- Very large images are memory-bound (the whole raster is decoded).
- SVG rasterization is Sharp/librsvg's subset of SVG. HEIC is input only. Unknown flags exit 2 as unsupported option.

## Usage

```sh
gainmap photo.jpg           # writes photo-gain.jpg
gainmap -R ./shots -o ./out
gainmap extract-sdr photo-gain.jpg
```

Every flag, the walk and overwrite rules, `extract-sdr`, and exit codes: **[cli-reference.md](./cli-reference.md)**.

## Website converter

The CLI uses the same keep-base Ultra HDR path as the in-browser converter: default boost 1, highlight model, white matte, JPEG quality 92. The browser converter names files `*-gainmap.jpg`; the CLI default is `*-gain.jpg`.

## Version and updates

Check your installed version:

```sh
gainmap -V
```

gainmap checks for updates on each run (help, version, and convert) and prints a notice to stderr if a newer release exists. The check is cached for 24 hours under `~/.cache/gainmap` (`GAINMAP_CACHE_DIR` / `XDG_CACHE_HOME` override). A failed or 404 registry lookup is silent and never fails a conversion. Convert still works offline; only the optional notice needs network.

**Update gainmap:**

```sh
gainmap update         # or: gainmap --update / gainmap --self-update
```

Detects your install method (Homebrew, npm, curl, Docker) and upgrades accordingly.

> Self-update in 1.1.0 and earlier did not upgrade npm global installs. Run `npm install -g gainmap@latest` once by hand.

**Disable update checks:**

```sh
gainmap --no-update-check photo.jpg
# or set once in your shell:
export GAINMAP_NO_UPDATE_CHECK=1
```

`--offline` / `GAINMAP_OFFLINE=1` also disables the check.

**Auto-update on each run:**

```sh
GAINMAP_AUTO_UPDATE=1 gainmap photo.jpg
# or:
gainmap --auto-update photo.jpg
```

## Contributing

Contributions are welcome. Repository: https://github.com/kirkstrobeck/gainmaps

```sh
git clone https://github.com/kirkstrobeck/gainmaps.git
cd gainmaps && pnpm install
pnpm --filter gainmap test
```

See [CONTRIBUTING.md](../packages/gainmap/CONTRIBUTING.md) for style notes.
