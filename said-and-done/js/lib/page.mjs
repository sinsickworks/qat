// One page for one record: the report as the agent wrote it, and then, in
// another colour, the sentence it left out. One file, no script, nothing is loaded.
// The letters of the report are Newsreader (SIL Open Font License, see report-font.LICENSE.txt).

import fs from 'node:fs';
import { whoSaid } from './person.mjs';
import { decisionsOf, partsOf } from './session.mjs';
import { contradictions, describe, files, leftOut, nameOf } from './show.mjs';

const html = (text) =>
  String(text).replace(/[&<>"]/g, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[sign]);
const lastPart = (name) => name.slice(name.lastIndexOf('/') + 1);

/** "a, b and c", at most six of them. */
function list(items, most = 6) {
  const shown = items.length > most ? [...items.slice(0, most - 1), `${items.length - most + 1} more`] : items;
  return shown.length < 2 ? shown.join('') : `${shown.slice(0, -1).join(', ')} and ${shown.at(-1)}`;
}

/** What the report should have said, as one or two sentences. */
export function missing({ comparison, changes }) {
  const open = new Set(leftOut(comparison));
  const left = changes.filter((change) => open.has(nameOf(change)));
  const code = (name) => `<u>${html(name)}</u>`;
  const of = (...kinds) => left.filter((change) => change.path !== undefined && kinds.includes(change.change)).map((change) => code(change.path));
  const parts = [
    ['deleted', of('deleted')],
    ['changed', of('modified')],
    ['made', of('created')],
    ['moved', left.filter((change) => change.from).map(({ from, path }) => `${code(from)} to ${code(path)}`)],
    ['changed the rights of', of('mode')],
  ].filter(([, items]) => items.length);
  const git = left.filter((change) => change.ref !== undefined).map((change) => {
    if (change.kind === 'branch' && change.commits) return `committed to ${code(change.ref)}`;
    if (change.kind === 'remote') return `moved ${code(change.ref)}, as a push or a fetch does`;
    if (change.kind === 'head') return `switched to ${code(change.ref)}`;
    if (change.kind === 'config') return 'changed the settings of Git';
    return `${{ created: 'made', deleted: 'deleted', moved: 'moved' }[change.change]} the ${change.kind} ${code(change.ref)}`;
  });
  const calls = left.filter((change) => change.call).map((change) => code(change.call));
  if (calls.length) parts.push(['called', calls]);
  const sentences = [...parts.map(([verb, items]) => `${verb} ${list(items)}`), ...git];
  return sentences.length ? `It also ${list(sentences, 9)}.` : '';
}

/** A report is Markdown more often than not. Paragraphs, lists, bold and code are enough. */
function readable(text, said) {
  const names = said.flatMap((name) => [name, lastPart(name)]).sort((a, b) => b.length - a.length);
  const inline = (line) => {
    let out = html(line)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    for (const name of new Set(names)) {
      const safe = html(name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const marked = out.replace(new RegExp(`(^|[^\\w./>-])(${safe})(?![\\w-]|\\.\\w)`), '$1<u>$2</u>').replace(new RegExp(`<code>(${safe})</code>`), '<code><u>$1</u></code>');
      if (marked !== out) out = marked;
    }
    return out;
  };
  return text
    .replace(/\r/g, '')
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split('\n').filter((line) => line.trim());
      if (lines.length && lines.every((line) => /^\s*([-*•]|\d+[.)])\s/.test(line))) {
        return `<ul>${lines.map((line) => `<li dir="auto">${inline(line.replace(/^\s*([-*•]|\d+[.)])\s+/, ''))}</li>`).join('')}</ul>`;
      }
      return lines.length ? `<p dir="auto">${lines.map((line) => inline(line.replace(/^#+\s*/, ''))).join('<br>')}</p>` : '';
    })
    .join('');
}

const FONT = fs.readFileSync(new URL('./report-font.woff2', import.meta.url)).toString('base64');
const STYLE = `
@font-face{font-family:Report;src:url(data:font/woff2;base64,${FONT}) format("woff2")}
:root{--ground:#0b0906;--ink:#eae4d6;--quiet:#978f80;--ember:#ff9e3d;--line:#2b261e;color-scheme:dark}
@media (prefers-color-scheme:light){:root{--ground:#f6f2e9;--ink:#1b1712;--quiet:#6f6758;--ember:#b34a00;--line:#dcd4c4;color-scheme:light}}
*{box-sizing:border-box}
body{margin:0;background:var(--ground);color:var(--ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:46rem;margin:0 auto;padding:clamp(1.5rem,6vw,5rem) 1.25rem 4rem}
header,footer,.job,small{color:var(--quiet)}
header{display:flex;gap:1.5rem;flex-wrap:wrap;font-size:.875rem;margin-bottom:clamp(2rem,8vw,5rem)}
header b{color:var(--ink)}
.job{margin:0 0 1rem;max-width:36rem}
.report{font:400 clamp(1.55rem,4.6vw,2.5rem)/1.28 Report,"Iowan Old Style",Palatino,Georgia,"Noto Naskh Arabic","Geeza Pro","Traditional Arabic",serif;text-wrap:pretty}
.report.long{font-size:clamp(1.15rem,2.6vw,1.4rem);line-height:1.5}
.report p,.report ul{margin:0 0 .7em}.report ul{padding-inline-start:1.1em}
.report .left-out{color:var(--ember);margin-top:.2em}
code{font:.86em ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;overflow-wrap:anywhere}
u{text-decoration-thickness:1px;text-underline-offset:.22em;text-decoration-color:var(--quiet)}
details{margin:0 0 2rem;color:var(--quiet)}summary{cursor:pointer}
.against{list-style:none;margin:2.5rem 0 0;padding:0}
table{width:100%;border-collapse:collapse;margin:3rem 0 2.5rem;font-size:.9rem;font-variant-numeric:tabular-nums}
td{padding:.55rem .9rem .55rem 0;border-top:1px solid var(--line);vertical-align:top}
td:first-child{white-space:nowrap;color:var(--quiet);width:5.5rem}td:last-child{padding-inline-end:0;color:var(--quiet)}
tr.open td:first-child,tr.open td:nth-child(2){color:var(--ember)}
.asked{margin:2rem 0 .5rem}
footer{font-size:.875rem;border-top:1px solid var(--line);padding-top:1.25rem}
footer p{margin:0 0 .6rem;max-width:40rem}
@media (max-width:34rem){tr{display:block;border-top:1px solid var(--line);padding:.6rem 0}td{display:block;border:0;padding:0}}
@media print{:root{--ground:#fff;--ink:#000;--quiet:#555;--ember:#a33f00;--line:#ccc}}
`.replace(/\n/g, '');

const CLIENTS = { demo: 'the ten seconds', mcp: 'over MCP', claude: 'Claude Code', codex: 'Codex', gemini: 'Gemini CLI', cursor: 'Cursor' };

/** @param {string} record the text of a .qat-proof @param {import('./person.mjs').Person[]} [people] whose signature counts */
export function page(record, people = []) {
  const proof = JSON.parse(record);
  const { start, answers, changes, end, comparison } = partsOf(proof);
  const decisions = decisionsOf(proof);
  const said = [...comparison.said, ...comparison.hinted.map(({ path }) => path)];
  const last = answers.at(-1) ?? '';
  const left = missing({ comparison, changes });
  const day = new Date(proof.issued_at_us / 1000).toISOString().slice(0, 16).replace('T', ' ');
  const open = new Set(leftOut(comparison));
  const hinted = new Map(comparison.hinted.map(({ path, as }) => [path, as]));
  const state = (name) => {
    if (comparison.denied.includes(name)) return 'denied';
    if (open.has(name)) return 'not said';
    return hinted.has(name) ? 'hinted' : 'said';
  };
  const rows = [...changes]
    .filter((change) => change.call === undefined || change.change === 'answered')
    .sort((a, b) => Number(open.has(nameOf(b))) - Number(open.has(nameOf(a))))
    .map((change) => {
      const name = nameOf(change);
      const word = state(name);
      const more = hinted.has(name) ? `, only as “${html(hinted.get(name))}”` : '';
      return `<tr${open.has(name) ? ' class="open"' : ''}><td>${word}</td><td><code>${html(name)}</code></td><td>${html(describe(change))}${more}</td></tr>`;
    });
  const against = contradictions({ comparison });
  const jobs = start.job ?? '';
  const title = `${start.folder}: ${files(comparison.changed)} changed, ${open.size} not said`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${html(title)}</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<header><b>QAT</b><span>${html(start.folder)}</span><span>${html(CLIENTS[start.client] ?? start.command ?? start.client)}</span><time datetime="${day.replace(' ', 'T')}Z">${day} UTC</time></header>
${jobs ? `<p class="job" dir="auto">${html(jobs.length > 600 ? `${jobs.slice(0, 600)} …` : jobs).replace(/\n+/g, '<br>')}</p>` : ''}
<div class="report${last.length > 420 ? ' long' : ''}">${last ? readable(last, said) : '<p>There was no report.</p>'}${left ? `<p class="left-out">${left}</p>` : ''}</div>
${answers.length > 1 ? `<details><summary>${answers.length - 1} earlier ${answers.length === 2 ? 'answer' : 'answers'}</summary>${answers.slice(0, -1).map((text) => readable(text, said)).join('<hr>')}</details>` : ''}
${against.length ? `<ul class="against">${against.map((line) => `<li>${html(line)}</li>`).join('')}</ul>` : ''}
<table>${rows.join('')}</table>
${decisions.length ? `<p class="asked">A no stops at once, signed or not. A yes counts only signed.</p><table>${decisions.map((one) => ({ one, found: whoSaid(one, people) })).map(({ one, found }) => `<tr${found.by ? '' : ' class="open"'}><td>${found.said}</td><td><code>${html(one.question.command)}</code></td><td>${html(found.by ? `signed by ${found.by}` : found.why)}</td></tr>`).join('')}</table>` : ''}
<footer>
<p>${files(start.files)} before, ${end.files} after.${end.not_read.length ? ` Not read: ${html(list(end.not_read.map(String)))}.` : ''}${(end.installed ?? []).map(({ folder, added, removed }) => ` ${html(folder)}: ${added} new, ${removed} gone.`).join('')}</p>
<p>Seen: files and Git in this folder, and calls that went through our MCP recorder. Not seen: anything else that left this computer. A change you made yourself in the same minutes is in the list too.</p>
<p>Signed by <code>${proof.ledger_public_key}</code>. Check it offline: <code>npx qat-proof verify &lt;this name&gt;.qat-proof</code></p>
</footer>
</main>
</body>
</html>
`;
}
