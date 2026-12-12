'use strict';

const fs = require('node:fs');
const path = require('node:path');

const VARIANTS = {
  beauty: 'templates/page.home-beauty.json',
  auto: 'templates/page.home-auto.json',
  games: 'templates/page.home-games.json',
  fashion: 'templates/page.home-fashion.json',
  coffee: 'templates/page.home-coffee.json',
};

const variant = (process.argv[2] || '').toLowerCase().trim();

if (!VARIANTS[variant]) {
  console.error('Usage: npm run use-home <beauty|auto|games|fashion|coffee>');
  process.exit(1);
}

const root = process.cwd();
const indexPath = path.join(root, 'templates', 'index.json');
const sourcePath = path.join(root, VARIANTS[variant]);
const backupDir = path.join(root, '.backup');

if (!fs.existsSync(sourcePath)) {
  console.error(`Source template not found: ${VARIANTS[variant]}`);
  process.exit(1);
}

fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupPath = path.join(backupDir, `index.${stamp}.json`);

if (fs.existsSync(indexPath)) {
  fs.copyFileSync(indexPath, backupPath);
}

fs.copyFileSync(sourcePath, indexPath);

console.log(`Backed up templates/index.json to ${path.relative(root, backupPath)}`);
console.log(`Applied '${variant}' sections from ${VARIANTS[variant]} into templates/index.json`);
