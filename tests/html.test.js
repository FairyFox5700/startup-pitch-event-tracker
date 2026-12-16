const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const htmlPath = path.join(__dirname, '..', 'index.html');

test('tracker page loads data and behavior scripts and exposes core controls', () => {
  const html = fs.readFileSync(htmlPath, 'utf8');
  for (const token of ['events.js','tracker-core.js','id="search"','id="statusFilter"','id="categoryFilter"','id="reachFilter"','id="sort"','id="cards"','id="exportCsv"']) {
    assert.ok(html.includes(token), `missing ${token}`);
  }
});

test('tracker page includes application-state and notes persistence', () => {
  const html = fs.readFileSync(htmlPath, 'utf8');
  assert.ok(html.includes('startup-pitch-tracker-progress-v1'));
  assert.ok(html.includes('localStorage'));
  assert.ok(html.includes('Applied'));
  assert.ok(html.includes('Your notes'));
});
