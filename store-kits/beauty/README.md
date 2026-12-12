# Store Kit: Beauty (`Soft` Botanical Skincare)

- **Paired Style:** `Soft` (`#FFFDFB` warm ivory, `#F6ECE8` blush secondary, `#9B5B53` dusty rose accent, `Lora` headings + `Assistant` body, `14–16px` rounded corners)
- **Motion:** `Subtle` (`bt-scroll-path` vertical `beauty-drop` animation + entrance reveals)
- **Structural Choices (`docs/kits/beauty.md`):**
  - **Product Card:** `editorial-swatch` (`3:4` tall portrait media, hover secondary texture swap, floating glass-pill quick-add, interactive shade swatch dots, skin-concern pill tag)
  - **Collection Layout:** `collection.sidebar` (`editorial-rail`, 260px left filter sidebar + 3-col portrait grid + inline routine callout banner)
  - **Product Page:** `product.sticky` (`sticky-routine`, stacked columns gallery left + sticky right rail featuring active-ingredient pills `custom.key_ingredients`, shade/size pickers, and inline **Complete Your 3-Step Routine** bundle add-all)
  - **Cart Drawer:** `sample-picker-drawer` (select up to 2 complimentary mini samples + gift wrap toggle + `$80` shipping progress meter)
  - **Header & Footer:** `stacked-editorial` centered wordmark over nav bar + centered light footer
  - **Home Sections (9):** `bt-hero-slider` (`framed-botanical`), `bt-benefits` (`minimal-strip`), `bt-category-carousel` (`portrait`), `bt-featured-products` (`editorial-swatch`), `bt-before-after`, `bt-scroll-path` (`beauty-drop`), `bt-routine-builder` (3-step bundle builder), `bt-testimonials`, `bt-blog-posts`

## Shopify Admin Setup Checklist

1. **Apply Kit Locally**
   ```bash
   npm run use-kit beauty
   ```
2. **Import Sample Skincare Products CSV**
   - Go to **Shopify Admin → Products → Import**.
   - Upload `store-kits/beauty/sample-products.csv`.
3. **Create Collections (Products → Collections → Automated)**
   - `cleansers` (**Cleansers** — tag equals `cleanser`)
   - `serums` (**Serums** — tag equals `serum`)
   - `moisturizers` (**Moisturizers** — tag equals `hydration`)
   - `masks` (**Masks** — tag equals `mask`)
   - `best-sellers` (**Best Sellers** — tag equals `best-seller`)
   - `new-arrivals` (**New Arrivals** — tag equals `new`)
4. **Create Product Metafields (Settings → Custom data → Products)**
   - **Key ingredients**: Namespace/key `custom.key_ingredients` · Type: `Single-line text` (comma-separated, e.g. `15% Vitamin C, Ferulic Acid, Squalane`)
   - **Skin concern**: Namespace/key `custom.skin_concern` · Type: `Single-line text` (e.g. `Dullness & Tone` or `Barrier Repair`)
5. **Create Navigation Menus (Content → Menus)**
   - Keep your shared `Main menu` if testing all 5 kits, or create a dedicated **Beauty Menu** (`beauty-menu`): `Shop Skincare` (Cleansers, Serums, Moisturizers, Masks), `Routines`, `Ingredients`, `Journal` (`/blogs/news`).
   - **Footer menu (`footer`)**: Search, About, FAQ, Contact.
6. **Theme Editor Media & Routine Picks**
   - Upload `1600x900` hero botanical photos to **BT Hero slider**, Week 1 / Week 4 skin close-ups to **BT Before & after**, and optionally bind Step 1–3 products in **BT 3-Step Routine Builder** (defaults to first 3 products in `all` if left blank).

## Export Ready-to-Upload Theme ZIP

Build a clean, lean theme folder and Shopify-uploadable `.zip` directly from this kit:

```powershell
npm run zip-store beauty
# Output: dist/beauty/ and dist/beauty.zip (ready for Shopify Admin -> Add theme -> Upload zip file)
```
