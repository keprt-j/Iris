import { writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const distDir = join(dirname(fileURLToPath(import.meta.url)), '../dist')
mkdirSync(distDir, { recursive: true })
writeFileSync(
  join(distDir, 'LOAD_THIS_FOLDER_IN_CHROME.txt'),
  `Load THIS folder in chrome://extensions → Load unpacked

Path: dist/  (the folder containing this file and manifest.json)

Do NOT load dist/src or the repository root.
`,
)
