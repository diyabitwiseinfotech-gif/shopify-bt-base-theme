# Motion Presets & Layer Architecture

Motion is separated into its own layer alongside **Store Kits** (structure & niche sections) and **Styles** (colors, fonts, borders, shadows, radii). Any Store Kit × any Style × any Motion level can be combined independently.

---

## Motion Presets (`motion/*.json`)

| Module / Capability | `Off` (`off.json`) | `Subtle` (`subtle.json`) | `Playful` (`playful.json`) | `Expressive` (`expressive.json`) |
| :--- | :---: | :---: | :---: | :---: |
| **`bt-motion.css` & `bt-motion.js` loaded** | No (`0 B`) | Yes | Yes | Yes |
| **Scroll entrance reveals** (`fade`, `fade-up`, `slide`, `mask`, `scale`, `stagger`) | Off | **On** (`520ms`, `smooth`) | **On** (`280ms`, `spring`) | **On** (`520ms`, `snappy`) |
| **Magnetic buttons** (desktop fine-pointer) | Off | Off | **On** | **On** |
| **3D card tilt** (desktop `>= 990px` fine-pointer) | Off | Off | **On** | **On** |
| **Fly-to-cart animation** | Off | Off | **On** | **On** |
| **Headline split text** (`words` / `letters`) | Off | Off | Off *(opt-in)* | **On** (`words`) |
| **Image parallax** (desktop `>= 990px` default) | Off | Off | Off *(opt-in)* | **On** |
| **View Transitions API page transitions** | Off | Off | Off *(opt-in)* | **On** (`slide`) |
| **Optional Preloader / Age Gate** (`bt_entry_mode`) | Off *(opt-in)* | Off *(opt-in)* | Off *(opt-in)* | Off *(opt-in)* |
| **Standalone sections (`bt-marquee`, `bt-sticker-layer`, `bt-drag-gallery`)** | Always work | Always work | Always work (natural fit) | Always work (natural fit) |

> **Reduced motion (`prefers-reduced-motion: reduce`)**: Always enforced unconditionally across CSS & JS. Every element appears immediately in its final resting state with no hidden sections, no parallax/tilt/magnetic RAF listeners, and static marquee layout.

---

## Recommended Store Kit × Style × Motion Pairings

| Store Kit | Default Style | Default Motion Preset | Why This Pairing Works |
| :--- | :--- | :--- | :--- |
| **`fashion`** (`store-kits/fashion`) | `Minimal` | **`Subtle`** | Clean `0px` monochrome aesthetic with quiet staggered product grid reveals; zero visual noise over editorial photography. |
| **`beauty`** (`store-kits/beauty`) | `Soft` | **`Subtle`** (`slow` cadence recommended) | Gentle fade-up and staggered reveals complement rounded `Soft` cards without jarring speed. |
| **`coffee`** (`store-kits/coffee`) | `Warm` | **`Playful`** | Warm tactile cards benefit from spring-eased reveals, magnetic CTA hover, subtle tilt, and `bt-marquee` roaster callouts. |
| **`automobiles`** (`store-kits/automobiles`) | `Bold` | **`Playful`** | Crisp `fast` / `snappy` timing, fly-to-cart feedback, and magnetic buttons sharpen mechanical part browsing. |
| **`games`** (`store-kits/games`) | `Bold Dark` | **`Expressive`** | Split-text campaign headlines, desktop image parallax, 3D card tilt, fly-to-cart, and View Transitions showcase dark gaming layouts. |
| **Any kit + `Neubrutalist`** | `Neubrutalist` | **`Playful`** or **`Expressive`** | `Playful` adds spring magnetic/fly-to-cart feedback to hard-shadow buttons; pair with `bt-marquee` and `bt-sticker-layer` sections in Theme Editor. *(Cart & account pages stay calm automatically via `bt_reduce_transactional_intensity`.)* |

---

## CLI Workflow

Because motion lives in its own `"Motion"` settings group (`bt_motion_*`), `npm run use-style` never overwrites your active motion settings, and `npm run use-motion` never touches templates or visual tokens.

```powershell
# Apply a kit along with its default style and motion preset
npm run use-kit games

# Mix any kit + style + motion preset in one command
npm run use-kit fashion -- --style neubrutalist --motion playful --force

# Swap motion level independently without changing templates or style
npm run use-motion subtle -- --force
npm run use-motion expressive -- --force
npm run use-motion off -- --force
```

In Shopify Theme Editor (**Theme settings -> Motion**), you can switch **Motion level** (`Off`, `Subtle`, `Playful`, `Expressive`), **Animation speed**, **Easing style**, or override individual automatic modules (`Headline animation`, `Image parallax`, `Magnetic buttons`, `3D Card tilt`, `Fly-to-cart`, `Page transitions`, `Entry Screen & Age Gate`).
