# Store Kit: Fashion

- **Paired Preset:** `Minimal` (Work Sans typography, strict monochrome `#FFFFFF` / `#111111`, `0px` square corners, `minimal` borderless cards, `filled` monochrome buttons, `logo-left-menu-center` header, `4-columns` light footer)
- **Home Variant:** Custom Fashion Editorial `index.json` (`full-width` large hero, asymmetric `featured-first` lookbook banners, `minimal` cards grid/carousel)
- **Chosen Page Templates:** `collection.list` (2-col large editorial showcase / list toggle + drawer filters), `product.stacked` (vertical lookbook media gallery + size chart modal), `blog` grid, `article` editorial

## Shopify Admin Setup Checklist

1. **Apply Kit Locally**
   ```bash
   npm run use-kit fashion
   ```
2. **Import Products CSV**
   - Go to **Shopify Admin -> Products -> Import**.
   - Upload `store-kits/fashion/sample-products.csv`.
3. **Create Collections**
   - `outerwear` ("Outerwear" — tag equals `coats`)
   - `knitwear-tops` ("Knitwear & Tops" — tag equals `tops` or `knitwear`)
   - `trousers` ("Trousers" — tag equals `trousers`)
   - `bags` ("Leather Goods" — tag equals `bags`)
   - `new-arrivals` ("New Arrivals" — tag equals `new`)
   - `best-sellers` ("Best Sellers" — tag equals `best-seller`)
4. **Create Navigation Menus**
   - **Main menu (`main-menu`)**: `Shop All` (sub-links: Outerwear, Knitwear & Tops, Trousers, Leather Goods), `New Arrivals`, `Editorial` (`/blogs/news`), `Atelier` (`/pages/about`), `Contact`.
   - **Footer menu (`footer`)**: Search, Size & Fit FAQ, Contact, Returns Policy.
5. **Create Pages & Assign Templates**
   - `Atelier` / `About` -> `page.about`
   - `Size & Care FAQ` -> `page.faq`
   - `Contact` -> `page.contact`
   - `Wishlist` -> `page.wishlist` (handle `wishlist`)
   - `Seasonal Campaign` -> `page.landing`
6. **Optional Product Metafields & Size Chart**
   - Edit `Size Guide` modal content inside `main-product` -> `bt_size_chart` block with chest/waist/garment measurements.
   - `custom.fabric_care` (Multi-line text) — connect to product tabs or collapsible row.
