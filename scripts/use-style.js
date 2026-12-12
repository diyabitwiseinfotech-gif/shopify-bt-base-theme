'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const root = process.cwd();
const stylesDir = path.join(root, 'styles');

const args = process.argv.slice(2);
const force = args.includes('--force');
const styleArg = (args.find((a) => !a.startsWith('--')) || '').toLowerCase().trim();

const availableStyles = fs.existsSync(stylesDir)
  ? fs
      .readdirSync(stylesDir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace(/\.json$/, ''))
      .sort()
  : [];

if (!styleArg || !availableStyles.includes(styleArg)) {
  console.error(`Usage: npm run use-style <${availableStyles.join('|')}> [--force]`);
  process.exit(1);
}

try {
  const dirtyConfig = execSync('git status --porcelain -- config/settings_data.json', {
    encoding: 'utf8',
    cwd: root,
  }).trim();
  if (dirtyConfig.length > 0 && !force) {
    console.error('Error: config/settings_data.json has uncommitted changes.');
    console.error('Commit or stash it first, or run `npm run use-style ' + styleArg + ' -- --force` to back up and apply anyway.');
    process.exit(1);
  }
} catch (err) {
  console.error('Error checking git status:', err.message);
  process.exit(1);
}

const settingsPath = path.join(root, 'config', 'settings_data.json');
if (!fs.existsSync(settingsPath)) {
  console.error('Error: config/settings_data.json not found.');
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupConfigDir = path.join(root, '.backup', stamp, 'config');
fs.mkdirSync(backupConfigDir, { recursive: true });
fs.copyFileSync(settingsPath, path.join(backupConfigDir, 'settings_data.json'));

const raw = fs.readFileSync(settingsPath, 'utf8').replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '');
const settingsData = JSON.parse(raw);
settingsData.presets = settingsData.presets || {};

for (const slug of availableStyles) {
  const stylePayload = JSON.parse(fs.readFileSync(path.join(stylesDir, `${slug}.json`), 'utf8'));
  settingsData.presets[stylePayload.name] = stylePayload.settings;
}

const chosen = JSON.parse(fs.readFileSync(path.join(stylesDir, `${styleArg}.json`), 'utf8'));
const preservedMotion = {};
if (settingsData.current && typeof settingsData.current === 'object') {
  for (const [k, v] of Object.entries(settingsData.current)) {
    if (k.startsWith('bt_motion_') || k.startsWith('bt_entry_') || k.startsWith('bt_age_gate_')) {
      preservedMotion[k] = v;
    }
  }
}

if (Object.keys(preservedMotion).length > 0) {
  settingsData.current = { ...chosen.settings, ...preservedMotion };
} else {
  settingsData.current = chosen.name;
}

fs.writeFileSync(settingsPath, JSON.stringify(settingsData, null, 2) + '\n');

console.log(`Backed up config/settings_data.json to ${path.relative(root, path.join(root, '.backup', stamp))}`);
console.log(`Applied style '${chosen.name}' (${styleArg}) from styles/${styleArg}.json without touching templates/.`);
