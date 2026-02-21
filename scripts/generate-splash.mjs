import sharp from 'sharp';
import { readFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUTPUT_DIR = join(ROOT, 'public', 'splash');
const ICON_PATH = join(ROOT, 'public', 'icons', 'icon-512x512.png');

const DEVICES = [
  { name: 'iPhone_16_Pro_Max', w: 1320, h: 2868 },
  { name: 'iPhone_16_Pro',     w: 1206, h: 2622 },
  { name: 'iPhone_16_Plus',    w: 1290, h: 2796 },
  { name: 'iPhone_16',         w: 1179, h: 2556 },
  { name: 'iPhone_14_Plus',    w: 1284, h: 2778 },
  { name: 'iPhone_14',         w: 1170, h: 2532 },
  { name: 'iPhone_13_mini',    w: 1080, h: 2340 },
  { name: 'iPhone_11_Pro_Max', w: 1242, h: 2688 },
  { name: 'iPhone_XR',         w: 828,  h: 1792 },
  { name: 'iPhone_X',          w: 1125, h: 2436 },
  { name: 'iPhone_8_Plus',     w: 1242, h: 2208 },
  { name: 'iPhone_SE',         w: 750,  h: 1334 },
  { name: 'iPad_Pro_12_9',     w: 2048, h: 2732 },
  { name: 'iPad_Pro_11',       w: 1668, h: 2388 },
  { name: 'iPad_Air_10_9',     w: 1640, h: 2360 },
  { name: 'iPad_mini_8_3',     w: 1488, h: 2266 },
  { name: 'iPad_10_5',         w: 1668, h: 2224 },
  { name: 'iPad_9_7',          w: 1536, h: 2048 },
];

function buildBackgroundSvg(width, height, mode) {
  if (mode === 'light') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    <linearGradient id="base" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0%" stop-color="#efd5d8"/>
      <stop offset="30%" stop-color="#ddd0e8"/>
      <stop offset="65%" stop-color="#c5cfe5"/>
      <stop offset="100%" stop-color="#b8c8dc"/>
    </linearGradient>
    <radialGradient id="b1" cx="25%" cy="20%" r="50%">
      <stop offset="0%" stop-color="rgb(247,202,201)" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="rgb(247,202,201)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b2" cx="80%" cy="10%" r="45%">
      <stop offset="0%" stop-color="rgb(170,190,220)" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="rgb(170,190,220)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b3" cx="70%" cy="70%" r="40%">
      <stop offset="0%" stop-color="rgb(247,202,201)" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="rgb(247,202,201)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b4" cx="10%" cy="85%" r="45%">
      <stop offset="0%" stop-color="rgb(146,168,209)" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="rgb(146,168,209)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b5" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="rgb(230,210,230)" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="rgb(230,210,230)" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#base)"/>
  <rect width="100%" height="100%" fill="url(#b1)"/>
  <rect width="100%" height="100%" fill="url(#b2)"/>
  <rect width="100%" height="100%" fill="url(#b3)"/>
  <rect width="100%" height="100%" fill="url(#b4)"/>
  <rect width="100%" height="100%" fill="url(#b5)"/>
</svg>`;
  }

  // Dark mode
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    <radialGradient id="b1" cx="20%" cy="20%" r="50%">
      <stop offset="0%" stop-color="rgb(247,202,201)" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="rgb(247,202,201)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b2" cx="80%" cy="10%" r="45%">
      <stop offset="0%" stop-color="rgb(146,168,209)" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="rgb(146,168,209)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b3" cx="65%" cy="70%" r="40%">
      <stop offset="0%" stop-color="rgb(201,114,130)" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="rgb(201,114,130)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b4" cx="10%" cy="80%" r="45%">
      <stop offset="0%" stop-color="rgb(146,168,209)" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="rgb(146,168,209)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b5" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="rgb(180,160,200)" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="rgb(180,160,200)" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#0e0d14"/>
  <rect width="100%" height="100%" fill="url(#b1)"/>
  <rect width="100%" height="100%" fill="url(#b2)"/>
  <rect width="100%" height="100%" fill="url(#b3)"/>
  <rect width="100%" height="100%" fill="url(#b4)"/>
  <rect width="100%" height="100%" fill="url(#b5)"/>
</svg>`;
}

async function generateSplash(device, mode, iconBuffer) {
  const { name, w, h } = device;
  const iconSize = Math.round(Math.min(w, h) * 0.22);

  const bgSvg = buildBackgroundSvg(w, h, mode);
  const bgBuffer = await sharp(Buffer.from(bgSvg))
    .png()
    .toBuffer();

  const resizedIcon = await sharp(iconBuffer)
    .resize(iconSize, iconSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const left = Math.round((w - iconSize) / 2);
  const top = Math.round(h * 0.4 - iconSize / 2);

  const outPath = join(OUTPUT_DIR, `splash-${name}-${mode}.jpg`);
  await sharp(bgBuffer)
    .composite([{ input: resizedIcon, left, top }])
    .jpeg({ quality: 85 })
    .toFile(outPath);

  return outPath;
}

async function main() {
  mkdirSync(OUTPUT_DIR, { recursive: true });

  const iconBuffer = readFileSync(ICON_PATH);
  let count = 0;
  const total = DEVICES.length * 2;

  for (const device of DEVICES) {
    for (const mode of ['light', 'dark']) {
      await generateSplash(device, mode, iconBuffer);
      count++;
      console.log(`[${count}/${total}] ${device.name} (${mode}) - ${device.w}x${device.h}`);
    }
  }

  console.log(`\nDone! Generated ${total} splash images in public/splash/`);
}

main().catch(err => {
  console.error('Failed to generate splash images:', err);
  process.exit(1);
});
