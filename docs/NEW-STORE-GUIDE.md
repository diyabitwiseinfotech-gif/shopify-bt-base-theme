# New Store Launch & Base Theme Workflow Guide

This repository serves as a single **base theme** engineered with `bt-*` sections, configurable `--bt-*` design tokens, and alternate page templates so one codebase powers visually distinct Shopify storefronts across niches.

---

## 1. Presets & Store Kit Pairings

| Store Kit | Paired Preset | Home Variant | Collection Variant | Product Variant | Blog / Article Variant |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`beauty`** | `Soft` | Home 1 Beauty (`split` hero, `bt-benefits`, `bt-before-after`, `bt-testimonials`) | Sidebar filters (`collection.sidebar`) | Sticky info (`product.sticky`) | Grid cards / Centered |
| **`automobiles`** | `Bold` | Home 2 Auto (`contained` hero, `bt-vehicle-finder`, `bt-deals-countdown`, `bt-brand-logos`) | Sidebar filters (`collection.sidebar`) | Classic gallery (`product`) | List + Sidebar (`blog.sidebar` / `article.sidebar`) |
| **`games`** | `Bold Dark` | Home 3 Games (`full-width` dark hero, `bt-release-countdown`, `bt-platform-tabs`, `bt-top-sellers`) | 4-col grid (`collection`) | Sticky info (`product.sticky`) | Grid cards / Centered |
| **`fashion`** | `Minimal` | Fashion Editorial (`full-width` hero, `featured-first` banners, `minimal` cards) | List / Large-card (`collection.list`) | Stacked gallery (`product.stacked`) | Grid cards / Centered |
| **`coffee`** | `Warm` | Roastery (`split` hero, `bt-benefits`, `bt-category-carousel`, `bt-tabbed-products`, `bt-faq`) | 4-col bordered grid (`collection`) | Classic gallery (`product`) | Brew Guides list + Sidebar (`blog.sidebar` / `article.sidebar`) |

*(All 5 presets — `Minimal`, `Bold`, `Warm`, `Soft`, and `Bold Dark` — are also selectable directly inside **Theme settings -> Change theme style** in the Shopify Theme Editor.)*

---

## 2. Launching a New Store From a Kit

### Step 1 — Create an Isolated Store Branch
Keep `main` (or the base branch) strictly for reusable base-theme improvements. Create one branch per client/niche store:

```bash
git checkout main
git pull
git checkout -b store/<store-slug>
```

### Step 2 — Apply a Store Kit
Ensure the working tree has **no uncommitted changes** (`use-kit` intentionally refuses to run with dirty files):

```bash
npm run use-kit <beauty|automobiles|games|fashion|coffee>
```

What `npm run use-kit` does:
1. Verifies `git status --porcelain` is clean.
2. Backs up your existing `templates/` directory and `config/settings_data.json` into `.backup/<timestamp>/` (git-ignored).
3. Copies `store-kits/<name>/settings_data.json` -> `config/settings_data.json`.
4. Copies `store-kits/<name>/templates/*.json` -> `templates/`.
5. Touches **no other files** (`sections/`, `snippets/`, `assets/`, `layout/`, `config/settings_schema.json` remain untouched).

Review the kit diff and commit it to your store branch:

```bash
git status
git add .
git commit -m "chore: apply <kit> store kit"
```

### Step 3 — Complete Shopify Admin Setup
Follow the kit-specific checklist in `store-kits/<name>/README.md`:
1. **Import sample catalog:** **Admin -> Products -> Import** -> upload `store-kits/<name>/sample-products.csv` (or import your live catalog).
2. **Create collections:** Match the collection handles referenced in your menus and homepage sections (`new-arrivals`, `best-sellers`, niche collections, etc.).
3. **Configure navigation menus:** Build `main-menu` (with nested items if using mega menus) and `footer`.
4. **Create storefront pages & templates:** Assign `page.about`, `page.faq`, `page.contact`, `page.wishlist` (handle `wishlist`), and `page.landing`.
5. **Upload media & test preview:** Open **Online Store -> Themes -> Customize** (never push straight to a live production theme without QA!), upload hero/banner/before-after photography, and link collection/vehicle/platform blocks.

---

## 3. Merging Future Base-Theme Updates Into Store Branches

Because each store lives on its own `store/<slug>` branch and brand look/content stays inside `config/settings_data.json` and `templates/*.json`:

1. Keep base enhancements (new sections, bug fixes, CSS/JS improvements in `sections/`, `snippets/`, `assets/`, `config/settings_schema.json`) committed on `main`.
2. Switch to the store branch and merge `main`:
   ```bash
   git checkout store/<store-slug>
   git merge main
   ```
3. **If merge conflicts occur:**
   - For `config/settings_data.json` or store-customized `templates/*.json`, keep the **store branch version** (`git checkout --ours config/settings_data.json`) unless adding a brand-new required global schema default.
   - For `sections/`, `snippets/`, `assets/`, and `config/settings_schema.json`, accept **`main` (incoming base changes)** cleanly.
4. Run validation before pushing preview updates:
   ```bash
   shopify theme check
   ```
5. Preview safely with `shopify theme dev` before deploying to any store.
