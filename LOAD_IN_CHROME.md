# Load Iris in Chrome

Select the **`dist`** directory after running `npm run build`.

**Do not load:** project root, `dist/src`, or any subfolder — Chrome needs `dist/manifest.json` at the top level of the folder you pick.

**Do not load the project root folder.**

Chrome cannot run TypeScript source files. After building, load the output folder:

```
dist/
```

1. Run `npm run build` (or `npm run dev` while developing).
2. Open `chrome://extensions` → **Developer mode** → **Load unpacked**.
3. Choose the **`dist`** folder inside this project.

If you previously loaded the wrong folder, remove that extension entry first, then load `dist/`.
