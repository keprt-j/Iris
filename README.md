# Iris

Chrome extension that adjusts webpages for common vision accessibility needs.

## Repository setup

```bash
git clone <your-repo-url>
cd iris   # or your clone folder name
npm install
npm run build
```

Load the extension from the **`dist/`** folder — see [LOAD_IN_CHROME.md](LOAD_IN_CHROME.md).

**Do not commit `dist/` or `node_modules/`** — they are listed in `.gitignore`. CI and other developers run `npm run build` after clone.

## Features

- **Deuteranopia mode** — color matrix filter for red-green color vision deficiency
- **Better contrast** — boosts contrast and readability
- **Link highlighting** — outlines and underlines links
- **Error color replacement** — replaces hard-to-see red error styling with high-contrast orange

Settings are stored locally. Use **global modes** for defaults, or enable **custom settings per site** to override on a specific hostname.

## Development

```bash
npm install
npm run dev      # watch build → dist/
npm run build    # production build
npm run icons    # regenerate PNG icons only
```

### Load in Chrome

**Important:** Load the **`dist/`** folder only — not the project root. Loading the root causes errors like *"Could not load file 'src/content/content.ts'"* because Chrome requires compiled `.js` files.

1. Run `npm run build` (or `npm run dev` while developing).
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the **`dist`** folder (not `dist/src` and not the repo root).
5. If you loaded the wrong folder before, remove that extension and load `dist/` again.

See also [LOAD_IN_CHROME.md](LOAD_IN_CHROME.md).

## Popup typography

The Iris popup uses a system sans-serif stack, 16px base size, 1.5 line height, and contrast ratios aimed at WCAG 2.2 **1.4.3 Contrast (Minimum)** for normal text. It also respects `prefers-contrast: more` where supported.

## Manual QA checklist

1. Load the extension from `dist/` on `chrome://extensions`.
2. Open a content-rich page (e.g. Wikipedia) and the Iris popup.
3. Toggle each global mode and confirm `<html>` gains `data-va-deuteranopia`, `data-va-contrast`, `data-va-links`, or `data-va-errors`.
4. Click **All recommended** — all four modes should activate globally.
5. Click **Reset** — all modes should turn off.
6. Enable per-site override, change site toggles, and confirm they override global on that hostname only.
7. Click **Reset site to global** — per-site override is removed.
8. Open a form with validation errors, enable **Error color replacement**, and confirm error styling uses orange/high-contrast colors.
9. Reload the tab — settings persist with minimal flash (`document_start` content script).

## Privacy

No data is collected or sent to any server. All settings live in `chrome.storage.local` on your device.

## Project structure

```
src/
  popup/          React UI
  background/     Service worker (badge, message relay)
  content/        Applies modes to pages
  styles/         iris-modes.css
  shared/         Types, storage, defaults
```
