# New Store Launch Checklist

Use this checklist whenever launching a brand-new Shopify store from this base theme.

---

## 1. Create the Store Branch from `main`

`main` always stays clean and store-agnostic (no niche copy, brand logos, or store-specific `settings_data.json` overrides).

```bash
# Ensure main is up to date
git checkout main
git pull origin main

# Create a dedicated branch for the new store
git checkout -b store/<store-name>
```

---

## 2. Install Dependencies (First Time on a Machine)

```bash
npm install
```

*(Swiper assets are already self-hosted in `assets/bt-swiper-bundle.min.js` and `assets/bt-swiper-bundle.min.css`, so `npm install` is only needed if updating packages.)*

---

## 3. Apply a Store Kit, Style & Motion Preset

1. Ensure your working tree is clean and apply a kit (or override style/motion independently):
   ```powershell
   npm run use-kit <beauty|automobiles|games|fashion|coffee>
   # Optional overrides:
   npm run use-style <minimal|bold|warm|soft|bold-dark|neubrutalist>
   npm run use-motion <off|subtle|playful|expressive>
   ```
   See [README.md](../README.md) and [docs/NEW-STORE-GUIDE.md](NEW-STORE-GUIDE.md) for all kit pairings, style presets, motion presets, and home/page variants.
2. Link Shopify CLI to the new store and start local preview:
   ```bash
   shopify theme dev --store <new-store>.myshopify.com
   ```

---

## 4. Branding, Colors & Fonts (Theme Editor)

Go to **Online Store → Themes → Customize → Theme settings**:

1. **Logo & Favicon:** Upload your store logo, adjust desktop width, and upload a 32×32 favicon.
2. **Base Theme Design:**
   - Set **Heading font** (`bt_heading_font`) and **Body font** (`bt_body_font`).
   - Adjust **Product card style** (`standard`, `bordered`, `shadow`, `minimal`), **Card radius**, and **Button corner radius**.
   - Configure **Sale / New / Sold out badge** colors.
   - Set **Container width** (`1000px`–`1600px`).
   - Configure **Mini Cart & Free Shipping** threshold (`bt_free_shipping_threshold`) and progress messages.
   - Enable/customize **Newsletter Popup** (`bt_newsletter_popup_enable`) if desired.
   - Enable **RTL layout** (`bt_enable_rtl`) if the primary store language is RTL.
3. **Colors:** Fine-tune `scheme-1` through `scheme-5` if needed.
4. **Social media:** Add store social profile URLs (displayed in `BT Footer`).

---

## 5. Navigation & Header / Footer

1. **Menus (`Content → Menus` or `Online Store → Navigation`):**
   - **Main menu:** Build a 2–3 level menu (e.g., `Shop → Category → Subcategory`) for mega-menu support.
   - **Information:** Links to `About us`, `FAQ`, `Contact`, `Blog`.
   - **Customer service:** Links to `Wishlist`, `Compare`, `Search`, `Catalog` (`/collections/all`).
2. **Header Group (Theme Editor):**
   - **BT Top bar:** Set store welcome text, customer support phone, and link **Wishlist** to `/pages/wishlist`.
   - **Header:** Select `Main menu`, set **Desktop menu type** to `Mega menu` (or `Dropdown`), configure **Enable sticky header**, and link **Wishlist page**.
3. **Footer Group (Theme Editor):**
   - **BT Footer:** Add logo/about text, support phone/email, assign **Information** and **Customer service** menus, and verify newsletter + payment icons.

---

## 6. Collections, Products & Metafields

1. **Collections (`Products → Collections`):** Create category collections plus `New Arrivals` (tag `new`) and `Hot Deals` (tag `deal` or compare-at price > 0).
2. **Products (`Products`):** Import or create products with high-res images (at least 2 images per product for hover image swap), variants (`Color` / `Size`), and compare-at prices where applicable.
3. **Search & Discovery App (`Apps → Search & Discovery`):** Install and enable storefront filters (`Availability`, `Price`, `Product type`, `Color`, `Size`).
4. **Product Metafields (`Settings → Custom data → Products`):**
   - `custom.is_preorder` (`True/false`)
   - `custom.preorder_text` (`Single line text`)
   - `custom.external_url` (`URL`)

---

## 7. Pages, Blog & Legal Policies

1. **Pages (`Online Store → Pages`):**
   - Create `About us`, `Contact` (template: `contact`), `FAQ` (template: `faq`), `Wishlist` (template: `wishlist`), `Compare`.
2. **Blog (`Content → Blog posts`):** Create initial posts in the `News` blog and connect it in **BT Blog posts** on the home page.
3. **Policies (`Settings → Policies`):** Add Refund Policy, Privacy Policy, Terms of Service, and Shipping Policy (automatically linked in `BT Footer` when **Show policy links** is enabled).

---

## 8. Markets, Currency & Checkout

1. **Shopify Markets (`Settings → Markets`):** Configure target countries/regions and currencies (enables the currency selector in `BT Top bar` and Header).
2. **Shipping & Payments (`Settings → Shipping and delivery` / `Payments`):** Verify shipping rates match your `bt_free_shipping_threshold`, and confirm payment providers are active.
3. **Mobile Checkout Test:** On a `375px` viewport (or physical phone), test:
   - Adding a single-variant product and a multi-variant product to cart
   - Updating quantities and removing items in the mini cart drawer
   - Completing a test checkout flow (Bogus Gateway / Test Mode)

---

## 9. Home Page Content

In Theme Editor on the Home page:
1. Upload banner images (desktop + optional mobile) for **BT Hero slider**, **BT Banner grid**, and **BT Promo banner**.
2. Assign collections to **BT Product carousel**, **BT Tabbed products**, **BT Category carousel**, and **BT Featured products**.
3. Assign the `News` blog in **BT Blog posts** and upload partner logos in **BT Brand logos**.

---

## 10. Validation, Commit & Publish

1. Run theme check and confirm zero errors in `bt-*` and modified theme files:
   ```bash
   shopify theme check
   ```
2. Commit the store's configuration:
   ```bash
   git add .
   git commit -m "chore: configure <store-name> theme settings and templates"
   git push -u origin store/<store-name>
   ```
3. Push to the Shopify store as an unpublished theme first, preview, then publish from Shopify Admin (or `shopify theme publish`):
   ```bash
   shopify theme push --unpublished --theme "<Store Name> v1"
   ```

---

## Git Branching Strategy & Pulling Base Fixes

```text
main (clean, store-agnostic base theme)
 ├── store/fashion-co   (store-specific colors, templates/index.json, settings_data.json)
 ├── store/coffee-hub
 └── store/tech-gear
```

- **Rule 1:** Never commit store-specific logos, niche copy, or `settings_data.json` overrides to `main`.
- **Rule 2:** Build all reusable features and bug fixes on `main` first.
- **Rule 3:** Merge base updates into an existing store branch:
  ```bash
  git checkout store/<store-name>
  git fetch origin
  git merge origin/main
  ```
  - If Git reports a conflict in `config/settings_data.json` or `templates/index.json`, **keep the store branch's version** for store content/settings (`git checkout --ours config/settings_data.json`), while accepting base theme bug fixes in `sections/`, `snippets/`, and `assets/`.
  - Re-run `shopify theme check`, test on `shopify theme dev`, and commit the merge.
