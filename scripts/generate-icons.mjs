import { writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import zlib from 'node:zlib'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = join(__dirname, '../public/icons')
mkdirSync(outDir, { recursive: true })

/** Off-center iris / pupil (RGB) */
const PINK = [236, 72, 153]
/** Black ring and fill (RGB) */
const BLACK = [26, 26, 26]
/** Outer background (RGB) */
const BG = [245, 247, 250]

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  }
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const t = Buffer.from(type)
  const body = Buffer.concat([t, data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

function setPixel(raw, w, x, y, rgb, alpha = 255) {
  const row = y * (w * 4 + 1)
  const i = row + 1 + x * 4
  raw[i] = rgb[0]
  raw[i + 1] = rgb[1]
  raw[i + 2] = rgb[2]
  raw[i + 3] = alpha
}

function createPng(size) {
  const w = size
  const h = size
  const raw = Buffer.alloc((w * 4 + 1) * h)

  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0
    for (let x = 0; x < w; x++) {
      const cx = x / w - 0.5
      const cy = y / h - 0.5
      // Pink pupil — offset up-right like an eye (original used blue here)
      const inPupil =
        (cx + 0.15) ** 2 + (cy + 0.05) ** 2 < 0.12 ** 2
      const inRing =
        cx ** 2 + cy ** 2 < 0.38 ** 2 && cx ** 2 + cy ** 2 > 0.22 ** 2
      const inEye = cx ** 2 + cy ** 2 < 0.38 ** 2

      if (inPupil) {
        setPixel(raw, w, x, y, PINK)
      } else if (inRing || inEye) {
        setPixel(raw, w, x, y, BLACK)
      } else {
        setPixel(raw, w, x, y, BG)
      }
    }
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const idat = zlib.deflateSync(raw, { level: 9 })
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

for (const size of [16, 32, 48, 128]) {
  writeFileSync(join(outDir, `icon${size}.png`), createPng(size))
}

console.log('Icons written to public/icons/')
