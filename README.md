# Launchpad

A personal website launchpad / shortcut saver: save useful websites by name +
URL so you never forget them, organised in categories, with logos fetched
automatically. Works on phone and desktop.

Live: https://mhdalishan021.github.io/launchpad/

## Usage modes

- **Local (active):** shortcuts are stored on your device/browser only
  (`localStorage`). Private, no account — good for privacy or testing.
- **Cloud (upcoming):** login + cloud storage with sync across devices.
  Shown in the app's mode picker, badged "Upcoming", not functional yet.

On first run the app asks which mode you want; the choice is remembered and
can be reopened anytime from the "💾 Local" button in the header.

## Features (v1)

- Shortcut grid with auto-fetched site logos (letter-tile fallback)
- Add / edit shortcuts (name + URL + category), starter shortcuts included
- Category tabs (AI, Social Media, Office, + your own)
- Right-click (desktop) / long-press (phone) menu: Open, Edit, Move to
  category, Copy URL, Delete
- Search, light / system / dark theme, responsive layout

## Run locally

```bash
npm install
npm start        # http://localhost:4200
npm run build    # production build into dist/
```

Requires Node 20+ (developed on Node 24).

## Architecture

Angular (standalone components + signals), no UI library — hand-rolled CSS
with design tokens in `src/styles.css` for theming.

```
src/app/
  core/       models, seed data, URL utils, services
              ShortcutService      – single source of truth (signals)
              LaunchpadRepository  – storage interface
                LocalLaunchpadRepository – v1 implementation (localStorage)
                (CloudLaunchpadRepository – upcoming, same interface)
              StorageModeService   – Local vs Cloud mode, persisted choice
              ThemeService         – light / system / dark
  features/   categories/ (tabs), shortcuts/ (grid)
  shared/     shortcut-tile, shortcut-dialog, context-menu, mode-picker
```

Components never touch storage directly — everything goes through
`ShortcutService`, which delegates persistence to a `LaunchpadRepository`.
That keeps the codebase DRY and makes Cloud mode a new repository
implementation instead of a rewrite.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the
app with `--base-href /launchpad/` and deploys to GitHub Pages.

## Roadmap

1. **Cloud mode:** Express API + Postgres + authentication/authorization,
   `CloudLaunchpadRepository`, cross-device sync, import local data on login.
2. Drag-to-reorder shortcuts, rename/delete categories.
3. Import/export shortcuts as JSON.
