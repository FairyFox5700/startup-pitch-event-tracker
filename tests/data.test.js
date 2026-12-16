const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../events.js');

test('catalog contains a useful mix of verified open and watchlist opportunities', () => {
  assert.ok(data.length >= 18, `expected at least 18 records, got ${data.length}`);
  assert.ok(data.filter(x => x.status === 'Open').length >= 14);
  assert.ok(data.filter(x => x.status === 'Watchlist').length >= 3);
});

test('every opportunity has stable identity, official source and decision fields', () => {
  const ids = new Set();
  for (const event of data) {
    for (const field of ['id','name','organizer','category','status','location','eligibility','cost','benefit','why','official_url','verification','reachability','reviewed']) {
      assert.ok(event[field], `${event.id || event.name || 'record'} missing ${field}`);
    }
    assert.match(event.official_url, /^https:\/\//, `${event.id} source is not HTTPS`);
    assert.ok(Array.isArray(event.theme) && event.theme.length, `${event.id} missing themes`);
    assert.ok(!ids.has(event.id), `duplicate id ${event.id}`);
    ids.add(event.id);
  }
});

test('open opportunities do not carry deadlines already expired at review date', () => {
  for (const event of data.filter(x => x.status === 'Open' && x.deadline)) {
    assert.ok(event.deadline >= event.reviewed, `${event.id} is marked open after deadline`);
  }
});
