import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffmpegPath from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';
import sharp from 'sharp';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'glimmerpune_library');
const OUT_DIR = path.join(ROOT, 'public', 'media');

const ffprobePath = ffprobeStatic.path;

const VIDEOS = [
  'herovideo.mp4',
  'herovideo2.mp4',
  'interior1.mp4',
  'menu6.mp4',
  'menu15.mp4',
  'menu16.mp4',
  'menuvideo.mp4',
  'reviewvideo1.mp4',
  'reviewvideo2.mp4',
];

function probe(filePath) {
  const out = execFileSync(
    ffprobePath,
    [
      '-v',
      'error',
      '-show_entries',
      'stream=codec_type,codec_name,pix_fmt,width,height:format=duration,size',
      '-of',
      'json',
      filePath,
    ],
    { encoding: 'utf8' }
  );
  return JSON.parse(out);
}

console.log('=== FFPROBE AUDIT OF ORIGINALS ===');
for (const file of VIDEOS) {
  const srcPath = path.join(SRC_DIR, file);
  const info = probe(srcPath);
  const vStream = info.streams.find((s) => s.codec_type === 'video') || {};
  const aStream = info.streams.find((s) => s.codec_type === 'audio');
  const sizeMb = (Number(info.format.size) / (1024 * 1024)).toFixed(2);
  console.log(
    `${file}: ${vStream.codec_name} (${vStream.pix_fmt}) ${vStream.width}x${vStream.height} | ${sizeMb}MB | audio=${aStream ? aStream.codec_name : 'none'}`
  );
}

console.log('\n=== RE-ENCODING TO WEB-READY H.264 (yuv420p, -an, +faststart) + POSTERS ===');
for (const file of VIDEOS) {
  const srcPath = path.join(SRC_DIR, file);
  const outPath = path.join(OUT_DIR, file);
  const baseName = file.replace(/\.mp4$/i, '');
  const posterPath = path.join(OUT_DIR, `${baseName}-poster.jpg`);

  // Use higher CRF for larger review videos to guarantee < 8MB
  const isHeavyReview = file.startsWith('reviewvideo');
  const crf = isHeavyReview ? '28' : '23';
  const maxDim = isHeavyReview ? '720' : '1080';

  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-i',
      srcPath,
      '-vf',
      `scale='min(${maxDim},iw)':-2`,
      '-c:v',
      'libx264',
      '-profile:v',
      'high',
      '-level',
      '4.1',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      crf,
      '-preset',
      'medium',
      '-an',
      '-movflags',
      '+faststart',
      outPath,
    ],
    { stdio: 'pipe' }
  );

  // Extract crisp poster JPG at 0.3s
  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-ss',
      '0.3',
      '-i',
      outPath,
      '-frames:v',
      '1',
      '-q:v',
      '3',
      posterPath,
    ],
    { stdio: 'pipe' }
  );

  const newSizeMb = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✓ ${file} -> ${newSizeMb}MB + ${baseName}-poster.jpg`);
}

// Create 720p mobile variants for hero videos
for (const heroFile of ['herovideo.mp4', 'herovideo2.mp4']) {
  const srcPath = path.join(SRC_DIR, heroFile);
  const baseName = heroFile.replace(/\.mp4$/i, '');
  const mobileOut = path.join(OUT_DIR, `${baseName}-mobile.mp4`);
  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-i',
      srcPath,
      '-vf',
      `scale='min(720,iw)':-2`,
      '-c:v',
      'libx264',
      '-profile:v',
      'main',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '25',
      '-preset',
      'medium',
      '-an',
      '-movflags',
      '+faststart',
      mobileOut,
    ],
    { stdio: 'pipe' }
  );
  const mobMb = (fs.statSync(mobileOut).size / (1024 * 1024)).toFixed(2);
  console.log(`✓ ${baseName}-mobile.mp4 -> ${mobMb}MB`);
}

// Generate 1200x630 designed OG image (hero still + maroon scrim + logo + tagline)
const heroStill = path.join(OUT_DIR, 'herovideo-poster.jpg');
const logoPath = path.join(OUT_DIR, 'logo.png');
const ogOutPath = path.join(OUT_DIR, 'og-image.jpg');

const bgBuffer = await sharp(heroStill)
  .resize(1200, 630, { fit: 'cover', position: 'center' })
  .modulate({ brightness: 0.62, saturation: 0.9 })
  .toBuffer();

const logoBadge = await sharp(logoPath)
  .flatten({ background: { r: 247, g: 240, b: 230 } })
  .resize(136, 136, { fit: 'contain', background: { r: 247, g: 240, b: 230, alpha: 1 } })
  .extend({
    top: 12,
    bottom: 12,
    left: 12,
    right: 12,
    background: { r: 247, g: 240, b: 230, alpha: 1 },
  })
  .png()
  .toBuffer();

const svgOverlay = Buffer.from(`
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="maroonScrim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#4D192B" stop-opacity="0.92"/>
      <stop offset="62%" stop-color="#1F1218" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#1F1218" stop-opacity="0.38"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#maroonScrim)"/>
  <rect x="64" y="64" width="1072" height="502" rx="18" fill="none" stroke="#C49A59" stroke-opacity="0.5" stroke-width="1.5"/>
  <text x="110" y="340" font-family="Georgia, serif" font-size="52" fill="#F7F0E6" font-weight="400">
    A little of this. A little of that.
  </text>
  <text x="110" y="405" font-family="Georgia, serif" font-size="54" fill="#F2C9D0" font-style="italic">
    A lot of Glimmer.
  </text>
  <text x="110" y="480" font-family="Arial, sans-serif" font-size="22" fill="#E9DCC9" letter-spacing="3">
    GLIMMER COFFEE BAR · KOREGAON PARK ANNEXE, PUNE · @GLIMMERPUNE
  </text>
</svg>
`);

await sharp(bgBuffer)
  .composite([
    { input: svgOverlay, top: 0, left: 0 },
    { input: logoBadge, top: 100, left: 110 },
  ])
  .jpeg({ quality: 88 })
  .toFile(ogOutPath);

console.log('✓ og-image.jpg (1200x630) generated');
