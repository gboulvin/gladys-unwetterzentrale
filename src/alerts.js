// -----------------------------------------------------------------------------
// Weather warnings: the only network code of the integration.
//
// The warnings come from the public feed of the Deutscher Wetterdienst (DWD),
// the source of the German official warnings (no account, no API key). The
// feed is a JSONP file: `warnWetter.loadWarnings({...});`.
// -----------------------------------------------------------------------------

export const WARNINGS_URL = 'https://www.dwd.de/DWD/warnungen/warnapp/json/warnings.json';

// DWD warning level -> CAP severity (the scene trigger vocabulary).
export const SEVERITIES = { 1: 'minor', 2: 'moderate', 3: 'severe', 4: 'extreme' };

// Several callers (poll, widget, action) ask within seconds: share one read.
const CACHE_MS = 60_000;
const REQUEST_TIMEOUT_MS = 10_000;

let cache = null;

/** Strip the JSONP wrapper and parse the feed. */
export function parseFeed(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end < start) {
    throw new Error('Unexpected DWD warnings feed');
  }
  return JSON.parse(text.slice(start, end + 1));
}

const timestamp = (ms) => (Number.isFinite(ms) ? new Date(ms).toISOString() : '');

/**
 * Keep the warnings of the configured region, at or above the minimum level,
 * the most severe first. A warning is identified by its region, event and
 * start: that is what tells "new" from "already announced".
 */
export function extractAlerts(feed, config) {
  const wanted = config.region.toLowerCase();
  const alerts = [];
  for (const [cell, list] of Object.entries(feed.warnings ?? {})) {
    for (const warning of list) {
      const region = String(warning.regionName ?? '');
      const state = String(warning.state ?? '');
      const matches = region.toLowerCase().includes(wanted) || state.toLowerCase().includes(wanted);
      const level = Number(warning.level);
      if (!matches || !(level >= config.min_level) || !SEVERITIES[level]) {
        continue;
      }
      alerts.push({
        id: `${cell}:${warning.event}:${warning.start}`,
        region,
        level,
        severity: SEVERITIES[level],
        event: String(warning.event ?? ''),
        headline: String(warning.headline ?? ''),
        description: String(warning.description ?? ''),
        start: timestamp(warning.start),
        end: timestamp(warning.end),
      });
    }
  }
  return alerts.sort((a, b) => b.level - a.level || a.region.localeCompare(b.region));
}

/** Count and highest level of a list of alerts (0 = no warning). */
export function summarize(alerts) {
  return {
    count: alerts.length,
    maxLevel: alerts.reduce((max, alert) => Math.max(max, alert.level), 0),
    headline: alerts[0]?.headline ?? '',
  };
}

/**
 * Current alerts for the config. `fetchImpl` is injectable so the tests never
 * touch the network.
 */
export async function loadAlerts(config, { force = false, fetchImpl = fetch } = {}) {
  const now = Date.now();
  if (!force && cache && now - cache.at < CACHE_MS) {
    return extractAlerts(cache.feed, config);
  }
  const response = await fetchImpl(WARNINGS_URL, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`DWD warnings feed answered HTTP ${response.status}`);
  }
  const feed = parseFeed(await response.text());
  cache = { at: now, feed };
  return extractAlerts(feed, config);
}

/** Forget the cached feed (tests, and a config change is handled by extract). */
export function resetAlertsCache() {
  cache = null;
}
