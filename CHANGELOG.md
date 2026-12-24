# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-18

### Added

- First version of the Unwetterzentrale integration: official weather warnings of a region, read from the public DWD feed (Germany, cloud).
- "Weather alerts" device: highest warning level and headline of the main warning.
- Scene trigger "New weather warning", scene action "Check the weather warnings" and dashboard widget "Weather warnings".
- Manifest texts and documentation in English, French, German and Spanish.

### Removed

- The demonstration devices, Open-Meteo weather code and example scene entries of the template.

[Unreleased]: https://github.com/gboulvin/gladys-unwetterzentrale/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-unwetterzentrale/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-unwetterzentrale/releases/tag/v1.1.0
