# Design Brief — Coffee Kit (`Warm` Artisan Roastery)

## 1. Visual Concept
Tactile, small-batch specialty coffee roastery evoking kraft paper bag labels, embossed roast stamps, warm parchment tones (`#FAF7F2` cream canvas, `#F2EBE1` oat secondary cards), deep espresso ink (`#2C221E`), and roasted copper accents (`#8C4A27`). Designed to feel editorial and craft-led rather than tech-catalog.

## 2. Typography Direction
- **Headings:** `Playfair Display` (`600`), tight editorial line-height, warm serif contrast for section titles and product names.
- **Body & Labels:** `Karla` (`400`/`500`) paired with crisp uppercase `11px` letter-spaced micro-labels for origin notes, roast level, and weight badges.

## 3. Imagery Needs
- Bright, warm-lit roastery photography (kraft pouches, ceramic pour-over carafes, freshly ground crema, stoneware mugs) on soft cream/wooden tabletops.
- Consistent `1:1` square aspect ratio on product shots so bag-label cards align uniformly.

## 4. Home Page Concept (7 Sections)
1. **`bt-hero-slider` (`split-story`):** 50/50 split hero — left narrative copy + outline CTA, right warm morning pour-over photo.
2. **`bt-benefits` (`roast-pillars`):** 3-column roast craft strip (Roasted Weekly, Direct-Trade Lots, Carbon-Neutral Shipping).
3. **`bt-category-carousel` (`circle` media):** Single Origin, Espresso Blends, Pour-Over Gear, Decaf.
4. **`bt-roast-finder` / `bt-tabbed-products`:** Tabbed harvest shelf (`Single Origin` / `Espresso` / `Brew Equipment`) with bag-label cards.
5. **`bt-scroll-path` (`coffee-pour`, full-page vertical):** Original roasted coffee bean gliding along a copper pour curve into an espresso cup above the footer.
6. **`bt-testimonials`:** Subscriber tasting notes on oat secondary cards.
7. **`bt-faq`:** Freshness, grind sizing, and subscription pause/skip accordion.

## 5. Structural Choices
- **Product Card (`bag-label`):** Top origin/process strip (`Ethiopia · Washed`), `1:1` square photo, **5-dot visual roast scale** (`Light` → `Espresso`), 2 flavor-note pills (`custom.tasting_notes`), weight/price row, and outline quick-add.
- **Collection Layout (`collection.roast-shelf`):** Horizontal **Roast & Process Tasting Bar** filter strip above a breathable 3-column product shelf with an inline roast-intensity legend.
- **Product Page (`product.roastery`):** Left square gallery with brew-ratio callout pill (`1:16 Filter`), right roast intensity meter, grind selector pills (`Whole Bean`, `Pour Over`, `Espresso`), tasting-notes strip, and an **inline Subscription Cadence Builder (`bt-subscription-builder`: One-Time vs Weekly / Bi-Weekly / Monthly with % savings)**.
- **Cart Behavior (`sub-roast-drawer`):** Slide-over warm drawer displaying delivery frequency tags on subscription items, a **"Free Roastery Shipping" progress meter**, and a 1-click **"Add Paper Filters / Sample Tin"** cross-sell.
- **Header Layout (`logo-centered`):** Centered serif `multitheme` wordmark, left navigation (`Coffee`, `Equipment`, `Brew Guides`), right utility icons (`Search`, `Account`, `Wishlist`, `Bag`). Dark espresso `3-columns` footer.

## 6. Signature Interaction / Animation
- **`coffee-pour` Full-Page Vertical Scroll Path:** Roasted coffee bean traces a fluid pour line down the page behind cards and lands inside an espresso cup right above the footer (`prefers-reduced-motion` shows bean seated in cup with full line).

## 7. Artwork Store Owner Must Supply
- 2 Hero split-screen horizontal photos (`1600x1000`).
- 6–8 `1:1` square coffee bag / equipment photos (`1200x1200`).
- 4 Category thumbnails (`800x800`) and optional 2 Promo/Journal images.
- *(Optional)* Custom bag-label character icon overriding the built-in coffee bean SVG.
