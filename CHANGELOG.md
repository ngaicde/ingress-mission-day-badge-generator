# Changelog

## 1.2.1

The editor and setup instructions now link to the imisshoenn repository. Photo processing stays in your browser.

## 1.2.0

The optional self-hosted server now uses Go 1.25 or later. Run `npm ci` and `npm run serve` for a local build. The Go server serves the same static assets with SPA fallback, security headers and immutable caching for hashed assets. Image processing stays in your browser.

The project license is now MITNC-1.0. The template and third-party components retain their own terms.

## 1.1.1

- The editor toolbar also stays on one row in windows 1200 to 1500 pixels wide.

## 1.1.0

- New look: plain black and white with Inter, flat panels, and Liquid Glass UI for the tabs, the theme switch and the main buttons. The **Download PNG** button now shows its progress and a check once the file is saved.
- Secondary text is grey again, and the editor toolbar stays on one row on tablets.

## 1.0.0

First stable release of **Ingress Mission Day Badge Generator** (`md.ingress.observer`):

- Client-side `512 × 512` opaque PNG badge compositing on the official Ingress Mission Day template, with single PNG and numbered ZIP batch exports.
- Broad format decoding (JPEG, PNG, WebP, AVIF, GIF, BMP, ICO, SVG, plus lazy-loaded TIFF/DNG via `utif2` and PSD via `ag-psd`) with magic-byte detection and EXIF orientation handling.
- Direct canvas manipulation (pan, focal zoom, rotate, flip, magnetic snapping, per-image undo/redo history) and Orbitron typography calibrated to Niantic Spatial's template.
- Real-time pre-export quality checks and live `200 px`, `84 px`, and `42 px` previews.
- Four-language UI (`English`, `简体中文`, `繁體中文`, `日本語`), Light/Dark/System adaptive theme, and footer version display (`v1.0.0`).
