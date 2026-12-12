# Store Kit: Games (`Bold Dark` Cyber Esports & Drops)

- **Paired Style:** `Bold Dark` (`#0B0F19` obsidian dark surface, `#131B2E` slate HUD panels, `#06B6D4` cyber cyan highlights, `Montserrat` + `Rubik`, `4px` angular geometry)
- **Motion:** `Expressive` (`bt-scroll-path` vertical `games-runner`, headline split animation, parallax, tilt, magnetic CTAs, fly-to-cart)
- **Structural Choices (`docs/kits/games.md`):**
  - **Product Card:** `hud-stat` (corner-bracket HUD frame, `16:10` hardware aspect, live LED stock/pre-order status dot, telemetry spec chips, compare + quick-view buttons, cyan outline ATC)
  - **Collection Layout:** `collection.arcade-rows` (horizontal platform/genre filter bar, 4-col HUD grid, Grid vs Compact Loadout Table view switcher)
  - **Product Page:** `product.hud-showcase` (dark stage gallery + `bt_hud_specs` telemetry specs table reading `custom.platform_specs` + edition pills)
  - **Cart Drawer:** `loadout-xp-drawer` (Active Loadout header, gamified 3-tier XP progress meter `LVL 1 Starter → LVL 2 Free Express → MAX Bonus Loot` at `$100`, platform/category badges, quick cable/sticker add-on)
  - **Header & Footer:** `hud-pill-center` obsidian command bar + dark `3-columns` footer
  - **Home Sections (9):** `bt-hero-slider` (`cinematic-fullbleed`), `bt-marquee` launch alert ticker, `bt-release-countdown`, `bt-platform-tabs` (`hud-stat`), `bt-scroll-path` (`games-runner`), `bt-top-sellers` (`hud-stat`), `bt-banner-grid`, `bt-product-carousel` (`hud-stat`), `bt-blog-posts`

## Shopify Admin Setup Checklist

1. **Apply Kit Locally**
   ```bash
   npm run use-kit games
   ```
2. **Import Sample Gaming Products CSV**
   - Go to **Shopify Admin → Products → Import**.
   - Upload `store-kits/games/sample-products.csv`.
3. **Create Collections (Products → Collections → Automated)**
   - Platforms (for **BT Platform tabs**): `pc` (`Product tag equals pc`), `playstation` (`playstation`), `xbox` (`xbox`), `nintendo` (`nintendo`)
   - Merchandising: `best-sellers` (`best-seller`), `pre-orders` (`pre-order`), `hot-deals` (`deal`), `new-releases` (`new`)
4. **Create Product Metafields (Settings → Custom data → Products)**
   - **Platform**: Namespace/key `custom.platform` · Type: `Single-line text` (e.g. `PC / PS5`)
   - **Platform specs**: Namespace/key `custom.platform_specs` · Type: `Multi-line text` (pipe-separated `Key: Value|Key: Value`, e.g. `Polling: 1000Hz|Switch: Hall-Effect|Connection: 2.4GHz + USB-C`)
5. **Create Navigation Menus (Keep your shared `main-menu` safe)**
   - Create a dedicated `Games Menu` (`games-menu`): `Platforms` (PC, PlayStation, Xbox, Nintendo), `Top Sellers`, `Pre-Orders`, `Gear & Audio`, `News` (`/blogs/news`).
   - Switch **Header → Menu** in Theme Customizer when previewing Games.
6. **Optional Loadout Drawer Add-on Setting**
   - In **Theme Customizer → Theme settings → Mini Cart & Free Shipping**, optionally pick a USB-C cable or mouse pad under **Loadout drawer add-on product** (defaults to complimentary Esports Cable Tie & Sticker Pack toggle).

## Export Ready-to-Upload Theme ZIP

Build a clean, lean theme folder and Shopify-uploadable `.zip` directly from this kit:

```powershell
npm run zip-store games
# Output: dist/games/ and dist/games.zip (ready for Shopify Admin -> Add theme -> Upload zip file)
```
