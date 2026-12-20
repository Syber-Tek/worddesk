<div align="center">

<img src="src/assets/app-icon-dark.png" width="96" alt="WordDesk icon" />

# WordDesk

**Fast, offline-first church presentation software for Windows, macOS and Linux.**

Bilingual scripture · Hymnals · Media slides · Multi-screen projection · NDI &amp; streaming

[![Release](https://img.shields.io/github/v/release/Syber-Tek/worddesk?label=release&color=D4A94A)](https://github.com/Syber-Tek/worddesk/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Syber-Tek/worddesk/total?color=D4A94A)](https://github.com/Syber-Tek/worddesk/releases)
[![CI](https://github.com/Syber-Tek/worddesk/actions/workflows/ci.yml/badge.svg)](https://github.com/Syber-Tek/worddesk/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE)
[![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-555)](#download)

[Website](https://worddesk.org) · [Download](https://github.com/Syber-Tek/worddesk/releases/latest) · [Manual](docs/README.md) · [Report a bug](https://github.com/Syber-Tek/worddesk/issues)

</div>

---

WordDesk is a desktop presentation system built for the room a church service
happens in, not a boardroom. It was made for churches in Ghana and worldwide:
scripture in multiple translations, local-language hymns, bilingual services,
and multi-monitor / OBS / vMix output - all working with **no internet
connection**.

## Screenshots

| Operator console | Bilingual scripture |
| --- | --- |
| <img src="docs/assets/raw/02-dashboard.png" width="420" alt="WordDesk dashboard" /> | <img src="docs/assets/raw/10-bible-bilingual.png" width="420" alt="Bilingual scripture view" /> |
| **Live & next output** | **Stage display** |
| <img src="docs/assets/raw/14-live-and-next.png" width="420" alt="Live and next output" /> | <img src="docs/assets/raw/28-stage-display.png" width="420" alt="Stage confidence monitor" /> |

## Features

### Scripture

- **Dual-translation view** - show two Bibles side by side (e.g. English + Twi
  Asante or Ewe) with book-locked pairing, so the parallel pane always stays on
  the same book, and an adjustable reference line.
- **10 offline translations built in** - NIV, NKJV, KJV, GNT, Ewe and five Twi
  translations, with instant search by reference, keyword or language.
- **Bring your own Bibles** - drop SQL dumps, XML (Zefania, OSIS, USFX) or
  plain-text books into the app data folder and rescan.

### Hymns and songs

- Presbyterian and Methodist hymnals, English and Twi, loaded from category
  subfolders.
- Every hymn becomes a stanza deck with a `1 / 5` position indicator.
- Search **855+ hymns** by number, title or lyric.
- **Chords with live transpose** - ChordPro chords display above the words and
  can be transposed ±11 semitones from the rail without editing the saved song.
- **Tagged sections** - `[Verse 1]`, `[Chorus]`, `[Bridge]` become named slides
  with quick-jump pills while presenting.
- **Song editor** - author your own songs with tagged sections; they are saved
  to your hymn library as editable files.
- **Lines per slide** - one line (teleprompter), two, four, or a whole stanza.

### Media and planning

- **Media slides as first-class items** - image, video and PDF in the service
  order, with *show whole* / *fill screen* framing, live and next thumbnails,
  PDF page stepping, one-click video replay and per-slide mute. YouTube links
  are supported too.
- **Service planner** - drag to reorder, edit any item in place, `live` / `next`
  / `pending` status, plans saved as files, recent plans one click away.
- **Groups and slide actions** - collapse plan items into named groups, and let
  an item advance or clear the output automatically after a set time.
- **Rich text** for custom slides (bold, italic, underline, colour, size) with a
  live preview.
- **Missing-file detection** - a moved file is flagged and can be relinked
  without touching the rest of the plan.

### Output and control

- **Multi-display projection** - independent output window for projectors, TVs
  or capture software.
- **NDI output** - publish the live program as the NDI source `WordDesk` for
  vMix, OBS or NDI Studio Monitor.
- **Streaming layout** - lower-third banner, or a chroma-green background for
  OBS / ATEM keyers.
- **Overlays** - a logo, custom text and a live clock over any slide, in any
  corner.
- **Pre-service countdown** and **auto-advance** with a countdown ring on the
  projector.
- **Mirror / preview window** on the main display - resizable, and it remembers
  its size.
- **Stage display / confidence monitor** - large current slide, live clock,
  up-next preview and an on-air / standby indicator.
- **OBS / vMix ready** - clean capture-window output.
- **Four projector themes** - dark, light, custom image or motion video, with
  four motion backgrounds bundled in, plus a light/dark operator UI.
- **Fade transitions** between slides, with reduced-motion respected.

### Trust

- **100% offline** - content and plans live on your computer. No account, no
  cloud, no telemetry.
- **Updates are opt-in** - checks are off until you turn them on, and an update
  can never interrupt a service in progress.

## What's new in 1.2

- **NDI output**, a **lower-third / chroma** streaming layout, and **overlays**
  (logo, text, live clock).
- **Pre-service countdown**, **auto-advance** with a projector ring, and
  per-item **slide actions**.
- **Chords with live transpose**, a **tagged song editor**, quick-jump section
  pills and configurable lines per slide.
- Collapsible **plan groups**, a **mirror / preview** output window, **rich text**
  for custom slides, and fade **transitions**.

The full log for every release lives on the
[Releases page](https://github.com/Syber-Tek/worddesk/releases).

## Download

Get the latest installers from the
[**Releases page**](https://github.com/Syber-Tek/worddesk/releases/latest).

| Platform | Installer |
| --- | --- |
| Windows 10/11 (64-bit) | `WordDesk-Setup-<version>.exe` |
| macOS - Apple Silicon (M-series) | `WordDesk-<version>-arm64.dmg` |
| macOS - Intel | `WordDesk-<version>-x64.dmg` |
| Linux | `WordDesk-<version>-x86_64.AppImage`, `.deb` or `.rpm` |

Requirements: 64-bit OS, 8 GB RAM minimum (16 GB recommended), ~700 MB disk
for the app and built-in content.

> **macOS first launch:** the builds are not code-signed or notarised, so
> Gatekeeper blocks them. Right-click (or Control-click) **WordDesk.app** →
> **Open** → **Open** once; it opens normally afterwards.

### In-app updates

Updates are managed from **Settings → About & Updates**. Automatic checks are
opt-in (45 seconds after launch, then every 6 hours), downloads and installs
are manual, and a downloaded update is applied the next time you quit normally.
On macOS the update button opens the Releases page instead, because unsigned
apps cannot replace themselves.

## Tech stack

- **Electron 44** + **electron-vite 5** + **Vite 5**
- **React 19** + **Tailwind CSS v4**
- **better-sqlite3** (SQLite, WAL mode) for the offline Bible and hymn library
- **pdfjs-dist** for in-place PDF page rendering
- **electron-updater** for opt-in, GitHub-hosted updates
- **grandi** (NDI 6) for native NDI output
- **Sonner** toasts, React Icons / Iconly

## Development

Requirements: **Node.js 22** (LTS) and npm.

```bash
git clone https://github.com/Syber-Tek/worddesk.git
cd worddesk
npm install

npm run dev      # run the app with hot reload
npm test         # test suite
npm run build    # production bundles
npm start        # preview the production build
npm run package  # unpacked app in out/ + release/
npm run make     # installers in release/
```

`npm run make` builds the platform installers locally with electron-builder.
The native `better-sqlite3` module ships N-API prebuilds, so no Visual Studio
toolchain is needed.

## Releasing

Releases are built by GitHub Actions and published to this repository:

1. **Actions → Release → Run workflow** and pick `patch`, `minor` or `major`.
2. The workflow runs the tests, bumps `package.json`, commits, tags `v<version>`
   and starts **Build and Release WordDesk Cross-Platform Executables**.
3. That workflow builds every platform, publishes the installers plus the
   `latest*.yml` update manifests, and pings the website to revalidate.

A pushed `v*` tag does the same thing directly. The local fallback is
`npm run release` (patch), `release:minor` or `release:major`.

## Contributing

Issues and pull requests are welcome - open an
[issue](https://github.com/Syber-Tek/worddesk/issues) or send a PR.

- Keep changes scoped and testable; `npm test` must pass.
- Never commit secrets, Bible/song content you do not have rights to, or build
  output (`out/`, `release/`, `dist/`).

## Roadmap

See [ROADMAP.md](ROADMAP.md) for delivery status and
[FEATURE_BACKLOG.md](FEATURE_BACKLOG.md) for what is next.

## License

WordDesk is free software under the
[GNU General Public License v3.0](LICENSE).

You may run, study, share and modify it, and distribute modified versions, as
long as derivative works stay under the GPL and their source stays available.
There is no warranty.

Copyright © 2026 Syber-Tek.

---

<div align="center">

Built with care by **Syber-Tek** for churches everywhere.

**[worddesk.org](https://worddesk.org)**

</div>
