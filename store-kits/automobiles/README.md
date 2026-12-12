# Store Kit: Automobiles (`Bold` Technical Parts & Garage)

- **Paired Style:** `Bold` (`#FFFFFF` / `#F1F5F9` cool slate, `#0F172A` deep ink, `#2563EB` electric blue actions, `Montserrat` Bold + `Rubik`, `4px` technical borders)
- **Motion:** `Playful` (`bt-scroll-path` vertical `auto-road` highway coupe + interactive hotspot pins)
- **Structural Choices (`docs/kits/automobiles.md`):**
  - **Product Card:** `spec-sheet` (SKU & fitment pill header, `4:3` studio hardware shot, 2-row Fitment & Category spec table, inline qty stepper + boxed `Add Part`)
  - **Collection Layout:** `collection.parts-catalog` (left filter rail + wide spec-row List View by default showing specs & direct qty/ATC, with Grid toggle)
  - **Product Page:** `product.garage-spec` (`bt_fitment_badge` synced to header Garage selector via `localStorage`, SKU header, stacked gallery, Fitment Matrix / Core Returns / 12-Month Warranty tabs)
  - **Cart Behavior:** `parts-po-table` (dedicated Parts Requisition Page `/cart`, `cart_type: page`, `show_cart_note: true`, SKU & fitment pills on rows)
  - **Header & Footer:** `vehicle-bar-header` (`bt-header-vehicle-bar` Year/Make/Model selector right in the header utility row) + dark `4-columns` footer
  - **Home Sections (9):** `bt-hero-slider` (`contained-garage`), `bt-deals-countdown` (`spec-sheet`), `bt-hotspot-diagram` (interactive 4-pin Shop by System Diagram), `bt-category-carousel` (`square`), `bt-scroll-path` (`auto-road`), `bt-product-carousel` (`spec-sheet`), `bt-banner-grid`, `bt-brand-logos`, `bt-faq`

## Shopify Admin Setup Checklist

1. **Apply Kit Locally**
   ```bash
   npm run use-kit automobiles
   ```
2. **Import Sample Auto Parts CSV**
   - Go to **Shopify Admin → Products → Import**.
   - Upload `store-kits/automobiles/sample-products.csv`.
3. **Create Collections (Part Categories & Vehicle Garage Targets)**
   - **Part Categories**: `brakes-rotors` (tag `brakes`), `led-lighting` (tag `lighting`), `intake-exhaust` (tag `intake`), `tools` (tag `tools`), `hot-deals` (tag `deal`).
   - **Vehicle Fitment Targets** (matching header Garage selector): `toyota-camry` (tag `toyota-camry`), `toyota-rav4` (tag `toyota-rav4`), `ford-f150` (tag `ford-f150`), `honda-civic` (tag `honda-civic`).
4. **Create Product Metafields (Settings → Custom data → Products)**
   - **Fitment notes**: Namespace/key `custom.fitment_notes` · Type: `Single-line text` (e.g. `Toyota Camry 2020–2024 Direct Fit`)
5. **Configure Header Garage Bar & Hotspot Diagram in Theme Editor**
   - In **Header → Vehicle options**, verify/customize the `Label|collection-handle` lines (defaults to `2020-2024 Toyota Camry|toyota-camry`, `2020-2024 Toyota RAV4|toyota-rav4`, `2021-2024 Ford F-150|ford-f150`, `2022-2024 Honda Civic|honda-civic`).
   - In **Home → BT Hotspot Diagram**, upload a clean `1400x900` side/chassis diagram image and optionally link specific products to the 4 pins.
6. **Navigation Menu (Keep your shared `main-menu` safe)**
   - Create a dedicated `Auto Parts Menu` (`auto-menu`): `Shop Parts` (`Brakes & Rotors`, `LED Lighting`, `Intake`, `Tools`), `Flash Deals`, `Fitment FAQ`, `Workshop Guides` (`/blogs/news`).

## Export Ready-to-Upload Theme ZIP

Build a clean, lean theme folder and Shopify-uploadable `.zip` directly from this kit:

```powershell
npm run zip-store automobiles
# Output: dist/automobiles/ and dist/automobiles.zip (ready for Shopify Admin -> Add theme -> Upload zip file)
```
