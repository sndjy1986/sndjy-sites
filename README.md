# sndjy-sites

Combined repo for the sndjy.us subdomain sites. One folder per site, each
deployed as its own Cloudflare project from this repo.

| Folder | Site | Stack | Build | Output |
|---|---|---|---|---|
| `work/` | work.sndjy.us | Static HTML/CSS/JS | none | `work/` itself |
| `distancechecker/` | distancechecker.sndjy.us | Vite + React | `npm run build` | `distancechecker/dist` |
| `dotcamera/` | dotcamera.sndjy.us | Vite + React + TS | `npm run build` | `dotcamera/dist` |
| `shiftreport/` | shiftreport.sndjy.us | Vite + React (Firebase) | `npm run build` | `shiftreport/dist` |

The four pages under work.sndjy.us share their appearance menu and a
**Screensaver** dropdown with Off, Snow, Fireworks, Easter, July 4th, Halloween,
Thanksgiving, and Christmas lights. Selection and settings
sync across navigation and open tabs in the same browser.
See [shared/README.md](shared/README.md) for the effect, controls, and saved settings.

## Cloudflare setup (per site)

Create/connect one Pages (or Workers) project per folder against this repo:

- Root directory: the site's folder
- Build command: `npm run build` (none for `work/`)
- Build output: `dist` (`.` / the folder itself for `work/`)
- Custom domain: the site's existing subdomain (move it from the old
  single-site project to the new one)

Environment: `dotcamera` needs `GEMINI_API_KEY` set in its project settings
(see `dotcamera/.env.example`); it is baked in at build time and must never
be committed.

## History

Imported 2026-12-07 from `WorkHomepage`, `SinglePageDistanceChecker`,
`Cams`, and `shiftreport` (all kept as separate GitHub repos as archive).
Ported as-is; no code changes during the move.
