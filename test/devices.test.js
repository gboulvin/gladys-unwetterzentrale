import { test, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { DEVICE_BLUEPRINTS, buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { NEW_ALERT_TRIGGER, refreshAlerts, resetAnnounced } from '../src/devices/alerts.js';
import { resetAlertsCache } from '../src/alerts.js';
import { normalizeConfig } from '../src/config.js';
import { FEED, feedText } from './fixtures.js';

const config = normalizeConfig({ region: 'Berlin' });
const gladys = createFakeGladys();

// Serve `feed` as the DWD answer, whatever the URL.
function serveFeed(feed) {
  mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    status: 200,
    text: async () => `warnWetter.loadWarnings(${JSON.stringify(feed)});`,
  }));
}

beforeEach(() => {
  mock.restoreAll();
  resetAlertsCache();
  resetAnnounced();
});

test('Gladys accepts the discovery payload', async () => {
  const fresh = createFakeGladys();
  await fresh.publishDiscoveredDevices(buildDiscoveredDevices(fresh, config));
  assert.equal(fresh.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min), `${where}: min`);
      assert.ok(Number.isFinite(feature.max), `${where}: max`);
      assert.ok(feature.min <= feature.max, `${where}: min <= max`);
      assert.equal(typeof feature.read_only, 'boolean', `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('the device is polled every minute', () => {
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(device.should_poll, true);
  assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
});

test('a poll publishes the highest level and the main headline', async () => {
  serveFeed(FEED);
  const fresh = createFakeGladys();
  const [{ external_id: deviceId }] = buildDiscoveredDevices(fresh, config);
  const polled = await createPoller()(fresh, { external_id: deviceId }, config);
  assert.equal(polled, true);
  const published = fresh.fake.states.map((s) => s.state ?? s.text);
  assert.ok(published.includes(4), 'level 4');
  assert.ok(published.some((s) => typeof s === 'string' && s.includes('ORKAN')));
});

test('the poller applies the refresh interval of the config', async (t) => {
  serveFeed(FEED);
  t.mock.timers.enable({ apis: ['Date'] });
  const fresh = createFakeGladys();
  const device = { external_id: DEVICE_BLUEPRINTS[0].deviceExternalId(fresh) };
  const pollDevice = createPoller();
  const slow = normalizeConfig({ region: 'Berlin', poll_frequency: 300 });
  assert.equal(await pollDevice(fresh, device, slow), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(fresh, device, slow), false);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES * 4);
  assert.equal(await pollDevice(fresh, device, slow), true);
});

test('only warnings that appear after the first read fire new_alert', async () => {
  const fresh = createFakeGladys();
  serveFeed(FEED);
  await refreshAlerts(fresh, config, { force: true });
  assert.equal(fresh.fake.sceneEvents.length, 0, 'standing alerts are not replayed');

  await refreshAlerts(fresh, config, { force: true });
  assert.equal(fresh.fake.sceneEvents.length, 0, 'a repeated read fires nothing');

  const more = structuredClone(FEED);
  more.warnings[111000000].push({
    regionName: 'Stadt Berlin',
    state: 'Berlin',
    level: 3,
    event: 'GEWITTER',
    headline: 'Amtliche WARNUNG vor GEWITTER',
    start: 1_700_100_000_000,
  });
  serveFeed(more);
  await refreshAlerts(fresh, config, { force: true });
  assert.equal(fresh.fake.sceneEvents.length, 1);
  const [{ key, data }] = fresh.fake.sceneEvents;
  assert.equal(key, NEW_ALERT_TRIGGER);
  assert.equal(data.severity, 'severe');
  assert.equal(data.event, 'GEWITTER');
});

test('a silent refresh never fires a scene event', async () => {
  const fresh = createFakeGladys();
  serveFeed({ warnings: {} });
  await refreshAlerts(fresh, config, { force: true });
  serveFeed(FEED);
  await refreshAlerts(fresh, config, { force: true, silent: true });
  assert.equal(fresh.fake.sceneEvents.length, 0);
  assert.ok(fresh.fake.states.length > 0, 'the states are still published');
});

test('the check_alerts action answers in four languages', async () => {
  serveFeed(FEED);
  const message = await DEVICE_BLUEPRINTS[0].actions.check_alerts(createFakeGladys(), { config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /2/, lang);
  }
});

test('feedText fixture is the JSONP form of the feed', () => {
  assert.ok(feedText.startsWith('warnWetter.loadWarnings('));
});
