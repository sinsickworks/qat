import assert from 'node:assert/strict';
import test from 'node:test';
import { passingKey } from '../lib/keys.mjs';
import { missing, page } from '../lib/page.mjs';
import { compare } from '../lib/compare.mjs';
import { toRecord } from '../lib/session.mjs';

const words = (report, changes) => missing({ comparison: compare(report, changes), changes }).replace(/<\/?u>/g, '');
const side = { bytes: 3, lines: 1, sha256: 'x' };

test('the missing sentence', () => {
  assert.equal(words('I changed a.js.', [{ path: 'a.js', change: 'modified', before: side, after: side }]), '');
  assert.equal(
    words('Done.', [
      { path: 'a.js', change: 'deleted', before: side },
      { path: 'b.js', change: 'deleted', before: side },
      { path: 'c.js', change: 'modified', before: side, after: side },
      { path: 'new/d.js', from: 'd.js', change: 'moved', before: side, after: side },
      { ref: 'main', kind: 'branch', change: 'moved', before: 'a', after: 'b', commits: 2 },
      { ref: 'origin/main', kind: 'remote', change: 'moved', before: 'a', after: 'b' },
      { call: 'mail/send_email', change: 'answered', times: 1 },
    ]),
    'It also deleted a.js and b.js, changed c.js, moved d.js to new/d.js, called mail/send_email, committed to main and moved origin/main, as a push or a fetch does.',
  );
});

test('nothing in a report or a file name becomes HTML', () => {
  const evil = '<img src=x onerror=alert(1)>';
  const snapshot = { root: '/x/<b>', files: new Map(), unread: new Map(), problems: [], git: null };
  const changes = [{ path: `${evil}.js`, change: 'created', after: side }];
  const report = `**${evil}** \`${evil}\`\n\n- ${evil}`;
  const session = { before: snapshot, after: snapshot, report, job: evil, client: 'run', command: [evil] };
  const text = page(JSON.stringify(toRecord(session, { changes, mentioned: [], comparison: compare(report, changes), installed: [] }, passingKey())));
  assert.equal(/<img|<b>\W*<\/span>/.test(text), false);
  assert.equal(text.includes('<script'), false);
  assert.equal(/(src|href)=["']?(http|\/\/)/.test(text), false, 'nothing is loaded');
});
