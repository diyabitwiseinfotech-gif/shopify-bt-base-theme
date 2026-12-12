# Design Brief — Universal Kit (`All-Star Flagship Showcase`)

## 1. Visual Concept
An agency flagship, industry-neutral retail storefront built on `#FFFFFF` canvas, `#F4F4F5` neutral surfaces, `#111111` high-contrast ink/accent, `#E4E4E7` `1px` borders, `10px` bordered cards contrasted with `50px` pill buttons, and a dark `#111111` 4-column footer. Unites the standout interactive capabilities from all 5 niche kits plus `universal`'s exclusive **Spotlight Finder** in one cohesive showcase.

## 2. Typography & Motion Direction
- **Headings:** `Work Sans` (`600`), `110%` scale, `-1` tracking, kinetic split headlines (`words` / `letters`), and `underline-accent` headings (`1300px` container width).
- **Motion (`expressive`, `spring`):** Full scroll entrance & stagger card reveals across all interactive modules, desktop 3D card tilt, magnetic buttons, fly-to-cart feedback, View Transitions page switches, plus vertical scroll-path animation.

## 3. Home Page All-Star Showcase Flow
1. `bt-hero-slider` (`full-width` fade slider with kinetic headlines & zoom)
2. `bt-marquee` (`dark` value-prop ticker)
3. `bt-spotlight-finder` *(Exclusive to `universal`)* — category & budget pill filters + live interactive spotlight stage
4. `bt-banner-grid` (`1_large_2_small` bento spotlight)
5. `bt-tabbed-products` (*Featured Drops / New Arrivals / Best Sellers* `bordered` cards carousel)
6. `bt-lookbook-hotspots` (Shop the Scene pinned photo hotspots)
7. `bt-before-after` (Standard vs Studio drag comparison)
8. `bt-trim-compare` (Good / Better / Best edition comparison matrix)
9. `bt-loadout-builder` (4-piece custom bundle builder with combo progress bar)
10. `bt-drag-gallery` (draggable Lookbook Reel)
11. `bt-scroll-path` (`full_page_vertical` subtle wave path)
12. `bt-promo-banner` (live countdown) + `bt-benefits` + `bt-testimonials` + `bt-faq`

## 4. Structural Choices (0/6 Shared With Existing Kits)
- **Product Card (`bordered`):** Crisp `1px` bordered container, `10px` corners, soft hover elevation, secondary image swap, wishlist/compare/quick-view tools.
- **Collection Layout (`standard` via `collection.json`):** Left vertical filters, Grid/List + 3/4-column toolbar toggles, horizontal quick-filter pills.
- **Product Page (`classic` via `product.json`):** Thumbnail slider gallery, sticky right info rail, variant pills, sticky ATC, and 3 tabbed detail/shipping/care panels.
- **Cart Behavior (`standard`):** Slide-over `bt-cart-drawer` with `$75` free-shipping progress bar, upsells, and order note.
- **Header Layout (`logo-left-menu-center`):** Left logo, centered nav, right utility icons. Dark `4-columns` footer.
- **Home Hero (`full-width`):** Neutral full-width fade slider with kinetic word headlines.
