// 商店後台要的 240x240 圓形 icon (透明背景, 四周不留邊)
// 直接拿桌面圖示裁圓再縮放: 圖案只有一份, 不用重畫
// 執行: node scripts/store-icon.mjs   (assets/default.r/icon.png 存在才跑)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { inflateSync, deflateSync } from 'node:zlib'

const src = new URL('../assets/default.r/icon.png', import.meta.url)
if (!existsSync(src)) {
  console.log('no assets/default.r/icon.png, skip store icon')
  process.exit(0)
}

const CRC = (() => {
  const t = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c
  }
  return t
})()
const crc32 = (buf) => {
  let c = -1
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ -1) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}
const png = (rgba, w, h) => {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const raw = Buffer.alloc(h * (w * 4 + 1))
  for (let y = 0; y < h; y++) rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// ---- 最小 PNG 解碼 (8-bit RGBA/RGB, 無 interlace) ----
function decode(buf) {
  let o = 8
  let w = 0
  let h = 0
  let ct = 0
  const idat = []
  while (o < buf.length) {
    const len = buf.readUInt32BE(o)
    const type = buf.toString('ascii', o + 4, o + 8)
    const data = buf.subarray(o + 8, o + 8 + len)
    if (type === 'IHDR') {
      w = data.readUInt32BE(0)
      h = data.readUInt32BE(4)
      if (data[8] !== 8 || data[12] !== 0) throw new Error('unsupported png (need 8-bit, non-interlaced)')
      ct = data[9]
    } else if (type === 'IDAT') idat.push(data)
    else if (type === 'IEND') break
    o += 12 + len
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 0
  if (!bpp) throw new Error('unsupported color type ' + ct)
  const raw = inflateSync(Buffer.concat(idat))
  const stride = w * bpp
  const out = Buffer.alloc(w * h * 4)
  const prev = Buffer.alloc(stride)
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)]
    const line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)))
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0
      const b = prev[i]
      const c = i >= bpp ? prev[i - bpp] : 0
      if (f === 1) line[i] = (line[i] + a) & 0xff
      else if (f === 2) line[i] = (line[i] + b) & 0xff
      else if (f === 3) line[i] = (line[i] + ((a + b) >> 1)) & 0xff
      else if (f === 4) {
        const p = a + b - c
        const pa = Math.abs(p - a)
        const pb = Math.abs(p - b)
        const pc = Math.abs(p - c)
        line[i] = (line[i] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff
      }
    }
    line.copy(prev)
    for (let x = 0; x < w; x++) {
      const s = x * bpp
      const d = (y * w + x) * 4
      out[d] = line[s]
      out[d + 1] = line[s + 1]
      out[d + 2] = line[s + 2]
      out[d + 3] = bpp === 4 ? line[s + 3] : 255
    }
  }
  return { w, h, px: out }
}

// 圓形遮罩 + 縮放到 240 (面積平均, 邊緣才不會有鋸齒)
const SS = 4
const SRC = decode(readFileSync(src))
const half = SRC.w / 2
const R = half
const OUT = 240
const k = SRC.w / OUT
const px = Buffer.alloc(OUT * OUT * 4)

for (let y = 0; y < OUT; y++) {
  for (let x = 0; x < OUT; x++) {
    let n = 0
    const sum = [0, 0, 0]
    for (let sy = 0; sy < SS; sy++) {
      for (let sx = 0; sx < SS; sx++) {
        const u = (x + (sx + 0.5) / SS) * k
        const v = (y + (sy + 0.5) / SS) * k
        if (Math.hypot(u - half, v - half) > R) continue // 圓外透明
        const si = (Math.floor(v) * SRC.w + Math.floor(u)) * 4
        if (SRC.px[si + 3] < 128) continue // 原圖透明處也跳過
        n++
        for (let i = 0; i < 3; i++) sum[i] += SRC.px[si + i]
      }
    }
    const d = (y * OUT + x) * 4
    for (let i = 0; i < 3; i++) px[d + i] = n ? Math.round(sum[i] / n) : 0
    px[d + 3] = Math.round((n / (SS * SS)) * 255)
  }
}

const storeDir = new URL('../assets/store/', import.meta.url)
mkdirSync(storeDir, { recursive: true })
const out = new URL('icon-240.png', storeDir)
writeFileSync(out, png(px, OUT, OUT))
console.log(`wrote ${out.pathname} (240x240 circle)`)
