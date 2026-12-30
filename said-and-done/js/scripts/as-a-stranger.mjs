// Not a unit test. Serves the packed package on this computer and runs the one
// line twice with an empty npm cache: what a stranger sees, and how long it takes.
//   node scripts/as-a-stranger.mjs <path to the .tgz>

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const file = process.argv[2];
if (file) {
  const server = http.createServer((_request, response) => response.end(fs.readFileSync(file)));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = `http://127.0.0.1:${server.address().port}/qat-proof.tgz`;
  const room = fs.mkdtempSync(path.join(os.tmpdir(), 'stranger-'));
  const env = { ...process.env, npm_config_cache: path.join(room, 'cache'), npm_config_update_notifier: 'false', FORCE_COLOR: '0' };
  let failed = false;
  for (const turn of ['first run, nothing cached', 'second run']) {
    const started = performance.now();
    const code = await new Promise((resolve) => {
      const child = spawn(`npx -y ${address}`, { cwd: room, env, shell: true, stdio: 'inherit' });
      child.on('close', resolve);
    });
    console.log(`${turn}: ${((performance.now() - started) / 1000).toFixed(1)} s, exit ${code}\n`);
    failed ||= code !== 0;
  }
  server.close();
  process.exitCode = failed ? 1 : 0;
}
