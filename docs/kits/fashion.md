# Design Brief — Fashion Kit (`Minimal` Architectural Lookbook)

## 1. Visual Concept
Gallery-like minimalist editorial fashion house built strictly on pure white (`#FFFFFF`), faint warm plaster (`#F4F4F5`), jet black (`#111111`), razor-sharp `0px` square geometry, and abundant negative space. No clutter, no decorative badges over faces, letting garment drape and editorial proportions dominate.

## 2. Typography Direction
- **Headings:** `Work Sans` (`600`) with bold **oversized display scale** (`clamp(3.2rem, 6vw, 6.4rem)`, tight `-0.03em` tracking) for hero headlines and collection titles.
- **Body & Labels:** `Work Sans` (`400`) at clean `14px` scale, uppercase tracked micro-labels (`0.1em`) for garment specs and size selectors.

## 3. Imagery Needs
- Consistent **4:5 portrait** editorial studio lookbook photography on neutral concrete/off-white backdrops, plus a second hover-swap lookbook angle/detail frame for every product.
- 1–2 Wide full-body styled editorial campaign scenes (`16:9` / `4:3`) containing 3–4 garments for **Shop-the-Look (`bt-lookbook-hotspots`)**.

## 4. Home Page Concept (7 Sections)
1. **`bt-hero-slider` (`oversized-lookbook-85vh`):** Full-viewport editorial hero with oversized campaign typography overlapping crisp lookbook photography and minimal bottom scroll cue.
2. **`bt-lookbook-hotspots` (New Signature Section):** Interactive **Shop the Look** editorial campaign spread with discreet numbered dot pins (`1` Coat, `2` Trouser, `3` Calfskin Tote) that reveal a sleek garment quick-shop card beside the frame.
3. **`bt-featured-products`:** Clean 4-column `lookbook-hover` cards (`New Season Arrivals`).
4. **`bt-scroll-path` (`fashion-ribbon`, full-page vertical):** Minimalist tailored hanger tracing a thin monochrome atelier ribbon loop into a thread spool.
5. **`bt-banner-grid` (`featured-first` asymmetric split):** Outerwear & Leather Goods editorial blocks.
6. **`bt-product-carousel`:** Curated essentials strip (`hover swap` + `quick size select`).
7. **`bt-promo-banner` + `bt-blog-posts`:** Atelier craftsmanship feature and 3-column editorial essays.

## 5. Structural Choices
- **Product Card (`lookbook-hover`):** Borderless `0px` `4:5` portrait image with **smooth hover secondary-image swap**, subtle **bottom Quick-Size Select drawer bar (`XS / S / M / L`)** appearing on hover/focus to add a specific size directly in 1 click, and ultra-clean monochrome title + price underneath (no badge clutter).
- **Collection Layout (`collection.list` — Asymmetric 2-Column Editorial Feed + Drawer Filter):** Top minimal filter drawer trigger + oversized collection header above a spacious **2-column large-card showcase** alternating cleanly with occasional full-width lookbook feature slots.
- **Product Page (`product.stacked`):** Seamless left vertical column of large stacked lookbook frames (no cramped thumbnail strip), narrow right editorial rail with oversized product title, color swatches, **Size Guide modal drawer**, Care/Fabric accordion (`custom.fabric_care`), and "Pair With" styling strip.
- **Cart Behavior (`minimal-toast-fullpage`):** Clicking **Add** triggers a subtle, non-intrusive monochrome **"Added to Bag"** corner notification bar (`notification` style, zero screen blackout) paired with a crisp **2-column Full-Page Editorial Bag (`cart.json`)** with monochrome summary rail.
- **Header Layout (`minimal-editorial-bar`):** Clean asymmetric `1px`-bordered monochrome bar with bold uppercase wordmark left, sparse uppercase links (`Shop All`, `Lookbook`, `Editorial`, `Atelier`), and minimal `SEARCH` / `WISHLIST` / `BAG (0)` text-accented right triggers. Light `4-columns` minimal footer.

## 6. Signature Interaction / Animation
- **Lookbook Image Hover Swap + Card Quick-Size Select Bar**, **Interactive Shop-the-Look Hotspots**, and **`fashion-ribbon` Hanger Scroll Path**.

## 7. Artwork Store Owner Must Supply
- 1–2 Oversized `16:9` / `85vh` campaign hero photographs (`2000x1200`).
- 1 Full-body styled ensemble image (`1400x1600`) for Shop-the-Look hotspot pins.
- 6–8 `4:5` portrait garment shots + **matching secondary detail/back-angle image** per product (`1200x1500`).
- 2–3 Editorial journal / banner images (`1200x900`).
