import fs from 'fs';
import path from 'path';

const en = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/locales/en.json'), 'utf8'));
const ur = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/locales/ur.json'), 'utf8'));

const enKeys = Object.keys(en).sort();
const urKeys = Object.keys(ur).sort();

const missingInUr = enKeys.filter(k => !urKeys.includes(k));
const missingInEn = urKeys.filter(k => !enKeys.includes(k));

if (missingInUr.length > 0 || missingInEn.length > 0) {
  console.error('i18n keys mismatch!');
  if (missingInUr.length) console.error('Missing in ur.json:', missingInUr);
  if (missingInEn.length) console.error('Missing in en.json:', missingInEn);
  process.exit(1);
} else {
  console.log('i18n keys match perfectly.');
}
