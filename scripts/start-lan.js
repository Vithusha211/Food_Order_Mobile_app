const { spawn } = require('child_process');
const os = require('os');
const path = require('path');

function getLanIp() {
  const interfaces = os.networkInterfaces();

  for (const entries of Object.values(interfaces)) {
    for (const entry of entries ?? []) {
      if (entry.family === 'IPv4' && !entry.internal) {
        return entry.address;
      }
    }
  }

  return 'localhost';
}

const projectRoot = path.resolve(__dirname, '..');
const cliPath = path.join(projectRoot, 'node_modules', 'expo', 'bin', 'cli');
const host = getLanIp();

const env = {
  ...process.env,
  REACT_NATIVE_PACKAGER_HOSTNAME: host,
};

console.log(`Starting Expo on LAN at ${host}:8081`);
console.log(`Open in Expo Go: exp://${host}:8081`);

const child = spawn(
  process.execPath,
  [cliPath, 'start', '--host', 'lan', '--port', '8081'],
  { stdio: 'inherit', env, cwd: projectRoot }
);

child.on('exit', (code) => process.exit(code ?? 0));
