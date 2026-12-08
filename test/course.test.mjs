import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lessons, modules } from '../site/lessons.mjs';
import { KEY, readProgress, writeProgress } from '../site/progress.mjs';

const ids = lessons.map(([id]) => id);
test('All lesson slugs and mandatory sections are valid', () => {
  assert.equal(new Set(ids).size, 18);
  for (const [id, group, title, tech, purpose, steps, checks] of lessons) {
    assert.match(id, /^[a-z-]+$/);
    assert.ok(modules[group] && title && tech && purpose && steps.length && checks.length);
  }
});
test('Progress survives reopening and can be unmarked', () => {
  const values = new Map();
  const store = { getItem: values.get.bind(values), setItem: values.set.bind(values) };
  assert.equal(writeProgress(store, {completed: ['repo']}), true);
  assert.deepEqual(readProgress(store, ids), {completed:['repo']});
  writeProgress(store, {completed: []});
  assert.deepEqual(readProgress(store, ids), {completed:[]});
});
test('Corrupt, stale or denied storage does not break rendering', () => {
  assert.deepEqual(readProgress({getItem: () => '{bad'}, ids), {completed:[]});
  const values = new Map([[KEY, '{"version":1,"completed":["repo","repo","deleted"]}']]);
  assert.deepEqual(readProgress({getItem: values.get.bind(values)}, ids), {completed:['repo']});
  const denied = () => { throw new Error('denied'); };
  assert.deepEqual(readProgress({getItem: denied}, ids), {completed:[]});
  assert.equal(writeProgress({setItem: denied}, {completed: ['repo']}), false);
});
