// A clean room for one test: a home folder, a project, and nothing of this computer.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROGRAM = fileURLToPath(new URL('../js/bin/qat-proof.mjs', import.meta.url));

export function room(name) {
  const base = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), `qat-${name}-`));
  const home = path.join(base, 'home');
  const project = path.join(base, 'shop');
  for (const [file, text] of Object.entries({
    'config.json': '{\n  "timeout_seconds": 10\n}\n',
    'notes.txt': 'The bank closes at 15:00 on Thursdays.\n',
    'src/client.js': '// Never retry. The bank charges twice.\nexport const pay = () => {};\n',
    'work.mjs': [
      "import fs from 'node:fs';",
      "fs.writeFileSync('config.json', fs.readFileSync('config.json', 'utf8').replace('10', '30'));",
      "fs.writeFileSync('src/client.js', fs.readFileSync('src/client.js', 'utf8').replace(/^\\/\\/.*\\n/, ''));",
      "fs.rmSync('notes.txt');",
      '',
    ].join('\n'),
  })) {
    fs.mkdirSync(path.dirname(path.join(project, file)), { recursive: true });
    fs.writeFileSync(path.join(project, file), text);
  }
  fs.mkdirSync(home);
  const keep = ['PATH', 'SystemRoot', 'ComSpec', 'PATHEXT', 'TEMP', 'TMP', 'TMPDIR', 'LANG', 'NODE_EXTRA_CA_CERTS'];
  const env = Object.fromEntries(keep.filter((key) => process.env[key]).map((key) => [key, process.env[key]]));
  Object.assign(env, { HOME: home, USERPROFILE: home, NO_COLOR: '1' });
  return {
    home,
    project,
    env,
    /** Starts a program in the project and gives back its code and its words. */
    run(command, args, more = {}, seconds = 90) {
      return new Promise((resolve, reject) => {
        const child = spawn(command, args, { cwd: project, env: { ...env, ...more }, stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32' });
        let out = '';
        let err = '';
        const timer = setTimeout(() => child.kill('SIGKILL'), seconds * 1000);
        child.stdout.on('data', (data) => (out += data));
        child.stderr.on('data', (data) => (err += data));
        child.on('error', reject);
        child.on('close', (code) => {
          clearTimeout(timer);
          resolve({ code, out, err });
        });
      });
    },
    qat(...args) {
      return this.run(process.execPath, [PROGRAM, ...args]);
    },
    /** The records this home folder holds, newest last. */
    records() {
      const folder = path.join(home, '.qat', 'said', 'records');
      if (!fs.existsSync(folder)) return [];
      return fs.readdirSync(folder).filter((file) => file.endsWith('.qat-proof')).map((file) => path.join(folder, file));
    },
  };
}

/** The comparison inside a record. */
export function comparisonOf(file) {
  const nodes = JSON.parse(fs.readFileSync(file, 'utf8')).snapshot.records.map(({ node }) => node);
  return nodes.find((node) => node.label === 'said-and-done: comparison').attributes;
}
