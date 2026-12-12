# Base Theme v1.0 (Built on Shopify Dawn)

A reusable, multi-niche Shopify base theme built on top of **Dawn**. It separates **layout/niche templates** (`store-kits/`), **visual design tokens** (`styles/`), and **motion behavior** (`motion/`) so one codebase can power visually distinct stores through configuration and CLI presets without hard-coded brand values.

---

## Naming Convention (`bt-` / `bt_`)

All custom files, CSS selectors, CSS custom properties, and schema setting IDs use the `bt-` or `bt_` prefix so they stay isolated from Dawn's built-in code:

| Scope | Convention | Example |
| :--- | :--- | :--- |
| Section files | `sections/bt-*.liquid` | `sections/bt-hero-slider.liquid`, `sections/bt-marquee.liquid` |
| Snippet files | `snippets/bt-*.liquid` | `snippets/bt-product-card.liquid`, `snippets/bt-settings-css.liquid` |
| Asset files | `assets/bt-*.css`, `assets/bt-*.js` | `assets/bt-base.css`, `assets/bt-motion.js` |
| CSS classes | `.bt-*` (BEM-style modifiers/elements) | `.bt-container`, `.bt-card__media`, `.bt-btn` |
| CSS variables | `--bt-*` | `--bt-container-width`, `--bt-accent-color`, `--bt-motion-duration` |
| Theme setting IDs | `bt_*` | `bt_card_style`, `bt_border_width`, `bt_motion_level` |

---

## Folder Structure

- `assets/` — Self-hosted stylesheets and vanilla ES6+ scripts (`bt-*.css`, `bt-*.js`), plus bundled Swiper (`bt-swiper-bundle.min.*`, zero external CDNs).
- `config/` — `settings_schema.json` and `settings_data.json` (presets and active store configuration).
- `docs/` — Launch and architecture guides:
  - [docs/NEW-STORE-GUIDE.md](docs/NEW-STORE-GUIDE.md) — Store branching, kit/style/motion switching, and merging base updates.
  - [docs/NEW-STORE-CHECKLIST.md](docs/NEW-STORE-CHECKLIST.md) — End-to-end pre-launch Shopify admin checklist.
  - [docs/HOME-VARIANTS.md](docs/HOME-VARIANTS.md) — Five homepage layouts and live header demo switcher setup.
  - [docs/MOTION-PRESETS.md](docs/MOTION-PRESETS.md) — Motion architecture, preset matrix, and kit pairings.
- `layout/` — `theme.liquid` and `password.liquid` wiring CSS tokens (`snippets/bt-settings-css.liquid`), `bt-base.css`, conditional `bt-motion.*`, and `bt-entry-screen`.
- `locales/` — Storefront and schema localization JSON files.
- `motion/` — Decoupled motion presets (`off.json`, `subtle.json`, `playful.json`, `expressive.json`).
- `scripts/` — CLI helpers (`use-kit.js`, `use-style.js`, `use-motion.js`, `use-home.js`).
- `sections/` — Modular `bt-*.liquid` sections and section groups (`header-group.json`, `footer-group.json`).
- `snippets/` — Reusable Liquid partials (`bt-*.liquid`).
- `store-kits/` — Self-contained niche starter kits (`automobiles`, `beauty`, `coffee`, `fashion`, `games`) with `kit.json`, `settings_data.json`, `templates/`, `sample-products.csv`, and kit-specific `README.md`.
- `styles/` — Decoupled visual theme styles (`minimal.json`, `bold.json`, `warm.json`, `soft.json`, `bold-dark.json`, `neubrutalist.json`).
- `templates/` — JSON templates for home, collection, product, blog, article, page, cart, search, and utility pages.

---

## Store Kits (`store-kits/`)

| Kit | Folder | Default Style | Default Motion | Included Home & Secondary Variants |
| :--- | :--- | :--- | :--- | :--- |
| **Beauty** | `store-kits/beauty` | `Soft` | `Subtle` | `page.home-beauty`, `collection.sidebar`, `product.sticky`, `blog`, `article` |
| **Automobiles** | `store-kits/automobiles` | `Bold` | `Playful` | `page.home-auto`, `collection.sidebar`, `product`, `blog.sidebar`, `article.sidebar` |
| **Games** | `store-kits/games` | `Bold Dark` | `Expressive` | `page.home-games`, `collection`, `product.sticky`, `blog`, `article` |
| **Fashion** | `store-kits/fashion` | `Minimal` | `Subtle` | `page.home-fashion`, `collection.list`, `product.stacked`, `blog`, `article` |
| **Coffee** | `store-kits/coffee` | `Warm` | `Playful` | `page.home-coffee`, `collection`, `product`, `blog.sidebar`, `article.sidebar` |

---

## Style Presets (`styles/` & `config/settings_data.json`)

| Style | File | Palette (`bg` / `text` / `accent`) | Fonts (Heading / Body) | Card / Button / Header / Footer |
| :--- | :--- | :--- | :--- | :--- |
| **Minimal** | `styles/minimal.json` | `#FFFFFF` / `#111111` / `#111111` | Work Sans / Work Sans | `minimal`, filled, `logo-left-menu-center`, light footer |
| **Bold** | `styles/bold.json` | `#FFFFFF` / `#0F172A` / `#2563EB` | Montserrat / Rubik | `bordered`, filled, `logo-left`, dark footer |
| **Warm** | `styles/warm.json` | `#FAF7F2` / `#2C221E` / `#8C4A27` | Playfair Display / Karla | `bordered`, outline, `logo-centered`, dark footer |
| **Soft** | `styles/soft.json` | `#FFFDFB` / `#2D2322` / `#9B5B53` | Lora / Assistant | `shadow`, filled, `logo-centered`, light footer |
| **Bold Dark** | `styles/bold-dark.json` | `#0B0F19` / `#F8FAFC` / `#06B6D4` | Montserrat / Rubik | `overlay`, outline, `logo-left-menu-center`, dark footer |
| **Neubrutalist** | `styles/neubrutalist.json` | `#FAF7F0` / `#000000` / `#0047FF` | Syne / DM Sans | `bordered` (3px + hard offset shadows), filled, `logo-left`, calm cart/account |

---

## Motion Presets (`motion/`)

| Preset | File | `bt_motion_level` | Enabled Site-Wide Modules |
| :--- | :--- | :--- | :--- |
| **Off** *(base default)* | `motion/off.json` | `off` | Zero site-wide motion (`bt-motion.css` and `bt-motion.js` are not loaded). |
| **Subtle** | `motion/subtle.json` | `subtle` | Scroll entrance reveals (`fade`, `fade-up`, `slide-left`, `slide-right`, `mask`, `scale`, `stagger`). |
| **Playful** | `motion/playful.json` | `playful` | Reveals + magnetic desktop buttons + desktop 3D card tilt + fly-to-cart (`fast` / `spring`). |
| **Expressive** | `motion/expressive.json` | `expressive` | Reveals + micro-interactions + word/letter split headlines + desktop image parallax + View Transitions API page transitions (`snappy`). |

Standalone Editor sections (`sections/bt-marquee.liquid`, `sections/bt-sticker-layer.liquid`, `sections/bt-drag-gallery.liquid`) and **Theme settings → Motion → Entry Screen & Age Gate** (`bt_entry_mode`) work independently even when `bt_motion_level` is `off`. All animations honor `prefers-reduced-motion: reduce`.

---

## Home Variants & Page Variants

### Home Variants (`templates/page.home-*.json`)

| Command Key | Template | Target Niche | Hero Style & Niche Sections |
| :--- | :--- | :--- | :--- |
| `beauty` | `templates/page.home-beauty.json` | Beauty | `split` hero, `bt-benefits`, `bt-before-after`, `bt-testimonials` |
| `auto` | `templates/page.home-auto.json` | Automobiles | `contained` hero, `bt-vehicle-finder`, `bt-deals-countdown`, `bt-brand-logos` |
| `games` | `templates/page.home-games.json` | Games | `full-width` hero, `bt-release-countdown`, `bt-platform-tabs`, `bt-top-sellers` |
| `fashion` | `templates/page.home-fashion.json` | Fashion | `full-width` editorial hero, `bt-banner-grid`, `bt-product-carousel` |
| `coffee` | `templates/page.home-coffee.json` | Coffee | `contained` hero, `bt-benefits`, `bt-category-carousel`, `bt-tabbed-products`, `bt-faq` |

### Secondary Page & Layout Variants

| Page / Area | Variants | Templates / Settings |
| :--- | :--- | :--- |
| **Collection** | Classic grid, Sidebar filter, Large-card list | `templates/collection.json`, `templates/collection.sidebar.json`, `templates/collection.list.json` |
| **Product** | Classic left gallery, Stacked gallery, Sticky info panel | `templates/product.json`, `templates/product.stacked.json`, `templates/product.sticky.json` |
| **Blog & Article** | Editorial grid / centered, List / article with sidebar | `templates/blog.json`, `templates/blog.sidebar.json`, `templates/article.json`, `templates/article.sidebar.json` |
| **Pages** | Default, About, FAQ, Landing, Contact, Wishlist | `templates/page.json`, `page.about.json`, `page.faq.json`, `page.landing.json`, `page.contact.json`, `page.wishlist.json` |
| **Cart, Search, 404** | Drawer vs full page cart; dedicated search & 404 templates | `templates/cart.json`, `templates/search.json`, `templates/404.json`, `cart_type` / `bt_enable_cart_drawer` |
| **Header** | Logo left + centered menu, Logo left, Logo centered | `bt_header_layout` (Theme settings & `sections/header.liquid`) |
| **Footer** | 4-column classic, 3-column compact, Centered stacked (`light` / `dark` / `accent` / `theme` tone) | `bt_footer_layout` & `bt_footer_tone` (Theme settings & `sections/bt-footer.liquid`) |

---

## CLI Commands (`package.json`)

```powershell
# Apply a complete store kit (requires clean git tree unless --force is passed)
npm run use-kit <beauty|automobiles|games|fashion|coffee>
npm run use-kit coffee -- --style neubrutalist --motion playful

# Swap style independently (preserves active templates/ and motion settings)
npm run use-style <minimal|bold|warm|soft|bold-dark|neubrutalist>

# Swap motion preset independently (preserves active templates/ and style)
npm run use-motion <off|subtle|playful|expressive>

# Copy a home variant into templates/index.json (sections only, backs up to .backup/)
npm run use-home <beauty|auto|games|fashion|coffee>
```

---

## Development Standards & Validation

- **Theme Editor first:** Configure design tokens, headers, footers, cards, borders, shadows, and motion through theme/section settings rather than hard-coded values.
- **Responsive & accessible:** Verify mobile (`375px`), tablet (`768px`), and desktop (`1200px+`), keep `aria-label` and visible focus states intact, and verify `prefers-reduced-motion: reduce`.
- **Validate before commit:** Run `shopify theme check` and ensure zero errors in `bt-*` files.
- **Preview safely:** Use `shopify theme dev` locally; never push or publish to a live storefront theme unless explicitly requested.
