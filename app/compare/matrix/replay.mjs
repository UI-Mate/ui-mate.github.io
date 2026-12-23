import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classifyCell } from './classify.mjs';
import { drivers, groups, parseResults, summarize } from './score.mjs';

const load = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const cases = JSON.parse(load('cases.json'));
const observations = JSON.parse(load('observations.json'));
const results = parseResults(load('results.csv'));
assert.equal(cases.length, 328);
assert.equal(observations.length, cases.length);
assert.equal(results.length, cases.length);

let recorded = 0;
for (const [i, { id, step, reject }] of cases.entries()) {
  const [caseId, ...inputs] = observations[i];
  assert.ok(step.kind && reject, id);
  assert.equal(caseId, id);
  assert.equal(results[i].id, id);
  assert.equal(inputs.length, drivers.length);
  for (const [column, input] of inputs.entries()) {
    if (input !== null) {
      assert.equal(input.driver, drivers[column]);
      recorded++;
    }
    const outcome = input === null ? 'NO_RECORD' : classifyCell(input).outcome;
    assert.equal(outcome, results[i].verdicts[column], `${id} / ${drivers[column]}`);
  }
}
assert.equal(recorded, 966);
console.log(`Matched ${recorded} observations and ${cases.length * drivers.length - recorded} missing records.`);
console.table(groups.flatMap(group => summarize(results, group).map(row => ({ group, ...row }))));
