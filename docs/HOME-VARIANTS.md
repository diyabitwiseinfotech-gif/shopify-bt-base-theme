# Home Variants Guide

This base theme ships with three interchangeable homepage layouts designed around reusable `bt-*` sections and global `--bt-*` CSS tokens.

## Variants Overview

| Key | Name | Source Template | Hero Style | Primary Niche Sections |
| :--- | :--- | :--- | :--- | :--- |
| `beauty` | **Home 1 — Beauty** | [templates/page.home-beauty.json](../templates/page.home-beauty.json) / [templates/index.json](../templates/index.json) | `split` | `bt-benefits`, `bt-before-after`, `bt-testimonials`, `bt-tabbed-products`, `bt-blog-posts` |
| `auto` | **Home 2 — Automobiles** | [templates/page.home-auto.json](../templates/page.home-auto.json) | `contained` | `bt-vehicle-finder`, `bt-deals-countdown`, `bt-brand-logos`, `bt-faq` |
| `games` | **Home 3 — Games** | [templates/page.home-games.json](../templates/page.home-games.json) | `full-width` | `bt-release-countdown`, `bt-platform-tabs`, `bt-top-sellers`, `bt-blog-posts` |

Each variant differs in hero style (`split` vs `contained` vs `full-width`), slide height, section ordering, image aspect/shape, card style, and column density.

## Switching the Active Storefront Homepage (`use-home`)

To switch `templates/index.json` to one of the home variants:

```bash
npm run use-home beauty
npm run use-home auto
npm run use-home games
```

What `use-home` does:
1. Backs up your current `templates/index.json` into `.backup/index.<timestamp>.json` (git-ignored).
2. Copies the selected variant JSON into `templates/index.json` without modifying any other files.

## Previewing Multiple Homes on Shopify Pages

You can also assign `page.home-auto` and `page.home-games` as alternate templates on standard Shopify Pages (`Home 2`, `Home 3`) to preview all three home layouts side-by-side without replacing `templates/index.json`.

## Niche Sections Reference

- **Beauty (`bt-benefits`, `bt-before-after`, `bt-testimonials`)**:
  - `bt-benefits`: 2–4 column value proposition strip with built-in icons or custom icon images.
  - `bt-before-after`: Pointer + keyboard accessible comparison slider using CSS `--bt-ba-pos`.
  - `bt-testimonials`: Verified review cards with configurable 1–5 star ratings, avatars, and product links.
- **Automobiles (`bt-vehicle-finder`, `bt-deals-countdown`)**:
  - `bt-vehicle-finder`: Cascading Make -> Model -> Year dropdowns configured purely through `vehicle_rule` blocks in Theme Editor (no third-party app required).
  - `bt-deals-countdown`: Deal banner with `<bt-countdown>` timer paired with a collection product grid.
- **Games (`bt-platform-tabs`, `bt-release-countdown`, `bt-top-sellers`)**:
  - `bt-platform-tabs`: Accessible `<bt-tabs>` platform switcher (`pills` or `underline`) with per-platform badges and CTAs.
  - `bt-release-countdown`: Launch spotlight with cover art, `<bt-countdown>` timer, and pre-order CTA.
  - `bt-top-sellers`: Collection grid with `#1`, `#2`, `#3`... rank badges.
