import fs from 'node:fs';
import path from 'node:path';
import { me } from './ask.mjs';
import { demo } from './demo.mjs';
import { hook, permission } from './hook.mjs';
import { init, undo } from './init.mjs';
import { between, serve } from './mcp.mjs';
import { page } from './page.mjs';
import { inWords, tally } from './person.mjs';
import { contradictions, headline, inks, quote, table, wrap } from './show.mjs';
import { print, readRecord, run } from './run.mjs';
import { VERSION, partsOf, verify } from './session.mjs';
import { whoSaidNo } from './who.mjs';

const HELP = `
  QAT: what your agent changed and did not say.

    npx qat-proof                          ten seconds, no agent needed
    npx qat-proof -- <command>             run an agent here, then compare
    npx qat-proof init <agent>             compare after every answer, from now on
                                           claude, codex, gemini or cursor
    npx qat-proof undo <agent>             take it out again
    npx qat-proof who                      how often your logs say that you refused,
                                           and whether it was you (Claude Code)
    npx qat-proof mcp                      an MCP server with one tool, check_report
    npx qat-proof mcp -- <server>          stand before an MCP server and note its calls
    npx qat-proof verify <file>            check a record, offline
    npx qat-proof show <file>              read a record, with --html <file> as a page

  With --
    --strict          exit with 3 when a change was not said
    --out <file>      where the record goes (else ~/.qat/said/records)
    --json            the result as JSON, on standard error
    --look <folder>   also read a folder that is only listed, such as node_modules
    --skip <folder>   leave a folder out

  With init
    --here            for this project and everybody in it, not for you everywhere
    --ask             when something is missing, the agent is asked to say it
    --sign            when it needs a permission, you are asked on a page and
                      sign with your finger, your face or your PIN (Claude Code)
    --every           also speak when everything was said

  With verify
    --key <hex>       the public key you expect. Without it you only learn
                      that nothing was changed after signing.
    --person <file>   whose signature counts as an answer of a person: a file
                      like ~/.qat/person.json, received from that person
    --json            the result as JSON

  Rules, limits, source: https://github.com/Yousofalali/qat
`;

/** Options before "--" are ours, the rest is the command. */
function parse(args) {
  const cut = args.indexOf('--');
  const own = cut === -1 ? args : args.slice(0, cut);
  const parsed = { words: [], flags: {}, command: cut === -1 ? null : args.slice(cut + 1) };
  const withValue = new Set(['out', 'key', 'look', 'skip', 'job', 'html', 'name', 'folder', 'person']);
  for (let i = 0; i < own.length; i++) {
    const match = /^--([a-z-]+)(?:=(.*))?$/.exec(own[i]);
    if (!match) {
      parsed.words.push(own[i]);
      continue;
    }
    const [, name, inline] = match;
    if (!withValue.has(name)) parsed.flags[name] = true;
    else {
      const value = inline ?? own[++i];
      if (value === undefined) throw new Error(`--${name} needs a value`);
      if (name === 'look' || name === 'skip') (parsed.flags[name] ??= []).push(value.replace(/[\\/]+$/, ''));
      else parsed.flags[name] = value;
    }
  }
  return parsed;
}

export async function main(args) {
  if (args[0] === '-v' || args[0] === '--version') return void process.stdout.write(`${VERSION}\n`);
  if (args[0] === '-h' || args[0] === '--help' || args[0] === 'help') return void process.stdout.write(`${HELP}\n`);
  const { words, flags, command } = parse(args);
  if (words[0] === 'mcp') return command?.length ? between(command, flags) : serve(flags);
  if (command) {
    if (!command.length) throw new Error('nothing to run after --');
    return run(command, { ...flags, options: { look: flags.look, skip: flags.skip } });
  }
  switch (words[0]) {
    case undefined:
    case 'demo':
      return demo(flags);
    case 'verify':
      return check(words[1], flags);
    case 'show':
      return show(words[1], flags);
    case 'who':
      return whoSaidNo(flags);
    case 'init':
      return init(words[1], flags);
    case 'undo':
      return undo(words[1], flags);
    case 'hook':
      return answerHook(words[1], flags);
    default:
      throw new Error(`unknown word: ${words[0]}. Try: npx qat-proof --help`);
  }
}

/** Whose signature counts: the person you name, or the one of this computer. */
const known = ({ person }) => (person ? [JSON.parse(fs.readFileSync(person, 'utf8'))].flat() : [me()].filter(Boolean));

function check(file, flags) {
  if (!file) throw new Error('which file? npx qat-proof verify <file>');
  const result = verify(readRecord(file), flags.key, known(flags));
  if (flags.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return result.ok ? 0 : 1;
  }
  const ink = inks();
  const say = (label, text) => process.stdout.write(`  ${ink.quiet(label.padEnd(8))}  ${wrap(text, ' '.repeat(12))}\n`);
  process.stdout.write('\n');
  if (!result.ok) {
    say('refused', ink.ember(result.issues[0] ?? 'this is not a QAT record'));
    for (const issue of result.issues.slice(1, 6)) say('', issue);
    if (result.issues.length > 6) say('', `and ${result.issues.length - 6} more`);
    process.stdout.write('\n');
    return 1;
  }
  say('signed', `${result.entries} entries. Nothing was changed after signing.`);
  if (result.recomputed) say('compared', 'Again, from the record itself. Same answer.');
  if (result.decisions.length) {
    say('asked', tally(result.decisions));
    for (const { command, ...found } of result.decisions.slice(0, 12)) say('', `${command.length > 60 ? `${command.slice(0, 60)}…` : command}  ${found.by ? inWords(found) : ink.ember(inWords(found))}`);
  }
  if (result.pinned) say('key', 'The one you expected.');
  else say('key', `${result.key}. You did not say whose key you expect, so this shows an unbroken record, not who made it.`);
  process.stdout.write('\n');
  return 0;
}

/** Reads one JSON object, gives one back. A mistake of ours must not stop the agent: it goes to standard error, with code 0. */
async function answerHook(client, flags) {
  let answer = {};
  try {
    const input = JSON.parse(fs.readFileSync(0, 'utf8'));
    answer = input.hook_event_name === 'PermissionRequest' ? await permission(client, input) : hook(client, input, flags);
  } catch (error) {
    process.stderr.write(`qat-proof: ${error.message}\n`);
  }
  process.stdout.write(JSON.stringify(answer));
  return 0;
}

function show(file, flags) {
  if (!file) throw new Error('which file? npx qat-proof show <file>');
  const text = readRecord(file);
  const checked = verify(text);
  if (!checked.ok) {
    check(file, flags);
    return 1;
  }
  if (flags.html) {
    fs.writeFileSync(flags.html, page(text, known(flags)));
    process.stdout.write(`${path.resolve(flags.html)}\n`);
    return 0;
  }
  const parts = partsOf(JSON.parse(text));
  if (!parts) throw new Error('this is a valid QAT record of another kind. Open it at https://yousofalali.github.io/qat/verify-receipt.html');
  const { mentioned, ...comparison } = parts.comparison;
  const result = { comparison, changes: parts.changes, installed: [] };
  const ink = inks();
  const say = (label, line) => process.stdout.write(`  ${ink.quiet(label.padEnd(8))}  ${wrap(line, ' '.repeat(12))}\n`);
  process.stdout.write('\n');
  if (parts.start.job) say('job', quote(parts.start.job));
  say('says', parts.answers.length ? quote(parts.answers.at(-1), 1200) : 'nothing');
  print(result, null, process.stdout);
  return 0;
}
