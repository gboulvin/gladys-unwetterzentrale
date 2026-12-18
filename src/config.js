// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// the manifest. The SDK fetches it (`gladys.getConfig()`) and notifies every
// change (`gladys.onConfigUpdated()`); this module gives the defaults and
// normalizes the received object so the rest of the code never sees `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  // Part of a warning region or state name (e.g. "Berlin", "Kreis Konstanz").
  region: 'Berlin',
  // Lowest warning level kept, 1 (minor) to 4 (extreme). A string, like the
  // manifest select value; normalizeConfig turns it into a number.
  min_level: '1',
  // Seconds between two reads of the DWD service. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 300,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const region = typeof raw.region === 'string' ? raw.region.trim() : '';
  const minLevel = Number(raw.min_level ?? DEFAULT_CONFIG.min_level);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    region: region || DEFAULT_CONFIG.region,
    // Form values arrive as strings.
    min_level: minLevel >= 1 && minLevel <= 4 ? minLevel : Number(DEFAULT_CONFIG.min_level),
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
  };
}
