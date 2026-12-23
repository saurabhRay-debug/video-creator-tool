// Opens the "flow-active" Chrome profile (outside the repo) with a debug port,
// so the owner logs in by hand once and scripts/flow/*.mjs can drive the same window.
import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import http from 'http';

const PORT = +(process.env.FLOW_PORT || 9333);
const PROFILE = path.join(os.homedir(), process.env.FLOW_PROFILE || '.flow-active');   // owner 2026-12-03: 2nd clean Chrome = FLOW_PORT=9334 FLOW_PROFILE=.flow-aryavayu
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL = 'https://labs.google/fx/tools/flow';

const up = () => new Promise(r => http.get(`http://127.0.0.1:${PORT}/json/version`, res => r(res.statusCode === 200)).on('error', () => r(false)));

if (await up()) { console.log(`flow-active Chrome already open on port ${PORT}`); process.exit(0); }
spawn(CHROME, [`--user-data-dir=${PROFILE}`, `--remote-debugging-port=${PORT}`, '--no-first-run', '--no-default-browser-check',
  // keep working when the window is covered or minimised (macOS marks it hidden and drops input otherwise)
  '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-features=CalculateNativeWinOcclusion', URL],
  { detached: true, stdio: 'ignore' }).unref();
for (let i = 0; i < 30 && !(await up()); i++) await new Promise(r => setTimeout(r, 500));
console.log((await up()) ? `opened flow-active Chrome (profile ${PROFILE}, port ${PORT})` : 'Chrome did not start');
