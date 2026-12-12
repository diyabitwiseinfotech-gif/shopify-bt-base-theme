# Build-Store System (`npm run build-store`)

Produces a lean, store-specific Shopify theme into `dist/<store>/` from the full base theme without modifying any source files.

> [!IMPORTANT]
> **Lean builds and the Theme Editor "Add section" list:** Because a lean build strips unused section files (`sections/*.liquid`) and their CSS/JS, those unused sections will no longer appear in the Shopify Theme Editor's **"Add section"** picker. If the merchant needs to add extra sections later in the Theme Editor, either list them in `extraSections` or pass `"extraSections": ["*"]` / `--include-all-sections`.

---

## 1. Commands

```powershell
# Preview what will be kept/removed, bundle sizes, and warnings (writes nothing to dist/)
npm run build-store <manifest> -- --dry-run

# Build dist/<store>/, generate BUILD-INFO.json, and run shopify theme check
npm run build-store <manifest>

# Keep every section in the Theme Editor ("Add section" stays complete)
npm run build-store <manifest> -- --include-all-sections

# Run live verification after building (starts shopify theme dev on dist/<store>/,
# tests 8 storefront routes, checks asset HTTP status, and enforces <= 8 CSS files on Home)
npm run build-store <manifest> -- --verify
```

`<manifest>` can be a path (`store-manifests/coffee.config.json`) or an example name (`coffee`, `beauty`, `automobiles`, `games`, `fashion`), which resolves to `store-manifests/<name>.config.json`.

---

## 2. Store Manifest Format (`store.config.json`)

Only example manifests live in `store-manifests/` on `main`. Create real client store manifests on their own `store/<slug>` branches. Build outputs go to `dist/` (git-ignored).

```json
{
  "store": "coffee",
  "kit": "coffee",
  "style": "warm",
  "motion": "playful",
  "home": "coffee",
  "locales": ["en"],
  "pages": {
    "collection": "collection",
    "product": "product",
    "blog": "blog.sidebar",
    "article": "article.sidebar",
    "extra": ["about", "contact", "faq"]
  },
  "extraSections": ["bt-marquee"],
  "features": {
    "wishlist": true,
    "compare": false,
    "cartDrawer": true,
    "atcPopup": true,
    "newsletterPopup": false,
    "quickView": true,
    "demoHomeSwitcher": false,
    "entryScreen": false
  },
  "keep": []
}
```

### Field Reference

| Field | Purpose | Options |
|---|---|---|
| `store` | Output folder name under `dist/<store>/` | Slug string (e.g. `coffee`) |
| `kit` | Base store kit templates & default kit preset | `beauty`, `automobiles`, `games`, `fashion`, `coffee` |
| `style` | Style preset applied on top of kit settings | `minimal`, `bold`, `warm`, `soft`, `bold-dark`, `neubrutalist` |
| `motion` | Motion preset applied into settings (`bt_motion_level` + overrides) | `off`, `subtle`, `playful`, `expressive` |
| `home` | Homepage kit variant copied to `templates/index.json` | `beauty`, `auto`, `games`, `fashion`, `coffee` |
| `locales` | Language locale codes to retain (`.json` + `.schema.json`) | e.g. `["en"]` (all keys preserved; unused language files dropped) |
| `pages.collection` | Active collection template (becomes `templates/collection.json`) | `collection`, `collection.sidebar`, `collection.list` |
| `pages.product` | Active product template (becomes `templates/product.json`) | `product`, `product.stacked`, `product.sticky` |
| `pages.blog` | Active blog template (becomes `templates/blog.json`) | `blog`, `blog.sidebar` |
| `pages.article` | Active article template (becomes `templates/article.json`) | `article`, `article.sidebar` |
| `pages.extra` | Kept `page.<name>.json` and `customers/*.json` templates | e.g. `["about", "contact", "faq"]` (`wishlist` kept automatically if `features.wishlist` is true; `customers/*` always kept) |
| `extraSections` | Additional sections kept beyond template dependencies | Array of section names (`"bt-marquee"`), or `["*"]` to keep all sections |
| `features` | Feature toggles controlling snippet/JS/CSS inclusion and markup stripping | `wishlist`, `compare`, `cartDrawer`, `atcPopup`, `newsletterPopup`, `quickView`, `demoHomeSwitcher`, `entryScreen` |
| `keep` | Manual escape hatch of relative file paths always kept | e.g. `["sections/custom-promo.liquid"]` |

---

## 3. Dependency Detection & Pruning Rules

1. **Core files always kept:** `layout/theme.liquid`, `layout/password.liquid`, core JSON templates (`404.json`, `cart.json`, `list-collections.json`, `page.json`, `password.json`, `search.json`, `gift_card.liquid`, `customers/*.json`), active section groups (`sections/header-group.json`, `sections/footer-group.json`, `sections/bt-overlay-group.json`), Dawn core assets (`base.css`, `constants.js`, `pubsub.js`, `global.js`, `details-disclosure.js`, `details-modal.js`, `search-form.js`, `standard-actions-override.js`), and `sections/cart-notification-*.liquid`.
2. **Static graph scan:**
   - Parses kept `templates/*.json` and section groups (`sections/*-group.json`) for every `"type"` section ID.
   - Recursively scans kept `.liquid` files (ignoring `{% doc %}...{% enddoc %}` blocks and `#` comments) for `render`, `include`, `section`, `sections`, `asset_url`, and `render 'bt-stylesheet', asset: '...'`.
   - Scans kept `.js` files for static section IDs (`section_id=`, `sections:`, etc.) — e.g. `sections/cart-drawer.liquid` or `sections/pickup-availability.liquid`.
3. **Dynamic references:** If a Liquid `render`/`include`/`asset_url` expression or JS `section_id=` lookup cannot be resolved statically, `build-store` emits a `WARN file:line` message (also recorded in `BUILD-INFO.json`) and preserves matching-prefix files / active sections conservatively.
4. **Locale retention:** Translation keys inside kept locale files are **never** pruned. Only unused language files outside `manifest.locales` (plus `*.default.json` fallback) are dropped.
5. **Settings schema & preset resolution:**
   - `config/settings_data.json` is written with **only** the resolved `current` values and the **single** active preset under `presets` (`Minimal`, `Bold`, `Warm`, `Soft`, `Bold Dark`, or `Neubrutalist`).
   - `config/settings_schema.json` only removes optional base groups (`Demo Home Switcher`, `Motion`) if zero kept Liquid, CSS, JS, or non-config JSON files reference any setting ID from that group. When unsure, the group is kept.

---

## 4. Production Asset Bundling (At Most 3 Bundles)

While the base theme keeps split CSS/JS modules for maintainability, `build-store` automatically bundles kept stylesheets and small feature/motion JS modules inside `dist/<store>/assets/` into at most 3 asset slots (plus optional lazy `bt-swiper-bundle.min.js` when a carousel section is kept):

| Output Asset | Contents | How Loaded in Built Theme |
|---|---|---|
| `assets/bt-store-core.css` | Kept Dawn `component-*.css` core styles, `bt-core.css`, `bt-topbar.css`, `bt-header.css`, `bt-footer.css`, and (if enabled) `bt-entry-screen.css` | Blocking `stylesheet_tag` right after `bt-settings-css` |
| `assets/bt-store-sections.css` | All kept section/template CSS files (in sorted deterministic order) + `bt-swiper-bundle.min.css` (if used) | Blocking `stylesheet_tag` right after `bt-store-core.css` |
| `assets/bt-store-features.css` | Enabled overlay/feature CSS (`bt-cart-drawer.css`, `bt-atc-popup.css`, `bt-compare.css`, `bt-newsletter-popup.css`) + active motion CSS modules | Non-blocking `bt-stylesheet` preload |
| `assets/bt-store-features.js` | Enabled feature scripts + active motion JS modules + small kept section scripts (syntax-checked via Node `vm.Script`) | Deferred `<script>` before `</body>` |

Removed individual `bt-*.css` / `bt-*.js` files are dropped from `dist/<store>/assets/` and their redundant `render 'bt-stylesheet'` / `<link>` / `<script>` tags are stripped cleanly from the built Liquid files.

---

## 5. Build Metadata & Verification

- Every real build writes `dist/<store>/BUILD-INFO.json` containing the base git commit/tag/branch, resolved manifest, file counts (`sourceFiles`, `keptFiles`, `removedFiles`), byte sizes (`sourceBytes`, `distBytes`, `savedBytes`, per-bundle bytes), `removedSettingsGroups`, and all `warnings`.
- Every real build automatically runs `shopify theme check --path dist/<store>` and fails on errors.
- Passing `--verify` starts `shopify theme dev` on `dist/<store>`, fetches `/` (Home), `/collections/all`, a product page, a blog post, `/cart`, `/search?q=a`, a 404 route, and `/account`, verifies no HTTP >= 400 (except 404 route), no `Liquid error` / missing asset/snippet/section message, zero asset 404s, and fails if Home requests **more than 8 CSS files**.
