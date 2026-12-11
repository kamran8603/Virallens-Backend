import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const backend = fileURLToPath(new URL('../', import.meta.url));
const frontend = process.argv[2]
  ? resolve(process.argv[2])
  : resolve(backend, '../virallens-frontend-auth/virallens-frontend');

const backendEntry = join(backend, 'dist/app.js');
const frontendEntry = join(frontend, 'node_modules/next/dist/bin/next');
const requiredFiles = [backendEntry, frontendEntry, join(frontend, '.next/BUILD_ID')];

function checkPort(port) {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once('error', error => reject(new Error('Port ' + port + ' is unavailable (' + error.code + ').')));
    probe.listen(port, () => probe.close(error => error ? reject(error) : resolve()));
  });
}

const children = new Set();
let stopping = false;

function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill();
}

function launch(name, cwd, args, env = process.env) {
  const child = spawn(process.execPath, args, { cwd, env, stdio: 'inherit' });
  children.add(child);
  child.once('error', error => {
    console.error(name + ' could not start:', error.message);
    stop(1);
  });
  child.once('exit', (code, signal) => {
    children.delete(child);
    if (stopping) return;
    console.error(name + ' stopped (' + (signal ?? 'exit ' + code) + ').');
    stop(code || 1);
  });
}

try {
  const missing = requiredFiles.find(path => !existsSync(path));
  if (missing) throw new Error('Missing ' + missing + '. Run npm ci and npm run build in both projects first.');
  await Promise.all([checkPort(3000), checkPort(3001)]);
  process.once('SIGINT', () => stop(0));
  process.once('SIGTERM', () => stop(0));
  console.log('Starting Express on port 3000 and Next.js on port 3001.');
  launch('Express', backend, [backendEntry], { ...process.env, PORT: '3000', NODE_ENV: 'development' });
  launch('Next.js', frontend, [frontendEntry, 'start', '--port', '3001']);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
