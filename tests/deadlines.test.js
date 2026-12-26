'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { classifyDeadlines, renderMarkdown } = require('../scripts/check-deadlines');

const events = [
  { id: 'expired', name: 'Expired event', status: 'Open', deadline: '2027-01-09', official_url: 'https://example.com/expired' },
  { id: 'today', name: 'Closes today', status: 'Open', deadline: '2027-01-10', official_url: 'https://example.com/today' },
  { id: 'soon', name: 'Due soon', status: 'Open', deadline: '2027-01-17', official_url: 'https://example.com/soon' },
  { id: 'later', name: 'Due later', status: 'Open', deadline: '2027-03-01', official_url: 'https://example.com/later' },
  { id: 'unknown', name: 'No date', status: 'Open', deadline: null, official_url: 'https://example.com/unknown' },
  { id: 'watch', name: 'Watch item', status: 'Watchlist', deadline: '2027-01-12', official_url: 'https://example.com/watch' }
];

test('classifyDeadlines separates overdue, due soon, later, and undated open opportunities', () => {
  const result = classifyDeadlines(events, '2027-01-10', 30);
  assert.deepEqual(result.overdue.map(x => x.id), ['expired']);
  assert.deepEqual(result.dueSoon.map(x => x.id), ['today', 'soon']);
  assert.deepEqual(result.later.map(x => x.id), ['later']);
  assert.deepEqual(result.undated.map(x => x.id), ['unknown']);
});

test('renderMarkdown creates a stable issue body with links and counts', () => {
  const report = renderMarkdown(classifyDeadlines(events, '2027-01-10', 30), '2027-01-10', 30);
  assert.match(report, /Deadline tracker/);
  assert.match(report, /1 overdue · 2 due within 30 days · 1 open without a deadline/);
  assert.match(report, /\[Due soon\]\(https:\/\/example\.com\/soon\).*7 days left/);
  assert.match(report, /\[No date\]\(https:\/\/example\.com\/unknown\) — deadline not published/);
  assert.doesNotMatch(report, /null|NaN/);
  assert.match(report, /Generated automatically for 2027-01-10/);
});
