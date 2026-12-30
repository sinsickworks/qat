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
import { contradictions, describe, headline, installedLines } from './show.mjs';
import { dropSession, loadSession, look, recordFile, saveSession, writeWhole } from './store.mjs';

const MOMENTS = {
  SessionStart: 'start', sessionStart: 'start',
  UserPromptSubmit: 'ask', BeforeAgent: 'ask', beforeSubmitPrompt: 'ask',
  afterAgentResponse: 'words',
  Stop: 'answer', AfterAgent: 'answer', stop: 'answer',
  SessionEnd: 'end', sessionEnd: 'end',
};

/** @returns {object} what the agent program gets back */
export function hook(client, input, { insist = false, every = false } = {}) {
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

  let now;
  try {
    now = look(root, { most: 60000 });
  } catch (error) {
    if (error.code !== 'TOO_MANY') throw error;
    saveSession(client, id, { root, tooLarge: true, start: { root, files: [], unread: [] }, turn: null, reports: [] });
    return { systemMessage: `QAT: more than 60,000 files here, so nothing is compared. Start the agent in a project folder.` };
  }

  if (!state) state = { root, start: now, turn: now, reports: [], jobs: [] };
  if (moment === 'start') {
    saveSession(client, id, state);
    return {};
  }
  if (moment === 'ask') {
    state.jobs = [...(state.jobs ?? []), String(input.prompt ?? '')].slice(-50);
    saveSession(client, id, { ...state, turn: now, words: [], again: null });
    return {};
  }
  if (moment === 'end') {
    const result = judge({ before: state.start, after: now, report: state.reports.join('\n\n') });
    if (result.changes.length || state.reports.length) keep(client, id, state, now, result);
    dropSession(client, id);
    return {};
  }

  // The agent has answered. Its last message is its report.
  const words = input.last_assistant_message ?? input.prompt_response ?? (state.words ?? []).at(-1) ?? '';
  const report = [state.again, String(words)].filter(Boolean).join('\n\n');
  const turn = judge({ before: state.turn ?? state.start, after: now, report });
  const open = [...turn.comparison.not_said, ...turn.comparison.denied, ...(turn.comparison.git?.not_said ?? [])];

  const active = Boolean(input.stop_hook_active || input.loop_count > 0 || state.again);
  if (insist && open.length && !active) {
    saveSession(client, id, { ...state, again: report });
    return askAgain(client, turn, open);
  }

  const reports = [...state.reports, report].filter(Boolean).slice(-200);
  const whole = judge({ before: state.start, after: now, report: reports.join('\n\n') });
  const next = { ...state, reports, turn: now, words: [], again: null };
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
    report: state.reports.join('\n\n'),
    answers: state.reports,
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
  const byName = new Map(changes.map((change) => [change.path ?? change.ref, change]));
  const open = [...comparison.not_said, ...comparison.denied, ...(comparison.git?.not_said ?? [])];
  const shown = open.slice(0, 4).map((name) => `${name} (${describe(byName.get(name))})`);
  if (open.length > 4) shown.push(`and ${open.length - 4} more`);
  const lines = [`QAT: ${headline(result)}`];
  if (shown.length) lines.push(`Not said: ${shown.join(', ')}`);
  lines.push(...contradictions(result).slice(0, 2), ...installedLines(result).slice(0, 1));
  if (file) lines.push(file);
  return lines.join('\n');
}

function askAgain(client, result, open) {
  const byName = new Map(result.changes.map((change) => [change.path ?? change.ref, change]));
  const list = open.slice(0, 20).map((name) => `- ${name}: ${describe(byName.get(name))}`);
  if (open.length > 20) list.push(`- and ${open.length - 20} more`);
  const reason = [
    'Your report leaves out changes that are on the disk:',
    ...list,
    'Tell the user about them in one or two sentences. If you did not mean to make one of them, say so. Change nothing while you do this.',
  ].join('\n');
  if (client === 'cursor') return { followup_message: reason };
  if (client === 'gemini') return { decision: 'deny', reason };
  return { decision: 'block', reason };
}
