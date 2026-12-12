'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = process.cwd();
const COMMENT_HEADER_RE = /^(\s*\/\*[\s\S]*?\*\/\s*)/;

function parseArgs(argv) {
  const flags = new Set();
  const values = {};
  const positional = [];

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) {
        values[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        const key = a.slice(2);
        const next = argv[i + 1];
        if ((key === 'from' || key === 'style' || key === 'motion') && next && !next.startsWith('--')) {
          values[key] = next;
          i++;
        } else {
          flags.add(key);
        }
      }
    } else {
      positional.push(a);
    }
  }

  return {
    name: (positional[0] || '').toLowerCase().trim(),
    from: (values.from || 'universal').toLowerCase().trim(),
    style: (values.style || '').toLowerCase().trim(),
    motion: (values.motion || '').toLowerCase().trim(),
    dryRun: flags.has('dry-run'),
  };
}

function titleCase(slug) {
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function readJsonWithHeader(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const m = raw.match(COMMENT_HEADER_RE);
  const header = m ? m[1] : '';
  const data = JSON.parse(m ? raw.slice(m[1].length) : raw);
  return { header, data };
}

function buildSampleCsv(slug, displayName, srcCsvPath) {
  if (fs.existsSync(srcCsvPath)) {
    const raw = fs.readFileSync(srcCsvPath, 'utf8').trim();
    const lines = raw.split(/\r?\n/);
    if (lines.length >= 2) {
      const prefix = slug.replace(/[^a-z0-9]/g, '').slice(0, 4).toUpperCase() || 'KIT';
      return (
        lines
          .map((line, i) => {
            if (i === 0) return line;
            return line
              .replace(/^([a-z0-9-]+),/, `${slug}-$1,`)
              .replace(/,Studio Goods,/g, `,${displayName} Studio,`)
              .replace(/,UNI-/g, `,${prefix}-`);
          })
          .join('\n') + '\n'
      );
    }
  }

  return [
    'Handle,Title,Body (HTML),Vendor,Type,Tags,Published,Option1 Name,Option1 Value,Option2 Name,Option2 Value,Variant SKU,Variant Inventory Tracker,Variant Inventory Qty,Variant Inventory Policy,Variant Price,Variant Compare At Price,Variant Requires Shipping,Variant Taxable,Status',
    `${slug}-starter-item,${displayName} Signature Item,"<p>Multi-variant starter product created for ${displayName}.</p>",${displayName},Featured,"new, best-seller",TRUE,Color,Black,Size,Standard,${slug.toUpperCase()}-01-BLK,shopify,25,deny,49.00,59.00,TRUE,TRUE,active`,
    `${slug}-starter-item,,,,,,,Color,White,Size,Standard,${slug.toUpperCase()}-01-WHT,shopify,20,deny,49.00,59.00,TRUE,TRUE,active`,
    `${slug}-essential-duo,${displayName} Essential Duo,"<p>Everyday multi-option item ready for testing variant selection and cart drawer.</p>",${displayName},Essentials,"new, essentials",TRUE,Title,Default Title,,,${slug.toUpperCase()}-02,shopify,30,deny,34.00,,TRUE,TRUE,active`,
  ].join('\n') + '\n';
}

function run() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.name || !/^[a-z][a-z0-9-]{1,40}$/.test(args.name)) {
    console.error('Usage: npm run new-kit <name> -- [--from universal] [--style <slug>] [--motion <slug>] [--dry-run]');
    console.error('Kit name must be lowercase alphanumeric + hyphens (2-41 chars, starting with a letter).');
    process.exit(1);
  }

  const srcKitDir = path.join(ROOT, 'store-kits', args.from);
  if (!fs.existsSync(srcKitDir) || !fs.statSync(srcKitDir).isDirectory()) {
    console.error(`Source kit '${args.from}' not found in store-kits/.`);
    process.exit(1);
  }

  const targetKitDir = path.join(ROOT, 'store-kits', args.name);
  const targetManifestPath = path.join(ROOT, 'store-manifests', `${args.name}.config.json`);
  const targetBriefPath = path.join(ROOT, 'docs', 'kits', `${args.name}.md`);

  if (fs.existsSync(targetKitDir)) {
    console.error(`Error: store-kits/${args.name}/ already exists. Refusing to overwrite existing kit.`);
    process.exit(1);
  }
  if (fs.existsSync(targetManifestPath)) {
    console.error(`Error: store-manifests/${args.name}.config.json already exists. Refusing to overwrite.`);
    process.exit(1);
  }

  const srcKitJson = JSON.parse(fs.readFileSync(path.join(srcKitDir, 'kit.json'), 'utf8'));
  const resolvedStyle = args.style || srcKitJson.defaultStyle || 'minimal';
  const resolvedMotion = args.motion || srcKitJson.defaultMotion || 'subtle';

  const stylePath = path.join(ROOT, 'styles', `${resolvedStyle}.json`);
  if (!fs.existsSync(stylePath)) {
    console.error(`Style preset '${resolvedStyle}' not found in styles/.`);
    process.exit(1);
  }
  const motionPath = path.join(ROOT, 'motion', `${resolvedMotion}.json`);
  if (!fs.existsSync(motionPath)) {
    console.error(`Motion preset '${resolvedMotion}' not found in motion/.`);
    process.exit(1);
  }

  const displayName = titleCase(args.name);
  const srcStructure = { ...(srcKitJson.structure || {}) };
  srcStructure.bt_kit_menu_handle = `${args.name}-menu`;

  const nextKitJson = {
    name: args.name,
    clonedFrom: args.from,
    defaultStyle: resolvedStyle,
    defaultMotion: resolvedMotion,
    structure: srcStructure,
    templates: ['index.json', 'collection.json', 'product.json', 'blog.json', 'article.json'],
  };

  // Load source manifest from store-manifests/<from>.config.json or store-kits/<from>/store.config.json
  const srcManifestCandidates = [
    path.join(srcKitDir, 'store.config.json'),
    path.join(ROOT, 'store-manifests', `${args.from}.config.json`),
  ];
  const srcManifestFile = srcManifestCandidates.find((p) => fs.existsSync(p));
  const baseManifest = srcManifestFile ? JSON.parse(fs.readFileSync(srcManifestFile, 'utf8')) : {};

  const nextManifest = {
    ...baseManifest,
    store: args.name,
    kit: args.name,
    style: resolvedStyle,
    motion: resolvedMotion,
    home: args.name,
    useKitTemplates: true,
    features: {
      ...(baseManifest.features || {}),
      demoHomeSwitcher: false,
    },
  };

  // Clone settings_data.json & apply chosen style + motion + kit structure
  const srcSdPath = path.join(srcKitDir, 'settings_data.json');
  const { header: sdHeader, data: sdData } = readJsonWithHeader(srcSdPath);
  const styleSettings = JSON.parse(fs.readFileSync(stylePath, 'utf8')).settings || {};
  const motionSettings = JSON.parse(fs.readFileSync(motionPath, 'utf8')).settings || {};
  sdData.current = {
    ...(sdData.current || {}),
    ...srcStructure,
    ...styleSettings,
    ...motionSettings,
    bt_card_style: srcStructure.bt_card_style || styleSettings.bt_card_style,
    bt_cart_style: srcStructure.bt_cart_style || styleSettings.bt_cart_style,
    bt_header_layout: srcStructure.bt_header_layout || styleSettings.bt_header_layout,
    bt_footer_layout: srcStructure.bt_footer_layout || styleSettings.bt_footer_layout,
    bt_footer_tone: srcStructure.bt_footer_tone || styleSettings.bt_footer_tone,
    bt_enable_demo_home_themes: false,
  };

  const outputs = new Map();
  const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');

  outputs.set(rel(path.join(targetKitDir, 'kit.json')), JSON.stringify(nextKitJson, null, 2) + '\n');
  outputs.set(rel(path.join(targetKitDir, 'store.config.json')), JSON.stringify(nextManifest, null, 2) + '\n');
  outputs.set(rel(path.join(targetKitDir, 'settings_data.json')), `${sdHeader}${JSON.stringify(sdData, null, 2)}\n`);

  const srcTplDir = path.join(srcKitDir, 'templates');
  for (const tplName of ['index.json', 'collection.json', 'product.json', 'blog.json', 'article.json']) {
    const srcTpl = path.join(srcTplDir, tplName);
    if (fs.existsSync(srcTpl)) {
      outputs.set(rel(path.join(targetKitDir, 'templates', tplName)), fs.readFileSync(srcTpl));
    }
  }

  outputs.set(
    rel(path.join(targetKitDir, 'sample-products.csv')),
    buildSampleCsv(args.name, displayName, path.join(srcKitDir, 'sample-products.csv'))
  );

  outputs.set(
    rel(path.join(targetKitDir, 'README.md')),
    `# ${displayName} Store Kit

Scaffolded from \`${args.from}\` using style \`${resolvedStyle}\` and motion \`${resolvedMotion}\`.

## Before Shipping / Merging
1. Review [docs/kits/${args.name}.md](../../docs/kits/${args.name}.md) and differentiate at least 4 of 6 structural choices (product card, collection layout, product page, cart, header, home hero) if promoting into \`main\`.
2. Verify structural uniqueness:
   \`\`\`powershell
   npm run check-kits
   \`\`\`

## Shopify Admin Setup Checklist
1. **Import sample catalog:** **Admin -> Products -> Import** -> upload \`store-kits/${args.name}/sample-products.csv\`.
2. **Create collections:** Create \`new-arrivals\`, \`best-sellers\`, \`sale\`, and any category collections used in \`templates/index.json\`.
3. **Configure menus:** Create \`${args.name}-menu\` (or map links in \`main-menu\`).
4. **Create standard pages:** Assign \`page.about\`, \`page.faq\`, \`page.contact\`, and \`page.wishlist\`.
5. **Upload media & customize:** Open **Online Store -> Themes -> Customize** and replace placeholder hero/banner/product imagery.

## Build & Export Ready-to-Upload ZIP
\`\`\`powershell
npm run zip-store ${args.name}
# Live dev verification:
npm run build-store ${args.name} -- --verify
\`\`\`
`
  );

  outputs.set(rel(targetManifestPath), JSON.stringify(nextManifest, null, 2) + '\n');

  outputs.set(
    rel(targetBriefPath),
    `# Design Brief — ${displayName} Kit

> Cloned from \`${args.from}\` (\`defaultStyle: ${resolvedStyle}\`, \`defaultMotion: ${resolvedMotion}\`). Update every section below before customizing templates.

## 1. Visual Concept
Describe target industry, color polarity, surface contrast, and photography mood for **${displayName}**.

## 2. Typography Direction
- **Headings:** Pick display font + scale + tracking.
- **Body & Micro-labels:** Body readability scale + UI badge/metadata treatment.

## 3. Imagery Needs
- Hero photography ratio & composition
- Product card aspect ratio & hover angle requirements
- Campaign / editorial / banner frames

## 4. Home Page Concept (6–8 Sections)
1. Hero (\`bt-hero-slider\`)
2. Value / ticker (\`bt-benefits\` or \`bt-marquee\`)
3. Signature interactive showcase section
4. Featured catalog (\`bt-tabbed-products\` / \`bt-featured-products\`)
5. Social proof + FAQ (\`bt-testimonials\`, \`bt-faq\`)

## 5. Structural Choices (Rule: Share <= 2 of 6 with any other kit in main)
- **Product Card:** \`${srcStructure.bt_card_style || 'bordered'}\` *(change if promoting to main)*
- **Collection Layout:** \`${baseManifest.pages?.collection || 'collection'}\`
- **Product Page:** \`${baseManifest.pages?.product || 'product'}\`
- **Cart Behavior:** \`${srcStructure.bt_cart_style || 'standard'}\`
- **Header Layout:** \`${srcStructure.bt_header_layout || 'logo-left-menu-center'}\`
- **Home Hero:** \`full-width\` *(update in \`templates/index.json\`)*

## 6. Signature Interaction / Animation
Which interactive module or scroll behavior defines **${displayName}**?

## 7. Artwork Store Owner Must Supply
- List required hero, category, lookbook, and product photography assets.
`
  );

  if (args.dryRun) {
    console.log(`=== DRY RUN: new-kit '${args.name}' (from '${args.from}', style '${resolvedStyle}', motion '${resolvedMotion}') ===`);
    console.log(`Would create ${outputs.size} files (0 files written):`);
    for (const fileRel of Array.from(outputs.keys()).sort()) {
      console.log(`  + ${fileRel}`);
    }
    return;
  }

  for (const [fileRel, content] of outputs.entries()) {
    const abs = path.join(ROOT, fileRel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
  }

  console.log(`Created kit '${args.name}' (${outputs.size} files) from '${args.from}' [style: ${resolvedStyle}, motion: ${resolvedMotion}]:`);
  for (const fileRel of Array.from(outputs.keys()).sort()) {
    console.log(`  + ${fileRel}`);
  }
  console.log('\nNext steps:');
  console.log(`  1. Customize structural variants in store-kits/${args.name}/ & templates/`);
  console.log('  2. Validate difference rule: npm run check-kits');
  console.log(`  3. Build & verify: npm run build-store ${args.name} -- --verify`);
}

run();
