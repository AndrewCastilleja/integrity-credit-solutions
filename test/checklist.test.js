import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { initChecklist } from '../src/checklist.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function setup(t, { url = 'https://example.org', storage = {} } = {}) {
  const { window } = new JSDOM(html, { url });
  t.after(() => window.close());
  for (const [key, value] of Object.entries(storage)) window.localStorage.setItem(key, value);

  const section = window.document.querySelector('#checklist');
  initChecklist(section);
  return {
    window,
    boxes: [...section.querySelectorAll('input[type="checkbox"]')],
    reset: section.querySelector('button'),
    progress: section.querySelector('progress'),
    summary: section.querySelector('output'),
    note: section.querySelector('#storage'),
  };
}

test('checking and unchecking each step updates the summary and progress', t => {
  const { boxes, progress, summary, reset } = setup(t);
  assert.equal(boxes.length, 5);
  assert.equal(progress.value, 0);
  assert.ok(reset.hidden);
  for (const box of boxes) box.click();
  assert.equal(progress.value, progress.max);
  assert.equal(summary.textContent, 'Review complete');
  assert.ok(!reset.hidden);
  boxes[2].click();
  assert.equal(progress.value, 4);
  assert.equal(summary.textContent, '4 of 5 reviewed');
});

test('only step IDs persist across page visits and reset preserves unrelated data', t => {
  const first = setup(t);
  first.boxes[1].click();
  first.boxes[3].click();
  const saved = { ...first.window.localStorage };
  assert.deepEqual(Object.values(saved).map(value => JSON.parse(value)), [['accounts', 'history']]);

  const next = setup(t, { storage: { ...saved, other: 'untouched' } });
  assert.deepEqual(next.boxes.map(box => box.checked), [false, true, false, true, false]);
  next.reset.click();
  assert.equal(next.progress.value, 0);
  assert.ok(next.boxes.every(box => !box.checked));
  assert.deepEqual({ ...next.window.localStorage }, { other: 'untouched' });
  assert.equal(next.window.document.activeElement, next.boxes[0]);
});

test('invalid saved data can be replaced by a new selection', t => {
  const { progress, boxes, note, window } = setup(t, { storage: { 'integrity.review.v1': '{' } });
  assert.equal(progress.value, 0);
  assert.match(note.textContent, /couldn’t be read/);
  boxes[0].click();
  assert.equal(progress.value, 1);
  assert.equal(window.localStorage.getItem('integrity.review.v1'), '["identity"]');
  assert.match(note.textContent, /Only checkmarks/);
});

test('the checklist still works when the browser denies storage access', t => {
  const { progress, boxes, note, reset } = setup(t, { url: 'about:blank' });
  boxes[0].click();
  assert.equal(progress.value, 1);
  assert.match(note.textContent, /won’t be saved/);
  reset.click();
  assert.equal(progress.value, 0);
});

test('all page links lead to existing anchors or approved HTTPS resources', t => {
  const { document } = setup(t).window;
  const resources = new Set([
    'https://www.annualcreditreport.com/',
    'https://www.identitytheft.gov/',
    'https://www.consumerfinance.gov/ask-cfpb/how-do-i-dispute-an-error-on-my-credit-report-en-314/',
  ]);
  const linked = new Set();
  for (const link of document.links) {
    const href = link.getAttribute('href');
    if (href.startsWith('#')) assert.ok(document.getElementById(href.slice(1)), href);
    else linked.add(href);
  }
  assert.deepEqual(linked, resources);
});
