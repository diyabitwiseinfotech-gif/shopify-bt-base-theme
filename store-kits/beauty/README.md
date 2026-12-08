# Store Kit: Beauty

- **Paired Preset:** `Soft` (Lora headings + Assistant body, `#FFFDFB` warm ivory, `#9B5B53` dusty rose accent, `16px` card radius, `28px` pill buttons, `shadow` cards, `logo-centered` header, `centered` light footer)
- **Home Variant:** `index.json` (Home 1 Beauty — `split` hero, `bt-benefits`, `bt-before-after`, `bt-testimonials`, `bt-tabbed-products`)
- **Chosen Page Templates:** `collection.sidebar` (`collection.json`), `product.sticky` (`product.json`), `blog` grid cards, `article` centered editorial

## Shopify Admin Setup Checklist

1. **Apply Kit Locally**
   ```bash
   npm run use-kit beauty
   ```
2. **Import Products CSV**
   - Go to **Shopify Admin -> Products -> Import**.
   - Upload `store-kits/beauty/sample-products.csv`.
3. **Create Collections**
   - `cleansers` ("Cleansers" — tag equals `cleanser`)
   - `serums` ("Serums" — tag equals `serum`)
   - `moisturizers` ("Moisturizers" — tag equals `hydration`)
   - `masks` ("Masks" — tag equals `mask`)
   - `best-sellers` ("Best Sellers" — tag equals `best-seller`)
   - `new-arrivals` ("New Arrivals" — tag equals `new`)
   - `hot-deals` ("Special Offers" — tag equals `deal`)
4. **Create Navigation Menus**
   - **Content -> Menus -> Main menu (`main-menu`)**: `Shop Skincare` (with sub-links: Cleansers, Serums, Moisturizers, Masks), `Best Sellers`, `Sets`, `Journal`, `About`, `Contact`.
   - **Content -> Menus -> Footer menu (`footer`)**: Search, About, FAQ, Contact, Policies.
5. **Create Pages & Assign Templates**
   - `About` -> `page.about`
   - `FAQ` -> `page.faq`
   - `Contact` -> `page.contact`
   - `Wishlist` -> `page.wishlist` (handle `wishlist`)
   - `Routine Spotlight` -> `page.landing`
6. **Theme Editor Media & Bindings**
   - Upload hero slide photography, Before/After skin comparison images in **BT Before & after**, and bind collection pickers inside **BT Category carousel** and **BT Tabbed products**.
7. **Optional Product Metafields (Settings -> Custom data -> Products)**
   - `custom.key_ingredients` (Single-line or Multi-line text) — connect to a collapsible row or rich text block on `main-product`.
   - Tag `new` automatically displays the **New** badge on product cards.
