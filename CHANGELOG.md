# Changelog

All notable changes to this project. Dates are America/Chicago.

## [Unreleased] - 2026-12-13

### Added
- `/docs/` reference section (static HTML in `public/docs/`, shipped by Vite's `public/` copy):
  - Spawn CDN and asset system: `cdn/` name shapes, content-addressed `value.<sha256>` uploads, the 4.5 MB / upload-target path, hosts, caching, and how engine 6 and 7 world code references assets.
  - Environments: Spawn engine 6 vs 7 worlds, build room (`@dev`) vs published, dev links, `spawn preview` / `spawn play --room dev`, environment variable names for the Grudge services (names only), and per-surface deploy targets.
  - Behavior modules: engine 7 tools/properties/schemas with THC da Streetz traversal as the worked example, the engine 6 tree used by Grudge Warlords, and the build, push, verify and publish flow.
  - Grudge games CDN: assets, ObjectStore, character studio (`/viewer?studio=1&era=warlords`), WCS; eras, race kits, animation packs, and how a Spawn world consumes them.
  - Identity: `grudge_id` as the canonical id, `spawn_user_id` and `spawn_gid` (UUID v5, namespace `6f1c2a4e-7b0d-5e3a-9c41-6772756467e1`) as linked aliases, and Spawn `player:token` JWT verification against Spawn's JWKS.
  - Sync rules (newest `at` wins, bag and stash fill only when empty, a GRD1 import overwrites them, one gold purse) and the GRD1 frame format, with a verified example and reference decoder.
  - Glossary and a caveats page listing what is unconfirmed.
- `README.md` (this repo had none): what the site serves, docs map, develop and deploy notes.
- `CHANGELOG.md`.

### Notes
- Docs only; no change to the library's exports or runtime behavior.
- The site root (`/`) keeps serving the library entry module; the docs live under `/docs/`.

## [0.1.0] - 2026-06-09 .. 2026-06-22
- Initial `@grudge/game-core` package: controllers, animation, data (model manifest, weapon types, CDN config), HUD, types.
- 3-state UI: build mode, per-mode hotbar, `ModeIndicator` (2026-06-10).
- `vercel.json` and build script fix for the CDN deploy (2026-06-09).
- `favicon.ico` in `public/` for libs.grudge-studio.com (2026-06-22).
