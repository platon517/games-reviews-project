import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lessons, modules, walkthroughs, lessonMeta } from '../site/curriculum.mjs';
import { lessons as oldLessons } from '../site/lessons.mjs';
import { KEY, readProgress, writeProgress } from '../site/progress.mjs';

const ids = lessons.map(([id]) => id);
test('All lesson slugs and mandatory sections are valid', () => {
  assert.equal(new Set(ids).size, 50);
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

test('Every lesson has a walkthrough, checkpoints and at least one concrete example or command', () => {
  assert.deepEqual(Object.keys(walkthroughs), ids);
  for (const [id, guide] of Object.entries(walkthroughs)) {
    assert.ok(guide.before && guide.goal && guide.result && guide.troubleshoot && guide.practice, id);
    assert.ok(guide.steps.length >= 3, id);
    assert.ok(guide.steps.every(step => step.title && step.text), id);
    assert.ok(guide.steps.some(step => step.code), id);
  }
});

test('Atomic lessons preserve existing URLs and set 1–2 hour estimates', () => {
  for (const [id] of oldLessons) assert.ok(ids.includes(id), id);
  for (const id of ids) assert.ok(lessonMeta[id].minutes >= 60 && lessonMeta[id].minutes <= 120, id);
});
test('Game page layout and API integration are separate, RAWG is the only external catalog', () => {
  const chain = ['game-page','game-data','game-reviews-ui','game-reviews-api','review-form-ui','review-form-api','catalog-import-ui'];
  assert.deepEqual(ids.slice(ids.indexOf(chain[0]), ids.indexOf(chain.at(-1)) + 1), chain);
  assert.deepEqual(chain.map(id => lessonMeta[id].kind), ['Вёрстка','Интеграция','Вёрстка','Интеграция','Вёрстка','Интеграция','Интеграция']);
  assert.doesNotMatch(JSON.stringify([lessons,walkthroughs]), /igdb|twitch/i);
  assert.match(JSON.stringify(walkthroughs['rawg-search']), /api\.rawg\.io/);
});
