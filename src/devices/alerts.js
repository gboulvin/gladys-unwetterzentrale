// -----------------------------------------------------------------------------
// Device type: WEATHER ALERTS
// One virtual device for the configured region: the highest warning level and
// the headline of the most severe warning, refreshed by polling. Every NEW
// warning also fires the `new_alert` scene trigger.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { loadAlerts, summarize } from '../alerts.js';

const DEVICE_TYPE = 'alerts';
const logger = createLogger({ name: DEVICE_TYPE });

// One device per installation: the region is a setting, not the identity.
const PLATFORM_DEVICE_ID = 'region';

const FEATURE = { LEVEL: 'level', HEADLINE: 'headline' };

// Scene trigger key, as declared in the manifest. Keys are forever.
export const NEW_ALERT_TRIGGER = 'new_alert';

// Alerts already announced, so a repeated read fires nothing. The first read
// after a start only fills it: a restart must not replay the standing alerts.
const announced = new Set();
let primed = false;

/** Forget what was announced (tests). */
export function resetAnnounced() {
  announced.clear();
  primed = false;
}

/**
 * Read the alerts, publish the device states and fire the trigger for each new
 * warning. `silent` reads without announcing (scene actions must not fire
 * events, see src/scenes.js). Resolves the alerts and their summary.
 */
export async function refreshAlerts(gladys, config, { force = false, silent = false } = {}) {
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  const alerts = await loadAlerts(config, { force });
  const summary = summarize(alerts);

  await gladys.publishStates([
    { device_feature_external_id: ids.feature(FEATURE.LEVEL), state: summary.maxLevel },
    {
      device_feature_external_id: ids.feature(FEATURE.HEADLINE),
      text: summary.headline.slice(0, 200) || '-',
    },
  ]);

  if (!silent) {
    const fresh = alerts.filter((alert) => !announced.has(alert.id));
    for (const alert of fresh) {
      announced.add(alert.id);
    }
    if (primed) {
      for (const alert of fresh) {
        // One event per NEW warning, never per read. `data` is flat; only the
        // keys declared in the trigger `fields` and `variables` are kept.
        await gladys.publishSceneEvent(NEW_ALERT_TRIGGER, {
          severity: alert.severity,
          level: alert.level,
          event: alert.event,
          region: alert.region,
          headline: alert.headline.slice(0, 500),
        });
      }
    }
    primed = true;
  }
  logger.info(`${alerts.length} alert(s), highest level ${summary.maxLevel}`);
  return { alerts, ...summary };
}

export const alertsDevice = {
  key: DEVICE_TYPE,

  // Scene triggers this device fires (checked against the manifest by the tests).
  sceneTriggers: [NEW_ALERT_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  featureExternalId(gladys, key) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).feature(key);
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Weather alerts',
      external_id: ids.device,
      // The user's refresh interval is applied by the poll dispatcher.
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Highest warning level',
          external_id: ids.feature(FEATURE.LEVEL),
          category: DEVICE_FEATURE_CATEGORIES.RISK,
          type: DEVICE_FEATURE_TYPES.RISK.INTEGER,
          min: 0,
          max: 4,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Main warning',
          external_id: ids.feature(FEATURE.HEADLINE),
          category: DEVICE_FEATURE_CATEGORIES.TEXT,
          type: DEVICE_FEATURE_TYPES.TEXT.TEXT,
          min: 0,
          max: 0,
          read_only: true,
          has_feedback: false,
          keep_history: false,
        },
      ],
    };
  },

  async onPoll(gladys, config) {
    await refreshAlerts(gladys, config);
  },

  actions: {
    // Button of the Configuration screen.
    async check_alerts(gladys, { config }) {
      const { count, maxLevel } = await refreshAlerts(gladys, config, { force: true });
      return {
        en: `DWD feed OK: ${count} warning(s) for "${config.region}", highest level ${maxLevel}.`,
        fr: `Flux DWD OK : ${count} alerte(s) pour « ${config.region} », niveau max ${maxLevel}.`,
        de: `DWD-Feed OK: ${count} Warnung(en) für „${config.region}“, höchste Stufe ${maxLevel}.`,
        es: `Feed del DWD OK: ${count} alerta(s) para «${config.region}», nivel máximo ${maxLevel}.`,
      };
    },
  },
};
