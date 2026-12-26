const test = require('node:test');
const assert = require('node:assert/strict');
const data = require('../events.js');

test('catalog contains all researched 2027 application resources', () => {
  assert.equal(data.length, 49);
  assert.equal(data.filter(x => x.status === 'Open').length, 32);
  assert.equal(data.filter(x => x.status === 'Watchlist').length, 17);

  const addedIds = [
    'ai-engineer-europe-2027','first-amsterdam-2027','pytorch-europe-2027','ai-engineering-summit-london-2027','genai-summit-eu-2027',
    'platformcon-virtual-2027','code-europe-ai-2027','ai-native-devcon-london-2027','dxday-2027','new-frontiers-dublin-2027',
    'nextwave-women-founders','webuild-cohort-4','wegrow-cohort-4','going-for-growth-next','women-in-tech-global-awards',
    'women-in-ai-opportunities','microsoft-mvp','google-developer-experts','tedx-speaking','vital-voices-visionaries-2027',
    'cambridge-digital-minds-2027','era-ai-fellowship','eic-women-leadership','john-smith-trust','imi-women-leadership-2027'
  ];
  const ids = new Set(data.map(x => x.id));
  for (const id of addedIds) assert.ok(ids.has(id), `missing researched resource ${id}`);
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
