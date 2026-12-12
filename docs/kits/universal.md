# Design Brief — Universal Kit (`Minimal` Showcase Edition)

## 1. Visual Concept
An agency-grade, industry-neutral retail storefront built on pure `#FFFFFF` canvas, `#F4F4F5` cool neutral secondary surfaces, `#111111` high-contrast ink/accent, `#E4E4E7` hairline `1px` borders, crisp `10px` bordered cards contrasted against full `50px` pill CTAs, and a dark `#111111` 4-column footer.

## 2. Typography Direction
- **Headings:** `Work Sans` (`600`), `110%` scale, `-1` tight tracking, kinetic word-reveal headlines (`words`), and `underline-accent` section titles (`1300px` container rhythm).
- **Body & UI:** `Work Sans` (`400`, `15px`), tabular numbers on prices, uppercase product-type micro-labels.

## 3. Home Page Showcase Concept (9 Interactive Sections)
1. **`bt-hero-slider` (`full-width`):** Full-width fade campaign slider with kinetic word-split headlines and hover image zoom.
2. **`bt-marquee` (`dark` ticker):** Full-width dark scrolling value-prop marquee with pause button directly below the hero.
3. **`bt-banner-grid` (`1_large_2_small`):** Asymmetric bento spotlight grid with parallax/zoom and rounded `10px` cards.
4. **`bt-tabbed-products` (`bordered` carousel):** Interactive multi-tab product shelf (*Featured Drops / New Arrivals / Best Sellers*) with bordered cards and hover lift.
5. **`bt-drag-gallery` (`4 / 5` swipeable reel):** Interactive grab/drag horizontal lookbook reel with overlay captions.
6. **`bt-benefits` (`cards`, `secondary`):** 4 guarantee & fulfillment trust cards.
7. **`bt-promo-banner` (Countdown ON):** Centered full-overlay promotional banner with live countdown timer.
8. **`bt-testimonials` (`secondary`, 3 columns):** Customer reviews grid.
9. **`bt-faq`:** Expandable shipping, returns, and variant availability FAQ.

## 4. Structural Choices (0/6 Shared With Existing Kits)
- **Product Card (`bordered`):** Crisp `1px` bordered container, `10px` corners, soft hover elevation, secondary image swap, and wishlist/compare/quick-view tools.
- **Collection Layout (`standard` via `collection.json`):** Left vertical filters, Grid/List + 3/4-column toolbar toggles, horizontal quick-filter pills.
- **Product Page (`classic` via `product.json`):** Thumbnail slider gallery, sticky right info rail, variant pills, sticky ATC, and 3 tabbed detail/shipping/care panels.
- **Cart Behavior (`standard`):** Slide-over `bt-cart-drawer` with `$75` free-shipping progress bar, upsells, and order note.
- **Header Layout (`logo-left-menu-center`):** Left logo, centered nav, right utility icons. Dark `4-columns` footer.
- **Home Hero (`full-width`):** Full-width fade slider with kinetic word headlines.

## 5. Signature Interaction / Motion
- **`Playful` motion preset:** Entrance reveals, desktop magnetic buttons, 3D card tilt, fly-to-cart feedback, plus marquee ticker, tabbed product carousel, drag lookbook reel, and live countdown banner.
