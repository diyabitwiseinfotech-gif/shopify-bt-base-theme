# New Store Launch & Base Theme Workflow Guide

This repository serves as a single **base theme** engineered with `bt-*` sections, configurable `--bt-*` design tokens, decoupled `styles/` and `motion/` presets, and alternate page templates so one codebase powers visually distinct Shopify storefronts across niches.

---

## 1. Store Kits, Styles, Motion & Variant Matrix

### Store Kits (`store-kits/<name>/`)

| Store Kit | Default Style | Default Motion | Home Variant | Collection Variant | Product Variant | Blog / Article Variant |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`beauty`** | `Soft` | `Subtle` | Home 1 Beauty (`split` hero, `bt-benefits`, `bt-before-after`, `bt-testimonials`) | Sidebar filters (`collection.sidebar`) | Sticky info (`product.sticky`) | Grid / Centered (`blog`, `article`) |
| **`automobiles`** | `Bold` | `Playful` | Home 2 Auto (`contained` hero, `bt-vehicle-finder`, `bt-deals-countdown`, `bt-brand-logos`) | Sidebar filters (`collection.sidebar`) | Classic gallery (`product`) | List + Sidebar (`blog.sidebar`, `article.sidebar`) |
| **`games`** | `Bold Dark` | `Expressive` | Home 3 Games (`full-width` dark hero, `bt-release-countdown`, `bt-platform-tabs`, `bt-top-sellers`) | 4-col grid (`collection`) | Sticky info (`product.sticky`) | Grid / Centered (`blog`, `article`) |
| **`fashion`** | `Minimal` | `Subtle` | Home 4 Fashion (`full-width` editorial hero, `bt-banner-grid`, `bt-product-carousel`) | List / Large-card (`collection.list`) | Stacked gallery (`product.stacked`) | Grid / Centered (`blog`, `article`) |
| **`coffee`** | `Warm` | `Playful` | Home 5 Coffee (`contained` hero, `bt-benefits`, `bt-category-carousel`, `bt-tabbed-products`, `bt-faq`) | 4-col bordered grid (`collection`) | Classic gallery (`product`) | List + Sidebar (`blog.sidebar`, `article.sidebar`) |

### Style Presets (`styles/*.json`)

| Slug | Preset Name | Summary |
| :--- | :--- | :--- |
| `minimal` | **Minimal** | Monochrome `#FFFFFF` / `#111111`, Work Sans, `0px` square minimal cards |
| `bold` | **Bold** | Slate & electric blue `#2563EB`, Montserrat + Rubik, bordered cards, dark footer |
| `warm` | **Warm** | Warm parchment `#FAF7F2` & copper `#8C4A27`, Playfair Display + Karla, outline buttons |
| `soft` | **Soft** | Soft ivory `#FFFDFB` & blush rose `#9B5B53`, Lora + Assistant, shadow cards |
| `bold-dark` | **Bold Dark** | Dark obsidian `#0B0F19` & cyan `#06B6D4`, Montserrat + Rubik, overlay cards |
| `neubrutalist` | **Neubrutalist** | Off-white `#FAF7F0`, `#000000` 3px borders, hard offset shadows, Syne + DM Sans, calm cart/account |

*(Selectable via `npm run use-style <slug>` or inside Shopify Theme Editor → **Theme settings → Change theme style**.)*

### Motion Presets (`motion/*.json`)

| Slug | Preset Name | Behavior |
| :--- | :--- | :--- |
| `off` | **Off** | Base theme default; `bt-motion.css` and `bt-motion.js` do not load (`0 KB`). |
| `subtle` | **Subtle** | Scroll entrance reveals (`fade`, `fade-up`, `slide`, `mask`, `scale`, `stagger`). |
| `playful` | **Playful** | Entrance reveals + desktop magnetic buttons, 3D card tilt, and fly-to-cart (`fast` / `spring`). |
| `expressive` | **Expressive** | Entrance reveals + micro-interactions + word/letter split headlines + desktop parallax + View Transitions API (`snappy`). |

*(Selectable via `npm run use-motion <slug>` or **Theme settings → Motion**. Standalone sections `bt-marquee`, `bt-sticker-layer`, and `bt-drag-gallery` always work regardless of motion level. See [docs/MOTION-PRESETS.md](MOTION-PRESETS.md).)*

### Home & Secondary Page Variants

| Area | Available Variants |
| :--- | :--- |
| **Home** (`use-home`) | `templates/index.json` + `page.home-beauty.json`, `page.home-auto.json`, `page.home-games.json`, `page.home-fashion.json`, `page.home-coffee.json` (see [docs/HOME-VARIANTS.md](HOME-VARIANTS.md)) |
| **Collection** | `collection.json` (grid), `collection.sidebar.json` (sidebar filters), `collection.list.json` (large-card list) |
| **Product** | `product.json` (classic left gallery), `product.stacked.json` (stacked gallery), `product.sticky.json` (sticky info) |
| **Blog / Article** | `blog.json`, `blog.sidebar.json`, `article.json`, `article.sidebar.json` |
| **Pages** | `page.json`, `page.about.json`, `page.faq.json`, `page.landing.json`, `page.contact.json`, `page.wishlist.json` |
| **Cart / Search / 404 / Account** | `cart.json` (drawer or page via `cart_type` / `bt_enable_cart_drawer`), `search.json`, `404.json`, calm transactional mode (`bt_reduce_transactional_intensity`) |
| **Header / Footer** | `bt_header_layout` (`logo-left-menu-center`, `logo-left`, `logo-centered`), `bt_footer_layout` (`4-columns`, `3-columns`, `centered`), `bt_footer_tone` (`light`, `dark`, `accent`, `theme`) |

---

## 2. Launching a New Store From a Kit

### Step 1 — Create an Isolated Store Branch
Keep `main` strictly for reusable base-theme improvements. Create one branch per store:

```powershell
git checkout main
git pull
git checkout -b store/<store-slug>
```

### Step 2 — Apply a Kit, Style, Motion, or Home Variant
Ensure the working tree has **no uncommitted changes** (`use-kit` refuses to run with dirty files unless `-- --force` is passed):

```powershell
# Apply a kit with its default style and default motion
npm run use-kit <beauty|automobiles|games|fashion|coffee>

# Optional: combine any kit + style + motion in one call
npm run use-kit fashion -- --style neubrutalist --motion playful

# Optional: adjust style, motion, or home sections separately later
npm run use-style <minimal|bold|warm|soft|bold-dark|neubrutalist>
npm run use-motion <off|subtle|playful|expressive>
npm run use-home <beauty|auto|games|fashion|coffee>
```

What `npm run use-kit` does:
1. Verifies `git status --porcelain` is clean (unless `--force` is passed).
2. Backs up your existing `templates/` directory and `config/settings_data.json` into `.backup/<timestamp>/` (git-ignored).
3. Applies templates from `store-kits/<name>/templates/*.json` -> `templates/`.
4. Applies the kit's default style (or `--style`) and default motion (or `--motion`) into `config/settings_data.json`.
5. Touches **no other files** (`sections/`, `snippets/`, `assets/`, `layout/`, `config/settings_schema.json` remain untouched).

Review the kit diff and commit it to your store branch:

```powershell
git status
git add .
git commit -m "chore: apply <kit> store kit"
```

### Step 3 — Complete Shopify Admin Setup
Follow the kit-specific checklist in `store-kits/<name>/README.md`:
1. **Import sample catalog:** **Admin → Products → Import** → upload `store-kits/<name>/sample-products.csv` (or import your live catalog).
2. **Create collections:** Match the collection handles referenced in your menus and homepage sections (`new-arrivals`, `best-sellers`, niche collections, etc.).
3. **Configure navigation menus:** Build `main-menu` (with nested items if using mega menus) and `footer`.
4. **Create storefront pages & templates:** Assign `page.about`, `page.faq`, `page.contact`, `page.wishlist` (handle `wishlist`), and `page.landing`.
5. **Upload media & test preview:** Open **Online Store → Themes → Customize** (never push straight to a live production theme without QA!), upload hero/banner/before-after photography, and link collection/vehicle/platform blocks.

---

## 3. Merging Future Base-Theme Updates Into Store Branches

Because each store lives on its own `store/<slug>` branch and brand look/content stays inside `config/settings_data.json` and `templates/*.json`:

1. Keep base enhancements (new sections, bug fixes, CSS/JS improvements in `sections/`, `snippets/`, `assets/`, `config/settings_schema.json`, `styles/`, `motion/`) committed on `main`.
2. Switch to the store branch and merge `main`:
   ```powershell
   git checkout store/<store-slug>
   git merge main
   ```
3. **If merge conflicts occur:**
   - For `config/settings_data.json` or store-customized `templates/*.json`, keep the **store branch version** (`git checkout --ours config/settings_data.json`) unless adding a new required global schema default.
   - For `sections/`, `snippets/`, `assets/`, and `config/settings_schema.json`, accept **`main` (incoming base changes)** cleanly.
4. Run validation before previewing:
   ```powershell
   shopify theme check
   shopify theme dev
   ```

---

## 4. Exporting a Lean Store Build (`npm run build-store`)

When a store configuration is finalized, generate a stripped, bundled production build into `dist/<store>/` without modifying the base theme:

```powershell
# Preview kept/removed files and bundle sizes
npm run build-store <manifest-or-name> -- --dry-run

# Build dist/<store>/ and run shopify theme check
npm run build-store <manifest-or-name>

# Full live route, asset 404, and <= 8 Home CSS budget check
npm run build-store <manifest-or-name> -- --verify
```

Example manifests for each kit live in `store-manifests/*.config.json` (`beauty`, `automobiles`, `games`, `fashion`, `coffee`) on `main`. Real client manifests belong on client `store/*` branches. Note that lean builds remove unused sections from the Theme Editor's **"Add section"** picker unless listed in `extraSections` (`["*"]` or `--include-all-sections`). See [BUILD-STORE.md](BUILD-STORE.md) for the full manifest schema and bundling details.
