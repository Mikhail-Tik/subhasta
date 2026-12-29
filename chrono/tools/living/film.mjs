/* node tools/living/film.mjs <out.mp4|out.png> '<query>' [from to fps WxH cols] — the trial frame by frame at its real tempo: a film, or a sheet of frames */
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [out, query, from = '0', to = '15', fps = '30', size = '1280x720', cols = '8'] = process.argv.slice(2), [w, h] = size.split('x').map(Number), { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] }), p = await b.newPage({ viewport: { width: w, height: h } });
p.on('pageerror', (e) => console.log(String(e))); p.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 1500)); });
await p.goto(`http://127.0.0.1:${process.env.PORT ?? 5199}/tools/living/${process.env.PAGE ?? "trial.html"}?${query}`); await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 90000 }).catch(() => console.log('not ready'));
const n = Math.round((Number(to) - Number(from)) * Number(fps)) + (out.endsWith('.png') ? 1 : 0), sheet = out.endsWith('.png'), dir = mkdtempSync(join(tmpdir(), 'film-')), part = process.env.PART ? process.env.PART.split('/').map(Number) : [1, 1], a = Math.floor((n * (part[0] - 1)) / part[1]), z = Math.floor((n * part[0]) / part[1]);
const ff = sheet ? null : spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'medium', out], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = a; i < z; i++) { const t = Number(from) + i / Number(fps); await p.evaluate((x) => window.frame(x), t); if (sheet && process.env.STAMP !== '0') await p.evaluate((x) => { document.getElementById('labels').innerHTML = `<div style="position:fixed;left:8px;top:6px;font:600 ${Math.round(innerHeight / 18)}px system-ui;color:#fff;text-shadow:0 1px 3px #000">${x.toFixed(2)}</div>`; }, t); const s = await p.screenshot({ type: 'jpeg', quality: 94 }); if (sheet) writeFileSync(join(dir, `f${String(i).padStart(4, '0')}.jpg`), s); else if (!ff.stdin.write(s)) await new Promise((r) => ff.stdin.once('drain', r)); }
await b.close();
if (sheet) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-start_number', String(a), '-i', join(dir, 'f%04d.jpg'), '-vf', `tile=${cols}x${Math.ceil((z - a) / Number(cols))}`, '-frames:v', '1', out]); else { ff.stdin.end(); await new Promise((r) => ff.on('close', r)); }
console.log(out, z - a, 'frames');
