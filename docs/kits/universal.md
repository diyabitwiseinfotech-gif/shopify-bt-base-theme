# Design Brief — Universal Kit (`Minimal` Balanced Retail)

## 1. Visual Concept
A crisp, industry-neutral retail storefront built on pure `#FFFFFF` canvas, `#F5F5F5` secondary surfaces, `#111111` ink/accent, `#E5E5E5` hairline `1px` borders, subtle `6px`–`8px` corners, and dark `#111111` 4-column footer contrast. Built to adapt cleanly to any multi-variant catalog (*apparel, home goods, accessories, gifts, carry, workspace*) without industry clutter.

## 2. Typography Direction
- **Headings:** `Work Sans` (`600`), clear underline-accent section headings (`underline-accent`), `1300px` container rhythm.
- **Body & UI:** `Work Sans` (`400`, `15px`), tabular numbers on prices, clean uppercase product type micro-labels.

## 3. Imagery Needs
- **Hero (`16:9` / `2000x1100`):** 2 balanced lifestyle or studio catalog banners.
- **Categories (`1:1` square):** 4 clean category thumbnails.
- **Products (`adapt` / `4:5`):** Multi-variant product photography with optional secondary hover angle per product.
- **Promo Banner:** 1 wide editorial campaign photograph (`1600x700`).

## 4. Home Page Concept (7 Sections)
1. **`bt-hero-slider` (`full-width`):** Balanced campaign slider with fade transition, left/center slide alignment, and arrows/dots.
2. **`bt-benefits` (`card`, `secondary` surface):** 4 trust pillars (Fast Dispatch, Quality Guarantee, 30-Day Returns, Multi-Variant Ready).
3. **`bt-category-carousel` (`square`, 4 desktop items):** Clean category showcase cards linking directly to collections.
4. **`bt-featured-products` (`bordered` cards, 4 columns):** Highlighted multi-variant product grid with hover lift, quick view, wishlist, and compare triggers.
5. **`bt-promo-banner`:** Contained mid-page seasonal campaign banner.
6. **`bt-testimonials` (`secondary` surface, 3 columns):** Customer social proof strip.
7. **`bt-faq`:** Collapsible shipping, sizing, and variant availability FAQ.

## 5. Structural Choices (0/6 Shared With Existing Kits)
- **Product Card (`bordered`):** Crisp `1px` bordered container, subtle hover border/lift elevation, secondary image hover swap, quick-view/wishlist/compare tools, and clear CTA/price bar.
- **Collection Layout (`standard` via `collection.json`):** Left vertical facet filters, Grid/List + 3/4-column toolbar toggles, horizontal quick-filter pills, and standard sorting.
- **Product Page (`classic` via `product.json`):** Classic thumbnail slider media gallery, sticky right info panel, variant pill selector, sticky ATC bar, 3 tabbed detail/shipping/warranty panels, and `bordered` related products grid.
- **Cart Behavior (`standard`):** Slide-over `bt-cart-drawer` with `$75` free-shipping progress bar, upsells, and order note.
- **Header Layout (`logo-left-menu-center`):** Left brand mark, centered horizontal navigation, and right utility icons (`Search`, `Account`, `Wishlist`, `Cart`). Dark `4-columns` footer.
- **Home Hero (`full-width`):** Neutral full-width fade slider.

## 6. Signature Interaction / Animation
- **`Subtle` motion preset:** Smooth scroll entrance reveals across sections and staggered grid items, plus crisp `lift` hover states on `bordered` cards and buttons with full `prefers-reduced-motion` support.

## 7. Artwork Store Owner Must Supply
- 2 Hero slide images (`2000x1100`)
- 4 Category square thumbnails (`800x800`)
- 1 Mid-page promo banner image (`1600x700`)
- Product photography (plus optional hover angles) imported with catalog CSV
