# Home Variants & Header Demo Switcher Guide

This base theme ships with five interchangeable homepage layouts designed around reusable `bt-*` sections and configurable `--bt-*` CSS tokens.

## Variants Overview

| Key | Name | Template File | Hero Style | Demo Preset Look |
| :--- | :--- | :--- | :--- | :--- |
| `beauty` | **Home 1 — Beauty** | [templates/page.home-beauty.json](../templates/page.home-beauty.json) | `split` | `Soft` (ivory/blush/rose, pill buttons, centered logo, centered light footer) |
| `auto` | **Home 2 — Automobiles** | [templates/page.home-auto.json](../templates/page.home-auto.json) | `contained` | `Bold` (white/slate/electric blue, `4px` bordered cards, left logo, 4-col dark footer) |
| `games` | **Home 3 — Games** | [templates/page.home-games.json](../templates/page.home-games.json) | `full-width` | `Bold Dark` (obsidian dark `#0B0F19`, cyan `#06B6D4` outline CTAs, 3-col dark footer) |
| `fashion` | **Home 4 — Fashion** | [templates/page.home-fashion.json](../templates/page.home-fashion.json) | `full-width` | `Minimal` (strict `#FFFFFF`/`#111111` monochrome, `0px` square cards) |
| `coffee` | **Home 5 — Coffee** | [templates/page.home-coffee.json](../templates/page.home-coffee.json) | `contained` | `Warm` (parchment `#FAF7F2`, copper-brown `#8C4A27` outline CTAs, 3-col dark footer) |

---

## Option A: Switch the Main Homepage (`/` via `use-home`)

```bash
npm run use-home beauty
npm run use-home auto
npm run use-home games
npm run use-home fashion
npm run use-home coffee
```

This backs up `templates/index.json` into `.backup/` and copies the selected template into `templates/index.json` (sections only). For a complete niche store launch including `settings_data.json` presets and secondary templates, use `npm run use-kit <name>` instead.

---

## Option B: Switch Homes Live via Header Navigation (`Home -> Home 1..5`)

When **Theme settings -> Demo Home Switcher -> Enable per-page styling on home-* templates** is checked (default `true`), opening any `page.home-*` page automatically applies that Home's colors, surface tones, radii, button style, card style, header layout, and footer tone—so clicking **Home 1 / Home 2 / Home 3 / Home 4 / Home 5** in your header switches both sections and styling inside a single demo store.

### Admin Setup Steps:
1. In **Shopify Admin -> Online Store -> Pages**, create pages and assign their templates:
   - `Home 1` -> `page.home-beauty` (`/pages/home-1`, or use `/` directly)
   - `Home 2` -> `page.home-auto` (`/pages/home-2`)
   - `Home 3` -> `page.home-games` (`/pages/home-3`)
   - `Home 4` -> `page.home-fashion` (`/pages/home-4`)
   - `Home 5` -> `page.home-coffee` (`/pages/home-5`)
2. In **Content -> Menus -> Main menu**, add **`Home`** with sub-links pointing to those pages (`Home 1`, `Home 2`, `Home 3`, `Home 4`, `Home 5`).
3. On real single-brand client stores, uncheck **Enable per-page styling on home-* templates** so all pages strictly follow one global preset.
