# Universal Store Kit (`Minimal` Showcase Edition)

A neutral, agency-grade multi-variant store built for any general retail catalog using `bordered` product cards (`10px` radius + pill CTAs + hover elevation), classic `standard` collection/product/cart layouts, `logo-left-menu-center` header, a dark 4-column footer, `Minimal` design tokens, and `Playful` motion (scroll reveals, desktop card tilt, magnetic buttons, kinetic word-split headlines, fly-to-cart, plus interactive `bt-marquee`, `bt-banner-grid`, `bt-tabbed-products`, `bt-drag-gallery`, and `bt-promo-banner` countdown).

## Included Templates & Files
- `kit.json`: Structural defaults (`bordered` cards, `standard` drawer cart, `logo-left-menu-center` header, `4-columns` dark footer, `$75` free-shipping bar, `playful` motion).
- `store.config.json`: Build manifest (`useKitTemplates: true`, `locales: ["en"]`).
- `settings_data.json`: `Minimal` theme tokens elevated with balanced `1300px` container width, `56px` section rhythm, `#F4F4F5` / `#E4E4E7` tonal contrast, `10px` cards, pill `50px` buttons, `soft` hover shadows, and `110%` tight-tracked headings.
- `templates/`: `index.json`, `collection.json`, `product.json`, `blog.json`, `article.json`.
- `sample-products.csv`: 6 multi-variant products ready for Shopify Admin import.

## Export Ready-to-Upload Theme ZIP

```powershell
npm run zip-store universal
# Output: dist/universal/ and dist/universal.zip
```
