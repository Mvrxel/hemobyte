import { readFileSync } from 'node:fs';

const run = JSON.parse(readFileSync('public/benchmarks/0.2.0.json', 'utf8'));
const tasks = Object.values(run.tasks);
const shared = tasks.filter(task => task.warm);
const median = values => {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
export const results = Object.keys(run.startup).map(name => ({
  name,
  passed: tasks.filter(task => task.verdict[name] === 'right').length,
  warm: median(shared.map(task => median(task.warm[name]))),
  cold: median(shared.map(task => median(task.cold[name]))),
  startup: median(run.startup[name]),
}));
export const total = tasks.length;
export const timed = shared.length;
export const scripts = Object.entries(run.tasks).sort(([a], [b]) => a.localeCompare(b)).map(([id, task]) => ({
  id, warm: task.warm && median(task.warm.Hemobyte), cold: task.cold && median(task.cold.Hemobyte),
}));
// package/hemobyte.wasm in hemobyte@0.2.0, GNU gzip -9n. See /benchmarks/.
export const coreBytes = 982765;
