'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const KITS = ['beauty', 'automobiles', 'games', 'fashion', 'coffee'];
const kitName = (process.argv[2] || '').toLowerCase().trim();

if (!KITS.includes(kitName)) {
  console.error(`Usage: npm run use-kit <${KITS.join('|')}>`);
  process.exit(1);
}

const root = process.cwd();

try {
  const status = execSync('git status --porcelain', { encoding: 'utf8', cwd: root }).trim();
  if (status.length > 0) {
    console.error('Error: Refusing to run use-kit with uncommitted changes in the repository.');
    console.error('Please commit or stash your changes first, then re-run `npm run use-kit <name>`.');
    process.exit(1);
  }
} catch (err) {
  console.error('Error checking git status:', err.message);
  process.exit(1);
}

const kitDir = path.join(root, 'store-kits', kitName);
const kitSettingsPath = path.join(kitDir, 'settings_data.json');
const kitTemplatesDir = path.join(kitDir, 'templates');

if (!fs.existsSync(kitSettingsPath) || !fs.existsSync(kitTemplatesDir)) {
  console.error(`Store kit '${kitName}' is missing settings_data.json or templates/ inside store-kits/${kitName}/`);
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

fs.copyFileSync(kitSettingsPath, settingsPath);

const copiedTemplates = [];
for (const entry of fs.readdirSync(kitTemplatesDir, { withFileTypes: true })) {
  if (entry.isFile()) {
    fs.copyFileSync(path.join(kitTemplatesDir, entry.name), path.join(templatesDir, entry.name));
    copiedTemplates.push(entry.name);
  }
}

console.log(`Backed up templates/ and config/settings_data.json to ${path.relative(root, backupRoot)}`);
console.log(`Applied store kit '${kitName}':`);
console.log(`  - Updated config/settings_data.json`);
console.log(`  - Updated templates: ${copiedTemplates.join(', ')}`);
console.log(`Next: follow store-kits/${kitName}/README.md for Shopify Admin CSV, menus, collections, pages, and metafields.`);
