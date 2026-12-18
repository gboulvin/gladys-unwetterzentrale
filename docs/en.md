# Unwetterzentrale

Official severe weather warnings for your region, read from the public feed of the Deutscher Wetterdienst (DWD). No account and no API key are needed; the service is reached over the Internet (cloud) and covers Germany.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Unwetterzentrale** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

- **Region**: part of the name of a district, city or state as the DWD writes it (`Berlin`, `Kreis Konstanz`, `Bayern`). A warning is kept when its region or state contains this text.
- **Minimum level**: 1 (minor) to 4 (extreme). Warnings below it are ignored.
- **Refresh interval**: how often the feed is read, from 60 to 3600 seconds.

The **Check the warnings now** button reads the feed and tells how many warnings were found.

## Usage

The **Weather alerts** device appears in the Discovery tab. It has two features: the highest warning level of the region (0 = no warning, 4 = extreme) and the headline of the most severe warning.

## Scenes and dashboards

- **Trigger "New weather warning"**: fired once for each warning issued after the integration started (warnings already active at start-up are not replayed). Filter by severity; the scene gets `severity`, `level`, `event`, `region` and `headline`.
- **Action "Check the weather warnings"**: reads the feed now and returns `count`, `max_level` and `headline` to the following actions.
- **Widget "Weather warnings"**: the highest level, the region, the number of warnings, the most severe ones and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-unwetterzentrale/issues).
