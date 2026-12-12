# Design Brief — Beauty Kit (`Soft` Botanical Skincare)

## 1. Visual Concept
Airy, apothecary-inspired botanical skincare storefront built on sunlit ivory surfaces (`#FFFDFB`), warm blush secondary blocks (`#FBF4F1`), soft espresso text (`#261E1C`), dusty rose accents (`#9B5B53`), generous `14–16px` rounded corners, and delicate shadows. Calm, unhurried vertical pacing.

## 2. Typography Direction
- **Headings:** `Lora` (`600`), graceful organic serif for routine step headlines and product titles.
- **Body & Micro-Copy:** `Assistant` (`400`) with gentle tracking for active ingredient callouts and skin-type tags.

## 3. Imagery Needs
- Soft-shadow studio product shots on light ivory/stone backgrounds (`3:4` tall portrait framing) plus secondary texture-swatch hover photos (cream smear, serum droplet).
- Close-up clinical-style real skin textures for the Before & After slider and lifestyle hero portraits.

## 4. Home Page Concept (8 Sections)
1. **`bt-hero-slider` (`framed-botanical`):** Contained soft-radius `16px` hero banner with floating ingredient pill, centered bottom caption, and pill CTA.
2. **`bt-benefits` (`minimal-strip`):** Clean Ingredients, Dermatologist Tested, Cruelty Free, Refillable Packaging.
3. **`bt-category-carousel` (`portrait` 3:4 cards):** Cleansers, Serums, Moisturizers, Masks, Gift Sets.
4. **`bt-featured-products`:** Tall editorial swatch cards showcasing hero serums & moisturizers.
5. **`bt-before-after`:** Interactive drag comparison slider (`Week 1` vs `Week 4` luminosity).
6. **`bt-routine-builder` (or `bt-tabbed-products`):** Interactive **"Build Your 3-Step Routine"** / Hydration · Brightening · Calming tabs with bundle add-all button.
7. **`bt-scroll-path` (`beauty-drop`, full-page vertical):** Translucent botanical serum droplet descending gently down an S-curve toward a serum dropper bottle.
8. **`bt-testimonials` + `bt-blog-posts`:** Skin diary reviews and ingredient journal cards.

## 5. Structural Choices
- **Product Card (`editorial-swatch`):** Tall `3:4` portrait media with hover alternate-texture swap, floating bottom glass-pill quick-add bar on hover, **interactive shade/variant color swatches row**, skin-concern pill tag, and minimal centered title/price.
- **Collection Layout (`collection.sidebar` — Sticky Apothecary Rail + Editorial Break):** 260px left filter sidebar (Skin Type, Concern, Active Ingredient) + 3-column tall portrait grid interrupted mid-way by a full-width **"Skin Quiz / Routine Guide"** editorial banner.
- **Product Page (`product.sticky`):** Tall stacked portrait image + texture gallery on the left; **sticky right buying rail** featuring active-ingredient highlight icons (`custom.key_ingredients`), shade/size pills, collapsible usage/clinical tabs, and an inline **"Complete Your 3-Step Routine" (`bt-routine-builder`)** checkbox bundle add.
- **Cart Behavior (`sample-picker-drawer`):** Soft slide-over drawer featuring a **"Choose 2 Complimentary Mini Samples"** interactive picker strip, gift-note toggle, and gentle progress meter.
- **Header Layout (`stacked-editorial`):** Centered logo stacked cleanly above a delicate bordered single-row navigation bar (`Shop Skincare`, `Routines`, `Ingredients`, `Journal`) with minimal right icons. Centered light `4-columns`/editorial footer.

## 6. Signature Interaction / Animation
- **Botanical Serum Drop Vertical Path (`beauty-drop`)** paired with **Routine Step Check-to-Bundle** micro-interaction and smooth Before/After scrub handle.

## 7. Artwork Store Owner Must Supply
- 2 Hero lifestyle/botanical photos (`1600x900`).
- 6–8 `3:4` tall product studio photos + optional secondary texture smear images (`1200x1600`).
- 2 Matched Before & After skin close-ups (`1200x900`).
- 3 Editorial journal thumbnails (`900x600`).
