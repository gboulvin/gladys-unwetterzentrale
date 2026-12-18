// Shared DWD feed fixtures (no network in the tests).

export const FEED = {
  warnings: {
    111000000: [
      {
        regionName: 'Stadt Berlin',
        state: 'Berlin',
        level: 2,
        event: 'STARKREGEN',
        headline: 'Amtliche WARNUNG vor STARKREGEN',
        description: 'Es tritt Starkregen auf.',
        start: 1_700_000_000_000,
        end: 1_700_003_600_000,
      },
      {
        regionName: 'Stadt Berlin',
        state: 'Berlin',
        level: 4,
        event: 'ORKAN',
        headline: 'Amtliche UNWETTERWARNUNG vor ORKAN',
        start: 1_700_000_000_000,
        end: 1_700_003_600_000,
      },
    ],
    808000000: [
      { regionName: 'Kreis Konstanz', state: 'Baden-Württemberg', level: 1, event: 'FROST' },
    ],
  },
};

export const feedText = `warnWetter.loadWarnings(${JSON.stringify(FEED)});`;

export const fakeFetch = (body = feedText, status = 200) => {
  const calls = [];
  const impl = async (url) => {
    calls.push(url);
    return { ok: status === 200, status, text: async () => body };
  };
  impl.calls = calls;
  return impl;
};
