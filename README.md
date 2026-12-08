# Base Theme (Built on Shopify Dawn)

A reusable, multi-niche Shopify base theme built on top of **Dawn**. Designed to be adapted across different storefronts (fashion, electronics, beauty, coffee, etc.) through theme settings and sections rather than hard-coded branding or niche content.

## Naming Convention (`bt-` / `bt_`)

All custom files, CSS selectors, CSS custom properties, and schema setting IDs use the `bt-` or `bt_` prefix so they remain isolated and never conflict with Dawn's built-in code:

| Scope | Convention | Example |
| --- | --- | --- |
| Section files | `sections/bt-*.liquid` | `sections/bt-topbar.liquid`, `sections/bt-featured-products.liquid` |
| Snippet files | `snippets/bt-*.liquid` | `snippets/bt-product-card.liquid`, `snippets/bt-settings-css.liquid` |
| Asset files | `assets/bt-*.css`, `assets/bt-*.js` | `assets/bt-base.css` |
| CSS classes | `.bt-*` (BEM-style modifiers/elements) | `.bt-container`, `.bt-card__media`, `.bt-btn--small` |
| CSS variables | `--bt-*` | `--bt-container-width`, `--bt-button-radius`, `--bt-sale-badge-bg` |
| Theme setting IDs | `bt_*` | `bt_sale_badge_bg`, `bt_container_width`, `bt_button_radius` |

## Folder Rules

- `assets/` — Self-hosted stylesheets and vanilla ES6+ JavaScript (`bt-*.css`, `bt-*.js`). Third-party libraries (such as Swiper) must be installed via `npm` and copied as minified bundles into `assets/` (never loaded from external CDNs, no jQuery).
- `config/` — `settings_schema.json` (including the **Base Theme Design** group) and `settings_data.json` (theme presets and active settings).
- `layout/` — `theme.liquid` and `password.liquid`. Custom CSS variables (`snippets/bt-settings-css.liquid`) and `assets/bt-base.css` are loaded in `layout/theme.liquid`.
- `locales/` — Storefront and schema translation JSON files.
- `sections/` — Modular theme sections (`bt-*.liquid`) and section groups (`header-group.json`, `footer-group.json`). Every new section must include a complete `{% schema %}` with sensible defaults, blocks for repeatable content, and a `presets` entry so it can be added from the Theme Editor.
- `snippets/` — Reusable partials (`bt-*.liquid`) rendered via `{% render %}`.
- `templates/` — JSON page templates (`index.json`, `collection.json`, `product.json`, `page.*.json`, etc.).

## Development Standards

- **Theme Editor first**: Colors, typography, spacing, radii, and copy come from theme settings and CSS variables—no hard-coded brand colors, phone numbers, store names, or niche copy.
- **Performance & Accessibility**: Use `image_url` with `widths` and `sizes`, set explicit dimensions/aspect ratios to prevent layout shift, lazy-load below-the-fold images, use semantic HTML, keyboard-accessible controls, `aria-label` on icon buttons, and visible focus states.
- **Responsive**: Mobile-first CSS tested at `375px`, `768px`, and `1200px`.
- **Validation**: Run `shopify theme check` after each change and resolve all errors in `bt-*` files before committing.
- **Safe CLI usage**: Never run `shopify theme push` or `shopify theme publish` unless explicitly requested; use `shopify theme dev` for local preview.
