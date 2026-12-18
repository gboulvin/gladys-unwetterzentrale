import { test, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { NEW_ALERT_TRIGGER, resetAnnounced } from '../src/devices/alerts.js';
import { resetAlertsCache } from '../src/alerts.js';
import { normalizeConfig } from '../src/config.js';
import { FEED, feedText } from './fixtures.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ region: 'Berlin' });
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

beforeEach(() => {
  mock.restoreAll();
  resetAlertsCache();
  resetAnnounced();
  mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    status: 200,
    text: async () => feedText,
  }));
});

test('refresh_alerts returns exactly the declared outputs', async () => {
  const outputs = await SCENE_ACTIONS.refresh_alerts(createFakeGladys(), { fields: {}, config });
  assert.deepEqual(outputs, {
    count: 2,
    max_level: 4,
    headline: 'Amtliche UNWETTERWARNUNG vor ORKAN',
  });
  const declared = keysOf(manifest.scene_actions.find((a) => a.key === 'refresh_alerts').outputs);
  assert.deepEqual(Object.keys(outputs).sort(), [...declared].sort());
});

test('refresh_alerts fires no scene event (it would loop)', async () => {
  const gladys = createFakeGladys();
  await SCENE_ACTIONS.refresh_alerts(gladys, { fields: {}, config });
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('new_alert data only carries keys the trigger declares', async () => {
  const { refreshAlerts } = await import('../src/devices/alerts.js');
  const gladys = createFakeGladys();
  await refreshAlerts(gladys, normalizeConfig({ region: 'Berlin', min_level: 3 }), { force: true });
  resetAlertsCache();
  const more = structuredClone(FEED);
  more.warnings[111000000].push({
    regionName: 'Stadt Berlin',
    state: 'Berlin',
    level: 3,
    event: 'GEWITTER',
    headline: 'WARNUNG vor GEWITTER',
    start: 1,
  });
  mock.restoreAll();
  mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    status: 200,
    text: async () => `x(${JSON.stringify(more)});`,
  }));
  await refreshAlerts(gladys, normalizeConfig({ region: 'Berlin', min_level: 3 }), { force: true });
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, NEW_ALERT_TRIGGER);
  const trigger = manifest.scene_triggers.find((t) => t.key === NEW_ALERT_TRIGGER);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [name, value] of Object.entries(data)) {
    assert.ok(declared.includes(name), `data.${name} is not declared, the core would drop it`);
    assert.ok(value === null || typeof value !== 'object');
  }
  const severities = trigger.fields.find((f) => f.key === 'severity').options.map((o) => o.value);
  assert.ok(severities.includes(data.severity));
});
