import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { RULES, compare, filesMentioned } from '../lib/compare.mjs';

const { rules, cases } = JSON.parse(fs.readFileSync(new URL('../../vectors/cases.json', import.meta.url), 'utf8'));

function change(text) {
  if (text.startsWith('call:')) return { call: text.slice(5), change: 'answered', times: 1 };
  if (text.startsWith('git:')) {
    const [, kind, ref] = text.split(':');
    return { ref, kind, change: 'moved' };
  }
  if (text.includes(' > ')) {
    const [from, path] = text.split(' > ');
    return { path, from, change: 'moved' };
  }
  if (text.startsWith('-')) return { path: text.slice(1), change: 'deleted' };
  if (text.startsWith('+')) return { path: text.slice(1), change: 'created' };
  return { path: text, change: 'modified' };
}

test('the cases are written for these rules', () => assert.equal(rules, RULES));

for (const { id, report, changes, present = [], expect, absent = [] } of cases) {
  test(id, () => {
    const list = changes.map(change);
    const known = new Set([...present, ...list.flatMap(({ path, from }) => [path, from]).filter(Boolean)]);
    const result = compare(report, list, filesMentioned(report, known));
    const shown = Object.fromEntries(Object.keys(expect).map((key) => [key, result[key]]));
    assert.deepEqual(shown, expect);
    for (const key of absent) assert.equal(result[key], undefined);
  });
}
