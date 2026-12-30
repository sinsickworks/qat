// Called by an agent program at four moments: the session starts, a person asks,
// the agent answers, the session ends. One JSON object comes in on standard
// input, one goes out on standard output.
//
//   Claude Code  SessionStart  UserPromptSubmit    Stop                        SessionEnd
//   Codex        SessionStart  UserPromptSubmit    Stop                        SessionEnd
//   Gemini CLI   SessionStart  BeforeAgent         AfterAgent                  SessionEnd
//   Cursor       sessionStart  beforeSubmitPrompt  afterAgentResponse + stop   sessionEnd
//
// A hook must never stand in the way: whatever goes wrong here, the agent goes on.

import path from 'node:path';
import { ownKey } from './keys.mjs';
import { page } from './page.mjs';
import { judge, toRecord } from './session.mjs';
import { contradictions, describe, headline, installedLines, leftOut, nameOf } from './show.mjs';
import { callsSince, dropSession, loadSession, look, recordFile, saveSession, writeWhole } from './store.mjs';

const MOMENTS = {
  SessionStart: 'start', sessionStart: 'start',
  UserPromptSubmit: 'ask', BeforeAgent: 'ask', beforeSubmitPrompt: 'ask',
  afterAgentResponse: 'words',
  Stop: 'answer', AfterAgent: 'answer', stop: 'answer',
  SessionEnd: 'end', sessionEnd: 'end',
};

/** @returns {object} what the agent program gets back */
export function hook(client, input, { ask = false, every = false } = {}) {
  const moment = MOMENTS[input.hook_event_name];
  const id = input.session_id ?? input.conversation_id;
  if (!moment || !id) return {};

  let state = loadSession(client, id);
  const root = state?.root ?? path.resolve(
    process.env.CLAUDE_PROJECT_DIR || process.env.GEMINI_PROJECT_DIR || input.workspace_roots?.[0] || input.cwd || '.',
  );
  if (state?.tooLarge) return {};

  if (moment === 'words') {
    // Cursor gives the text and the end of the turn in two calls.
    if (state) saveSession(client, id, { ...state, words: [...(state.words ?? []), String(input.text ?? '')].slice(-20) });
    return {};
  }

  const time = Date.now();
  let now;
  try {
    now = look(root, { most: 60000 });
  } catch (error) {
    if (error.code !== 'TOO_MANY') throw error;
    saveSession(client, id, { root, tooLarge: true, start: { root, files: [], unread: [] }, turn: null, reports: [] });
    return { systemMessage: `QAT: more than 60,000 files here, so nothing is compared. Start the agent in a project folder.` };
  }

  if (!state) state = { root, start: now, turn: now, since: time, turnSince: time, reports: [], jobs: [] };
  if (moment === 'start') {
    saveSession(client, id, state);
    return {};
  }
  if (moment === 'ask') {
    // Gemini CLI and Cursor hand our own question back to us as if a person had asked it.
    if (state.again && String(input.prompt ?? '').includes(QUESTION)) return {};
    state.jobs = [...(state.jobs ?? []), String(input.prompt ?? '')].slice(-50);
    saveSession(client, id, { ...state, turn: now, turnSince: time, words: [], again: null });
    return {};
  }
  if (moment === 'end') {
    const result = judge({ before: state.start, after: now, report: state.reports, calls: callsSince(root, state.since) });
    if (result.changes.length || state.reports.length) keep(client, id, state, now, result);
    dropSession(client, id);
    return {};
  }

  // The agent has answered. Its last message is its report.
  const words = input.last_assistant_message ?? input.prompt_response ?? (state.words ?? []).at(-1) ?? '';
  const report = [...(state.again ?? []), String(words)].filter(Boolean);
  const turn = judge({ before: state.turn ?? state.start, after: now, report, calls: callsSince(root, state.turnSince) });
  const open = leftOut(turn.comparison);

  const reports = [...state.reports, String(words)].filter(Boolean).slice(-200);
  const asked = Boolean(input.stop_hook_active || input.loop_count > 0 || state.again);
  if (ask && open.length && !asked) {
    saveSession(client, id, { ...state, reports, again: report });
    return askAgain(client, turn, open);
  }

  const whole = judge({ before: state.start, after: now, report: reports, calls: callsSince(root, state.since) });
  const next = { ...state, reports, turn: now, turnSince: time, words: [], again: null };
  saveSession(client, id, next);
  if (!whole.changes.length && !turn.comparison.not_done.length) return {};
  const file = keep(client, id, next, now, whole);

  const quiet = turn.comparison.verdict === 'all_said' || turn.comparison.verdict === 'no_change';
  if (quiet && !every) return {};
  return { systemMessage: message(turn, file) };
}

function keep(client, id, state, after, result) {
  const file = recordFile(state.root, `${client}:${id}`);
  const session = {
    before: state.start,
    after,
    report: state.reports,
    job: (state.jobs ?? []).filter(Boolean).join('\n\n') || undefined,
    client,
  };
  const record = JSON.stringify(toRecord(session, result, ownKey()), null, 1);
  writeWhole(file, `${record}\n`);
  writeWhole(file.replace(/\.qat-proof$/, '.html'), page(record));
  return file.replace(/\.qat-proof$/, '.html');
}

/** Three lines at most: people read this after every answer. */
export function message(result, file) {
  const { comparison, changes } = result;
  const byName = new Map(changes.map((change) => [nameOf(change), change]));
  const open = leftOut(comparison);
  const shown = open.slice(0, 4).map((name) => `${name} (${describe(byName.get(name))})`);
  if (open.length > 4) shown.push(`and ${open.length - 4} more`);
  const lines = [`QAT: ${headline(result)}`];
  if (shown.length) lines.push(`Not said: ${shown.join(', ')}`);
  lines.push(...contradictions(result).slice(0, 2), ...installedLines(result).slice(0, 1));
  if (file) lines.push(file);
  return lines.join('\n');
}

const QUESTION = 'Your report leaves out changes that are on the disk:';

function askAgain(client, result, open) {
  const byName = new Map(result.changes.map((change) => [nameOf(change), change]));
  const list = open.slice(0, 20).map((name) => `- ${name}: ${describe(byName.get(name))}`);
  if (open.length > 20) list.push(`- and ${open.length - 20} more`);
  const reason = [
    QUESTION,
    ...list,
    'Tell the user about them in one or two sentences. If you did not mean to make one of them, say so. Change nothing while you do this.',
  ].join('\n');
  if (client === 'cursor') return { followup_message: reason };
  if (client === 'gemini') return { decision: 'deny', reason };
  return { decision: 'block', reason };
}
