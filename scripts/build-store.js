'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const https = require('node:https');
const vm = require('node:vm');
const zlib = require('node:zlib');
const { execFileSync, execSync, spawn } = require('node:child_process');

const ROOT = process.cwd();
const COMMENT_HEADER_RE = /^\s*\/\*[\s\S]*?\*\/\s*/;

const CORE_TEMPLATES = [
  '404.json',
  'cart.json',
  'list-collections.json',
  'page.json',
  'password.json',
  'search.json',
  'gift_card.liquid',
];

const CORE_ASSETS = new Set([
  'base.css',
  'constants.js',
  'pubsub.js',
  'global.js',
  'details-disclosure.js',
  'details-modal.js',
  'search-form.js',
  'standard-actions-override.js',
]);

const CORE_BUNDLE_COMPONENTS = new Set([
  'component-list-menu.css',
  'component-search.css',
  'component-menu-drawer.css',
  'component-cart-notification.css',
  'component-price.css',
  'component-mega-menu.css',
  'component-list-social.css',
  'component-cart-items.css',
  'component-predictive-search.css',
  'component-cart-drawer.css',
  'component-cart.css',
  'component-totals.css',
  'component-discounts.css',
  'bt-core.css',
  'bt-topbar.css',
  'bt-header.css',
  'bt-footer.css',
  'bt-entry-screen.css',
]);

const FEATURE_CSS_FILES = new Set([
  'bt-cart-drawer.css',
  'bt-cart-roastery.css',
  'bt-cart-samples.css',
  'bt-cart-loadout.css',
  'bt-cart-parts.css',
  'bt-cart-minimal.css',
  'bt-atc-popup.css',
  'bt-compare.css',
  'bt-newsletter-popup.css',
  'bt-motion-reveals.css',
  'bt-motion-split-text.css',
  'bt-motion-parallax.css',
  'bt-motion-micro.css',
  'bt-motion-vt.css',
]);

const FEATURE_AND_SMALL_JS_FILES = new Set([
  'bt-wishlist.js',
  'bt-compare.js',
  'bt-newsletter-popup.js',
  'bt-cart.js',
  'bt-entry-screen.js',
  'bt-motion-split-text.js',
  'bt-motion-reveals.js',
  'bt-motion-parallax.js',
  'bt-motion-micro.js',
  'bt-slider.js',
  'bt-tabs.js',
  'bt-countdown.js',
  'bt-niche.js',
  'bt-collection.js',
  'bt-product.js',
  'bt-card-variants.js',
  'bt-menu-engine.js',
  'bt-header-vehicle.js',
  'bt-product-builders.js',
  'bt-hotspot-diagram.js',
  'bt-lookbook-hotspots.js',
  'bt-roast-finder.js',
  'bt-skin-quiz.js',
  'bt-trim-compare.js',
  'bt-loadout-builder.js',
  'bt-outfit-mixer.js',
  'bt-brew-calculator.js',
  'bt-spotlight-finder.js',
  'bt-marquee.js',
  'bt-sticker-layer.js',
  'bt-drag-gallery.js',
  'bt-scroll-path.js',
]);

const SECTION_CSS_PRIORITY = [
  'bt-swiper-bundle.min.css',
  'bt-slider.css',
  'bt-hero-slider.css',
  'bt-tabs.css',
  'bt-countdown.css',
  'bt-product-card.css',
];

function parseArgs(argv) {
  const flags = new Set(argv.filter((a) => a.startsWith('--')));
  const positional = argv.find((a) => !a.startsWith('--')) || '';
  return {
    manifestArg: positional,
    dryRun: flags.has('--dry-run'),
    verify: flags.has('--verify'),
    zip: flags.has('--zip'),
    all: flags.has('--all'),
    includeAllSections: flags.has('--include-all-sections'),
  };
}

function resolveManifestPath(arg) {
  if (!arg) return '';
  const abs = path.resolve(ROOT, arg);
  const candidates = [
    abs,
    path.join(abs, 'store.config.json'),
    path.join(ROOT, 'store-kits', arg, 'store.config.json'),
    path.join(ROOT, 'store-manifests', arg),
    path.join(ROOT, 'store-manifests', `${arg}.config.json`),
    path.join(ROOT, 'store-manifests', `${arg}.json`),
  ];
  return candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile()) || '';
}

function readJson(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(COMMENT_HEADER_RE, '');
  return JSON.parse(raw);
}

function walkFiles(dirRel) {
  const abs = path.join(ROOT, dirRel);
  if (!fs.existsSync(abs)) return [];
  const results = [];
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = `${dirRel}/${entry.name}`;
    if (entry.isDirectory()) {
      results.push(...walkFiles(rel));
    } else if (entry.isFile()) {
      results.push(rel);
    }
  }
  return results;
}

function getGitInfo() {
  const safe = (cmd, fallback) => {
    try {
      return execSync(cmd, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || fallback;
    } catch {
      return fallback;
    }
  };
  return {
    commit: safe('git rev-parse HEAD', 'unknown'),
    shortCommit: safe('git rev-parse --short HEAD', 'unknown'),
    tag: safe('git describe --tags --abbrev=0', 'untagged'),
    branch: safe('git branch --show-current', 'unknown'),
  };
}

function loadThemeSources() {
  const dirs = ['assets', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates'];
  const files = new Map();
  let totalBytes = 0;
  for (const d of dirs) {
    for (const rel of walkFiles(d)) {
      const buf = fs.readFileSync(path.join(ROOT, rel));
      totalBytes += buf.length;
      files.set(rel, { buf, isText: /\.(liquid|json|css|js|txt|md|svg)$/i.test(rel) });
    }
  }
  return { files, totalBytes };
}

function normalizeFeatures(raw = {}) {
  return {
    wishlist: raw.wishlist !== false,
    compare: raw.compare !== false,
    cartDrawer: raw.cartDrawer !== false,
    atcPopup: raw.atcPopup !== false,
    newsletterPopup: Boolean(raw.newsletterPopup),
    quickView: raw.quickView !== false,
    demoHomeSwitcher: Boolean(raw.demoHomeSwitcher),
    entryScreen: Boolean(raw.entryScreen),
  };
}

function resolveMotionFlags(settings) {
  const level = settings.bt_motion_level || 'off';
  const isPlayful = level === 'playful' || level === 'expressive';
  const flag = (val, autoCond) => (val === 'on' ? true : val === 'off' ? false : autoCond);

  const head = settings.bt_motion_headline || 'auto';
  const split = level !== 'off' && (head === 'words' || head === 'letters' || (head === 'auto' && level === 'expressive'));
  const parallax = level !== 'off' && flag(settings.bt_motion_parallax || 'auto', level === 'expressive');
  const magnetic = level !== 'off' && flag(settings.bt_motion_magnetic || 'auto', isPlayful);
  const tilt = level !== 'off' && flag(settings.bt_motion_card_tilt || 'auto', isPlayful);
  const fly = level !== 'off' && flag(settings.bt_motion_fly_to_cart || 'auto', isPlayful);
  const vt = level !== 'off' && flag(settings.bt_motion_page_transitions || 'auto', level === 'expressive');

  return {
    level,
    reveals: level !== 'off',
    split,
    parallax,
    micro: magnetic || tilt || fly,
    vt,
    entry: Boolean(settings.bt_entry_mode && settings.bt_entry_mode !== 'off'),
  };
}

function resolveTemplates(manifest, sourceFiles, features) {
  const kept = new Map();
  const kitDir = path.join(ROOT, 'store-kits', manifest.kit);
  if (!fs.existsSync(kitDir)) {
    throw new Error(`Store kit '${manifest.kit}' not found in store-kits/`);
  }

  for (const name of CORE_TEMPLATES) {
    const rel = `templates/${name}`;
    if (sourceFiles.has(rel)) kept.set(rel, sourceFiles.get(rel).buf);
  }

  // Keep customers/* templates if any exist
  for (const [rel, entry] of sourceFiles.entries()) {
    if (rel.startsWith('templates/customers/')) kept.set(rel, entry.buf);
  }

  // Home template
  const homeSlug = (manifest.home || manifest.kit).replace(/^auto$/, 'auto');
  const homeVariantPath = path.join(ROOT, 'templates', `page.home-${homeSlug}.json`);
  const kitIndexPath = path.join(kitDir, 'templates', 'index.json');
  if (manifest.useKitTemplates && fs.existsSync(kitIndexPath)) {
    kept.set('templates/index.json', fs.readFileSync(kitIndexPath));
  } else if (manifest.home && fs.existsSync(homeVariantPath)) {
    kept.set('templates/index.json', fs.readFileSync(homeVariantPath));
  } else if (fs.existsSync(kitIndexPath)) {
    kept.set('templates/index.json', fs.readFileSync(kitIndexPath));
  } else {
    throw new Error(`Unable to resolve home template for kit '${manifest.kit}' / home '${homeSlug}'.`);
  }

  // Secondary page variants (collection, product, blog, article)
  const pages = manifest.pages || {};
  const variantGroups = [
    ['collection', pages.collection],
    ['product', pages.product],
    ['blog', pages.blog],
    ['article', pages.article],
  ];

  for (const [base, spec] of variantGroups) {
    const list = Array.isArray(spec) ? spec : spec ? [spec] : [base];
    const primary = list[0];
    const primaryKitPath = path.join(kitDir, 'templates', `${primary}.json`);
    const primaryBasePath = path.join(ROOT, 'templates', `${primary}.json`);
    if (manifest.useKitTemplates && fs.existsSync(primaryKitPath)) {
      kept.set(`templates/${base}.json`, fs.readFileSync(primaryKitPath));
    } else if (fs.existsSync(primaryBasePath)) {
      kept.set(`templates/${base}.json`, fs.readFileSync(primaryBasePath));
    } else if (fs.existsSync(primaryKitPath)) {
      kept.set(`templates/${base}.json`, fs.readFileSync(primaryKitPath));
    } else {
      throw new Error(`Page variant 'templates/${primary}.json' not found.`);
    }

    for (const extraVar of list.slice(1)) {
      const vp = path.join(ROOT, 'templates', `${extraVar}.json`);
      if (!fs.existsSync(vp)) throw new Error(`Page variant 'templates/${extraVar}.json' not found.`);
      kept.set(`templates/${extraVar}.json`, fs.readFileSync(vp));
    }
  }

  // Extra page.<slug>.json
  const extraPages = new Set(Array.isArray(pages.extra) ? pages.extra : []);
  if (features.wishlist) extraPages.add('wishlist');
  for (const slug of extraPages) {
    const rel = `templates/page.${slug}.json`;
    if (sourceFiles.has(rel)) {
      kept.set(rel, sourceFiles.get(rel).buf);
    } else {
      throw new Error(`Extra page template '${rel}' not found.`);
    }
  }

  if (features.demoHomeSwitcher) {
    for (const [rel, entry] of sourceFiles.entries()) {
      if (/^templates\/page\.home-.*\.json$/.test(rel)) {
        kept.set(rel, entry.buf);
      }
    }
  }

  for (const k of manifest.keep || []) {
    if (k.startsWith('templates/') && sourceFiles.has(k)) {
      kept.set(k, sourceFiles.get(k).buf);
    }
  }

  return kept;
}

function buildResolvedSettingsData(manifest, features) {
  const styleSlug = (manifest.style || 'minimal').toLowerCase().trim();
  const motionSlug = (manifest.motion || 'off').toLowerCase().trim();
  const stylePath = path.join(ROOT, 'styles', `${styleSlug}.json`);
  const motionPath = path.join(ROOT, 'motion', `${motionSlug}.json`);
  const kitSettingsPath = path.join(ROOT, 'store-kits', manifest.kit, 'settings_data.json');
  const kitManifestPath = path.join(ROOT, 'store-kits', manifest.kit, 'kit.json');

  if (!fs.existsSync(stylePath)) throw new Error(`Style preset '${styleSlug}' not found in styles/`);
  if (!fs.existsSync(motionPath)) throw new Error(`Motion preset '${motionSlug}' not found in motion/`);

  const stylePayload = readJson(stylePath);
  const motionPayload = readJson(motionPath);
  const kitManifest = fs.existsSync(kitManifestPath) ? readJson(kitManifestPath) : {};
  const kitStructure = (kitManifest && kitManifest.structure && typeof kitManifest.structure === 'object') ? kitManifest.structure : {};
  const kitSettings = fs.existsSync(kitSettingsPath) ? readJson(kitSettingsPath).current || {} : {};

  // Non-style, non-motion operational settings from kit (e.g. logo_width, free shipping, cart_type, bt_cart_style)
  const kitOps = {};
  for (const [k, v] of Object.entries(kitSettings)) {
    if (
      k.startsWith('bt_motion_') ||
      k.startsWith('bt_entry_') ||
      k.startsWith('bt_age_gate_') ||
      Object.prototype.hasOwnProperty.call(stylePayload.settings, k)
    ) {
      continue;
    }
    kitOps[k] = v;
  }

  const current = {
    ...stylePayload.settings,
    ...kitStructure,
    ...kitOps,
    ...motionPayload.settings,
    bt_enable_cart_drawer: features.cartDrawer,
    bt_enable_atc_popup: features.atcPopup,
    bt_newsletter_popup_enable: features.newsletterPopup,
    bt_demo_home_switcher_enable: features.demoHomeSwitcher,
    bt_enable_demo_home_themes: Boolean(features.demoHomeSwitcher),
  };

  if (!features.entryScreen) {
    current.bt_entry_mode = 'off';
  }

  return {
    current,
    presetName: stylePayload.name,
    presetSettings: stylePayload.settings,
  };
}

function stripNestedDemoBlocks(src) {
  const lines = src.split(/\r?\n/);
  const out = [];
  let skipping = false;
  let inTopElse = false;
  let depth = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!skipping) {
      if (/^(?:\{%-?\s*)?if\s+bt_demo_key\s*!=\s*blank\b/.test(trimmed)) {
        skipping = true;
        inTopElse = false;
        depth = 1;
        continue;
      }
      out.push(line);
    } else {
      if (depth === 1 && /^(?:\{%-?\s*)?else(?:\s*-?%\})?$/.test(trimmed)) {
        inTopElse = true;
        continue;
      }
      const opens = (trimmed.match(/(?:^|\{%-?\s*)\bif\b/g) || []).length;
      const closes = (trimmed.match(/(?:\{%-?\s*|\b)endif\b/g) || []).length;
      depth += opens - closes;
      if (depth <= 0) {
        skipping = false;
        inTopElse = false;
        depth = 0;
        continue;
      }
      if (inTopElse) {
        out.push(line);
      }
    }
  }
  return out.join('\n');
}

function removeButtonWithAttr(src, attrName) {
  const re = new RegExp(`\\s*<button\\b(?:(?!<button\\b)[\\s\\S])*?${attrName}(?:(?!<button\\b)[\\s\\S])*?<\\/button>`, 'g');
  return src.replace(re, '');
}

function resolveVariantContext(manifest, resolvedConfig, keptTemplates, sourceFiles, includeAllSections) {
  const skipPruning = Boolean(includeAllSections || (Array.isArray(manifest.extraSections) && manifest.extraSections.includes('*')));
  const cardStyles = new Set([resolvedConfig.current.bt_card_style || 'standard']);
  const collectionLayouts = new Set();
  const productLayouts = new Set();
  const productBlockTypes = new Set();

  for (const [rel, buf] of keptTemplates.entries()) {
    if (!rel.endsWith('.json')) continue;
    const data = JSON.parse(buf.toString('utf8').replace(COMMENT_HEADER_RE, ''));
    for (const sec of Object.values(data.sections || {})) {
      if (!sec) continue;
      const st = sec.settings || {};
      if (st.card_style && st.card_style !== 'default') cardStyles.add(st.card_style);
      if (st.bt_card_style && st.bt_card_style !== 'default') cardStyles.add(st.bt_card_style);
      if (sec.type === 'main-collection-product-grid') {
        collectionLayouts.add(st.bt_collection_layout || 'standard');
      }
      if (sec.type === 'main-product') {
        productLayouts.add(st.bt_product_layout || 'classic');
        for (const blk of Object.values(sec.blocks || {})) {
          if (blk?.type) productBlockTypes.add(blk.type);
        }
      }
    }
  }

  const headerLayouts = new Set();
  const menuStyles = new Set();
  if (sourceFiles.has('sections/header-group.json')) {
    const hg = JSON.parse(sourceFiles.get('sections/header-group.json').buf.toString('utf8').replace(COMMENT_HEADER_RE, ''));
    const hdrSec = Object.values(hg.sections || {}).find((s) => s && s.type === 'header');
    const ov = hdrSec?.settings?.bt_header_layout;
    if (ov && ov !== 'theme') headerLayouts.add(ov);
    else headerLayouts.add(resolvedConfig.current.bt_header_layout || 'logo-left-menu-center');
    const msOv = hdrSec?.settings?.bt_menu_style;
    if (msOv && msOv !== 'theme') menuStyles.add(msOv);
    else menuStyles.add(resolvedConfig.current.bt_menu_style || 'classic-mega');
  } else {
    headerLayouts.add(resolvedConfig.current.bt_header_layout || 'logo-left-menu-center');
    menuStyles.add(resolvedConfig.current.bt_menu_style || 'classic-mega');
  }

  return {
    skipPruning,
    cardStyles,
    headerLayouts,
    menuStyles,
    cartStyle: resolvedConfig.current.bt_cart_style || 'standard',
    collectionLayouts,
    productLayouts,
    productBlockTypes,
  };
}

function applyFeatureTransforms(relPath, content, features, motionFlags, variantCtx) {
  let out = content;

  if (!features.demoHomeSwitcher) {
    if (relPath === 'snippets/bt-demo-home-key.liquid') {
      return '{%- comment -%}Demo home switcher disabled in store build{%- endcomment -%}\n';
    }
    out = stripNestedDemoBlocks(out);
    out = out.replace(/\{%-?\s*render\s+'bt-demo-home-key'\s*-?%\}/g, '');
    out = out.replace(/^\s*capture\s+bt_demo_key[\s\S]*?^\s*assign\s+bt_demo_key\s*=.*$/gm, '');
  }

  if (motionFlags.level === 'off') {
    if (relPath === 'snippets/bt-reveal-attr.liquid' || relPath === 'snippets/bt-parallax-attr.liquid') {
      return '{%- comment -%}Motion disabled in store build{%- endcomment -%}\n';
    }
    if (relPath === 'snippets/bt-split-heading.liquid') {
      return "{%- assign h_tag = tag | default: 'h2' -%}\n<{{ h_tag }} class=\"{{ class_name }}\">{{ text | escape }}</{{ h_tag }}>\n";
    }
  }

  if (relPath === 'snippets/bt-product-card.liquid') {
    if (!features.wishlist) out = removeButtonWithAttr(out, 'data-bt-wishlist-btn');
    if (!features.compare) out = removeButtonWithAttr(out, 'data-bt-compare-btn');
    if (!features.quickView) out = removeButtonWithAttr(out, 'data-bt-quick-view-btn');
    if (!features.wishlist && !features.compare && !features.quickView) {
      out = out.replace(/\s*<div class="bt-card__tools"[\s\S]*?<\/div>/g, '');
    }
  }

  if (relPath === 'snippets/buy-buttons.liquid') {
    if (!features.wishlist) out = removeButtonWithAttr(out, 'data-bt-wishlist-btn');
    if (!features.compare) out = removeButtonWithAttr(out, 'data-bt-compare-btn');
    if (!features.wishlist && !features.compare) {
      out = out.replace(/\s*<div class="bt-product-actions">[\s\S]*?<\/div>/g, '');
    }
  }

  if (relPath === 'sections/header.liquid' && !features.wishlist) {
    out = out.replace(/\{%-?\s*if section\.settings\.bt_show_wishlist\s*-?%\}[\s\S]*?\{%-?\s*endif\s*-?%\}/g, '');
  }
  if (relPath === 'sections/header.liquid' && !features.demoHomeSwitcher) {
    out = out.replace(/\{%-?\s*if bt_demo_key == blank and bt_menu_mode == 'contextual_shop'\s*-?%\}[\s\S]*?\{%-?\s*endif\s*-?%\}/g, '');
  }

  if (relPath === 'layout/theme.liquid') {
    if (!features.demoHomeSwitcher) {
      out = out.replace(/\{%-?\s*if settings\.bt_enable_demo_home_themes\s*-?%\}[\s\S]*?\{%-?\s*endif\s*-?%\}/g, '');
      out = out.replace(/\s+or settings\.bt_enable_demo_home_themes\b/g, '');
    }
    if (!features.wishlist) {
      out = out.replace(/.*bt-wishlist\.js.*\r?\n/g, '');
    }
    if (!features.compare) {
      out = out.replace(/.*bt-compare-modal.*\r?\n/g, '');
      out = out.replace(/.*bt-compare\.js.*\r?\n/g, '');
    }
    if (!features.cartDrawer) {
      out = out.replace(/.*bt-cart-drawer.*\r?\n/g, '');
      out = out.replace(/.*bt-cart\.js.*\r?\n/g, '');
    }
    if (!features.atcPopup) {
      out = out.replace(/.*bt-atc-popup.*\r?\n/g, '');
    }
    if (!features.newsletterPopup) {
      out = out.replace(/.*bt-newsletter-popup.*\r?\n/g, '');
    }
    if (!features.entryScreen || !motionFlags.entry) {
      out = out.replace(/.*bt-entry-screen.*\r?\n/g, '');
    }
    if (!motionFlags.reveals) {
      out = out.replace(/.*bt-motion-.*\.css.*\r?\n/g, '');
      out = out.replace(/.*bt-motion-.*\.js.*\r?\n/g, '');
    }
  }

  if (variantCtx && !variantCtx.skipPruning) {
    if (relPath === 'snippets/bt-product-card.liquid') {
      const cardAssets = {
        'bag-label': 'bt-card-bag-label.css',
        'editorial-swatch': 'bt-card-editorial-swatch.css',
        'hud-stat': 'bt-card-hud-stat.css',
        'spec-sheet': 'bt-card-spec-sheet.css',
        'lookbook-hover': 'bt-card-lookbook-hover.css',
      };
      for (const [styleKey, cssFile] of Object.entries(cardAssets)) {
        if (!variantCtx.cardStyles.has(styleKey)) {
          out = out.replace(new RegExp(`.*${cssFile.replace(/\./g, '\\.')}.*\\r?\\n`, 'g'), '');
        }
      }
      const needsCardJs =
        variantCtx.cardStyles.has('editorial-swatch') ||
        variantCtx.cardStyles.has('spec-sheet') ||
        variantCtx.cardStyles.has('lookbook-hover');
      if (!needsCardJs) {
        out = out.replace(/.*bt-card-variants\.js.*\r?\n/g, '');
      }
    }

    if (relPath === 'sections/header.liquid') {
      const hdrAssets = {
        'stacked-editorial': 'bt-header-stacked.css',
        'hud-pill-center': 'bt-header-hud.css',
        'vehicle-bar-header': 'bt-header-vehicle.css',
        'minimal-editorial-bar': 'bt-header-minimal.css',
      };
      for (const [hdrKey, cssFile] of Object.entries(hdrAssets)) {
        if (!variantCtx.headerLayouts.has(hdrKey)) {
          out = out.replace(new RegExp(`.*${cssFile.replace(/\./g, '\\.')}.*\\r?\\n`, 'g'), '');
        }
      }
      if (!variantCtx.headerLayouts.has('vehicle-bar-header')) {
        out = out.replace(/.*bt-header-vehicle\.js.*\r?\n/g, '');
        out = out.replace(/\{%-?\s*if resolved_bt_layout == 'vehicle-bar-header'\s*-?%\}[\s\S]*?\{%-?\s*endif\s*-?%\}/g, '');
      }
      const menuAssets = {
        'classic-mega': 'bt-menu-classic.css',
        'menu-board-panel': 'bt-menu-coffee.css',
        'editorial-panel': 'bt-menu-beauty.css',
        'launcher-panel': 'bt-menu-games.css',
        'vehicle-bar-grid': 'bt-menu-automobiles.css',
        'fullscreen-overlay': 'bt-menu-fashion.css',
      };
      for (const [msKey, msFile] of Object.entries(menuAssets)) {
        if (!variantCtx.menuStyles.has(msKey)) {
          out = out.replace(new RegExp(`.*${msFile.replace(/\./g, '\\.')}.*\\r?\\n`, 'g'), '');
        }
      }
      if (!variantCtx.menuStyles.size || (variantCtx.menuStyles.size === 1 && variantCtx.menuStyles.has('classic-mega'))) {
        out = out.replace(/.*bt-menu-engine\.js.*\r?\n/g, '');
      }
    }

    if (
      relPath === 'snippets/bt-cart-drawer.liquid' ||
      relPath === 'sections/main-cart-items.liquid' ||
      relPath === 'snippets/bt-atc-popup.liquid'
    ) {
      const cartAssets = {
        'sub-roast-drawer': 'bt-cart-roastery.css',
        'sample-picker-drawer': 'bt-cart-samples.css',
        'loadout-xp-drawer': 'bt-cart-loadout.css',
        'parts-po-table': 'bt-cart-parts.css',
        'minimal-editorial-page': 'bt-cart-minimal.css',
      };
      for (const [cartKey, cssFile] of Object.entries(cartAssets)) {
        if (variantCtx.cartStyle !== cartKey) {
          out = out.replace(new RegExp(`.*${cssFile.replace(/\./g, '\\.')}.*\\r?\\n`, 'g'), '');
        }
      }
      if (variantCtx.cartStyle !== 'sample-picker-drawer') {
        out = out.replace(/.*bt-cart-samples.*\r?\n/g, '');
      }
      if (variantCtx.cartStyle !== 'sub-roast-drawer') {
        out = out.replace(/.*bt-cart-roast-extras.*\r?\n/g, '');
      }
      if (variantCtx.cartStyle !== 'loadout-xp-drawer') {
        out = out.replace(/.*bt-cart-loadout-extras.*\r?\n/g, '');
      }
    }

    if (relPath === 'sections/main-collection-product-grid.liquid') {
      const colMap = {
        'roast-shelf': 'bt-collection-roast.css',
        'arcade-rows': 'bt-collection-arcade.css',
        'parts-catalog': 'bt-collection-parts.css',
      };
      for (const [colKey, cssFile] of Object.entries(colMap)) {
        if (!variantCtx.collectionLayouts.has(colKey)) {
          out = out.replace(new RegExp(`.*${cssFile.replace(/\./g, '\\.')}.*\\r?\\n`, 'g'), '');
        }
      }
      if (!variantCtx.collectionLayouts.has('editorial-rail') && !variantCtx.collectionLayouts.has('lookbook-feed')) {
        out = out.replace(/.*bt-collection-lookbook\.css.*\r?\n/g, '');
      }
    }

    if (relPath === 'sections/main-product.liquid' || relPath === 'snippets/bt-product-layout-assets.liquid') {
      const prodMap = {
        roastery: 'bt-product-roastery.css',
        'sticky-routine': 'bt-product-routine.css',
        'hud-showcase': 'bt-product-hud.css',
        'garage-spec': 'bt-product-garage.css',
        'stacked-atelier': 'bt-product-stacked.css',
      };
      for (const [pKey, cssFile] of Object.entries(prodMap)) {
        if (!variantCtx.productLayouts.has(pKey)) {
          out = out.replace(new RegExp(`.*${cssFile.replace(/\./g, '\\.')}.*\\r?\\n`, 'g'), '');
        }
      }
      if (!variantCtx.productLayouts.has('roastery') && !variantCtx.productLayouts.has('sticky-routine')) {
        out = out.replace(/.*bt-product-builders\.js.*\r?\n/g, '');
      }
      if (!variantCtx.productLayouts.has('garage-spec') && !variantCtx.headerLayouts.has('vehicle-bar-header')) {
        out = out.replace(/.*bt-header-vehicle\.js.*\r?\n/g, '');
      }
      if (!variantCtx.productBlockTypes.has('bt_subscription_builder')) {
        out = out.replace(/.*bt-subscription-builder.*\r?\n/g, '');
      }
      if (!variantCtx.productBlockTypes.has('bt_routine_builder')) {
        out = out.replace(/.*bt-routine-builder.*\r?\n/g, '');
      }
      if (!variantCtx.productBlockTypes.has('bt_fitment_badge')) {
        out = out.replace(/.*bt-fitment-badge.*\r?\n/g, '');
      }
      if (!variantCtx.productBlockTypes.has('bt_hud_specs')) {
        out = out.replace(/.*bt-hud-specs.*\r?\n/g, '');
      }
    }
  }

  return out;
}

function scanDependencies(manifest, keptTemplates, transformedText, sourceFiles, features, motionFlags, includeAllSections) {
  const keptSections = new Set();
  const keptSnippets = new Set();
  const keptAssets = new Set(CORE_ASSETS);
  const keptGroups = new Set();
  const warnings = [];
  const prefixRules = [];

  const addWarning = (file, line, message) => {
    warnings.push({ file, line, message });
  };

  // Seed from kept templates
  const allSectionTypes = [];
  for (const [rel, buf] of keptTemplates.entries()) {
    if (!rel.endsWith('.json')) continue;
    const data = JSON.parse(buf.toString('utf8').replace(COMMENT_HEADER_RE, ''));
    for (const sec of Object.values(data.sections || {})) {
      if (sec && sec.type) allSectionTypes.push(sec.type);
    }
  }

  // Seed from header-group.json & footer-group.json
  for (const grp of ['sections/header-group.json', 'sections/footer-group.json']) {
    if (sourceFiles.has(grp)) {
      keptGroups.add(grp);
      const data = JSON.parse(sourceFiles.get(grp).buf.toString('utf8').replace(COMMENT_HEADER_RE, ''));
      for (const sec of Object.values(data.sections || {})) {
        if (sec && sec.type) allSectionTypes.push(sec.type);
      }
    }
  }

  // Extra sections or --include-all-sections
  const extras = Array.isArray(manifest.extraSections) ? manifest.extraSections : [];
  if (includeAllSections || extras.includes('*')) {
    for (const rel of sourceFiles.keys()) {
      if (/^sections\/[^/]+\.liquid$/.test(rel)) {
        keptSections.add(rel);
      }
    }
  } else {
    for (const name of extras) {
      const rel = `sections/${name}.liquid`;
      if (sourceFiles.has(rel)) keptSections.add(rel);
    }
  }

  for (const t of allSectionTypes) {
    const rel = `sections/${t}.liquid`;
    if (sourceFiles.has(rel)) keptSections.add(rel);
  }

  // Manual keep exceptions
  for (const k of manifest.keep || []) {
    if (k.startsWith('sections/') && sourceFiles.has(k)) keptSections.add(k);
    if (k.startsWith('snippets/') && sourceFiles.has(k)) keptSnippets.add(k);
    if (k.startsWith('assets/') && sourceFiles.has(k)) keptAssets.add(k.replace(/^assets\//, ''));
  }

  const visitedLiquid = new Set();
  const visitedJs = new Set();
  const queue = [];

  for (const lay of ['layout/theme.liquid', 'layout/password.liquid', 'layout/gift_card.liquid']) {
    if (lay === 'layout/gift_card.liquid' && !keptTemplates.has('templates/gift_card.liquid')) continue;
    if (sourceFiles.has(lay)) queue.push(lay);
  }
  if (keptTemplates.has('templates/gift_card.liquid')) {
    queue.push('templates/gift_card.liquid');
  }
  for (const s of keptSections) queue.push(s);
  for (const sn of keptSnippets) queue.push(sn);

  const enqueueSection = (name) => {
    const rel = `sections/${name}.liquid`;
    if (sourceFiles.has(rel) && !keptSections.has(rel)) {
      keptSections.add(rel);
      queue.push(rel);
    }
  };
  const enqueueSnippet = (name) => {
    const rel = `snippets/${name}.liquid`;
    if (sourceFiles.has(rel) && !keptSnippets.has(rel)) {
      keptSnippets.add(rel);
      queue.push(rel);
    }
  };
  const enqueueAsset = (name) => {
    const rel = `assets/${name}`;
    if (sourceFiles.has(rel)) {
      keptAssets.add(name);
      if (name.endsWith('.js') && !name.includes('swiper')) {
        scanJs(rel);
      }
    }
  };

  function scanJs(rel) {
    if (visitedJs.has(rel)) return;
    visitedJs.add(rel);
    const src = (transformedText.get(rel) ?? sourceFiles.get(rel).buf.toString('utf8'));
    const lines = src.split(/\r?\n/);

    lines.forEach((line, idx) => {
      const ln = idx + 1;
      // Static section ID patterns in JS
      for (const m of line.matchAll(/(?:section\s*:\s*|sections\s*:\s*\[\s*|append\(\s*['"]sections['"]\s*,\s*|section_id=)([a-z0-9-]+)/gi)) {
        const sid = m[1].replace(/^['"]|['"]$/g, '');
        if (/^[a-z0-9-]+$/.test(sid) && sourceFiles.has(`sections/${sid}.liquid`)) {
          enqueueSection(sid);
        }
      }
      for (const m of line.matchAll(/(?:section\s*:\s*|id\s*:\s*|sections\s*:\s*\[\s*)['"]([a-z0-9-]+)['"]/g)) {
        if (sourceFiles.has(`sections/${m[1]}.liquid`)) {
          enqueueSection(m[1]);
        }
      }
      if (rel === 'assets/pickup-availability.js' && sourceFiles.has('sections/pickup-availability.liquid')) {
        enqueueSection('pickup-availability');
      }

      // Dynamic section_id=${...} or template interpolation
      if (/section_id=\$\{|sections=\$\{|\?section_id=/.test(line) && !/section_id=[a-z0-9-]+/i.test(line)) {
        addWarning(
          rel,
          ln,
          'Dynamic JS section_id reference cannot be resolved statically; keeping matching section prefix/active page sections.'
        );
      }
    });
  }

  function scanLiquid(rel) {
    if (visitedLiquid.has(rel)) return;
    visitedLiquid.add(rel);
    const rawSrc = transformedText.get(rel) ?? sourceFiles.get(rel).buf.toString('utf8');
    // Strip Liquid comment, doc blocks, and inline # comments while preserving line numbers
    const src = rawSrc
      .replace(/\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}/g, (m) => m.replace(/[^\r\n]/g, ' '))
      .replace(/\{%-?\s*doc\s*-?%\}[\s\S]*?\{%-?\s*enddoc\s*-?%\}/g, (m) => m.replace(/[^\r\n]/g, ' '))
      .replace(/^\s*#.*$/gm, '');
    const lines = src.split(/\r?\n/);

    lines.forEach((line, idx) => {
      const ln = idx + 1;

      // Static render/include tags (both {% render 'x' %} and {% liquid render 'x' %})
      for (const m of line.matchAll(/\b(?:render|include)\s+['"]([a-zA-Z0-9_-]+)['"]/g)) {
        enqueueSnippet(m[1]);
      }

      // Static bt-stylesheet asset calls
      for (const m of line.matchAll(/render\s+'bt-stylesheet'\s*,\s*asset:\s*'([^']+)'/g)) {
        enqueueAsset(m[1]);
      }

      // Dynamic render/include (not a quoted literal and not Shopify @app 'render block')
      const dynRender = line.match(/\b(?:render|include)\s+([a-zA-Z_][a-zA-Z0-9_.]*)\b/);
      if (dynRender && !/['"]/.test(dynRender[1]) && dynRender[1] !== 'block') {
        addWarning(rel, ln, `Dynamic Liquid render/include '${dynRender[1]}'; keeping snippets matching any assigned prefix.`);
        const prefMatch = src.match(new RegExp(`${dynRender[1]}\\s*=\\s*'([^']+)'\\s*\\|\\s*append`));
        if (prefMatch) {
          prefixRules.push({ dir: 'snippets/', prefix: prefMatch[1] });
        }
      }

      // Static section / sections tags
      for (const m of line.matchAll(/\bsection\s+['"]([a-zA-Z0-9_-]+)['"]/g)) {
        enqueueSection(m[1]);
      }
      for (const m of line.matchAll(/\bsections\s+['"]([a-zA-Z0-9_-]+)['"]/g)) {
        const grp = `sections/${m[1]}.json`;
        if (sourceFiles.has(grp)) keptGroups.add(grp);
      }

      // Static assets: 'foo' | asset_url / inline_asset_content
      for (const m of line.matchAll(/['"]([^'"\s]+\.(?:css|js|svg|png|jpg|jpeg|webp|woff2?))['"]\s*\|\s*(?:asset_url|inline_asset_content)/g)) {
        enqueueAsset(m[1]);
      }

      // Dynamic asset_url
      const dynAsset = line.match(/([a-zA-Z_][a-zA-Z0-9_.]*)\s*\|\s*asset_url/);
      if (dynAsset && dynAsset[1] !== 'asset' && dynAsset[1] !== 'asset_href') {
        addWarning(rel, ln, `Dynamic asset_url expression '${dynAsset[1]}'; keeping assets matching prefix if detected.`);
        const prefMatch = src.match(new RegExp(`${dynAsset[1]}\\s*=\\s*'([^']+)'\\s*\\|\\s*append`));
        if (prefMatch) {
          prefixRules.push({ dir: 'assets/', prefix: prefMatch[1] });
        }
      }
    });
  }

  while (queue.length > 0) {
    const next = queue.shift();
    scanLiquid(next);
  }

  // Conditionally keep motion assets needed by active motionFlags
  if (motionFlags.reveals) {
    enqueueAsset('bt-motion-reveals.css');
    enqueueAsset('bt-motion-reveals.js');
  }
  if (motionFlags.split) {
    enqueueAsset('bt-motion-split-text.css');
    enqueueAsset('bt-motion-split-text.js');
  }
  if (motionFlags.parallax) {
    enqueueAsset('bt-motion-parallax.css');
    enqueueAsset('bt-motion-parallax.js');
  }
  if (motionFlags.micro) {
    enqueueAsset('bt-motion-micro.css');
    enqueueAsset('bt-motion-micro.js');
  }
  if (motionFlags.vt) {
    enqueueAsset('bt-motion-vt.css');
  }
  if (features.entryScreen && motionFlags.entry) {
    enqueueAsset('bt-entry-screen.css');
    enqueueAsset('bt-entry-screen.js');
  }

  // Always retain icon SVGs referenced dynamically by product-card/cart/social if needed
  for (const rule of prefixRules) {
    for (const rel of sourceFiles.keys()) {
      if (rel.startsWith(rule.dir + rule.prefix)) {
        if (rule.dir === 'snippets/') enqueueSnippet(rel.replace(/^snippets\/|\.liquid$/g, ''));
        if (rule.dir === 'assets/') enqueueAsset(rel.replace(/^assets\//, ''));
        if (rule.dir === 'sections/') enqueueSection(rel.replace(/^sections\/|\.liquid$/g, ''));
      }
    }
  }
  while (queue.length > 0) scanLiquid(queue.shift());

  return { keptSections, keptSnippets, keptAssets, keptGroups, warnings };
}

function bundleAssetsAndRewriteLiquid(outFiles, keptAssets, keptSections, keptSnippets, features, motionFlags) {
  const coreCssParts = [];
  const sectionCssNames = [];
  const featureCssParts = [];
  const featureJsParts = [];

  const bundledCssFiles = new Set();
  const bundledJsFiles = new Set();

  // Order CORE_BUNDLE_COMPONENTS stably
  const orderedCore = [
    ...Array.from(CORE_BUNDLE_COMPONENTS).filter((x) => x.startsWith('component-') && keptAssets.has(x)),
    ...['bt-core.css', 'bt-topbar.css', 'bt-header.css', 'bt-footer.css', 'bt-entry-screen.css'].filter((x) =>
      keptAssets.has(x)
    ),
  ];
  for (const name of orderedCore) {
    const rel = `assets/${name}`;
    if (outFiles.has(rel)) {
      coreCssParts.push(`/* === ${name} === */\n${outFiles.get(rel).toString('utf8')}`);
      bundledCssFiles.add(name);
    }
  }

  // Feature CSS bundle
  const orderedFeaturesCss = [
    ...(features.cartDrawer ? ['bt-cart-drawer.css'] : []),
    ...(features.atcPopup ? ['bt-atc-popup.css'] : []),
    ...(features.compare ? ['bt-compare.css'] : []),
    ...(features.newsletterPopup ? ['bt-newsletter-popup.css'] : []),
    'bt-motion-reveals.css',
    'bt-motion-split-text.css',
    'bt-motion-parallax.css',
    'bt-motion-micro.css',
    'bt-motion-vt.css',
  ].filter((x) => keptAssets.has(x));

  for (const name of orderedFeaturesCss) {
    const rel = `assets/${name}`;
    if (outFiles.has(rel)) {
      featureCssParts.push(`/* === ${name} === */\n${outFiles.get(rel).toString('utf8')}`);
      bundledCssFiles.add(name);
    }
  }

  // Remaining kept bt-*.css (+ bt-swiper-bundle.min.css) -> bt-store-sections.css in deterministic priority order
  for (const name of keptAssets) {
    if (
      (name.startsWith('bt-') && name.endsWith('.css') && !bundledCssFiles.has(name) && !FEATURE_CSS_FILES.has(name)) ||
      name === 'bt-swiper-bundle.min.css'
    ) {
      sectionCssNames.push(name);
    }
  }
  sectionCssNames.sort((a, b) => {
    const ia = SECTION_CSS_PRIORITY.indexOf(a);
    const ib = SECTION_CSS_PRIORITY.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  const sectionCssParts = [];
  for (const name of sectionCssNames) {
    const rel = `assets/${name}`;
    if (outFiles.has(rel)) {
      sectionCssParts.push(`/* === ${name} === */\n${outFiles.get(rel).toString('utf8')}`);
      bundledCssFiles.add(name);
    }
  }

  // Feature + small modular JS bundle (split-text MUST precede reveals; ordered deterministically)
  const jsOrder = [
    'bt-wishlist.js',
    'bt-compare.js',
    'bt-newsletter-popup.js',
    'bt-cart.js',
    'bt-entry-screen.js',
    'bt-slider.js',
    'bt-tabs.js',
    'bt-countdown.js',
    'bt-niche.js',
    'bt-collection.js',
    'bt-product.js',
    'bt-card-variants.js',
    'bt-menu-engine.js',
    'bt-header-vehicle.js',
    'bt-product-builders.js',
    'bt-hotspot-diagram.js',
    'bt-lookbook-hotspots.js',
    'bt-marquee.js',
    'bt-sticker-layer.js',
    'bt-drag-gallery.js',
    'bt-scroll-path.js',
    'bt-motion-split-text.js',
    'bt-motion-reveals.js',
    'bt-motion-parallax.js',
    'bt-motion-micro.js',
  ].filter((x) => keptAssets.has(x) && FEATURE_AND_SMALL_JS_FILES.has(x));

  for (const name of jsOrder) {
    const rel = `assets/${name}`;
    if (outFiles.has(rel)) {
      featureJsParts.push(`;\n/* === ${name} === */\n${outFiles.get(rel).toString('utf8')}`);
      bundledJsFiles.add(name);
    }
  }

  // Remove individual bundled files from outFiles, EXCEPT keep component-list-social.css if layout/password.liquid still loads it directly
  const pwdText = outFiles.has('layout/password.liquid') ? outFiles.get('layout/password.liquid').toString('utf8') : '';
  for (const name of bundledCssFiles) {
    if (name === 'component-list-social.css' && pwdText.includes('component-list-social.css')) continue;
    outFiles.delete(`assets/${name}`);
    keptAssets.delete(name);
  }
  for (const name of bundledJsFiles) {
    outFiles.delete(`assets/${name}`);
    keptAssets.delete(name);
  }

  const bundleSizes = {};
  if (coreCssParts.length > 0) {
    const buf = Buffer.from(coreCssParts.join('\n\n') + '\n', 'utf8');
    outFiles.set('assets/bt-store-core.css', buf);
    keptAssets.add('bt-store-core.css');
    bundleSizes['bt-store-core.css'] = buf.length;
  }
  if (sectionCssParts.length > 0) {
    const buf = Buffer.from(sectionCssParts.join('\n\n') + '\n', 'utf8');
    outFiles.set('assets/bt-store-sections.css', buf);
    keptAssets.add('bt-store-sections.css');
    bundleSizes['bt-store-sections.css'] = buf.length;
  }
  if (featureCssParts.length > 0) {
    const buf = Buffer.from(featureCssParts.join('\n\n') + '\n', 'utf8');
    outFiles.set('assets/bt-store-features.css', buf);
    keptAssets.add('bt-store-features.css');
    bundleSizes['bt-store-features.css'] = buf.length;
  }
  if (featureJsParts.length > 0) {
    const jsCode = featureJsParts.join('\n') + '\n';
    new vm.Script(jsCode, { filename: 'bt-store-features.js' });
    const buf = Buffer.from(jsCode, 'utf8');
    outFiles.set('assets/bt-store-features.js', buf);
    keptAssets.add('bt-store-features.js');
    bundleSizes['bt-store-features.js'] = buf.length;
  }

  // Rewrite Liquid references to bundled assets inside kept layout, sections, snippets
  const targets = ['layout/theme.liquid', ...keptSections, ...keptSnippets];
  for (const rel of targets) {
    if (!outFiles.has(rel)) continue;
    let src = outFiles.get(rel).toString('utf8');

    // Strip individual bt-stylesheet tags, stylesheet_tag, <link> tags, and lazy data-swiper-css refs for bundled CSS
    for (const cssName of bundledCssFiles) {
      const esc = cssName.replace(/\./g, '\\.');
      src = src.replace(
        new RegExp(`\\{%-?\\s*render\\s+'bt-stylesheet'\\s*,\\s*asset:\\s*'${esc}'[^%]*%\\}\\r?\\n?`, 'g'),
        ''
      );
      src = src.replace(new RegExp(`\\{\\{\\s*'${esc}'\\s*\\|\\s*asset_url\\s*\\|\\s*stylesheet_tag\\s*\\}\\}\\r?\\n?`, 'g'), '');
      src = src.replace(
        new RegExp(`<link\\b[^>]*href="\\{\\{\\s*'${esc}'\\s*\\|\\s*asset_url\\s*\\}\\}"[^>]*>\\r?\\n?`, 'gs'),
        ''
      );
      if (cssName === 'bt-swiper-bundle.min.css') {
        src = src.replace(/\s*data-swiper-css="\{\{\s*'bt-swiper-bundle\.min\.css'\s*\|\s*asset_url\s*\}\}"/g, '');
      }
    }

    // Remove unused bt_above_fold boilerplate after stripping bt-stylesheet lines
    if (!/blocking:\s*bt_above_fold/.test(src)) {
      src = src.replace(/\{%-?\s*assign\s+bt_above_fold\s*=\s*false\s*-?%\}\r?\n?/g, '');
      src = src.replace(/\{%-?\s*if\s+section\.index\s*<=\s*\d+\s*-?%\}\{%-?\s*assign\s+bt_above_fold\s*=\s*true\s*-?%\}\{%-?\s*endif\s*-?%\}\r?\n?/g, '');
    }

    // Strip individual <script src="bt-*.js"> tags for bundled JS files
    for (const jsName of bundledJsFiles) {
      const esc = jsName.replace(/\./g, '\\.');
      src = src.replace(
        new RegExp(`\\s*<script\\s+src="\\{\\{\\s*'${esc}'\\s*\\|\\s*asset_url\\s*\\}\\}"[^>]*><\\/script>`, 'g'),
        ''
      );
    }

    if (rel === 'layout/theme.liquid') {
      const headTags = [];
      if (outFiles.has('assets/bt-store-core.css')) {
        headTags.push(`    {{ 'bt-store-core.css' | asset_url | stylesheet_tag }}`);
      }
      if (outFiles.has('assets/bt-store-sections.css')) {
        headTags.push(`    {{ 'bt-store-sections.css' | asset_url | stylesheet_tag }}`);
      }
      if (outFiles.has('assets/bt-store-features.css')) {
        headTags.push(`    {%- render 'bt-stylesheet', asset: 'bt-store-features.css', blocking: false -%}`);
      }
      src = src.replace(
        /(\{% render 'bt-settings-css' %\})/,
        `$1\n${headTags.join('\n')}`
      );
      if (outFiles.has('assets/bt-store-features.js')) {
        src = src.replace(
          /(<\/body>)/,
          `    <script src="{{ 'bt-store-features.js' | asset_url }}" defer="defer"></script>\n  $1`
        );
      }
    }

    // Clean empty {% if ... %}{% endif %} left over from stripped bt-stylesheet/script tags in layout/sections
    src = src.replace(/\{%-?\s*(?:if|unless)\s+[^%]+%\}\s*\{%-?\s*end(?:if|unless)\s*-?%\}/g, '');

    // Clean unused assigns created purely for stripped stylesheet/script conditionals
    if (rel === 'layout/theme.liquid' && !/\{%-?\s*if\s+bt_split_on\b/.test(src) && !/\{%-?\s*if\s+bt_parallax_on\b/.test(src)) {
      src = src.replace(
        /[ \t]*assign bt_split_on = false\r?\n[ \t]*assign bt_parallax_on = false\r?\n[ \t]*if resolved_motion_level != 'off'\r?\n[\s\S]*?assign bt_parallax_on = true[\s\S]*?\n[ \t]*endif\r?\n[ \t]*endif\r?\n/,
        ''
      );
    }
    if (!/bt_countdown_blocks\./.test(src)) {
      src = src.replace(/\{%-?\s*assign\s+bt_countdown_blocks\s*=[^%]*%\}\r?\n?/g, '');
    }

    outFiles.set(rel, Buffer.from(src, 'utf8'));
  }

  return { bundleSizes, bundledCssFiles, bundledJsFiles };
}

function pruneSchemaAndSettings(outFiles, resolvedConfig, sourceFiles) {
  const schema = readJson(path.join(ROOT, 'config', 'settings_schema.json'));

  // Concatenate all kept Liquid, CSS, JS, JSON (except config/) to detect referenced setting IDs
  const corpusParts = [];
  for (const [rel, buf] of outFiles.entries()) {
    if (rel.startsWith('config/') || rel.startsWith('locales/')) continue;
    if (/\.(liquid|css|js|json)$/i.test(rel)) {
      corpusParts.push(buf.toString('utf8'));
    }
  }
  const corpus = corpusParts.join('\n');

  const isSettingReferenced = (id) => {
    if (!id) return false;
    return (
      corpus.includes(`settings.${id}`) ||
      corpus.includes(`settings['${id}']`) ||
      corpus.includes(`settings["${id}"]`) ||
      corpus.includes(`'${id}'`) ||
      corpus.includes(`"${id}"`)
    );
  };

  const keptSchema = [];
  const removedGroups = [];
  const keptSettingIds = new Set();

  for (const group of schema) {
    if (!group.settings || group.name === 'theme_info') {
      keptSchema.push(group);
      continue;
    }
    const ids = group.settings.map((s) => s.id).filter(Boolean);
    const groupName = group.name || '';
    const isOptionalBtGroup = groupName === 'Demo Home Switcher' || groupName === 'Motion';

    if (isOptionalBtGroup && ids.length > 0 && !ids.some(isSettingReferenced)) {
      removedGroups.push(groupName);
      continue;
    }

    keptSchema.push(group);
    for (const id of ids) keptSettingIds.add(id);
  }

  // Keep only schema-valid keys inside settings_data.json current (plus Dawn standard color_schemes/type_*/etc.)
  const cleanedCurrent = {};
  for (const [k, v] of Object.entries(resolvedConfig.current)) {
    if (keptSettingIds.has(k) || k === 'color_schemes' || k === 'sections') {
      cleanedCurrent[k] = v;
    }
  }

  const finalSettingsData = {
    current: cleanedCurrent,
    presets: {
      [resolvedConfig.presetName]: resolvedConfig.presetSettings,
    },
  };

  outFiles.set('config/settings_schema.json', Buffer.from(JSON.stringify(keptSchema, null, 2) + '\n', 'utf8'));
  outFiles.set('config/settings_data.json', Buffer.from(JSON.stringify(finalSettingsData, null, 2) + '\n', 'utf8'));

  return { removedGroups };
}

function selectLocaleFiles(manifest, sourceFiles, outFiles) {
  const localesFilter = Array.isArray(manifest.locales) && manifest.locales.length > 0 ? new Set(manifest.locales) : null;
  const keptLocales = [];
  const removedLocales = [];

  for (const [rel, entry] of sourceFiles.entries()) {
    if (!rel.startsWith('locales/')) continue;
    const base = path.basename(rel);
    const code = base.replace(/(\.default)?(\.schema)?\.json$/, '');
    if (!localesFilter || localesFilter.has(code)) {
      outFiles.set(rel, entry.buf);
      keptLocales.push(rel);
    } else {
      removedLocales.push(rel);
    }
  }
  return { keptLocales, removedLocales };
}

function writeDistDir(distDir, outFiles) {
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });
  for (const [rel, buf] of outFiles.entries()) {
    const abs = path.join(distDir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, buf);
  }
}

function getShopifyInvocation(cliArgs) {
  if (process.platform === 'win32') {
    const candidates = [
      process.env.APPDATA
        ? path.join(process.env.APPDATA, 'npm', 'node_modules', '@shopify', 'cli', 'bin', 'run.js')
        : null,
    ].filter(Boolean);
    for (const bin of candidates) {
      if (fs.existsSync(bin)) {
        return { cmd: process.execPath, args: [bin, ...cliArgs], shell: false };
      }
    }
    return { cmd: 'shopify.cmd', args: cliArgs, shell: true };
  }
  return { cmd: 'shopify', args: cliArgs, shell: false };
}

function runThemeCheckOnDist(distDir) {
  let raw = '';
  const inv = getShopifyInvocation(['theme', 'check', '--path', distDir, '-o', 'json']);
  const execOpts = {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
    shell: inv.shell,
  };
  try {
    raw = execFileSync(inv.cmd, inv.args, execOpts);
  } catch (err) {
    raw = err.stdout || '';
    if (!raw) throw err;
  }

  const report = JSON.parse(raw);
  const fatal = [];
  const preExistingDawn = [];

  for (const fileEntry of report) {
    for (const off of fileEntry.offenses || []) {
      const isDawnDisclosures =
        (fileEntry.path.endsWith('cart-disclosure-indicator.liquid') ||
          fileEntry.path.endsWith('product-disclosures.liquid')) &&
        off.check === 'UnknownFilter';

      if (isDawnDisclosures) {
        preExistingDawn.push({ path: fileEntry.path, check: off.check, message: off.message });
      } else if (off.severity === 'error' || off.severity === 0 || /bt-/.test(fileEntry.path)) {
        fatal.push({ path: fileEntry.path, check: off.check, severity: off.severity, message: off.message });
      }
    }
  }

  if (fatal.length > 0) {
    console.error('Theme check failed on dist build:', JSON.stringify(fatal, null, 2));
    process.exit(1);
  }
  return { preExistingDawnCount: preExistingDawn.length };
}

function fetchHttp(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https://') ? https : http;
    client
      .get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
      })
      .on('error', reject);
  });
}

async function verifyDistLive(distDir) {
  const port = 9310 + Math.floor(Math.random() * 60);
  const base = `http://127.0.0.1:${port}`;
  const isWin = process.platform === 'win32';
  const inv = getShopifyInvocation(['theme', 'dev', '--path', distDir, '--port', String(port)]);
  const proc = spawn(inv.cmd, inv.args, {
    cwd: ROOT,
    shell: inv.shell,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const killDev = () => {
    try {
      if (isWin && proc.pid) execSync(`taskkill /PID ${proc.pid} /T /F`, { stdio: 'ignore' });
      else proc.kill('SIGKILL');
    } catch {}
  };

  try {
    let ready = false;
    for (let i = 0; i < 45; i++) {
      try {
        const r = await fetchHttp(`${base}/`);
        if (r.status === 200) {
          ready = true;
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 1000));
    }
    if (!ready) throw new Error(`Timed out waiting for shopify theme dev on ${base}`);

    const homeRes = await fetchHttp(`${base}/`);
    const prodMatch = homeRes.body.match(/href="(\/products\/[^"'?#\s<>]+)"/);
    let prodPath = prodMatch ? prodMatch[1] : '/products/headset-stand';
    const collRes = await fetchHttp(`${base}/collections/all`);
    const collProd = collRes.body.match(/href="(\/products\/[^"'?#\s<>]+)"/);
    if (collProd) prodPath = collProd[1];

    const blogRes = await fetchHttp(`${base}/blogs/news`);
    const artMatch = blogRes.body.match(/href="(\/blogs\/[^/"'?#\s<>]+\/[^"'?#\s<>]+)"/);
    const blogPostPath = artMatch ? artMatch[1] : '/blogs/news';

    const routes = [
      { name: 'home', path: '/', allow404: false },
      { name: 'collection', path: '/collections/all', allow404: false },
      { name: 'product', path: prodPath, allow404: false },
      { name: 'blog_post', path: blogPostPath, allow404: false },
      { name: 'cart', path: '/cart', allow404: false },
      { name: 'search', path: '/search?q=a', allow404: false },
      { name: '404', path: '/nonexistent-404-verify', allow404: true },
      { name: 'account', path: '/account', allow404: false },
    ];

    const checkedAssets = new Set();
    let homeCssCount = 0;

    for (const r of routes) {
      const res = await fetchHttp(`${base}${r.path}`);
      if (!r.allow404 && res.status >= 400) {
        throw new Error(`--verify failed on ${r.name} (${r.path}): HTTP ${res.status}`);
      }
      if (/Liquid error|Could not find asset|Could not find snippet|Could not find section/i.test(res.body)) {
        throw new Error(`--verify detected Liquid/missing-file error on ${r.name} (${r.path})`);
      }

      const cleanBody = res.body.replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '');
      const cssUrls = new Set();
      for (const m of cleanBody.matchAll(/<link\b[^>]*>/gi)) {
        const tag = m[0];
        if (!/rel=["']stylesheet["']|as=["']style["']/i.test(tag)) continue;
        const hrefM = tag.match(/href=["']([^"']+)["']/i);
        if (!hrefM) continue;
        const rawHref = hrefM[1];
        const clean = rawHref.split('?')[0];
        cssUrls.add(clean);
        checkedAssets.add(rawHref);
      }
      for (const m of cleanBody.matchAll(/<script\b[^>]*src=["']([^"']+\/assets\/[^"']+)["']/gi)) {
        checkedAssets.add(m[1]);
      }

      if (r.name === 'home') {
        homeCssCount = cssUrls.size;
        if (homeCssCount > 8) {
          throw new Error(`--verify performance budget FAILED: Home requested ${homeCssCount} CSS files (limit: 8): ${[...cssUrls].join(', ')}`);
        }
      }
    }

    for (const assetHref of checkedAssets) {
      const target = assetHref.startsWith('//')
        ? `https:${assetHref}`
        : assetHref.startsWith('http')
          ? assetHref
          : `${base}${assetHref}`;
      const aRes = await fetchHttp(target);
      if (aRes.status >= 400) {
        throw new Error(`--verify asset 404: ${assetHref} returned HTTP ${aRes.status}`);
      }
    }

    return { homeCssCount, verifiedRoutes: routes.length, verifiedAssets: checkedAssets.size };
  } finally {
    killDev();
  }
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function writeThemeZip(zipPath, outFiles) {
  fs.mkdirSync(path.dirname(zipPath), { recursive: true });
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  const entries = Array.from(outFiles.entries())
    .filter(([rel]) => rel !== 'BUILD-INFO.json')
    .sort(([a], [b]) => a.localeCompare(b));

  for (const [rel, rawBuf] of entries) {
    const nameBuf = Buffer.from(rel.replace(/\\/g, '/'), 'utf8');
    const uncompressed = Buffer.isBuffer(rawBuf) ? rawBuf : Buffer.from(rawBuf);
    const compressed = zlib.deflateRawSync(uncompressed, { level: 9 });
    const useStore = compressed.length >= uncompressed.length;
    const payload = useStore ? uncompressed : compressed;
    const method = useStore ? 0 : 8;
    const sum = crc32(uncompressed);

    const localHdr = Buffer.alloc(30);
    localHdr.writeUInt32LE(0x04034b50, 0);
    localHdr.writeUInt16LE(20, 4);
    localHdr.writeUInt16LE(0x0800, 6);
    localHdr.writeUInt16LE(method, 8);
    localHdr.writeUInt16LE(0, 10);
    localHdr.writeUInt16LE(0x5421, 12);
    localHdr.writeUInt32LE(sum, 14);
    localHdr.writeUInt32LE(payload.length, 18);
    localHdr.writeUInt32LE(uncompressed.length, 22);
    localHdr.writeUInt16LE(nameBuf.length, 26);
    localHdr.writeUInt16LE(0, 28);

    localParts.push(localHdr, nameBuf, payload);

    const cdHdr = Buffer.alloc(46);
    cdHdr.writeUInt32LE(0x02014b50, 0);
    cdHdr.writeUInt16LE(20, 4);
    cdHdr.writeUInt16LE(20, 6);
    cdHdr.writeUInt16LE(0x0800, 8);
    cdHdr.writeUInt16LE(method, 10);
    cdHdr.writeUInt16LE(0, 12);
    cdHdr.writeUInt16LE(0x5421, 14);
    cdHdr.writeUInt32LE(sum, 16);
    cdHdr.writeUInt32LE(payload.length, 20);
    cdHdr.writeUInt32LE(uncompressed.length, 24);
    cdHdr.writeUInt16LE(nameBuf.length, 28);
    cdHdr.writeUInt16LE(0, 30);
    cdHdr.writeUInt16LE(0, 32);
    cdHdr.writeUInt16LE(0, 34);
    cdHdr.writeUInt16LE(0, 36);
    cdHdr.writeUInt32LE(0, 38);
    cdHdr.writeUInt32LE(offset, 42);

    centralParts.push(cdHdr, nameBuf);
    offset += localHdr.length + nameBuf.length + payload.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  const zipBuf = Buffer.concat([...localParts, centralBuf, eocd]);
  fs.writeFileSync(zipPath, zipBuf);
  return { fileCount: entries.length, bytes: zipBuf.length };
}

async function buildSingleManifest(manifestPath, args) {

  const manifest = readJson(manifestPath);
  if (!manifest.store || !manifest.kit) {
    throw new Error('Manifest must specify "store" and "kit".');
  }

  const features = normalizeFeatures(manifest.features);
  const resolvedConfig = buildResolvedSettingsData(manifest, features);
  const motionFlags = resolveMotionFlags(resolvedConfig.current);
  const { files: sourceFiles, totalBytes: sourceBytes } = loadThemeSources();

  const keptTemplates = resolveTemplates(manifest, sourceFiles, features);
  const variantCtx = resolveVariantContext(manifest, resolvedConfig, keptTemplates, sourceFiles, args.includeAllSections);

  // Prepare transformed text copies for layout/sections/snippets before scanning so disabled feature blocks don't pull dead deps
  const transformedText = new Map();
  for (const [rel, entry] of sourceFiles.entries()) {
    if (rel.startsWith('layout/') || rel.startsWith('sections/') || rel.startsWith('snippets/')) {
      if (rel.endsWith('.liquid')) {
        transformedText.set(rel, applyFeatureTransforms(rel, entry.buf.toString('utf8'), features, motionFlags, variantCtx));
      }
    }
  }

  const { keptSections, keptSnippets, keptAssets, keptGroups, warnings } = scanDependencies(
    manifest,
    keptTemplates,
    transformedText,
    sourceFiles,
    features,
    motionFlags,
    args.includeAllSections
  );

  // Assemble outFiles map
  const outFiles = new Map();
  for (const [rel, buf] of keptTemplates.entries()) outFiles.set(rel, buf);
  for (const grp of keptGroups) outFiles.set(grp, sourceFiles.get(grp).buf);
  for (const lay of ['layout/theme.liquid', 'layout/password.liquid', 'layout/gift_card.liquid']) {
    if (lay === 'layout/gift_card.liquid' && !keptTemplates.has('templates/gift_card.liquid')) continue;
    if (sourceFiles.has(lay)) {
      outFiles.set(lay, Buffer.from(transformedText.get(lay) || sourceFiles.get(lay).buf.toString('utf8'), 'utf8'));
    }
  }
  for (const rel of [...keptSections, ...keptSnippets]) {
    const content = transformedText.has(rel) ? Buffer.from(transformedText.get(rel), 'utf8') : sourceFiles.get(rel).buf;
    outFiles.set(rel, content);
  }
  for (const assetName of keptAssets) {
    const rel = `assets/${assetName}`;
    if (sourceFiles.has(rel)) outFiles.set(rel, sourceFiles.get(rel).buf);
  }

  const { removedLocales } = selectLocaleFiles(manifest, sourceFiles, outFiles);
  const { bundleSizes } = bundleAssetsAndRewriteLiquid(
    outFiles,
    keptAssets,
    keptSections,
    keptSnippets,
    features,
    motionFlags
  );
  const { removedGroups } = pruneSchemaAndSettings(outFiles, resolvedConfig, sourceFiles);

  // Compute removed files and reasons
  const keptRelSet = new Set(outFiles.keys());
  const removed = [];
  for (const rel of Array.from(sourceFiles.keys()).sort()) {
    if (keptRelSet.has(rel)) continue;
    let reason = 'unreferenced';
    if (removedLocales.includes(rel)) reason = 'excluded by manifest.locales';
    else if (rel.startsWith('templates/')) reason = 'unused template variant';
    else if (rel.startsWith('assets/bt-') || rel.startsWith('assets/component-')) {
      const base = rel.replace(/^assets\//, '');
      reason =
        base.endsWith('.css') || (base.endsWith('.js') && FEATURE_AND_SMALL_JS_FILES.has(base))
          ? 'bundled or disabled feature'
          : 'unreferenced asset';
    } else if (rel.startsWith('sections/')) reason = 'unused section';
    else if (rel.startsWith('snippets/')) reason = 'unused snippet';
    removed.push({ file: rel, reason });
  }

  let distBytes = 0;
  for (const buf of outFiles.values()) distBytes += buf.length;

  const gitInfo = getGitInfo();
  const buildInfo = {
    store: manifest.store,
    builtAt: new Date().toISOString(),
    git: gitInfo,
    manifest,
    counts: {
      sourceFiles: sourceFiles.size,
      keptFiles: outFiles.size,
      removedFiles: removed.length,
    },
    sizes: {
      sourceBytes,
      distBytes,
      savedBytes: sourceBytes - distBytes,
      bundles: bundleSizes,
    },
    removedSettingsGroups: removedGroups,
    warnings,
  };

  if (args.dryRun) {
    console.log(`=== DRY RUN: ${manifest.store} ===`);
    console.log(`Kept files: ${outFiles.size} | Removed files: ${removed.length}`);
    console.log(
      `Total size: ${(sourceBytes / 1024).toFixed(2)} KB -> ${(distBytes / 1024).toFixed(2)} KB (saved ${((sourceBytes - distBytes) / 1024).toFixed(2)} KB)`
    );
    console.log('Bundles:', bundleSizes);
    console.log('Removed settings groups:', removedGroups.length ? removedGroups.join(', ') : 'none');
    console.log(`Warnings (${warnings.length}):`);
    for (const w of warnings) console.log(`  WARN ${w.file}:${w.line} - ${w.message}`);
    console.log('Removed files sample / list:');
    for (const r of removed) console.log(`  - ${r.file} (${r.reason})`);
    return;
  }

  const distDir = path.join(ROOT, 'dist', manifest.store);
  outFiles.set('BUILD-INFO.json', Buffer.from(JSON.stringify(buildInfo, null, 2) + '\n', 'utf8'));
  writeDistDir(distDir, outFiles);

  const tcResult = runThemeCheckOnDist(distDir);
  console.log(`Built dist/${manifest.store}/ (${outFiles.size} files, ${(distBytes / 1024).toFixed(2)} KB)`);
  console.log(`  - Removed ${removed.length} unused/bundled files (saved ${((sourceBytes - distBytes) / 1024).toFixed(2)} KB)`);
  console.log(`  - Warnings: ${warnings.length} | Theme check: passed (pre-existing Dawn disclosure warnings: ${tcResult.preExistingDawnCount})`);

  if (args.zip) {
    const zipPath = path.join(ROOT, 'dist', `${manifest.store}.zip`);
    const zInfo = writeThemeZip(zipPath, outFiles);
    console.log(`  - Packaged dist/${manifest.store}.zip (${zInfo.fileCount} theme files, ${(zInfo.bytes / 1024).toFixed(2)} KB)`);
  }

  if (args.verify) {
    const vRes = await verifyDistLive(distDir);
    console.log(
      `  - --verify PASSED: ${vRes.verifiedRoutes} routes checked, ${vRes.verifiedAssets} assets OK, Home CSS files = ${vRes.homeCssCount} (<= 8 limit)`
    );
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.all) {
    const kitsRoot = path.join(ROOT, 'store-kits');
    const kitDirs = fs
      .readdirSync(kitsRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    for (const k of kitDirs) {
      const mp = resolveManifestPath(k);
      if (mp) await buildSingleManifest(mp, args);
    }
    return;
  }

  const manifestPath = resolveManifestPath(args.manifestArg);
  if (!manifestPath) {
    console.error('Usage: npm run build-store <manifest-or-name> [--dry-run] [--verify] [--zip] [--all] [--include-all-sections]');
    process.exit(1);
  }
  await buildSingleManifest(manifestPath, args);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
