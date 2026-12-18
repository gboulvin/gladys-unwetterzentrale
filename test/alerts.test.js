import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  WARNINGS_URL,
  extractAlerts,
  loadAlerts,
  parseFeed,
  resetAlertsCache,
  summarize,
} from '../src/alerts.js';
import { normalizeConfig } from '../src/config.js';
import { FEED, fakeFetch, feedText } from './fixtures.js';

beforeEach(() => resetAlertsCache());

test('parseFeed strips the JSONP wrapper and rejects anything else', () => {
  assert.deepEqual(parseFeed(feedText), FEED);
  assert.throws(() => parseFeed('<html>nope</html>'), /Unexpected DWD/);
});

test('extractAlerts keeps the region, sorted by decreasing level', () => {
  const alerts = extractAlerts(FEED, normalizeConfig({ region: 'berlin' }));
  assert.deepEqual(
    alerts.map((a) => [a.event, a.level, a.severity]),
    [
      ['ORKAN', 4, 'extreme'],
      ['STARKREGEN', 2, 'moderate'],
    ],
  );
  assert.match(alerts[0].start, /^2023-11-14T/);
});

test('extractAlerts matches the state too and honors the minimum level', () => {
  assert.equal(extractAlerts(FEED, normalizeConfig({ region: 'Baden' })).length, 1);
  assert.equal(extractAlerts(FEED, normalizeConfig({ region: 'Berlin', min_level: 3 })).length, 1);
  assert.equal(extractAlerts(FEED, normalizeConfig({ region: 'Hamburg' })).length, 0);
});

test('summarize gives the count, the highest level and the headline', () => {
  const alerts = extractAlerts(FEED, normalizeConfig({ region: 'Berlin' }));
  assert.deepEqual(summarize(alerts), {
    count: 2,
    maxLevel: 4,
    headline: 'Amtliche UNWETTERWARNUNG vor ORKAN',
  });
  assert.deepEqual(summarize([]), { count: 0, maxLevel: 0, headline: '' });
});

test('loadAlerts reads the DWD feed once within the cache delay', async () => {
  const fetchImpl = fakeFetch();
  const config = normalizeConfig({ region: 'Berlin' });
  assert.equal((await loadAlerts(config, { fetchImpl })).length, 2);
  await loadAlerts(config, { fetchImpl });
  assert.deepEqual(fetchImpl.calls, [WARNINGS_URL]);
  await loadAlerts(config, { fetchImpl, force: true });
  assert.equal(fetchImpl.calls.length, 2);
});

test('loadAlerts fails on an HTTP error', async () => {
  await assert.rejects(
    loadAlerts(normalizeConfig(), { fetchImpl: fakeFetch('', 503) }),
    /HTTP 503/,
  );
});
