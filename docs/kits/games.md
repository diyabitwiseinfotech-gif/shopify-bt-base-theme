# Design Brief — Games Kit (`Bold Dark` Cyber Esports & Drops)

## 1. Visual Concept
High-contrast dark hardware & game-launch command center on deep obsidian (`#0B0F19`), slate HUD panels (`#131B2E`), crisp white typography (`#F8FAFC`), and neon cyan highlights (`#06B6D4`). Angular `4px` geometry, subtle glowing borders, and telemetry-inspired layouts.

## 2. Typography Direction
- **Headings:** `Montserrat` (`700`/`800`), tight bold uppercase-ready display type for drop titles and HUD labels.
- **Body & Telemetry:** `Rubik` (`400`/`500`) with tabular numerals (`font-variant-numeric: tabular-nums`) for countdowns, FPS/latency specs, and XP bars.

## 3. Imagery Needs
- Moody studio hardware renders and dark-lit desk setups (`16:10` / `16:9` horizontal framing) matching dark surfaces without harsh white paper cutouts.
- Wide sci-fi / RPG launch key art for the Release Countdown hero and banner grid.

## 4. Home Page Concept (8 Sections)
1. **`bt-hero-slider` (`cinematic-fullbleed`):** Full-width `620px` dark key-art showcase with bold bottom-left display copy and outlined cyan CTA.
2. **`bt-marquee`:** Scrolling launch alert ticker (`NEXT-GEN DROPS · 0% STICK DRIFT · EXPRESS DISPATCH`).
3. **`bt-release-countdown`:** Featured collector edition launch timer with live Days/Hrs/Min/Sec digits and pre-order CTA.
4. **`bt-platform-tabs`:** Interactive platform switcher (`PC` / `PlayStation` / `Xbox` / `Nintendo`) using HUD-style stat cards.
5. **`bt-top-sellers`:** Ranked #1–#4 top hardware drops with rank badges.
6. **`bt-scroll-path` (`games-runner`, full-page vertical):** Geometric pixel runner hopping across dashed stepped platforms into a glowing diamond portal.
7. **`bt-banner-grid` + `bt-product-carousel`:** Dual category spotlight tiles and peripheral carousel.
8. **`bt-blog-posts`:** Patch notes & hardware tear-down dispatches.

## 5. Structural Choices
- **Product Card (`hud-stat`):** Corner-bracket / beveled dark card frame (`#131B2E`), `16:10` dark-lit hardware thumbnail, **live stock/pre-order LED status dot**, **spec stat chips** (`custom.platform`, `1000Hz`, `Wireless`), compare + quick-view HUD buttons, and outlined cyan ATC bar.
- **Collection Layout (`collection.arcade-rows`):** Dark sticky **Top Platform & Genre Chip Bar** + 4-column HUD grid with a live **Grid vs Compact Loadout Table** view switcher.
- **Product Page (`product.hud-showcase`):** Wide dark-stage media showcase with bottom thumbnail rail, **Edition Tier Selector** (`Standard` / `Pro` / `Collector`), structured **System & Hardware Specs Grid** (`custom.platform_specs`), and sticky bottom pre-order bar.
- **Cart Behavior (`loadout-xp-drawer`):** Cyber **"Active Loadout"** slide-over drawer with a **gamified XP Level Shipping & Loot Progress Bar** (`LVL 1 Starter` → `LVL 2 Free Express` → `MAX Bonus Loot`), platform badges per item, and quick cable/pad add-ons.
- **Header Layout (`hud-pill-center`):** Compact obsidian bar with bold wordmark left, pill-framed active links centered (`Platforms`, `Top Sellers`, `Pre-Orders`, `Gear`), and illuminated Wishlist + Loadout count badges right. Dark `3-columns` footer.

## 6. Signature Interaction / Animation
- **`games-runner` Stepped Arcade Scroll Path** + live Release Countdown ticker + **Loadout XP Level-Up Bar** in the cart drawer.

## 7. Artwork Store Owner Must Supply
- 2 Wide dark-lit gaming key-art hero banners (`1920x1080`).
- 6–8 Dark/transparent hardware shots (`1600x1000` or `1200x1200` on dark surface).
- 1 Collector's Edition launch cover image (`1200x1200`) for Release Countdown.
- 2–3 Promo / Esports event banners.
