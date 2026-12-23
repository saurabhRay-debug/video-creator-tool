// Downloads the third-party video skills listed in skills/_manifest.json into skills/<owner>__<repo>.
// Shallow clone of the latest commit, .git removed, nothing installed or run.
//
//   node scripts/skills_fetch.mjs                  safe repos with an open licence (default)
//   node scripts/skills_fetch.mjs --all            every repo in the manifest, caution and no-licence too
//   node scripts/skills_fetch.mjs --kind explainer only one category (general, promo, explainer, editing,
//                                                  shorts, avatar, story, motion, script, music, extra)
//   node scripts/skills_fetch.mjs --list           show what would be downloaded, download nothing
//   --max-mb 500   skip repos that came out bigger than this (default 500)
//   --min-free 8   stop when the disk has less than this many GB free (default 8)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const DIR = path.join(ROOT, 'skills');
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const ALL = flag('--all'), LIST = flag('--list');
const KIND = opt('--kind', null), MAX_MB = +opt('--max-mb', 500), MIN_FREE = +opt('--min-free', 8);
const OPEN = /^(MIT|Apache|BSD|ISC|MPL|Unlicense|CC0)/i;

const git = spawnSync('git', ['--version']);
if (git.status !== 0) { console.error('git is not installed. Install it first (macOS: xcode-select --install, Windows: winget install Git.Git).'); process.exit(1); }

const manifest = JSON.parse(fs.readFileSync(path.join(DIR, '_manifest.json'), 'utf8'));
const want = manifest.filter((r) =>
  r.status === 'ok' &&
  (!KIND || r.kind === KIND) &&
  (ALL || (r.security_grade !== 'caution' && OPEN.test(r.license || ''))));

const freeGB = () => { const s = fs.statfsSync(DIR); return (s.bavail * s.bsize) / 2 ** 30; };
const sizeMB = (d) => {
  let t = 0;
  for (const e of fs.readdirSync(d, { withFileTypes: true, recursive: true }))
    if (e.isFile()) t += fs.statSync(path.join(e.parentPath ?? e.path, e.name)).size;
  return t / 2 ** 20;
};

console.log(`${want.length} of ${manifest.length} repos selected${ALL ? ' (--all)' : ' (safe + open licence)'}${KIND ? `, kind ${KIND}` : ''}.`);
if (LIST) { for (const r of want) console.log(`  ${r.kind.padEnd(9)} ${r.repo_full_name}  (${r.license || 'none'})`); process.exit(0); }

const env = { ...process.env, GIT_LFS_SKIP_SMUDGE: '1', GIT_TERMINAL_PROMPT: '0' };
const tally = { new: 0, had: 0, failed: 0, big: 0 };
for (const [i, r] of want.entries()) {
  const d = path.join(DIR, r.repo_full_name.replace('/', '__'));
  if (fs.existsSync(d)) { tally.had++; continue; }
  if (freeGB() < MIN_FREE) { console.log(`Stopped: less than ${MIN_FREE} GB free. Run again after freeing space.`); break; }
  const res = spawnSync('git', ['clone', '-q', '--depth', '1', '--no-recurse-submodules', `https://github.com/${r.repo_full_name}.git`, d], { env, timeout: 300000 });
  if (res.status !== 0) { fs.rmSync(d, { recursive: true, force: true }); tally.failed++; console.log(`  fail  ${r.repo_full_name}`); continue; }
  fs.rmSync(path.join(d, '.git'), { recursive: true, force: true });
  const mb = sizeMB(d);
  if (mb > MAX_MB) { fs.rmSync(d, { recursive: true, force: true }); tally.big++; console.log(`  big   ${r.repo_full_name} (${mb.toFixed(0)} MB, skipped)`); continue; }
  tally.new++;
  console.log(`  [${i + 1}/${want.length}] ${r.repo_full_name} (${mb.toFixed(1)} MB)`);
}
console.log(`Done: ${tally.new} new, ${tally.had} already here, ${tally.big} too big, ${tally.failed} failed. Read skills/INDEX.md.`);
