// Puts the hook into the settings of an agent program, and takes it out again.
//
//   init <agent>          for you, in every project. A copy of this program goes to ~/.qat/said/program
//   init <agent> --here   for everybody who works in this project. Uses npx, so the file can be committed
//
// Other settings in the file stay as they are. If the file cannot be read, nothing is written.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { qatHome } from './keys.mjs';
import { VERSION } from './session.mjs';
import { inks, wrap } from './show.mjs';

const PACKAGE = fileURLToPath(new URL('..', import.meta.url));

/** Claude Code, Codex and Gemini CLI: groups of handlers per event. */
const grouped = (events, seconds, unit) => ({
  put(settings, command, more = []) {
    settings.hooks ??= {};
    for (const event of [...events, ...more]) {
      const handler = { type: 'command', command, timeout: (seconds[event] ?? seconds.other) * unit };
      settings.hooks[event] = [...(settings.hooks[event] ?? []), { hooks: [handler] }];
    }
  },
  take(settings) {
    let taken = 0;
    for (const [event, groups] of Object.entries(settings.hooks ?? {})) {
      if (!Array.isArray(groups)) continue;
      const kept = groups
        .map((group) => ({ ...group, hooks: (group.hooks ?? []).filter((handler) => !isOurs(handler.command)) }))
        .filter((group, index) => group.hooks.length || !groups[index].hooks?.length);
      taken += groups.length - kept.length;
      if (kept.length) settings.hooks[event] = kept;
      else delete settings.hooks[event];
    }
    if (settings.hooks && !Object.keys(settings.hooks).length) delete settings.hooks;
    return taken;
  },
  events,
});

/** Cursor: one flat list of commands per event. */
const flat = (events) => ({
  put(settings, command) {
    settings.version ??= 1;
    settings.hooks ??= {};
    for (const event of events) settings.hooks[event] = [...(settings.hooks[event] ?? []), { command, timeout: 60 }];
  },
  take(settings) {
    let taken = 0;
    for (const [event, handlers] of Object.entries(settings.hooks ?? {})) {
      if (!Array.isArray(handlers)) continue;
      const kept = handlers.filter((handler) => !isOurs(handler.command));
      taken += handlers.length - kept.length;
      if (kept.length) settings.hooks[event] = kept;
      else delete settings.hooks[event];
    }
    return taken;
  },
  events,
});

const isOurs = (command) => /qat-proof\S*"? hook (claude|codex|gemini|cursor)\b/.test(command ?? '');

export const AGENTS = {
  claude: {
    name: 'Claude Code',
    file: (base) => path.join(base, '.claude', 'settings.json'),
    ...grouped(['SessionStart', 'UserPromptSubmit', 'Stop', 'SessionEnd'], { other: 60, UserPromptSubmit: 30, SessionEnd: 20, PermissionRequest: 360 }, 1),
    sign: ['PermissionRequest'],
  },
  codex: {
    name: 'Codex',
    file: (base, here) => path.join(here ? path.join(base, '.codex') : process.env.CODEX_HOME || path.join(base, '.codex'), 'hooks.json'),
    ...grouped(['SessionStart', 'UserPromptSubmit', 'Stop', 'SessionEnd'], { other: 60, SessionEnd: 3 }, 1),
    after: 'Codex runs a new hook only when you trust it: start codex, type /hooks, and trust the four of qat-proof.',
  },
  gemini: {
    name: 'Gemini CLI',
    file: (base) => path.join(base, '.gemini', 'settings.json'),
    ...grouped(['SessionStart', 'BeforeAgent', 'AfterAgent', 'SessionEnd'], { other: 60 }, 1000),
  },
  cursor: {
    name: 'Cursor',
    file: (base) => path.join(base, '.cursor', 'hooks.json'),
    ...flat(['sessionStart', 'beforeSubmitPrompt', 'afterAgentResponse', 'stop', 'sessionEnd']),
    alwaysAsk: true,
    after: 'Cursor does not show what a hook says. So the agent is asked to complete its own report, and you read it in the chat.',
  },
};

function agentCalled(name) {
  const agent = AGENTS[name];
  if (!agent) throw new Error(`which agent? One of: ${Object.keys(AGENTS).join(', ')}`);
  return agent;
}

function readSettings(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return { settings: {}, indent: 2, fresh: true };
    throw error;
  }
  if (!text.trim()) return { settings: {}, indent: 2 };
  try {
    return { settings: JSON.parse(text.replace(/^\uFEFF/, '')), indent: /^[{[]\r?\n([ \t]+)/.exec(text)?.[1] ?? 2 };
  } catch {
    throw new Error(`${file} is not plain JSON (comments?). Nothing was written.`);
  }
}

function writeSettings(file, { settings, indent }) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const target = fs.existsSync(file) ? fs.realpathSync(file) : file; // dotfiles are often links
  const aside = `${target}.qat.tmp`;
  fs.writeFileSync(aside, `${JSON.stringify(settings, null, indent)}\n`, { mode: fs.existsSync(target) ? fs.statSync(target).mode : 0o600 });
  fs.renameSync(aside, target);
}

/** The program must not depend on the cache of npx, which npm may empty at any time. */
function copyProgram() {
  const target = path.join(qatHome(), 'said', 'program', 'qat-proof');
  if (path.resolve(target) === path.resolve(PACKAGE)) return target;
  fs.rmSync(target, { recursive: true, force: true });
  fs.mkdirSync(target, { recursive: true, mode: 0o700 });
  for (const part of ['bin', 'lib', 'demo', 'wasm', 'package.json', 'LICENSE']) {
    fs.cpSync(path.join(PACKAGE, part), path.join(target, part), { recursive: true });
  }
  return target;
}

const tilde = (file) => (file.startsWith(os.homedir() + path.sep) ? `~${file.slice(os.homedir().length)}` : file);

export function init(name, flags, out = process.stdout) {
  const agent = agentCalled(name);
  const file = agent.file(flags.here ? process.cwd() : os.homedir(), flags.here);
  const state = readSettings(file);
  agent.take(state.settings);
  let program = null;
  let command = `npx -y qat-proof@${VERSION} hook ${name}`;
  if (!flags.here) {
    program = copyProgram();
    command = `node "${path.join(program, 'bin', 'qat-proof.mjs').replaceAll('\\', '/')}" hook ${name}`;
  }
  const ask = flags.ask || agent.alwaysAsk;
  if (ask) command += ' --ask';
  if (flags.every) command += ' --every';
  if (flags.sign && !agent.sign) throw new Error(`${agent.name} cannot hand a permission to us yet. --sign works with Claude Code.`);
  agent.put(state.settings, command, flags.sign ? agent.sign : []);
  writeSettings(file, state);

  const ink = inks(out);
  const say = (label, text) => out.write(`  ${ink.quiet(label.padEnd(8))}  ${wrap(text, ' '.repeat(12))}\n`);
  const where = flags.here ? 'in this project' : 'in every project';
  out.write('\n');
  say('done', ask
    ? `${agent.name} is asked to complete its report when something is missing, ${where}.`
    : `${agent.name} tells you after every answer what it left out, ${where}.`);
  if (flags.sign) say('sign', 'When it needs a permission, a page opens and you answer with your finger, your face or your PIN. A no stops at once, signed or not. A yes counts only signed.');
  if (agent.after) say('first', agent.after);
  say('wrote', tilde(file));
  if (program) say('program', tilde(program));
  say('pages', tilde(path.join(qatHome(), 'said', 'records')));
  if (!ask) say('or', `npx qat-proof init ${name} --ask   has the agent complete its own report`);
  say('undo', `npx qat-proof undo ${name}${flags.here ? ' --here' : ''}`);
  out.write('\n');
  return 0;
}

export function undo(name, flags, out = process.stdout) {
  const agent = agentCalled(name);
  const file = agent.file(flags.here ? process.cwd() : os.homedir(), flags.here);
  const state = readSettings(file);
  const taken = agent.take(state.settings);
  if (taken) writeSettings(file, state);
  out.write(`\n  ${taken ? `Taken out of ${tilde(file)}. Your records stay in ${tilde(path.join(qatHome(), 'said', 'records'))}.` : `There was nothing of ours in ${tilde(file)}.`}\n\n`);
  return 0;
}
