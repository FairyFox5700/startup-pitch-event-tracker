const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../tracker-core.js');

const sample = [
  {id:'a', name:'Alpha Pitch', status:'Open', category:'Pitch competition', location:'Dublin, Ireland', deadline:'2027-01-15', reachability:'High', theme:['AI']},
  {id:'b', name:'Beta Watch', status:'Watchlist', category:'Founder event', location:'Paris, France', deadline:null, reachability:'Watch', theme:['Deep tech']},
  {id:'c', name:'Gamma Health', status:'Open', category:'Pitch competition', location:'Amsterdam, Netherlands', deadline:'2027-02-20', reachability:'Medium', theme:['Healthtech']}
];

test('filterEvents combines search, status, category and reachability', () => {
  const result = core.filterEvents(sample, {q:'health', status:'Open', category:'Pitch competition', reachability:'Medium'});
  assert.deepEqual(result.map(x => x.id), ['c']);
});

test('sortEvents orders dated opportunities before undated watchlist entries', () => {
  const result = core.sortEvents(sample, 'deadline');
  assert.deepEqual(result.map(x => x.id), ['a','c','b']);
});

test('daysUntil reports future, today and past deadlines in whole calendar days', () => {
  assert.equal(core.daysUntil('2027-01-15', '2027-01-10'), 5);
  assert.equal(core.daysUntil('2027-01-10', '2027-01-10'), 0);
  assert.equal(core.daysUntil('2027-01-09', '2027-01-10'), -1);
  assert.equal(core.daysUntil(null, '2027-01-10'), null);
});

test('deadlineLabel distinguishes closing soon, open and watchlist', () => {
  assert.equal(core.deadlineLabel(sample[0], '2027-01-10'), '5 days left');
  assert.equal(core.deadlineLabel(sample[1], '2027-01-10'), 'Date not announced');
  assert.equal(core.deadlineLabel({...sample[0], deadline:'2027-01-10'}, '2027-01-10'), 'Closes today');
});

test('summary counts visible open, watchlist, high reachability and saved records', () => {
  assert.deepEqual(core.summary(sample, {a:true,c:true}), {total:3, open:2, watchlist:1, high:1, saved:2});
});
