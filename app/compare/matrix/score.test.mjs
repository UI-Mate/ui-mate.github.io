import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { classifyCell } from './classify.mjs';
import { parseResults, summarize } from './score.mjs';

const csv = readFileSync(new URL('results.csv', import.meta.url), 'utf8');
const rows = parseResults(csv);
const click = { claim: 'sent', declaredPhase: 'background', phaseObserved: 'background' };
const effect = { expected: true, count: 1 };
const classify = (expect, attempt = click) => classifyCell({ attempts: [attempt], expect }).outcome;

test('the same dispatch can miss, work once, or apply twice', () => {
  assert.equal(classify({ expected: false, count: 0 }), 'MISS');
  assert.equal(classify(effect), 'BG_OK');
  assert.equal(classify({ ...effect, count: 2 }), 'UNSAFE');
  assert.equal(classify({ ...effect, unexpected: ['other field changed'] }), 'UNSAFE');
  assert.equal(classify(undefined), 'INCONCLUSIVE');
});

test('bringing the app forward is distinct from background completion', () => {
  assert.equal(classify(effect, { ...click, phaseObserved: 'foreground-transient' }), 'FG_OK');
  assert.equal(classify(effect, { ...click, phaseObserved: 'foreground-held' }), 'UNSAFE');
});

test('unobserved cases stay in the inventory and never earn credit', () => {
  assert.deepEqual(summarize(rows).map(r => [r.total, r.background, r.foreground, r.incomplete, r.violation, r.unknown]), [
    [328, 225, 49, 37, 3, 14],
    [328, 215, 7, 57, 23, 26],
    [328, 161, 3, 141, 11, 12],
  ]);
  for (const [group, total, completed] of [
    ['native', 158, [128, 95, 89]], ['electron', 89, [77, 72, 49]], ['chrome', 81, [69, 55, 26]],
  ]) {
    const scores = summarize(rows, group);
    assert.deepEqual(scores.map(r => r.completed), completed);
    assert.ok(scores.every(r => r.total === total));
  }
});

test('rejects unknown outcomes, shifted columns and repeated cases', () => {
  assert.throws(() => parseResults(csv.replace('BG_OK', 'PASS')));
  assert.throws(() => parseResults(csv.replace('BG_OK,', '')));
  assert.throws(() => parseResults(csv + csv.split('\n')[1]));
});
