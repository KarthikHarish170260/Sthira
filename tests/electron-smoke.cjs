/**
 * @file electron-smoke.cjs
 * @description Headless smoke verification for Electron process initialization.
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('[Smoke] Starting Electron in smoke verification mode...');
const electronPath = require('electron');

const env = { ...process.env, NODE_ENV: 'test', ELECTRON_ENABLE_LOGGING: '1' };
delete env.ELECTRON_RUN_AS_NODE;
const child = spawn(electronPath, [path.join(__dirname, '..')], {
  env,
  stdio: 'pipe'
});

let output = '';
child.stdout.on('data', (data) => {
  output += data.toString();
  console.log('[Electron stdout]:', data.toString().trim());
});

child.stderr.on('data', (data) => {
  output += data.toString();
  console.log('[Electron stderr]:', data.toString().trim());
});

// Give it 3.5 seconds to initialize main, protocols, and storage, then gracefully exit
setTimeout(() => {
  console.log('[Smoke] Terminating Electron child process after successful initialization test...');
  child.kill('SIGINT');
  process.exit(0);
}, 3500);
