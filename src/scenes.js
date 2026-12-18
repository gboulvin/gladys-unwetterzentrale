// -----------------------------------------------------------------------------
// Scene actions: declared in the manifest `scene_actions`, handled here by key
// and registered by index.js with `gladys.onSceneAction`. Scene TRIGGERS are
// fired by the device (see src/devices/alerts.js).
//
// Never fire a scene event as a consequence of an action: a scene bound to it
// would loop through the integration. Hence `silent: true` below.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshAlerts } from './devices/alerts.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the DWD feed now and return what it holds for the region.
  async refresh_alerts(gladys, { config }) {
    logger.info('Scene action refresh_alerts');
    const { count, maxLevel, headline } = await refreshAlerts(gladys, config, {
      force: true,
      silent: true,
    });
    return { count, max_level: maxLevel, headline };
  },
};
