# Universal Store Kit (`Minimal` Balanced Retail)

A neutral, multi-variant starting kit built for any general retail catalog using `bordered` product cards, classic `standard` collection/product/cart layouts, `logo-left-menu-center` header, and a dark 4-column footer on top of the `Minimal` style tokens and `Subtle` motion preset.

## Included Templates & Files
- `kit.json`: Structural defaults (`bordered` cards, `standard` drawer cart, `logo-left-menu-center` header, `4-columns` dark footer, `$75` free-shipping bar).
- `store.config.json`: Build manifest (`useKitTemplates: true`, `locales: ["en"]`).
- `settings_data.json`: `Minimal` theme tokens elevated with balanced `1300px` container width, `56px` section rhythm, `6px`/`8px` clean radius, `sm` elevation, and lift hover states.
- `templates/`: `index.json`, `collection.json`, `product.json`, `blog.json`, `article.json`.
- `sample-products.csv`: 6 multi-variant products ready for Shopify Admin import.

## Quick Setup Checklist
1. **Apply Kit:** `npm run use-kit universal`
2. **Import Sample Products:** Shopify Admin → **Products** → **Import** → upload `store-kits/universal/sample-products.csv`.
3. **Create Collections:** Create `new-arrivals` (`tag = new`), `best-sellers` (`tag = best-seller`), and `sale` (compare-at price > price) automated collections if needed.
4. **Menus & Pages:** Verify `main-menu` (`Home`, `Catalog`, `About`, `FAQ`, `Contact`) and assign `page.about`, `page.faq`, `page.contact`, `page.wishlist` templates.
5. **Upload Media & Preview:** Open **Online Store → Themes → Customize**, add hero/category/promo photography, and preview Home, Collection, Product, and Cart.

## Export Ready-to-Upload Theme ZIP

Build a lean store directory and Shopify-uploadable `.zip` directly from this kit:

```powershell
npm run zip-store universal
# Output: dist/universal/ and dist/universal.zip (ready for Shopify Admin -> Add theme -> Upload zip file)
```
