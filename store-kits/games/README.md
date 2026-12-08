# Store Kit: Games

- **Paired Preset:** `Bold Dark` (Montserrat Bold + Rubik, `#0B0F19` obsidian dark surface, `#131B2E` secondary cards, `#06B6D4` cyber cyan accent, `shadow` (`lg`) cards, `outline` buttons, `logo-left-menu-center` header, `3-columns` dark footer)
- **Home Variant:** `index.json` (Home 3 Games — `full-width` large hero, `bt-release-countdown`, `bt-platform-tabs`, `bt-top-sellers`)
- **Chosen Page Templates:** `collection` 4-col grid (`collection.json`), `product.sticky` (`product.json`), `blog` grid (`blog.json`), `article` (`article.json`)

## Shopify Admin Setup Checklist

1. **Apply Kit Locally**
   ```bash
   npm run use-kit games
   ```
2. **Import Products CSV**
   - Go to **Shopify Admin -> Products -> Import**.
   - Upload `store-kits/games/sample-products.csv`.
3. **Create Collections**
   - Platforms (for **BT Platform tabs**): `pc` (tag `pc`), `playstation` (tag `playstation`), `xbox` (tag `xbox`), `nintendo` (tag `nintendo`).
   - Merchandising: `best-sellers` (tag `best-seller`), `pre-orders` (tag `pre-order`), `hot-deals` (tag `deal`), `new-releases` (tag `new`).
4. **Configure Launch Sections in Theme Editor**
   - Open **Home -> BT Release countdown**: upload cover artwork, set the upcoming launch date (`YYYY-MM-DD HH:MM`), and select the pre-order product/collection.
   - Open **Home -> BT Platform tabs**: attach each platform tab block (`PC`, `PlayStation`, `Xbox`, `Nintendo`) to its matching collection.
5. **Create Navigation Menus**
   - **Main menu (`main-menu`)**: `Platforms` (sub-links: PC, PlayStation, Xbox, Nintendo), `Top Sellers`, `Pre-Orders`, `Gear & Audio`, `News` (`/blogs/news`).
   - **Footer menu (`footer`)**: Search, Support FAQ, Contact, Digital Delivery Policy.
6. **Create Pages & Assign Templates**
   - `About` -> `page.about`
   - `FAQ` -> `page.faq`
   - `Contact` -> `page.contact`
   - `Wishlist` -> `page.wishlist` (handle `wishlist`)
   - `Launch Event` -> `page.landing`
7. **Optional Product Metafields (Settings -> Custom data -> Products)**
   - `custom.platform_specs` (Multi-line text) — connect to a collapsible tab on `product.sticky`.
   - Tag `new` displays the **New** badge cleanly against dark product cards.
