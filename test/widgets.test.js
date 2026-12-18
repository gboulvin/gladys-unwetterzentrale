import { test, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { resetAnnounced } from '../src/devices/alerts.js';
import { resetAlertsCache } from '../src/alerts.js';
import { ALERTS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { feedText } from './fixtures.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ region: 'Berlin' });
const widget = WIDGETS[ALERTS_WIDGET];
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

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

test('the widget content is rendered exactly as sent', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
});

test('the widget lists the warnings, most severe first', async () => {
  const { components } = await getContent();
  const list = components.find((c) => c.type === 'card-list');
  assert.equal(list.items.length, 2);
  assert.match(list.items[0].title, /ORKAN/);
});

test('the widget stays valid when the DWD feed is unavailable', async () => {
  mock.restoreAll();
  mock.method(globalThis, 'fetch', async () => {
    throw new Error('offline');
  });
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.ok(content.components.some((c) => c.type === 'status'));
});

test('the live tile references a feature the integration publishes', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature), `unknown feature ${tile.device_feature}`);
  }
});

test('the refresh button is handled and answers a short toast', async () => {
  const buttons = (await getContent()).components.filter((c) => c.type === 'button' && c.action);
  assert.ok(buttons.length > 0);
  for (const { action } of buttons) {
    const message = await widget.action(gladys, {
      actionKey: action.key,
      params: action.params ?? {},
      settings: {},
      config,
    });
    for (const lang of ['en', 'fr', 'de', 'es']) {
      assert.ok(message[lang] && message[lang].length <= 200, lang);
    }
  }
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'unknown', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
