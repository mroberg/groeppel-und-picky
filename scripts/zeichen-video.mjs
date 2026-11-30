// Exportiert die Zeichen-Animation als MP4 mit Ton (1080 × 1080, 30 fps).
// Vorher: npm run build && npx astro preview   Dann: node scripts/zeichen-video.mjs [ausgabe.mp4]
import { chromium } from 'playwright';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const ziel = process.argv[2] || 'groeppel-zeichnen.mp4';
const FPS = 30;
const tmp = mkdtempSync(join(tmpdir(), 'gz-'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
await page.goto('http://localhost:4321/zeichnen/');
await page.waitForFunction(() => window.bereit === true);
const dauer = await page.evaluate(() => window.dauer);
const frames = Math.ceil((dauer + 0.4) * FPS);
for (let i = 0; i < frames; i++) {
  const url = await page.evaluate(t => { window.bildBei(t); return document.getElementById('c').toDataURL('image/png') }, i / FPS - 0.05);
  writeFileSync(join(tmp, `f${String(i).padStart(4, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
}
writeFileSync(join(tmp, 'ton.wav'), Buffer.from(await page.evaluate(() => window.tonWav()), 'base64'));
await browser.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(tmp, 'f%04d.png'), '-i', join(tmp, 'ton.wav'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-af', 'loudnorm=I=-16:TP=-1.5', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', ziel]);
rmSync(tmp, { recursive: true });
console.log(`${ziel}: ${frames} Bilder, ${dauer.toFixed(1)} s`);
