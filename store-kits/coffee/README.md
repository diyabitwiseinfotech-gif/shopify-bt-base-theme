# Store Kit: Coffee (`Warm` Artisan Roastery)

- **Paired Style:** `Warm` (`#FAF7F2` parchment canvas, `#F2EBE1` oat secondary cards, `#2C221E` espresso ink, `#8C4A27` copper accent, `Playfair Display` + `Karla`)
- **Motion:** `Playful` (`bt-scroll-path` vertical `coffee-pour` animation + entrance reveals)
- **Structural Choices (`docs/kits/coffee.md`):**
  - **Product Card:** `bag-label` (top origin/process + bag weight strip, `1:1` square photo, 5-dot visual roast scale, flavor-note pills, outline quick-add)
  - **Collection Layout:** `collection.roast-shelf` (3-column breathable shelf + inline Roast Profile Scale legend bar)
  - **Product Page:** `product.roastery` (left square gallery + `1:16 Filter` brew-ratio pill, roast intensity dots, tasting notes strip, `bt-subscription-builder` cadence selector for One-Time / Weekly / Bi-Weekly / Monthly)
  - **Cart Drawer:** `sub-roast-drawer` (delivery cadence pill on items, Free Roastery Shipping meter at `$65`, Paper Filters / Sample Tin 1-click toggle or configured cross-sell product)
  - **Header & Footer:** `logo-centered` serif header + dark espresso `3-columns` footer
  - **Home Sections (7):** `bt-hero-slider` (`split`), `bt-benefits` (roast pillars), `bt-scroll-path` (`coffee-pour`), `bt-category-carousel` (`circle`), `bt-roast-finder` (tabs + brew ratio notes + `bag-label` cards), `bt-testimonials`, `bt-faq`

## Shopify Admin Setup Checklist

1. **Apply Kit Locally**
   ```bash
   npm run use-kit coffee
   ```
2. **Import Sample Products CSV**
   - Go to **Shopify Admin → Products → Import**.
   - Upload `store-kits/coffee/sample-products.csv`.
3. **Create Collections**
   - `single-origin` (**Single Origin** — automated rule: Product tag equals `single-origin`)
   - `espresso` (**Espresso Blends** — automated rule: Product tag equals `espresso`)
   - `equipment` (**Brew Equipment** — automated rule: Product tag equals `equipment`)
   - `decaf` (**Decaf** — automated rule: Product tag equals `decaf`)
   - `new-arrivals` (**Fresh Micro-Lots** — automated rule: Product tag equals `new`)
   - `best-sellers` (**Roaster Favorites** — automated rule: Product tag equals `best-seller`)
4. **Create Product Metafields (Settings → Custom data → Products)**
   - **Roast level**: Namespace/key `custom.roast_level` · Type: `Integer` (1–5)
   - **Tasting notes**: Namespace/key `custom.tasting_notes` · Type: `Single-line text` (comma-separated, e.g. `Bergamot, Jasmine, White Peach`)
   - **Origin**: Namespace/key `custom.origin` · Type: `Single-line text` (e.g. `Ethiopia · Washed`)
   - **Brew ratio**: Namespace/key `custom.brew_ratio` · Type: `Single-line text` (e.g. `1:16 Filter`)
5. **Create Navigation Menus (Content → Menus)**
   - **Main menu (`main-menu`)**: `Coffee` (sub-links: Single Origin, Espresso Blends, Decaf), `Equipment`, `Brew Guides` (`/blogs/news`), `Our Roastery` (`/pages/about`), `FAQ`.
   - **Footer menu (`footer`)**: Search, Brewing FAQ, Subscriptions & Shipping, Contact.
6. **Create Pages & Assign Templates**
   - `Our Roastery` / `About` → `page.about`
   - `Brewing FAQ` → `page.faq`
   - `Contact` → `page.contact`
   - `Wishlist` → `page.wishlist` (handle `wishlist`)
7. **Optional Cart Cross-Sell Setting**
   - In **Theme Customizer → Theme settings → Mini Cart & Free Shipping**, optionally pick a filter/tin item in **Roastery drawer cross-sell product** (otherwise shoppers get a 1-click complimentary filter/sample request checkbox).

## Export Ready-to-Upload Theme ZIP

Build a clean, lean theme folder and Shopify-uploadable `.zip` directly from this kit:

```powershell
npm run zip-store coffee
# Output: dist/coffee/ and dist/coffee.zip (ready for Shopify Admin -> Add theme -> Upload zip file)
```
