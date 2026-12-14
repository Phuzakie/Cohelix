import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key.startsWith('--')) {
      const name = key.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      args[name] = val;
    }
  }
  return args;
}

function buildIco(entries) {
  const count = entries.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + count * dirEntrySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const dirBuffers = [];
  const dataBuffers = [];

  for (const { size, png } of entries) {
    const dir = Buffer.alloc(dirEntrySize);
    dir.writeUInt8(size >= 256 ? 0 : size, 0);
    dir.writeUInt8(size >= 256 ? 0 : size, 1);
    dir.writeUInt8(0, 2);
    dir.writeUInt8(0, 3);
    dir.writeUInt16LE(1, 4);
    dir.writeUInt16LE(32, 6);
    dir.writeUInt32LE(png.length, 8);
    dir.writeUInt32LE(offset, 12);
    dirBuffers.push(dir);
    dataBuffers.push(png);
    offset += png.length;
  }

  return Buffer.concat([header, ...dirBuffers, ...dataBuffers]);
}

function buildIcns(entries) {
  const chunks = [];
  let totalSize = 8;

  for (const { type, png } of entries) {
    const chunkLen = 8 + png.length;
    const chunkHeader = Buffer.alloc(8);
    chunkHeader.write(type, 0, 4, 'ascii');
    chunkHeader.writeUInt32BE(chunkLen, 4);
    chunks.push(chunkHeader, png);
    totalSize += chunkLen;
  }

  const fileHeader = Buffer.alloc(8);
  fileHeader.write('icns', 0, 4, 'ascii');
  fileHeader.writeUInt32BE(totalSize, 4);

  return Buffer.concat([fileHeader, ...chunks]);
}

function buildIosContentsJson() {
  return {
    images: [
      { filename: 'icon-40.png',   idiom: 'iphone', size: '20x20',    scale: '2x' },
      { filename: 'icon-60.png',   idiom: 'iphone', size: '20x20',    scale: '3x' },
      { filename: 'icon-58.png',   idiom: 'iphone', size: '29x29',    scale: '2x' },
      { filename: 'icon-87.png',   idiom: 'iphone', size: '29x29',    scale: '3x' },
      { filename: 'icon-80.png',   idiom: 'iphone', size: '40x40',    scale: '2x' },
      { filename: 'icon-120.png',  idiom: 'iphone', size: '40x40',    scale: '3x' },
      { filename: 'icon-120.png',  idiom: 'iphone', size: '60x60',    scale: '2x' },
      { filename: 'icon-180.png',  idiom: 'iphone', size: '60x60',    scale: '3x' },
      { filename: 'icon-20.png',   idiom: 'ipad',   size: '20x20',    scale: '1x' },
      { filename: 'icon-40.png',   idiom: 'ipad',   size: '20x20',    scale: '2x' },
      { filename: 'icon-29.png',   idiom: 'ipad',   size: '29x29',    scale: '1x' },
      { filename: 'icon-58.png',   idiom: 'ipad',   size: '29x29',    scale: '2x' },
      { filename: 'icon-40.png',   idiom: 'ipad',   size: '40x40',    scale: '1x' },
      { filename: 'icon-80.png',   idiom: 'ipad',   size: '40x40',    scale: '2x' },
      { filename: 'icon-76.png',   idiom: 'ipad',   size: '76x76',    scale: '1x' },
      { filename: 'icon-152.png',  idiom: 'ipad',   size: '76x76',    scale: '2x' },
      { filename: 'icon-167.png',  idiom: 'ipad',   size: '83.5x83.5', scale: '2x' },
      { filename: 'icon-1024.png', idiom: 'ios-marketing', size: '1024x1024', scale: '1x' }
    ],
    info: { version: 1, author: 'app-icon-generator' }
  };
}

const args = parseArgs(process.argv.slice(2));
const outputRoot = path.resolve(args['output-root'] || process.cwd());
const targets = new Set(
  (args['targets'] || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
);

if (targets.size === 0) {
  console.error('Missing --targets (comma-separated: steam,web,ios,android,desktop)');
  process.exit(1);
}

const appName = args['app-name'] || path.basename(outputRoot);
const themeColor = args['theme-color'] || '#0c070a';

let webOutDir = args['web-out-dir'];
if (!webOutDir) {
  if (fs.existsSync(path.join(outputRoot, 'index.html')) || fs.existsSync(path.join(outputRoot, 'public'))) {
    webOutDir = path.join(outputRoot, 'public');
  } else {
    webOutDir = path.join(outputRoot, 'web');
  }
} else if (!path.isAbsolute(webOutDir)) {
  webOutDir = path.join(outputRoot, webOutDir);
}

let stagingDir = args['staging-dir'] || path.join(outputRoot, '_workbench', 'icon-staging');
if (!path.isAbsolute(stagingDir)) {
  stagingDir = path.join(outputRoot, stagingDir);
}

const written = [];

const icoSizes = [16, 24, 32, 48, 64, 128, 256];
const icnsMap = [
  { type: 'icp4', size: 16 },
  { type: 'icp5', size: 32 },
  { type: 'icp6', size: 64 },
  { type: 'ic07', size: 128 },
  { type: 'ic08', size: 256 },
  { type: 'ic09', size: 512 },
  { type: 'ic10', size: 1024 },
];

// 1a. Steam .ico and .icns (full-bleed square)
if (targets.has('steam')) {
  const squareStage = path.join(stagingDir, 'square');
  const icoBuf = buildIco(
    icoSizes.map((size) => ({
      size,
      png: fs.readFileSync(path.join(squareStage, `square-${size}.png`)),
    }))
  );
  const icnsBuf = buildIcns(
    icnsMap.map(({ type, size }) => ({
      type,
      png: fs.readFileSync(path.join(squareStage, `square-${size}.png`)),
    }))
  );
  const steamDir = path.join(outputRoot, 'steam', 'icons');
  fs.mkdirSync(steamDir, { recursive: true });
  fs.writeFileSync(path.join(steamDir, 'client-icon.ico'), icoBuf);
  fs.writeFileSync(path.join(steamDir, 'client-icon.icns'), icnsBuf);
  written.push('steam/icons/client-icon.ico', 'steam/icons/client-icon.icns');
}

// 1b. Desktop / Electron .ico and .icns (Apple-style squircle)
if (targets.has('desktop')) {
  const desktopStage = path.join(stagingDir, 'desktop-squircle');
  const icoBuf = buildIco(
    icoSizes.map((size) => ({
      size,
      png: fs.readFileSync(path.join(desktopStage, `squircle-${size}.png`)),
    }))
  );
  const icnsBuf = buildIcns(
    icnsMap.map(({ type, size }) => ({
      type,
      png: fs.readFileSync(path.join(desktopStage, `squircle-${size}.png`)),
    }))
  );
  const buildDir = path.join(outputRoot, 'build');
  fs.mkdirSync(buildDir, { recursive: true });
  fs.writeFileSync(path.join(buildDir, 'icon.ico'), icoBuf);
  fs.writeFileSync(path.join(buildDir, 'icon.icns'), icnsBuf);
  written.push('build/icon.ico', 'build/icon.icns');
}

// 2. Web favicon.ico + site.webmanifest
if (targets.has('web')) {
  const webIconsDir = path.join(webOutDir, 'icons');
  const favBuf = buildIco(
    [16, 32, 48].map((size) => ({
      size,
      png: fs.readFileSync(path.join(webIconsDir, `icon-${size}.png`)),
    }))
  );
  fs.writeFileSync(path.join(webOutDir, 'favicon.ico'), favBuf);
  written.push(path.relative(outputRoot, path.join(webOutDir, 'favicon.ico')));

  const manifestPath = path.join(webOutDir, 'site.webmanifest');
  if (!fs.existsSync(manifestPath)) {
    const manifest = {
      name: appName,
      short_name: appName,
      theme_color: themeColor,
      background_color: themeColor,
      display: 'standalone',
      icons: [
        { src: './icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: './icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: './icons/icon-1024.png', sizes: '1024x1024', type: 'image/png' },
      ],
    };
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    written.push(path.relative(outputRoot, manifestPath));
  }
}

// 3. iOS AppIcon.appiconset/Contents.json
if (targets.has('ios')) {
  const iosDir = path.join(outputRoot, 'ios', 'AppIcon.appiconset');
  fs.mkdirSync(iosDir, { recursive: true });
  fs.writeFileSync(
    path.join(iosDir, 'Contents.json'),
    JSON.stringify(buildIosContentsJson(), null, 2) + '\n',
    'utf8'
  );
  written.push('ios/AppIcon.appiconset/Contents.json');
}

console.log('Packed:', written.join(', '));
