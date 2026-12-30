// Starts a program by name on every system. On Windows most agents are `.cmd`
// files, which only cmd.exe can start, and cmd.exe has its own quoting rules.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export function start(command, args, options) {
  if (process.platform !== 'win32') return spawn(command, args, options);
  const file = find(command) ?? command;
  if (!/\.(cmd|bat)$/i.test(file)) return spawn(file, args, options);
  const line = [`"${file}"`, ...args.map(forCmd)].join(' ');
  return spawn(process.env.ComSpec ?? 'cmd.exe', ['/d', '/s', '/c', `"${line}"`], { ...options, windowsVerbatimArguments: true });
}

function find(command) {
  const endings = path.extname(command) ? [''] : (process.env.PATHEXT ?? '.COM;.EXE;.BAT;.CMD').split(';');
  const folders = /[\\/]/.test(command) ? [''] : ['.', ...(process.env.PATH ?? '').split(';')];
  for (const folder of folders) {
    for (const ending of endings) {
      const file = path.join(folder, command + ending);
      if (fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return file;
    }
  }
  return null;
}

/** First the quoting every Windows program expects, then a caret before what cmd.exe would read itself. Twice: a `.cmd` reads its line again. */
function forCmd(arg) {
  const quoted = `"${arg.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\*)$/, '$1$1')}"`;
  const careful = (text) => text.replace(/[()\][%!^"`<>&|;, *?]/g, '^$&');
  return careful(careful(quoted));
}
