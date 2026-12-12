'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { checkKits } = require('../scripts/check-kits');

const REPO_ROOT = path.resolve(__dirname, '..');

function writeKitFixture(tmpRoot, kitName, choices, opts = {}) {
  const kitDir = path.join(tmpRoot, 'kits', kitName);
  const tplDir = path.join(kitDir, 'templates');
  fs.mkdirSync(tplDir, { recursive: true });
  fs.mkdirSync(path.join(tmpRoot, 'manifests'), { recursive: true });
  fs.mkdirSync(path.join(tmpRoot, 'docs'), { recursive: true });

  const kitJson = {
    name: opts.badKitName || kitName,
    defaultStyle: opts.style || 'minimal',
    defaultMotion: opts.motion || 'subtle',
    structure: {
      bt_card_style: choices.productCard,
      bt_cart_style: choices.cartStyle,
      bt_header_layout: choices.headerLayout,
      bt_menu_style: choices.menuStyle || 'classic-mega',
    },
    templates: ['index.json', 'collection.json', 'product.json', 'blog.json', 'article.json'],
  };

  const manifestJson = {
    store: kitName,
    kit: kitName,
    style: opts.style || 'minimal',
    motion: opts.motion || 'subtle',
    useKitTemplates: true,
    locales: opts.badLocales || ['en'],
    pages: {
      collection: 'collection',
      product: 'product',
      blog: 'blog',
      article: 'article',
    },
    extraSections: [],
    features: { wishlist: true, cartDrawer: true },
  };

  fs.writeFileSync(path.join(kitDir, 'kit.json'), JSON.stringify(kitJson, null, 2));
  fs.writeFileSync(path.join(kitDir, 'store.config.json'), JSON.stringify(manifestJson, null, 2));
  fs.writeFileSync(path.join(tmpRoot, 'manifests', `${kitName}.config.json`), JSON.stringify(manifestJson, null, 2));
  fs.writeFileSync(path.join(kitDir, 'settings_data.json'), JSON.stringify({ current: kitJson.structure }, null, 2));
  fs.writeFileSync(path.join(kitDir, 'sample-products.csv'), 'Handle,Title\nsample,Sample\n');
  fs.writeFileSync(path.join(kitDir, 'README.md'), `# ${kitName}\n`);
  fs.writeFileSync(path.join(tmpRoot, 'docs', `${kitName}.md`), `# ${kitName}\n`);

  fs.writeFileSync(
    path.join(tplDir, 'index.json'),
    JSON.stringify({
      sections: { hero: { type: 'bt-hero-slider', settings: { hero_style: choices.homeHero } } },
      order: ['hero'],
    })
  );
  fs.writeFileSync(
    path.join(tplDir, 'collection.json'),
    JSON.stringify({
      sections: { 'product-grid': { type: 'main-collection-product-grid', settings: { bt_collection_layout: choices.collectionLayout } } },
      order: ['product-grid'],
    })
  );
  fs.writeFileSync(
    path.join(tplDir, 'product.json'),
    JSON.stringify({
      sections: { main: { type: 'main-product', settings: { bt_product_layout: choices.productPage } } },
      order: ['main'],
    })
  );
  fs.writeFileSync(path.join(tplDir, 'blog.json'), JSON.stringify({ sections: {}, order: [] }));
  fs.writeFileSync(path.join(tplDir, 'article.json'), JSON.stringify({ sections: {}, order: [] }));
}

test('fails in main scope when two kits share 3 of 6 structural choices and suggests unused variants', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-check-kits-3-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  writeKitFixture(tmp, 'kit-alpha', {
    productCard: 'bordered',
    collectionLayout: 'standard',
    productPage: 'classic',
    cartStyle: 'standard',
    headerLayout: 'logo-left-menu-center',
    homeHero: 'full-width',
    menuStyle: 'classic-mega',
  });

  // Shares 3 of 7: productCard, collectionLayout, productPage
  writeKitFixture(
    tmp,
    'kit-beta',
    {
      productCard: 'bordered',
      collectionLayout: 'standard',
      productPage: 'classic',
      cartStyle: 'sub-roast-drawer',
      headerLayout: 'logo-centered',
      homeHero: 'split',
      menuStyle: 'menu-board-panel',
    },
    { style: 'warm' }
  );

  const res = checkKits({
    themeRoot: REPO_ROOT,
    kitsDir: path.join(tmp, 'kits'),
    manifestsDir: path.join(tmp, 'manifests'),
    docsDir: path.join(tmp, 'docs'),
    scope: 'main',
  });

  assert.equal(res.ok, false);
  assert.equal(res.hasSimilarityFailure, true);
  assert.ok(res.errors.some((e) => e.includes('share 3/7') && e.includes('productCard=bordered')));
  assert.ok(res.unusedVariants.productCard.includes('shadow'));

  const warnRes = checkKits({
    themeRoot: REPO_ROOT,
    kitsDir: path.join(tmp, 'kits'),
    manifestsDir: path.join(tmp, 'manifests'),
    docsDir: path.join(tmp, 'docs'),
    warnOnly: true,
  });
  assert.equal(warnRes.ok, true);
  assert.ok(warnRes.warnings.some((w) => w.includes('share 3/7')));
});

test('passes when two kits share only 2 of 6 structural choices', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-check-kits-2-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  writeKitFixture(tmp, 'kit-one', {
    productCard: 'bordered',
    collectionLayout: 'standard',
    productPage: 'classic',
    cartStyle: 'standard',
    headerLayout: 'logo-left-menu-center',
    homeHero: 'full-width',
    menuStyle: 'classic-mega',
  });

  // Shares exactly 2 of 7: productCard, collectionLayout
  writeKitFixture(
    tmp,
    'kit-two',
    {
      productCard: 'bordered',
      collectionLayout: 'standard',
      productPage: 'roastery',
      cartStyle: 'sub-roast-drawer',
      headerLayout: 'logo-centered',
      homeHero: 'split',
      menuStyle: 'menu-board-panel',
    },
    { style: 'warm' }
  );

  const res = checkKits({
    themeRoot: REPO_ROOT,
    kitsDir: path.join(tmp, 'kits'),
    manifestsDir: path.join(tmp, 'manifests'),
    docsDir: path.join(tmp, 'docs'),
    scope: 'main',
  });

  assert.equal(res.ok, true);
  assert.equal(res.errors.length, 0);
  assert.equal(res.pairs[0].sharedCount, 2);
});

test('reports clear file and field errors for invalid kit.json / store.config.json schemas and unknown variants', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-check-kits-bad-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  writeKitFixture(
    tmp,
    'kit-broken',
    {
      productCard: 'nonexistent-card',
      collectionLayout: 'standard',
      productPage: 'classic',
      cartStyle: 'standard',
      headerLayout: 'logo-left-menu-center',
      homeHero: 'full-width',
      menuStyle: 'nonexistent-menu',
    },
    { badKitName: 'wrong-name', badLocales: 'en' }
  );

  const res = checkKits({
    themeRoot: REPO_ROOT,
    kitsDir: path.join(tmp, 'kits'),
    manifestsDir: path.join(tmp, 'manifests'),
    docsDir: path.join(tmp, 'docs'),
    scope: 'main',
  });

  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes('store-kits/kit-broken/kit.json') && e.includes('field "name"')));
  assert.ok(res.errors.some((e) => e.includes('store-kits/kit-broken/store.config.json') && e.includes('field "locales"')));
  assert.ok(res.errors.some((e) => e.includes('productCard="nonexistent-card"')));
  assert.ok(res.errors.some((e) => e.includes('menuStyle="nonexistent-menu"')));
});
