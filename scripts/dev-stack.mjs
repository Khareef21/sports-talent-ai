import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const serverDir = path.join(rootDir, 'server');

function canBindPort(port) {
  return new Promise((resolve) => {
    const tester = net.createServer();
    tester.once('error', () => resolve(false));
    tester.once('listening', () => {
      tester.close(() => resolve(true));
    });
    tester.listen(port, '0.0.0.0');
  });
}

function isSportsTalentApi(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${port}/api/health`, { timeout: 1000 }, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        resolve(res.statusCode === 200 && body.includes('Sports Talent AI API'));
      });
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function resolveBackendPort() {
  const candidates = [8001, 8002, 8003, 8004, 8005];
  for (const port of candidates) {
    if (await canBindPort(port)) {
      return { port, alreadyRunning: false };
    }
    if (await isSportsTalentApi(port)) {
      return { port, alreadyRunning: true };
    }
  }
  return { port: 8001, alreadyRunning: false };
}

function findUvicornCommand() {
  const candidates = [
    path.join(serverDir, 'venv', 'bin', 'uvicorn'),
    path.join(serverDir, 'venv', 'Scripts', 'uvicorn.exe'),
  ];
  for (const binPath of candidates) {
    if (fs.existsSync(binPath)) {
      return binPath;
    }
  }
  const probe = spawnSync('uvicorn', ['--version'], { stdio: 'ignore' });
  if (probe.status === 0) {
    return 'uvicorn';
  }
  return null;
}

async function waitForBackend(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isSportsTalentApi(port)) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return false;
}

async function main() {
  const { port: backendPort, alreadyRunning } = await resolveBackendPort();
  const children = [];

  const shutdown = (signal = 'SIGTERM') => {
    for (const child of children) {
      if (!child.killed) {
        try {
          child.kill(signal);
        } catch {
          // Ignore errors when child already exited
        }
      }
    }
  };

  process.on('SIGINT', () => {
    shutdown('SIGINT');
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    shutdown('SIGTERM');
    process.exit(0);
  });

  if (!alreadyRunning) {
    const uvicornBin = findUvicornCommand();
    if (uvicornBin) {
      const backend = spawn(
        uvicornBin,
        ['app.main:app', '--host', '127.0.0.1', '--port', String(backendPort)],
        {
          cwd: serverDir,
          stdio: 'inherit',
          env: { ...process.env },
        }
      );
      backend.on('error', (err) => {
        console.error(`[backend] Failed to start uvicorn (${uvicornBin}): ${err.message}`);
      });
      children.push(backend);
      await waitForBackend(backendPort);
    } else {
      console.warn('[backend] uvicorn not found; starting frontend only.');
    }
  }

  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const frontend = spawn(npmCmd, ['run', 'dev', '--workspace=client'], {
    cwd: rootDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      API_SERVER_ORIGIN: process.env.API_SERVER_ORIGIN || `http://127.0.0.1:${backendPort}`,
    },
  });
  children.push(frontend);

  frontend.on('exit', (code) => {
    shutdown('SIGTERM');
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
