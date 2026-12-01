/**
 * @file run-electron.cjs
 * @description Electron runner that ensures ELECTRON_RUN_AS_NODE is stripped from the environment.
 */

const { spawn } = require('child_process');
const path = require('path');
const electronPath = require('electron');

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const args = ['.', ...process.argv.slice(2)];
const child = spawn(electronPath, args, {
  env,
  stdio: 'inherit',
  cwd: path.resolve(__dirname, '..')
});

child.on('exit', (code) => {
  process.exit(code || 0);
});
