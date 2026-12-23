export const drivers = ['uimate', 'codex-direct', 'cua'];
export const groups = ['all', 'native', 'electron', 'chrome'];
export const actions = ['TXT', 'PTR', 'KEY', 'WIN', 'SC', 'MENU', 'ISO', 'OBS', 'FORM', 'BRW', 'CHAT', 'ACC', 'LIFE', 'LC', 'FILE'];

const applications = {
  native: ['K1', 'K2', 'K5', 'T1', 'T2', 'A1', 'S1'],
  electron: ['K3', 'E1'],
  chrome: ['B1'],
};
const outcomes = new Map([
  ['BG_OK', 'background'], ['BG_OK_WEAK', 'background'],
  ['FG_OK', 'foreground'], ['FG_OK_WEAK', 'foreground'],
  ['MISS', 'incomplete'], ['UNSUPPORTED', 'incomplete'],
  ['REFUSED', 'incomplete'], ['PREP_FAILED', 'incomplete'],
  ['UNSAFE', 'violation'],
  ['N/A', 'unknown'], ['INCONCLUSIVE', 'unknown'], ['NO_RECORD', 'unknown'],
]);

export function parseResults(csv) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  if (header !== 'case,ui-mate,codex-direct,cua-driver') throw new Error('Unexpected columns');
  const ids = new Set();
  return lines.map(line => {
    const [id, ...verdicts] = line.split(',');
    const app = id.split('.')[0];
    const group = Object.keys(applications).find(key => applications[key].includes(app));
    if (!group || ids.has(id) || !/^[A-Z]\d\.[A-Z]+-\d{2}\.[a-zA-Z0-9]+$/.test(id)) {
      throw new Error(`Unknown or duplicate case ${id}`);
    }
    ids.add(id);
    if (verdicts.length !== drivers.length || !verdicts.every(value => outcomes.has(value))) {
      throw new Error(`Invalid result for ${id}`);
    }
    return { id, group, verdicts };
  });
}

export function summarize(rows, group = 'all') {
  if (!groups.includes(group)) throw new Error(`Unknown group ${group}`);
  const sample = group === 'all' ? rows : rows.filter(row => row.group === group);
  return drivers.map((driver, index) => {
    const counts = { background: 0, foreground: 0, incomplete: 0, violation: 0, unknown: 0 };
    for (const row of sample) counts[outcomes.get(row.verdicts[index])]++;
    return { driver, total: sample.length, completed: counts.background + counts.foreground, ...counts };
  });
}

export function summarizeByAction(rows, group = 'all') {
  const samples = new Map(actions.map(action => [action, []]));
  const mixed = [];
  for (const row of rows) {
    const capability = row.id.split('.')[1];
    const action = capability.split('-')[0];
    if (!samples.has(action)) throw new Error(`Unknown action ${action}`);
    samples.get(action).push(row);
    if (capability === 'TXT-02') mixed.push(row);
  }
  return {
    totals: summarize(rows, group),
    actions: Object.fromEntries(actions.map(action => [action, summarize(samples.get(action), group)])),
    mixed: summarize(mixed, group),
  };
}
