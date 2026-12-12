# Design Brief — Automobiles Kit (`Bold` Technical Parts & Garage)

## 1. Visual Concept
Precision aftermarket auto-parts warehouse built around crisp high-legibility white (`#FFFFFF`) and cool steel-grey (`#F1F5F9`) surfaces, deep slate text (`#0F172A`), electric cobalt blue (`#2563EB`) interactive actions, and `4px` technical borders. Clarity, part fitment confidence, and spec density come first.

## 2. Typography Direction
- **Headings:** `Montserrat` (`700`), authoritative technical headings and part-category banners.
- **Body & Specs:** `Rubik` (`400`/`500`) with crisp tabular numbers for OEM SKU codes, lumens, torque ratings, and fitment years.

## 3. Imagery Needs
- Clean isolated hardware/parts photography on neutral light grey/white studio backdrops (`4:3` horizontal ratio).
- Workshop / garage install diagram image (e.g., chassis / suspension / lighting overview) for interactive **Hotspot Diagrams (`bt-hotspot-diagram`)**.
- Monochrome partner brand marks (`ApexDrive`, `LumenSpec`, `TorqueFlow`, `ShopGear`).

## 4. Home Page Concept (8 Sections)
1. **`bt-hero-slider` (`contained-garage`):** Contained crisp `4px`-framed industrial hero highlighting OEM fitment guarantee & same-day warehouse dispatch.
2. **`bt-deals-countdown`:** Flash Garage Clearance banner with countdown timer and `spec-sheet` deal cards.
3. **`bt-hotspot-diagram` (New Signature Section):** Interactive **Shop-by-System Vehicle Diagram** with clickable numbered pins (Brakes, LED Headlights, Cold Air Intake, Suspension) opening mini part cards right beside the diagram.
4. **`bt-category-carousel`:** Brakes & Rotors, Suspension, LED Lighting, Wheels & Tires.
5. **`bt-scroll-path` (`auto-road`, full-page vertical):** Geometric coupe silhouette cruising down a dashed highway lane into a checkered finish flag.
6. **`bt-product-carousel` + `bt-banner-grid`:** Workshop tools carousel and seasonal maintenance promo tiles.
7. **`bt-brand-logos`:** Monochrome parts-brand marquee/strip.
8. **`bt-faq`:** Fitment compatibility, core returns, and warranty accordion.

## 5. Structural Choices
- **Product Card (`spec-sheet`):** Structured technical catalog card with SKU/Brand micro-header, compact `4:3` part cutout photo, **2-row Spec Key/Value grid** (`Fitment` · `Spec` from `custom.fitment_notes`), **"Check Fitment" / Guaranteed Fit pill**, and inline quantity + boxed `Add Part` bar.
- **Collection Layout (`collection.parts-catalog`):** Left **Fitment & Parts Tree Sidebar** (Category, Brand, Availability, Price) + **Wide Spec-Row Catalog List View by default** (showing thumbnail, SKU, fitment summary, specs, and direct qty + ATC in each row) with Grid toggle.
- **Product Page (`product.garage-spec`):** Technical datasheet layout — left crisp part gallery + **"Your Garage Vehicle" fitment verification banner (`bt-fitment-badge` synced to header vehicle selection)**, right concise SKU/stock status + pricing + boxed qty/ATC, and full-width bottom **Tabbed Fitment Matrix, Torque/Specs, & Warranty (`bt-product-tabs`)**.
- **Cart Behavior (`parts-po-table-page`):** Dedicated **Parts Order Cart Page / Wide Requisition Sheet** (`cart_type: page`) showing part SKU numbers, fitment tag per line item, bulk quantity inputs, PO/Workshop Reference note field, and clear freight/delivery breakdown.
- **Header Layout (`vehicle-bar-header`):** Purpose-built auto header placing **Logo left**, an **inline Make / Model / Year Vehicle Selector bar (`bt-header-vehicle-bar`)** directly in the header utility row (persisting selected vehicle to `localStorage` across the site!), and category mega-menu underneath. Dark `4-columns` footer.

## 6. Signature Interaction / Animation
- **Header Garage Vehicle Finder + Product Fitment Check Badge (`localStorage`-synced)** paired with the **Interactive Chassis Hotspot Diagram** and **`auto-road` Coupe Scroll Path**.

## 7. Artwork Store Owner Must Supply
- 1–2 Workshop / performance vehicle hero photos (`1600x800`).
- 1 Clean side/3-quarter vehicle or engine-bay diagram image (`1400x900`) for Hotspot pins.
- 6–8 Isolated `4:3` parts photos on `#FFFFFF`/`#F1F5F9` (`1200x900`).
- 4–6 Monochrome brand logos (`320x120` PNG/SVG).
