'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const kitsRoot = path.join(process.cwd(), 'store-kits');
const KITS = fs.existsSync(kitsRoot)
  ? fs
      .readdirSync(kitsRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort()
  : ['beauty', 'automobiles', 'games', 'fashion', 'coffee', 'universal'];
const args = process.argv.slice(2);
const force = args.includes('--force');
const keepStyle = args.includes('--keep-style');
const keepMotion = args.includes('--keep-motion');

function readFlag(name) {
  const idx = args.indexOf(`--${name}`);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('--')) {
    return { value: args[idx + 1].toLowerCase().trim(), valIdx: idx + 1 };
  }
  const eqFlag = args.find((a) => a.startsWith(`--${name}=`));
  if (eqFlag) return { value: eqFlag.slice(`--${name}=`.length).toLowerCase().trim(), valIdx: -1 };
  return { value: '', valIdx: -1 };
}

const styleFlag = readFlag('style');
const motionFlag = readFlag('motion');
const kitName = (
  args.find((a, idx) => !a.startsWith('--') && idx !== styleFlag.valIdx && idx !== motionFlag.valIdx) || ''
)
  .toLowerCase()
  .trim();

if (!KITS.includes(kitName)) {
  console.error(
    `Usage: npm run use-kit <${KITS.join('|')}> [--style <name>] [--motion <name>] [--keep-style] [--keep-motion] [--force]`
  );
  process.exit(1);
}

const root = process.cwd();

try {
  const status = execSync('git status --porcelain', { encoding: 'utf8', cwd: root }).trim();
  if (status.length > 0 && !force) {
    console.error('Error: Refusing to run use-kit with uncommitted changes in the repository.');
    console.error(
      'Please commit or stash your changes first, then re-run `npm run use-kit <name>` (or pass --force to back up and override).'
    );
    process.exit(1);
  }
} catch (err) {
  console.error('Error checking git status:', err.message);
  process.exit(1);
}

const kitDir = path.join(root, 'store-kits', kitName);
const kitManifestPath = path.join(kitDir, 'kit.json');
const kitSettingsPath = path.join(kitDir, 'settings_data.json');
const kitTemplatesDir = path.join(kitDir, 'templates');
const stylesDir = path.join(root, 'styles');
const motionDir = path.join(root, 'motion');

if (!fs.existsSync(kitTemplatesDir)) {
  console.error(`Store kit '${kitName}' is missing templates/ inside store-kits/${kitName}/`);
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupRoot = path.join(root, '.backup', stamp);
const backupTemplatesDir = path.join(backupRoot, 'templates');
const backupConfigDir = path.join(backupRoot, 'config');

fs.mkdirSync(backupTemplatesDir, { recursive: true });
fs.mkdirSync(backupConfigDir, { recursive: true });

const templatesDir = path.join(root, 'templates');
const settingsPath = path.join(root, 'config', 'settings_data.json');

if (fs.existsSync(settingsPath)) {
  fs.copyFileSync(settingsPath, path.join(backupConfigDir, 'settings_data.json'));
}

if (fs.existsSync(templatesDir)) {
  for (const entry of fs.readdirSync(templatesDir, { withFileTypes: true })) {
    if (entry.isFile()) {
      fs.copyFileSync(path.join(templatesDir, entry.name), path.join(backupTemplatesDir, entry.name));
    }
  }
}

const copiedTemplates = [];
for (const entry of fs.readdirSync(kitTemplatesDir, { withFileTypes: true })) {
  if (entry.isFile()) {
    fs.copyFileSync(path.join(kitTemplatesDir, entry.name), path.join(templatesDir, entry.name));
    copiedTemplates.push(entry.name);
  }
}

let appliedStyleLabel = 'kept current style';
let appliedMotionLabel = 'kept current motion';

if (fs.existsSync(settingsPath)) {
  const raw = fs.readFileSync(settingsPath, 'utf8').replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '');
  const settingsData = JSON.parse(raw);
  settingsData.presets = settingsData.presets || {};

  for (const f of fs.readdirSync(stylesDir)) {
    if (!f.endsWith('.json')) continue;
    const p = JSON.parse(fs.readFileSync(path.join(stylesDir, f), 'utf8'));
    settingsData.presets[p.name] = p.settings;
  }

  let currentBase = {};
  if (typeof settingsData.current === 'string') {
    currentBase = { ...(settingsData.presets[settingsData.current] || {}) };
  } else if (settingsData.current && typeof settingsData.current === 'object') {
    currentBase = { ...settingsData.current };
  }

  const preservedMotion = {};
  for (const [k, v] of Object.entries(currentBase)) {
    if (k.startsWith('bt_motion_') || k.startsWith('bt_entry_') || k.startsWith('bt_age_gate_')) {
      preservedMotion[k] = v;
    }
  }

  const manifest = fs.existsSync(kitManifestPath) ? JSON.parse(fs.readFileSync(kitManifestPath, 'utf8')) : {};
  const kitSettings = fs.existsSync(kitSettingsPath) ? JSON.parse(fs.readFileSync(kitSettingsPath, 'utf8')).current || {} : {};
  const kitStructure = manifest.structure && typeof manifest.structure === 'object' ? manifest.structure : {};

  let nextBase = currentBase;
  let chosenStyleSettings = {};
  if (!keepStyle) {
    const targetStyle = styleFlag.value || (manifest.defaultStyle || '').toLowerCase().trim();
    const targetStylePath = targetStyle ? path.join(stylesDir, `${targetStyle}.json`) : '';
    if (targetStyle && fs.existsSync(targetStylePath)) {
      const chosenStyle = JSON.parse(fs.readFileSync(targetStylePath, 'utf8'));
      chosenStyleSettings = chosenStyle.settings || {};
      nextBase = { ...chosenStyleSettings };
      appliedStyleLabel = `${chosenStyle.name} (${targetStyle})`;
    }
  }

  const kitOps = {};
  for (const [k, v] of Object.entries(kitSettings)) {
    if (
      k.startsWith('bt_motion_') ||
      k.startsWith('bt_entry_') ||
      k.startsWith('bt_age_gate_') ||
      Object.prototype.hasOwnProperty.call(chosenStyleSettings, k)
    ) {
      continue;
    }
    kitOps[k] = v;
  }

  let nextMotion = keepMotion ? preservedMotion : {};
  if (!keepMotion) {
    if (motionFlag.value && fs.existsSync(path.join(motionDir, `${motionFlag.value}.json`))) {
      const chosenMotion = JSON.parse(fs.readFileSync(path.join(motionDir, `${motionFlag.value}.json`), 'utf8'));
      nextMotion = { ...chosenMotion.settings };
      appliedMotionLabel = `${chosenMotion.name} (${motionFlag.value})`;
    } else if (Object.keys(kitSettings).length > 0) {
      for (const [k, v] of Object.entries(kitSettings)) {
        if (k.startsWith('bt_motion_') || k.startsWith('bt_entry_') || k.startsWith('bt_age_gate_')) {
          nextMotion[k] = v;
        }
      }
      appliedMotionLabel = `kit default (${nextMotion.bt_motion_level || 'off'})`;
    }
    if (!Object.keys(nextMotion).length && manifest.defaultMotion) {
      const mp = path.join(motionDir, `${manifest.defaultMotion}.json`);
      if (fs.existsSync(mp)) {
        const chosenMotion = JSON.parse(fs.readFileSync(mp, 'utf8'));
        nextMotion = { ...chosenMotion.settings };
        appliedMotionLabel = `${chosenMotion.name} (${manifest.defaultMotion})`;
      }
    }
  }

  settingsData.current = { ...nextBase, ...kitStructure, ...kitOps, ...nextMotion };
  fs.writeFileSync(settingsPath, JSON.stringify(settingsData, null, 2) + '\n');
}

console.log(`Backed up templates/ and config/settings_data.json to ${path.relative(root, backupRoot)}`);
console.log(`Applied store kit '${kitName}':`);
console.log(`  - Style: ${appliedStyleLabel}`);
console.log(`  - Motion: ${appliedMotionLabel}`);
console.log(`  - Updated templates: ${copiedTemplates.join(', ')}`);
console.log(`Next: run 'npm run use-style <style>' or 'npm run use-motion <level>' anytime without touching templates.`);
