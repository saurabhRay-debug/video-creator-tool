// One-command setup for a team laptop (macOS or Windows): `npm run setup`.
// Checks the tools, installs the npm packages (puppeteer downloads its own Chrome),
// creates .env from env.example if it is missing, then downloads the skill library.
//   npm run setup -- --no-skills     skip the skill library (~7.5 GB for the default set)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const WIN = process.platform === 'win32';
const run = (cmd, a, opts = {}) => spawnSync(cmd, a, { cwd: ROOT, stdio: 'inherit', shell: WIN, ...opts });
const has = (cmd, a = ['-version']) => spawnSync(cmd, a, { shell: WIN, stdio: 'ignore' }).status === 0;

let ok = true;
const need = (good, name, fix) => { console.log(`${good ? '✓' : '✗'} ${name}${good ? '' : `  → ${fix}`}`); if (!good) ok = false; };

console.log('Checking tools…');
need(+process.versions.node.split('.')[0] >= 22, `Node ${process.versions.node} (need 22+)`, WIN ? 'winget install OpenJS.NodeJS.LTS' : 'brew install node');
need(has('ffmpeg') && has('ffprobe'), 'ffmpeg + ffprobe', WIN ? 'winget install Gyan.FFmpeg' : 'brew install ffmpeg');
need(has('git', ['--version']), 'git', WIN ? 'winget install Git.Git' : 'xcode-select --install');
if (!ok) { console.log('\nInstall the missing tools, reopen the terminal, then run `npm run setup` again.'); process.exit(1); }

console.log('\nInstalling npm packages (puppeteer + its Chrome, three)…');
if (run('npm', ['ci']).status !== 0) { console.log('npm ci failed. See SETUP.md section 10.'); process.exit(1); }

const env = path.join(ROOT, '.env');
if (!fs.existsSync(env)) {
  fs.copyFileSync(path.join(ROOT, 'env.example'), env);
  console.log('\nCreated .env from env.example. Open it and paste your own ElevenLabs key (never share it).');
} else console.log('\n.env already exists, left as it is.');

if (!process.argv.includes('--no-skills')) {
  console.log('\nDownloading the skill library (safe repos with an open licence)…');
  run('node', ['scripts/skills_fetch.mjs']);
}
console.log('\nSetup done. Next: open the folder in VS Code / Cursor, run `claude`, and read CLAUDE.md.');
