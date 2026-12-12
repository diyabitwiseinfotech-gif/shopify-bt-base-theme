'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = process.cwd();
const COMMENT_HEADER_RE = /^\s*\/\*[\s\S]*?\*\/\s*/;

const DIMENSIONS = ['productCard', 'collectionLayout', 'productPage', 'cartStyle', 'headerLayout', 'homeHero', 'menuStyle'];

const UTILITY_SECTIONS = new Set([
  'bt-hero-slider',
  'bt-benefits',
  'bt-category-carousel',
  'bt-featured-products',
  'bt-product-carousel',
  'bt-banner-grid',
  'bt-promo-banner',
  'bt-testimonials',
  'bt-blog-posts',
  'bt-faq',
  'bt-scroll-path',
  'bt-brand-logos',
]);

const CARD_ASSET_MAP = {
  'bag-label': 'bt-card-bag-label.css',
  'editorial-swatch': 'bt-card-editorial-swatch.css',
  'hud-stat': 'bt-card-hud-stat.css',
  'spec-sheet': 'bt-card-spec-sheet.css',
  'lookbook-hover': 'bt-card-lookbook-hover.css',
};

const COLLECTION_ASSET_MAP = {
  'roast-shelf': 'bt-collection-roast.css',
  'arcade-rows': 'bt-collection-arcade.css',
  'parts-catalog': 'bt-collection-parts.css',
  'editorial-rail': 'bt-collection-lookbook.css',
  'lookbook-feed': 'bt-collection-lookbook.css',
};

const PRODUCT_ASSET_MAP = {
  roastery: 'bt-product-roastery.css',
  'sticky-routine': 'bt-product-routine.css',
  'hud-showcase': 'bt-product-hud.css',
  'garage-spec': 'bt-product-garage.css',
  'stacked-atelier': 'bt-product-stacked.css',
};

const CART_ASSET_MAP = {
  'sub-roast-drawer': 'bt-cart-roastery.css',
  'sample-picker-drawer': 'bt-cart-samples.css',
  'loadout-xp-drawer': 'bt-cart-loadout.css',
  'parts-po-table': 'bt-cart-parts.css',
  'minimal-editorial-page': 'bt-cart-minimal.css',
};

const HEADER_ASSET_MAP = {
  'stacked-editorial': 'bt-header-stacked.css',
  'hud-pill-center': 'bt-header-hud.css',
  'vehicle-bar-header': 'bt-header-vehicle.css',
  'minimal-editorial-bar': 'bt-header-minimal.css',
};

const MENU_ASSET_MAP = {
  'classic-mega': 'bt-menu-classic.css',
  'menu-board-panel': 'bt-menu-coffee.css',
  'editorial-panel': 'bt-menu-beauty.css',
  'launcher-panel': 'bt-menu-games.css',
  'vehicle-bar-grid': 'bt-menu-automobiles.css',
  'fullscreen-overlay': 'bt-menu-fashion.css',
};

function readJsonSafe(filePath, errors) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8').replace(COMMENT_HEADER_RE, '');
    return JSON.parse(raw);
  } catch (err) {
    errors.push(`${filePath}: invalid JSON (${err.message})`);
    return null;
  }
}

function getSchemaOptionValues(themeRoot) {
  const result = {
    productCard: [],
    collectionLayout: [],
    productPage: [],
    cartStyle: [],
    headerLayout: [],
    homeHero: [],
    menuStyle: [],
    styles: [],
    motions: [],
  };

  const stylesDir = path.join(themeRoot, 'styles');
  if (fs.existsSync(stylesDir)) {
    result.styles = fs.readdirSync(stylesDir).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));
  }
  const motionDir = path.join(themeRoot, 'motion');
  if (fs.existsSync(motionDir)) {
    result.motions = fs.readdirSync(motionDir).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));
  }

  const ssPath = path.join(themeRoot, 'config', 'settings_schema.json');
  if (fs.existsSync(ssPath)) {
    const ss = JSON.parse(fs.readFileSync(ssPath, 'utf8'));
    for (const sec of ss) {
      for (const s of sec.settings || []) {
        if (s.id === 'bt_card_style') result.productCard = (s.options || []).map((o) => o.value);
        if (s.id === 'bt_cart_style') result.cartStyle = (s.options || []).map((o) => o.value);
        if (s.id === 'bt_header_layout') result.headerLayout = (s.options || []).map((o) => o.value);
        if (s.id === 'bt_menu_style') result.menuStyle = (s.options || []).map((o) => o.value);
      }
    }
  }

  const readSecOpts = (secFile, id) => {
    const p = path.join(themeRoot, 'sections', secFile);
    if (!fs.existsSync(p)) return [];
    const m = fs.readFileSync(p, 'utf8').match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/);
    if (!m) return [];
    const sch = JSON.parse(m[1]);
    const st = (sch.settings || []).find((x) => x.id === id);
    return (st?.options || []).map((o) => o.value);
  };

  result.collectionLayout = readSecOpts('main-collection-product-grid.liquid', 'bt_collection_layout');
  result.productPage = readSecOpts('main-product.liquid', 'bt_product_layout');
  result.homeHero = readSecOpts('bt-hero-slider.liquid', 'hero_style');

  return result;
}

function validateKitSchema(fileRel, obj, expectedKitName, validStyles, validMotions, errors) {
  const pushErr = (field, msg) => errors.push(`${fileRel} [field "${field}"]: ${msg}`);
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    pushErr('<root>', 'must be a JSON object');
    return;
  }
  if (typeof obj.name !== 'string' || !obj.name.trim()) pushErr('name', 'required non-empty string');
  else if (obj.name !== expectedKitName) pushErr('name', `expected "${expectedKitName}", got "${obj.name}"`);

  if (typeof obj.defaultStyle !== 'string' || !validStyles.includes(obj.defaultStyle)) {
    pushErr('defaultStyle', `must be one of [${validStyles.join(', ')}], got "${obj.defaultStyle}"`);
  }
  if (typeof obj.defaultMotion !== 'string' || !validMotions.includes(obj.defaultMotion)) {
    pushErr('defaultMotion', `must be one of [${validMotions.join(', ')}], got "${obj.defaultMotion}"`);
  }
  if (!obj.structure || typeof obj.structure !== 'object' || Array.isArray(obj.structure)) {
    pushErr('structure', 'required object with kit structural settings');
  } else {
    for (const reqKey of ['bt_card_style', 'bt_cart_style', 'bt_header_layout']) {
      if (typeof obj.structure[reqKey] !== 'string' || !obj.structure[reqKey].trim()) {
        pushErr(`structure.${reqKey}`, 'required non-empty string');
      }
    }
  }
  if (!Array.isArray(obj.templates) || obj.templates.length === 0 || !obj.templates.every((t) => typeof t === 'string')) {
    pushErr('templates', 'required non-empty array of template filenames');
  }
}

function validateStoreConfigSchema(fileRel, obj, expectedKitName, validStyles, validMotions, errors) {
  const pushErr = (field, msg) => errors.push(`${fileRel} [field "${field}"]: ${msg}`);
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    pushErr('<root>', 'must be a JSON object');
    return;
  }
  if (typeof obj.store !== 'string' || !obj.store.trim()) pushErr('store', 'required non-empty string');
  if (typeof obj.kit !== 'string' || !obj.kit.trim()) pushErr('kit', 'required non-empty string');
  else if (obj.kit !== expectedKitName) pushErr('kit', `expected "${expectedKitName}", got "${obj.kit}"`);

  if (typeof obj.style !== 'string' || !validStyles.includes(obj.style)) {
    pushErr('style', `must be one of [${validStyles.join(', ')}], got "${obj.style}"`);
  }
  if (typeof obj.motion !== 'string' || !validMotions.includes(obj.motion)) {
    pushErr('motion', `must be one of [${validMotions.join(', ')}], got "${obj.motion}"`);
  }
  if (!Array.isArray(obj.locales) || obj.locales.length === 0 || !obj.locales.every((l) => typeof l === 'string')) {
    pushErr('locales', 'required non-empty array of locale codes (e.g. ["en"])');
  }
  if (!obj.pages || typeof obj.pages !== 'object' || Array.isArray(obj.pages)) {
    pushErr('pages', 'required object defining collection, product, blog, article');
  } else {
    for (const pk of ['collection', 'product', 'blog', 'article']) {
      const val = obj.pages[pk];
      const valid = typeof val === 'string' || (Array.isArray(val) && val.length > 0 && val.every((x) => typeof x === 'string'));
      if (!valid) pushErr(`pages.${pk}`, 'required non-empty string or string array');
    }
  }
  if (obj.extraSections !== undefined && !Array.isArray(obj.extraSections)) {
    pushErr('extraSections', 'must be an array of section names');
  }
  if (obj.useKitTemplates !== undefined && typeof obj.useKitTemplates !== 'boolean') {
    pushErr('useKitTemplates', 'must be a boolean');
  }
  if (!obj.features || typeof obj.features !== 'object' || Array.isArray(obj.features)) {
    pushErr('features', 'required object of feature flags');
  } else {
    for (const [fk, fv] of Object.entries(obj.features)) {
      if (typeof fv !== 'boolean') pushErr(`features.${fk}`, 'must be boolean');
    }
  }
}

function checkKits(opts = {}) {
  const themeRoot = path.resolve(opts.themeRoot || ROOT);
  const kitsDir = path.resolve(opts.kitsDir || path.join(themeRoot, 'store-kits'));
  const manifestsDir = path.resolve(opts.manifestsDir || path.join(themeRoot, 'store-manifests'));
  const docsDir = path.resolve(opts.docsDir || path.join(themeRoot, 'docs', 'kits'));
  const scope = opts.scope === 'branch' ? 'branch' : 'main';
  const warnOnly = Boolean(opts.warnOnly) || scope === 'branch';

  const errors = [];
  const warnings = [];
  const library = getSchemaOptionValues(themeRoot);

  if (!fs.existsSync(kitsDir)) {
    return { ok: false, errors: [`Missing kits directory: ${kitsDir}`], warnings, matrix: [], pairs: [], unusedVariants: {} };
  }

  const kitNames = fs
    .readdirSync(kitsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const matrix = [];

  for (const kit of kitNames) {
    const kitDir = path.join(kitsDir, kit);
    const kitJsonPath = path.join(kitDir, 'kit.json');
    const storeCfgPath = path.join(kitDir, 'store.config.json');
    const manifestPath = path.join(manifestsDir, `${kit}.config.json`);
    const sdPath = path.join(kitDir, 'settings_data.json');
    const csvPath = path.join(kitDir, 'sample-products.csv');
    const readmePath = path.join(kitDir, 'README.md');
    const briefPath = path.join(docsDir, `${kit}.md`);

    const requiredFiles = [
      [kitJsonPath, `store-kits/${kit}/kit.json`],
      [storeCfgPath, `store-kits/${kit}/store.config.json`],
      [manifestPath, `store-manifests/${kit}.config.json`],
      [sdPath, `store-kits/${kit}/settings_data.json`],
      [csvPath, `store-kits/${kit}/sample-products.csv`],
      [readmePath, `store-kits/${kit}/README.md`],
      [briefPath, `docs/kits/${kit}.md`],
      [path.join(kitDir, 'templates', 'index.json'), `store-kits/${kit}/templates/index.json`],
      [path.join(kitDir, 'templates', 'collection.json'), `store-kits/${kit}/templates/collection.json`],
      [path.join(kitDir, 'templates', 'product.json'), `store-kits/${kit}/templates/product.json`],
      [path.join(kitDir, 'templates', 'blog.json'), `store-kits/${kit}/templates/blog.json`],
      [path.join(kitDir, 'templates', 'article.json'), `store-kits/${kit}/templates/article.json`],
    ];

    for (const [abs, relLabel] of requiredFiles) {
      if (!fs.existsSync(abs)) {
        errors.push(`Kit "${kit}" is missing required file: ${relLabel}`);
      }
    }

    const kitJson = fs.existsSync(kitJsonPath) ? readJsonSafe(kitJsonPath, errors) : null;
    const storeCfg = fs.existsSync(storeCfgPath) ? readJsonSafe(storeCfgPath, errors) : null;
    const manifest = fs.existsSync(manifestPath) ? readJsonSafe(manifestPath, errors) : null;
    const sdJson = fs.existsSync(sdPath) ? readJsonSafe(sdPath, errors) : null;
    const idxJson = fs.existsSync(path.join(kitDir, 'templates', 'index.json'))
      ? readJsonSafe(path.join(kitDir, 'templates', 'index.json'), errors)
      : null;

    if (kitJson) validateKitSchema(`store-kits/${kit}/kit.json`, kitJson, kit, library.styles, library.motions, errors);
    if (storeCfg) validateStoreConfigSchema(`store-kits/${kit}/store.config.json`, storeCfg, kit, library.styles, library.motions, errors);
    if (manifest) validateStoreConfigSchema(`store-manifests/${kit}.config.json`, manifest, kit, library.styles, library.motions, errors);

    if (!kitJson || !manifest || !idxJson) continue;

    // Resolve collection & product templates used by this kit
    const colTplName = Array.isArray(manifest.pages?.collection) ? manifest.pages.collection[0] : manifest.pages?.collection || 'collection';
    const prodTplName = Array.isArray(manifest.pages?.product) ? manifest.pages.product[0] : manifest.pages?.product || 'product';

    const resolveTplFile = (tplName) => {
      const inKit = path.join(kitDir, 'templates', `${tplName}.json`);
      const inRoot = path.join(themeRoot, 'templates', `${tplName}.json`);
      if (manifest.useKitTemplates && fs.existsSync(inKit)) return inKit;
      if (fs.existsSync(inRoot)) return inRoot;
      if (fs.existsSync(inKit)) return inKit;
      return '';
    };

    const colTplPath = resolveTplFile(colTplName);
    const prodTplPath = resolveTplFile(prodTplName);

    if (!colTplPath) {
      errors.push(`Kit "${kit}": missing collection template "${colTplName}.json" in templates/ or store-kits/${kit}/templates/`);
    }
    if (!prodTplPath) {
      errors.push(`Kit "${kit}": missing product template "${prodTplName}.json" in templates/ or store-kits/${kit}/templates/`);
    }

    const colTpl = colTplPath ? readJsonSafe(colTplPath, errors) : null;
    const prodTpl = prodTplPath ? readJsonSafe(prodTplPath, errors) : null;

    const productCard = kitJson.structure?.bt_card_style || sdJson?.current?.bt_card_style || '';
    const collectionLayout = colTpl?.sections?.['product-grid']?.settings?.bt_collection_layout || 'standard';
    const productPage = prodTpl?.sections?.main?.settings?.bt_product_layout || 'classic';
    const cartStyle = kitJson.structure?.bt_cart_style || sdJson?.current?.bt_cart_style || 'standard';
    const headerLayout = kitJson.structure?.bt_header_layout || sdJson?.current?.bt_header_layout || 'logo-left-menu-center';
    const menuStyle = kitJson.structure?.bt_menu_style || sdJson?.current?.bt_menu_style || 'classic-mega';
    const heroId = (idxJson.order || [])[0];
    const homeHero = idxJson.sections?.[heroId]?.settings?.hero_style || 'full-width';

    // Variant existence checks (schema option + matching CSS/Liquid asset)
    const verifyAsset = (assetName, dim, val) => {
      const p = path.join(themeRoot, 'assets', assetName);
      if (!fs.existsSync(p)) {
        errors.push(`Kit "${kit}" (${dim}="${val}"): missing asset assets/${assetName}`);
      }
    };
    const verifyOption = (list, dim, val) => {
      if (list.length && !list.includes(val)) {
        errors.push(`Kit "${kit}" (${dim}="${val}"): not a valid theme schema option [${list.join(', ')}]`);
      }
    };

    verifyOption(library.productCard, 'productCard', productCard);
    verifyAsset(CARD_ASSET_MAP[productCard] || 'bt-product-card.css', 'productCard', productCard);

    verifyOption(library.collectionLayout, 'collectionLayout', collectionLayout);
    verifyAsset(COLLECTION_ASSET_MAP[collectionLayout] || 'bt-collection.css', 'collectionLayout', collectionLayout);

    verifyOption(library.productPage, 'productPage', productPage);
    verifyAsset(PRODUCT_ASSET_MAP[productPage] || 'bt-product-page.css', 'productPage', productPage);

    verifyOption(library.cartStyle, 'cartStyle', cartStyle);
    verifyAsset(CART_ASSET_MAP[cartStyle] || 'bt-cart-drawer.css', 'cartStyle', cartStyle);

    verifyOption(library.headerLayout, 'headerLayout', headerLayout);
    verifyAsset(HEADER_ASSET_MAP[headerLayout] || 'bt-header.css', 'headerLayout', headerLayout);

    verifyOption(library.homeHero, 'homeHero', homeHero);
    verifyAsset('bt-hero-slider.css', 'homeHero', homeHero);

    verifyOption(library.menuStyle, 'menuStyle', menuStyle);
    verifyAsset(MENU_ASSET_MAP[menuStyle] || 'bt-menu-classic.css', 'menuStyle', menuStyle);
    if (menuStyle !== 'classic-mega') {
      verifyAsset('bt-menu-engine.js', 'menuStyle', menuStyle);
    }

    const signatureSections = (idxJson.order || [])
      .map((id) => idxJson.sections?.[id]?.type)
      .filter((t) => t && !UTILITY_SECTIONS.has(t));

    matrix.push({
      kit,
      style: kitJson.defaultStyle,
      signatureSections,
      choices: {
        productCard,
        collectionLayout,
        productPage,
        cartStyle,
        headerLayout,
        homeHero,
        menuStyle,
      },
    });
  }

  // Pairwise comparison of the 6 structural dimensions + style & signature sections
  const pairs = [];
  let hasSimilarityFailure = false;

  for (let i = 0; i < matrix.length; i++) {
    for (let j = i + 1; j < matrix.length; j++) {
      const a = matrix[i];
      const b = matrix[j];
      const shared = DIMENSIONS.filter((dim) => a.choices[dim] && a.choices[dim] === b.choices[dim]);

      pairs.push({
        kitA: a.kit,
        kitB: b.kit,
        sharedCount: shared.length,
        sharedDimensions: shared,
      });

      if (shared.length > 2) {
        const msg = `Kits "${a.kit}" and "${b.kit}" share ${shared.length}/7 structural choices (${shared.map((d) => `${d}=${a.choices[d]}`).join(', ')}). Limit is 2/7.`;
        if (warnOnly) {
          warnings.push(msg);
        } else {
          hasSimilarityFailure = true;
          errors.push(msg);
        }
      }

      if (a.style && a.style === b.style) {
        warnings.push(`Style overlap warning: "${a.kit}" and "${b.kit}" both use defaultStyle "${a.style}".`);
      }

      const sharedSig = a.signatureSections.filter((s) => b.signatureSections.includes(s));
      if (sharedSig.length > 0) {
        warnings.push(
          `Signature section overlap warning: "${a.kit}" and "${b.kit}" both include [${sharedSig.join(', ')}] on Home.`
        );
      }
    }
  }

  // Compute unused variants across the library for suggestions
  const unusedVariants = {};
  for (const dim of DIMENSIONS) {
    const used = new Set(matrix.map((m) => m.choices[dim]));
    unusedVariants[dim] = (library[dim] || []).filter((v) => !used.has(v));
  }

  return {
    ok: errors.length === 0,
    scope: warnOnly ? 'branch (warn-only)' : 'main (strict)',
    hasSimilarityFailure,
    errors,
    warnings,
    matrix,
    pairs,
    unusedVariants,
  };
}

function main() {
  const argv = process.argv.slice(2);
  const warnOnly = argv.includes('--warn-only');
  const scopeIdx = argv.indexOf('--scope');
  const scope = scopeIdx !== -1 && argv[scopeIdx + 1] ? argv[scopeIdx + 1] : 'main';

  const res = checkKits({ scope, warnOnly });

  console.log(`=== check-kits (${res.scope}) · ${res.matrix.length} kits found ===\n`);
  if (res.matrix.length > 0) {
    console.table(
      res.matrix.map((m) => ({
        kit: m.kit,
        style: m.style,
        ...m.choices,
      }))
    );
  }

  if (res.warnings.length > 0) {
    console.log(`Warnings (${res.warnings.length}):`);
    for (const w of res.warnings) console.log(`  WARN: ${w}`);
    console.log('');
  }

  if (res.errors.length > 0) {
    console.error(`Errors (${res.errors.length}):`);
    for (const e of res.errors) console.error(`  FAIL: ${e}`);

    if (res.hasSimilarityFailure) {
      console.log('\nUnused library variants available to differentiate new kits:');
      for (const [dim, list] of Object.entries(res.unusedVariants)) {
        console.log(`  - ${dim}: ${list.length ? list.join(', ') : '(all options currently used by at least one kit)'}`);
      }
    }
    process.exit(1);
  }

  const maxShared = res.pairs.reduce((acc, p) => Math.max(acc, p.sharedCount), 0);
  console.log(`PASS: All ${res.matrix.length} kits passed schema, file, variant, and difference checks (max pair overlap: ${maxShared}/7, limit: 2/7).`);
}

if (require.main === module) {
  main();
}

module.exports = { checkKits };
