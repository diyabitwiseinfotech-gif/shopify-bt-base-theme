# New Store Kit Creation & Governance Guide

This guide explains how to launch a store for **any new industry or client** quickly using the base theme, `universal` kit, `npm run new-kit`, and `npm run check-kits`.

---

## 1. Client Intake Questions

Before picking a kit or scaffolding files, ask these 6 questions:

1. **Catalog shape & variants:** Single-SKU goods, multi-option goods (*Color + Size*), or technical SKU/spec-driven hardware?
2. **Primary discovery path:** Do shoppers browse visually (*editorial cards, hotspots, drag reels*), filter technically (*sidebar specs, fitment*), or start with guided tools (*quiz, ratio calculator, spotlight finder*)?
3. **Product page story:** Simple gallery + tabs, stacked lookbook imagery, sticky editorial info, or technical spec sheet?
4. **Cart & upsell goal:** Quick slide-over drawer with shipping meter, sample picker, combo loadout tier, or full-page order sheet?
5. **Visual identity & motion:** Light/dark surface polarity, border/radius feel (`Minimal`, `Soft`, `Warm`, `Bold`, `Bold Dark`, `Neubrutalist`), and subtle vs playful motion?
6. **External business model logic:** Does checkout/pricing need subscriptions, wholesale/B2B pricing, custom bookings, or third-party Shopify Apps?

---

## 2. Three Launch Paths

| Case | Scenario | Recommended Path |
| :--- | :--- | :--- |
| **Case 1: Close to an existing kit** | E.g., Luxury Candles (close to `beauty`), Sporting Hardware (close to `automobiles`), Craft Tea (close to `coffee`), Streetwear (close to `fashion`), Tech Accessories (close to `games`). | Branch `store/<client>`, run `npm run use-kit <closest-kit> -- --style <style> --motion <motion>`, customize brand copy/images, and export with `npm run build-store`. No new reusable kit needed. |
| **Case 2: Normal catalog in a new niche** | E.g., Pet Supplies, Home Decor, Jewelry, Supplements, Stationery — standard multi-variant products without custom app logic. | Scaffold from **`universal`** (`npm run new-kit <name>`), fill out `docs/kits/<name>.md`, swap at least 4 of the 6 structural choices, test with `npm run check-kits`, and verify with `npm run build-store <name> -- --verify`. |
| **Case 3: Unusual business model needing Apps** | E.g., Rentals, Print-on-Demand customizers, Recharge/selling-plan memberships, appointment scheduling, or heavy ERP/B2B gating. | Start from **`universal`** (or Case 1), keep theme sections modular, configure Shopify App Embeds/App Blocks inside templates on the `store/<client>` branch, and keep `"extraSections"` / `"keep"` explicit in `store.config.json`. Never push client app credentials or store-specific blocks into `main`. |

---

## 3. Step-by-Step: Scaffolding & Verifying a New Kit

### Step 1 — Preview or Scaffold the Kit
```powershell
# Preview files without writing (defaults to --from universal)
npm run new-kit pet-supply -- --dry-run

# Create store-kits/<name>/, store-manifests/<name>.config.json, and docs/kits/<name>.md
npm run new-kit pet-supply
# Or clone from another starter kit + override style/motion:
npm run new-kit pet-supply -- --from beauty --style warm --motion playful
```

### Step 2 — Differentiate the Design Brief & Templates
1. Open `docs/kits/<name>.md` and define visual mood, typography, imagery, and 6 structural choices.
2. Customize `store-kits/<name>/kit.json`, `settings_data.json`, and `templates/*.json`:
   - Pick unique combinations across the **6 structural dimensions** (`productCard`, `collectionLayout`, `productPage`, `cartStyle`, `headerLayout`, `homeHero`).
   - Replace `sample-products.csv` rows with authentic niche test products and update `store-kits/<name>/README.md` with any required collections/metafields.

### Step 3 — Validate Rules & Build
```powershell
# Strict check (for main: fails if any two kits share > 2 of 6 choices, and suggests unused variants)
npm run check-kits

# Client store branch mode (allows resembling an existing kit; reports similarity as warnings only)
npm run check-kits -- --warn-only

# Full live dev + route + CSS budget verification + ready-to-upload Shopify ZIP
npm run build-store <name> -- --verify
npm run zip-store <name>
```

---

## 4. When to Promote a Client Kit Into `main`

Only promote a kit from a `store/<client>` branch back into `main` when **all 4 conditions hold**:
1. **Zero client branding:** No client logos, client domain URLs, client store names, trademarked copy, or private uploaded media references remain in `kit.json`, `settings_data.json`, `templates/*.json`, or `sample-products.csv`.
2. **Reusable industry value:** It introduces a genuinely distinct structural layout or reusable niche showcase useful for future clients.
3. **Passes strict uniqueness governance:** `npm run check-kits -- --scope main` exits `0` (**`<= 2` of 6** structural choices shared with every other kit in `main`), all referenced variants/files exist, and `kit.json` + `store.config.json` pass schema checks.
4. **Passes verification:** `shopify theme check` passes cleanly and `npm run build-store <name> -- --verify` passes all 8 routes, asset checks, and the `<= 8` Home CSS file budget.
