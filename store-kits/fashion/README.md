# Store Kit: Fashion (`Minimal` Architectural Lookbook)

- **Paired Style:** `Minimal` (pure `#FFFFFF` canvas, `#111111` ink, `Work Sans` with oversized campaign headlines, crisp `0px` square geometry)
- **Motion:** `Subtle` (`bt-scroll-path` vertical `fashion-ribbon` + smooth hover swap & quick-size drawer)
- **Structural Choices (`docs/kits/fashion.md`):**
  - **Product Card:** `lookbook-hover` (borderless `0px` `4:5` portrait, hover secondary lookbook image swap, bottom quick-size bar `S / M / L` for 1-click add, monochrome title & price)
  - **Collection Layout:** `collection.list` (`lookbook-feed` alternating 2-col large editorial grid + slide-out drawer filters)
  - **Product Page:** `product.stacked` (`stacked-atelier` oversized title, full vertical stacked lookbook frames with no thumbnail strip, Size Guide modal drawer, Fabric & Silhouette / Care tabs)
  - **Cart Behavior:** `minimal-editorial-page` (non-intrusive monochrome corner **"Added to Bag"** toast with zero screen blackout + crisp full-page `/cart` bag)
  - **Header & Footer:** `minimal-editorial-bar` asymmetric monochrome bar with `BAG (count)` utility right + light `4-columns` minimal footer
  - **Home Sections (8):** `bt-hero-slider` (`oversized-lookbook` 85vh), `bt-lookbook-hotspots` (Shop the Look pins), `bt-featured-products` (`lookbook-hover`), `bt-scroll-path` (`fashion-ribbon`), `bt-banner-grid` (`1_large_2_small`), `bt-product-carousel` (`lookbook-hover`), `bt-promo-banner`, `bt-blog-posts`

## Shopify Admin Setup Checklist

1. **Apply Kit Locally**
   ```bash
   npm run use-kit fashion
   ```
2. **Import Sample Garments CSV**
   - Go to **Shopify Admin → Products → Import**.
   - Upload `store-kits/fashion/sample-products.csv`.
3. **Create Collections (Products → Collections → Automated)**
   - `outerwear` (**Outerwear** — tag equals `coats`)
   - `knitwear-tops` (**Knitwear & Tops** — tag equals `tops` or `knitwear`)
   - `trousers` (**Trousers** — tag equals `trousers`)
   - `bags` (**Leather Goods** — tag equals `bags`)
   - `new-arrivals` (**New Arrivals** — tag equals `new`)
   - `best-sellers` (**Best Sellers** — tag equals `best-seller`)
4. **Create Garment Metafield (Settings → Custom data → Products)**
   - **Fabric & care**: Namespace/key `custom.fabric_care` · Type: `Multi-line text`
5. **Upload Lookbook Media in Theme Editor**
   - Upload `2000x1200` campaign hero shots to **BT Hero slider**, a `1400x1600` styled full-body ensemble image to **BT Shop the Look**, and add secondary `4:5` lookbook photos on products so hover swap activates.
6. **Navigation Menu (Keep your shared `main-menu` safe)**
   - Create a separate `Fashion Menu` (`fashion-menu`) with `Shop All` (Outerwear, Knitwear & Tops, Trousers, Leather Goods), `Lookbook`, `Editorial` (`/blogs/news`), `Atelier` (`/pages/about`) and select it in **Header → Menu** when previewing Fashion.

## Export Ready-to-Upload Theme ZIP

Build a clean, lean theme folder and Shopify-uploadable `.zip` directly from this kit:

```powershell
npm run zip-store fashion
# Output: dist/fashion/ and dist/fashion.zip (ready for Shopify Admin -> Add theme -> Upload zip file)
```
