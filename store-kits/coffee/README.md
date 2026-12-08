# Store Kit: Coffee

- **Paired Preset:** `Warm` (Playfair Display serif headings + Karla body, `#FAF7F2` cream canvas, `#F2EBE1` oat secondary, `#2C221E` espresso ink, `#8C4A27` roast copper accent, `outline` buttons, `bordered` cards, `logo-centered` header, `3-columns` dark espresso footer)
- **Home Variant:** Custom Roastery `index.json` (`split` hero, `bt-benefits` Roast Craft, `bt-category-carousel` circular brew profiles, `bt-tabbed-products`, `bt-testimonials`, `bt-faq`)
- **Chosen Page Templates:** `collection` 4-col grid (`collection.json`), `product` classic (`product.json`), `blog.sidebar` Brew Guides list+sidebar (`blog.json`), `article.sidebar` (`article.json`)

## Shopify Admin Setup Checklist

1. **Apply Kit Locally**
   ```bash
   npm run use-kit coffee
   ```
2. **Import Products CSV**
   - Go to **Shopify Admin -> Products -> Import**.
   - Upload `store-kits/coffee/sample-products.csv`.
3. **Create Collections**
   - `single-origin` ("Single Origin" — tag equals `single-origin`)
   - `espresso` ("Espresso Blends" — tag equals `espresso`)
   - `equipment` ("Brew Equipment" — tag equals `equipment`)
   - `decaf` ("Decaf" — tag equals `decaf`)
   - `new-arrivals` ("Fresh Micro-Lots" — tag equals `new`)
   - `best-sellers` ("Roaster Favorites" — tag equals `best-seller`)
4. **Create Navigation Menus**
   - **Main menu (`main-menu`)**: `Coffee` (sub-links: Single Origin, Espresso Blends, Decaf), `Equipment`, `Brew Guides` (`/blogs/news`), `Our Roastery` (`/pages/about`), `FAQ`.
   - **Footer menu (`footer`)**: Search, Brewing FAQ, Subscriptions & Shipping, Contact.
5. **Create Pages & Assign Templates**
   - `Our Roastery` / `About` -> `page.about`
   - `Brewing FAQ` -> `page.faq`
   - `Contact` -> `page.contact`
   - `Wishlist` -> `page.wishlist` (handle `wishlist`)
   - `Roaster Flight` -> `page.landing`
6. **Optional Product Metafields (Settings -> Custom data -> Products)**
   - `custom.tasting_notes` (Single-line text) — e.g. `Bergamot, Jasmine, White Peach`.
   - `custom.roast_level` (Single-line text) — e.g. `Light-Medium Filter Roast`.
   - Connect inside `main-product` collapsible row or rich text block.
