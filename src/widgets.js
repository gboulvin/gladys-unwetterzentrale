// -----------------------------------------------------------------------------
// Dashboard widget: the warnings of the configured region.
//
// Declared in the manifest `widgets`, registered by index.js with
// `gladys.onWidgetGet` / `onWidgetAction`. The content is declarative: the core
// renders it with its own theme and translations.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { loadAlerts } from './alerts.js';
import { alertsDevice, refreshAlerts } from './devices/alerts.js';

const logger = createLogger({ name: 'widgets' });

// Widget key, as declared in the manifest `widgets` field.
export const ALERTS_WIDGET = 'alerts_overview';

const ACTIONS = { REFRESH: 'refresh' };

const MAX_CARDS = 5;

const LEVEL_COLORS = {
  1: WIDGET_COLORS.INFO,
  2: WIDGET_COLORS.WARNING,
  3: WIDGET_COLORS.DANGER,
  4: WIDGET_COLORS.DANGER,
};

const clip = (text, max) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

export const WIDGETS = {
  [ALERTS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${ALERTS_WIDGET}`);
      let alerts = [];
      let unavailable = false;
      try {
        alerts = await loadAlerts(config);
      } catch (err) {
        logger.error('Widget: warnings unavailable', err);
        unavailable = true;
      }
      const components = [
        // Live tile bound to the device feature: follows the published states.
        {
          type: 'value',
          label: { en: 'Highest level', fr: 'Niveau max', de: 'Höchste Stufe', es: 'Nivel máximo' },
          icon: 'alert-triangle',
          device_feature: alertsDevice.featureExternalId(gladys, 'level'),
        },
        {
          type: 'status',
          items: [
            {
              label: { en: 'Region', fr: 'Région', de: 'Region', es: 'Región' },
              icon: 'map-pin',
              value: clip(config.region, 40),
              color: WIDGET_COLORS.NEUTRAL,
            },
            unavailable
              ? {
                  label: { en: 'Warnings', fr: 'Alertes', de: 'Warnungen', es: 'Alertas' },
                  icon: 'wifi-off',
                  value: {
                    en: 'Unavailable',
                    fr: 'Indisponible',
                    de: 'Nicht verfügbar',
                    es: 'No disponible',
                  },
                  color: WIDGET_COLORS.DANGER,
                }
              : {
                  label: { en: 'Warnings', fr: 'Alertes', de: 'Warnungen', es: 'Alertas' },
                  icon: 'alert-circle',
                  value: alerts.length,
                  color: alerts.length > 0 ? WIDGET_COLORS.WARNING : WIDGET_COLORS.SUCCESS,
                },
          ],
        },
      ];
      if (alerts.length > 0) {
        components.push({
          type: 'card-list',
          display: 'list',
          items: alerts.slice(0, MAX_CARDS).map((alert) => ({
            title: clip(alert.headline || alert.event, 80),
            subtitle: clip(alert.region, 80),
            date: alert.start || undefined,
            badge: { text: `${alert.level}/4`, color: LEVEL_COLORS[alert.level] },
          })),
        });
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      });
      // The device features are live; the computed rows follow this TTL.
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${ALERTS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const { count } = await refreshAlerts(gladys, config, { force: true, silent: true });
        return {
          en: `${count} warning(s) for the region.`,
          fr: `${count} alerte(s) pour la région.`,
          de: `${count} Warnung(en) für die Region.`,
          es: `${count} alerta(s) para la región.`,
        };
      }
      // Throwing acks the action as failed: the message reaches the user.
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/**
 * Freshness nudge: ask the core to re-pull every widget now instead of waiting
 * for the TTL (after a config change or a (re)connection).
 */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
