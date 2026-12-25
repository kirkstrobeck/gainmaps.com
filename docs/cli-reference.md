# gainmap CLI reference

Install and updates: [cli.md](./cli.md).

> These docs describe 1.2.0, which is not published yet. The published 1.1.0 defaults to `--boost 0.5` and lacks the other 1.2.0 changes in the [changelog](../packages/gainmap/CHANGELOG.md).

## Usage

```
gainmap [options] <input...>
gainmap convert [options] <input...>
```

Input is a file, a directory, or `-` for stdin. Directories convert matching images in that folder. Use `-R`/`--recursive` for nested trees. Without `-R`, a directory is **flat-only**.

Default output: `photo.jpg` → `photo-gain.jpg` next to the input. Non-JPEG inputs (PNG, HEIC, WebP, …) become `*-gain.jpg`. Existing files are skipped unless `-f`/`--force`. Originals are left alone unless `--in-place`.

- A directory run skips outputs from an earlier run: `photo-gain.jpg` is not converted again while its source is beside it. Name the file to convert it anyway.
- If two inputs would write the same output (`a.jpg` and `a.png`), or `-f` would overwrite another input, nothing is written and the exit code is 2.
- A symlink named on the command line is followed. Symlinks found inside a directory are skipped.

### Output

| Flag | Meaning |
| --- | --- |
| `-o, --out, --output <path>` | File (single input), directory (required for recursive/multi-file; recursive `-o` mirrors source dirs), or `-` for stdout |
| `--out-type <type>` | Output format when `--out` is a directory: `jpg` `jpeg` `png` `webp` `avif` `tif` `tiff` `gif` (leading dot and case ignored). File `--out` uses the extension; `--out-type` must agree if both are set. `jpg`/`jpeg` write Ultra HDR gain maps; other types encode via sharp. PNG/WebP keep alpha. |
| `--suffix <str>` | Default `-gain` |
| `-i, --in-place` | Overwrite the original JPEG (implies force) |
| `-f, --force` | Overwrite existing outputs (e.g. `photo-gain.jpg`) |
| `--no-clobber` | Skip existing (default) |
| `-n, --dry-run` | Print planned paths, write nothing |
| `--stdout` | Write one conversion to stdout (logs on stderr) |
| `--stdin` | Read image bytes from stdin |

### Conversion

| Flag | Meaning |
| --- | --- |
| `-q, --quality <1-100>` | Encode quality for JPEG, WebP, and AVIF (default 92). Not quiet. |
| `--boost <0-1>` | HDR boost (default 1). Headroom: 0 is 2.00×, 0.5 is 3.34×, 0.7 is 4.41×, 1 is 6.00× |
| `--headroom <n>` | Explicit headroom; overrides `--boost` |
| `--model <name>` | `highlight` (default) or `window` |
| `--matte <name>` | `white` (default) or `checkerboard` |
| `--max-size <px>` | Fit longest edge before encode |

### Walk

| Flag | Meaning |
| --- | --- |
| `-R, -r, --recursive` | Recurse into directories |
| `--ext <list>` | Comma-separated extensions (default: jpg,jpeg,png,webp,avif,gif,tif,tiff,svg,heic,heif) |
| `--exclude <glob>` | Skip matching paths (repeatable). A leading `**/` also matches the top level |

### Runtime

| Flag | Meaning |
| --- | --- |
| `-j, --jobs <n>` | Parallel conversions (default CPU count, max 8) |
| `-v, --verbose` | Accepted; each file is already logged to stderr unless `--quiet` |
| `--quiet` | Errors only |
| `--continue` | Keep going after a failed file (exit 1 if any failed) |
| `-h, --help` | Help |
| `-V, --version` | Print `gainmap 1.1.0` |
| `--update`, `--self-update` | Upgrade this CLI (or `gainmap update`) |
| `--auto-update` | If a newer release exists, upgrade then ask you to re-run |
| `--no-update-check` | Skip the update check |
| `--offline` | Same as `--no-update-check` |

## Examples

```sh
gainmap photo.jpg
gainmap photo.jpg -o hdr.jpg
gainmap photo.png
gainmap photo.png --out dest.webp
gainmap photo.png --out ./out --out-type webp
gainmap -R ./shots --out ./out --out-type png
gainmap -i photo.jpg
gainmap ./shots
gainmap -R ./shots -o ./out
gainmap -R -i ./shots
gainmap -R --exclude '**/raw/**' ./shots
gainmap --boost 1 --matte checkerboard logo.jpg
gainmap -n -R ./shots
gainmap extract-sdr photo-gain.jpg -o photo-sdr.jpg
```

## extract-sdr

```
gainmap extract-sdr [options] <input>
```

Writes the SDR base of a gain map JPEG without re-encoding and without gain map metadata. The default output is `<name>-sdr.jpg` beside the input. Takes `-o`, `-f`, `-n`, `--stdout`, `--stdin`, and `--quiet`.

## Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Success |
| 1 | Conversion error such as a corrupt or truncated image or a write failure, or any failure with `--continue` |
| 2 | Usage error, missing path, unsupported or unrecognized image, output collision, or empty directory |
