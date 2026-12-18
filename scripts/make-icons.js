// 由 Lumi 小光主視覺裁切產生 App 圖示，並縮出 Her Aurora 品牌標誌。
// 執行：NODE_PATH=C:/Users/Ellie/.claude/compliance-copy/manual/node_modules node scripts/make-icons.js
const sharp = require('sharp');
const path = require('path');
const root = path.join(__dirname, '..');
const src = path.join(root, 'img', 'lumi.webp');
const brand = 'C:/Users/Ellie/Documents/Her Aurora工作區/her-aurora-claude/app/public/generated/icon-192.png';
const out = f => path.join(root, 'icons', f);
const round = s => Buffer.from(`<svg width="${s}" height="${s}"><rect width="${s}" height="${s}" rx="${s * 0.22}" fill="#fff"/></svg>`);
(async () => {
  const tight = { left: 200, top: 190, width: 540, height: 540 };   // 角色＋冰面＋極光
  const wide = { left: 110, top: 100, width: 720, height: 720 };    // 遮罩用，四周留安全區
  for (const [f, s, r] of [['icon-192.png', 192, 1], ['icon-512.png', 512, 1], ['apple-touch-icon.png', 180, 0], ['favicon-32.png', 32, 1], ['shortcut.png', 96, 1]]) {
    let img = sharp(src).extract(tight).resize(s, s);
    if (r) img = sharp(await img.png({ palette: true, quality: 90 }).toBuffer()).composite([{ input: round(s), blend: 'dest-in' }]);
    await img.png({ palette: true, quality: 90 }).toFile(out(f));
  }
  await sharp(src).extract(wide).resize(512, 512).png({ palette: true, quality: 90 }).toFile(out('maskable-512.png'));
  await sharp(brand).resize(64, 64).composite([{ input: round(64), blend: 'dest-in' }]).png({ palette: true, quality: 90 }).toFile(out('her-aurora.png'));
  console.log('icons done');
})();
