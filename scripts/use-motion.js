'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const root = process.cwd();
const motionDir = path.join(root, 'motion');

const args = process.argv.slice(2);
const force = args.includes('--force');
const motionArg = (args.find((a) => !a.startsWith('--')) || '').toLowerCase().trim();

const availableMotions = fs.existsSync(motionDir)
  ? fs
      .readdirSync(motionDir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace(/\.json$/, ''))
      .sort()
  : [];

if (!motionArg || !availableMotions.includes(motionArg)) {
  console.error(`Usage: npm run use-motion <${availableMotions.join('|')}> [--force]`);
  process.exit(1);
}

try {
  const dirtyConfig = execSync('git status --porcelain -- config/settings_data.json', {
    encoding: 'utf8',
    cwd: root,
  }).trim();
  if (dirtyConfig.length > 0 && !force) {
    console.error('Error: config/settings_data.json has uncommitted changes.');
    console.error(
      'Commit or stash it first, or run `npm run use-motion ' + motionArg + ' -- --force` to back up and apply anyway.'
    );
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

let baseCurrent = {};
if (typeof settingsData.current === 'string') {
  baseCurrent = { ...(settingsData.presets[settingsData.current] || {}) };
} else if (settingsData.current && typeof settingsData.current === 'object') {
  baseCurrent = { ...settingsData.current };
}

const chosen = JSON.parse(fs.readFileSync(path.join(motionDir, `${motionArg}.json`), 'utf8'));
settingsData.current = { ...baseCurrent, ...chosen.settings };

fs.writeFileSync(settingsPath, JSON.stringify(settingsData, null, 2) + '\n');

console.log(`Backed up config/settings_data.json to ${path.relative(root, path.join(root, '.backup', stamp))}`);
console.log(`Applied motion preset '${chosen.name}' (${motionArg}) from motion/${motionArg}.json without touching style or templates/.`);
