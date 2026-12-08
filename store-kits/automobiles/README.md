# Store Kit: Automobiles

- **Paired Preset:** `Bold` (Montserrat Bold + Rubik, `#FFFFFF` / `#F1F5F9` cool slate, `#2563EB` electric blue accent, `4px` radius, `bordered` cards, `logo-left` header, `4-columns` dark footer)
- **Home Variant:** `index.json` (Home 2 Automobiles — `contained` hero, `bt-vehicle-finder`, `bt-deals-countdown`, `bt-brand-logos`, `bt-faq`)
- **Chosen Page Templates:** `collection.sidebar` (`collection.json`), `product` classic (`product.json`), `blog.sidebar` (`blog.json`), `article.sidebar` (`article.json`)

## Shopify Admin Setup Checklist

1. **Apply Kit Locally**
   ```bash
   npm run use-kit automobiles
   ```
2. **Import Products CSV**
   - Go to **Shopify Admin -> Products -> Import**.
   - Upload `store-kits/automobiles/sample-products.csv`.
3. **Create Collections (Parts & Vehicle Fitment Targets)**
   - Part Categories: `brakes-rotors` (tag `brakes`), `led-lighting` (tag `lighting`), `intake-exhaust` (tag `intake`), `tools` (tag `tools`), `hot-deals` (tag `deal`).
   - Vehicle Collections (link inside **BT Vehicle finder** blocks): `toyota-camry` (tag `toyota-camry`), `toyota-rav4` (tag `toyota-rav4`), `ford-f150` (tag `ford-f150`), `honda-civic` (tag `honda-civic`).
4. **Configure BT Vehicle Finder in Theme Editor**
   - Open **Home -> BT Vehicle finder -> Vehicle option** blocks and connect each Make/Model/Year block to its matching vehicle collection (`toyota-camry`, `ford-f150`, etc.).
5. **Create Navigation Menus**
   - **Main menu (`main-menu`)**: `Shop Parts` (sub-links: Brakes & Rotors, LED Lighting, Intake, Tools), `Flash Deals`, `Fitment FAQ`, `Workshop Guides` (`/blogs/news`), `Contact`.
   - **Footer menu (`footer`)**: Search, Fitment FAQ, Warranty & Returns, Contact.
6. **Create Pages & Assign Templates**
   - `About` -> `page.about`
   - `Fitment FAQ` -> `page.faq`
   - `Contact` -> `page.contact`
   - `Wishlist` -> `page.wishlist` (handle `wishlist`)
7. **Optional Product Metafields (Settings -> Custom data -> Products)**
   - `custom.fitment_notes` (Multi-line text) — wire inside `main-product` shipping/fitment tab.
   - Tag `new` displays the **New** badge; `Compare at price` triggers the **Sale** badge and sale countdown block.
