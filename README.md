# @grudge/game-core

Shared game controllers, animation systems, HUD components and data for Grudge Studio, built as plain ES modules and served at **https://libs.grudge-studio.com**.

- **Reference docs (new):** https://libs.grudge-studio.com/docs/ , source in [`public/docs/`](public/docs/)
- **Repo:** https://github.com/MolochDaGod/grudge-game-core

## What is on the site

| URL | Content |
|---|---|
| `/index.js`, `/controllers/`, `/animation/`, `/data/`, `/ui/`, `/types/` (each `index.js`) | The library, one entry per subpath export in `package.json` |
| `/docs/` | Reference for Spawn's CDN and asset system, Spawn engine 6/7 environments and rooms, behavior modules, the Grudge games CDN (characters, animations, eras), and the Grudge ID / UUID linking system, GRD1 saves and sync rules |

Docs pages (all static HTML, no build step of their own; Vite copies `public/` into `dist/`):

| Page | Covers |
|---|---|
| [`index.html`](public/docs/index.html) | Overview diagram, hosts, how this site deploys |
| [`spawn-cdn.html`](public/docs/spawn-cdn.html) | Spawn asset store: `cdn/` names, `value.<sha256>` uploads, hosts, caching |
| [`environments.html`](public/docs/environments.html) | Engine 6 vs 7, build room (`@dev`) vs published, env variable **names**, deploy targets |
| [`modules.html`](public/docs/modules.html) | How THC da Streetz and Grudge Warlords compose behavior modules; build/push flow |
| [`games-cdn.html`](public/docs/games-cdn.html) | assets / ObjectStore / character studio / WCS; how a Spawn world consumes them |
| [`identity.html`](public/docs/identity.html) | `grudge_id`, `spawn_user_id`, `spawn_gid` (UUID v5), JWT verification |
| [`sync-grd1.html`](public/docs/sync-grd1.html) | Sync rules and the GRD1 byte format |
| [`glossary.html`](public/docs/glossary.html), [`caveats.html`](public/docs/caveats.html) | Terms; what is unconfirmed |

Each statement is tagged **confirmed**, **observed** or **unconfirmed**. Keep that convention when editing, and never add tokens, secrets, wallet keys, private repo links or auth-only endpoints. Environment variables are listed by name only.

## Using the library

`three` (and optionally `react`) are external; supply them with an import map or your bundler.

```js
import { configureCdn, getModelForCharacter } from "https://libs.grudge-studio.com/data/index.js";
configureCdn("https://assets.grudge-studio.com"); // default
getModelForCharacter("orc", "warrior");
```

## Develop

```bash
npm install
npm run typecheck
npm run build        # vite build -> dist/
```

## Deploy

Vercel project `grudge-game-core` (see `vercel.json`): `npm run build`, output `dist/`. Merging to `main` is the release. Verify with:

```bash
curl -sI https://libs.grudge-studio.com/docs/ | head -3
```

## Changes

See [CHANGELOG.md](CHANGELOG.md).
