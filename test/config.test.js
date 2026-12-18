import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), { ...DEFAULT_CONFIG, min_level: 1 });
});

test('normalizeConfig keeps user values and trims the region', () => {
  const config = normalizeConfig({ region: '  Kreis Konstanz ', min_level: 3 });
  assert.equal(config.region, 'Kreis Konstanz');
  assert.equal(config.min_level, 3);
});

test('normalizeConfig coerces numeric strings coming from a form', () => {
  const config = normalizeConfig({ min_level: '2', poll_frequency: '600' });
  assert.equal(config.min_level, 2);
  assert.equal(config.poll_frequency, 600);
});

test('normalizeConfig falls back to the defaults for empty or invalid values', () => {
  const config = normalizeConfig({ region: '   ', min_level: '9' });
  assert.equal(config.region, DEFAULT_CONFIG.region);
  assert.equal(config.min_level, 1);
});
