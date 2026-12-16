// 產生 App 圖示（PNG）。執行：node scripts/make-icons.js
// 圖案：深海藍底，水面上一小塊白色冰山尖、水面下一大塊淺藍冰山，右上一顆珊瑚色暖陽。
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const SKY = [0x0d, 0x3b, 0x66], SEA = [0x08, 0x2a, 0x4a], TIP = [0xff, 0xff, 0xff], BODY = [0x7f, 0xbf, 0xe0], DEEP = [0x52, 0x9f, 0xcd], SUN = [0xff, 0x6b, 0x4a], LINE = [0xcf, 0xe9, 0xf5];
const inRoundRect = (x, y, r) => { const dx = Math.max(Math.abs(x - 0.5) - (0.5 - r), 0), dy = Math.max(Math.abs(y - 0.5) - (0.5 - r), 0); return Math.hypot(dx, dy) <= r; };
const inPoly = (x, y, pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
function render(size, { content = 1, rounded = false } = {}) {
  const S = 4, px = Buffer.alloc(size * size * 4), m = t => 0.5 + (t - 0.5) * content;
  const WL = m(0.42);
  const tip = [[0.5, 0.2], [0.63, 0.42], [0.36, 0.42]].map(([a, b]) => [m(a), m(b)]);
  const body = [[0.36, 0.42], [0.63, 0.42], [0.8, 0.6], [0.7, 0.84], [0.45, 0.9], [0.24, 0.72], [0.22, 0.55]].map(([a, b]) => [m(a), m(b)]);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sj = 0; sj < S; sj++) for (let si = 0; si < S; si++) {
      const x = (i + (si + 0.5) / S) / size, y = (j + (sj + 0.5) / S) / size;
      if (rounded && !inRoundRect(x, y, 0.22)) continue;
      let c = y < WL ? SKY : SEA;
      if (Math.hypot(x - m(0.78), y - m(0.22)) < 0.075 * content) c = SUN;
      if (inPoly(x, y, body)) c = y > m(0.66) ? DEEP : BODY;
      if (inPoly(x, y, tip)) c = TIP;
      if (Math.abs(y - WL) < 0.008 && !inPoly(x, y, tip)) c = LINE;
      r += c[0]; g += c[1]; b += c[2]; a += 255;
    }
    const n = S * S, o = (j * size + i) * 4, cov = a / n;
    px[o] = cov ? Math.round(r / (a / 255)) : 0; px[o + 1] = cov ? Math.round(g / (a / 255)) : 0; px[o + 2] = cov ? Math.round(b / (a / 255)) : 0; px[o + 3] = Math.round(cov);
  }
  return encodePNG(size, px);
}
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = buf => {
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};
function encodePNG(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

const out = path.join(__dirname, '..', 'icons');
fs.mkdirSync(out, { recursive: true });
const write = (name, buf) => { fs.writeFileSync(path.join(out, name), buf); console.log(name, buf.length, 'bytes'); };
write('icon-192.png', render(192, { rounded: true }));
write('icon-512.png', render(512, { rounded: true }));
write('maskable-512.png', render(512, { content: 0.78 }));
write('apple-touch-icon.png', render(180));
write('favicon-32.png', render(32, { rounded: true }));
write('shortcut.png', render(96, { rounded: true }));
