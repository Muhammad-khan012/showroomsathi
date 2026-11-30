// check-imports.mjs - Scans web/src for broken relative imports
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(process.cwd(), 'src');
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.json', '.css', '.svg', '.png', '.jpg', '.jpeg'];

function normalize(p) {
  return path.normalize(p).split(path.sep).join('/');
}

function hasKnownExtension(importPath) {
  return EXTENSIONS.some(ext => importPath.endsWith(ext));
}

// Try resolving a relative import target
function resolveImport(fromFile, importPath) {
  const fromDir = path.dirname(fromFile);

  // If import path already has an extension, try exact match
  if (hasKnownExtension(importPath)) {
    const fullPath = path.resolve(fromDir, importPath);
    if (fs.existsSync(fullPath)) return fullPath;
    return null;
  }

  // Try direct file match first
  for (const ext of EXTENSIONS) {
    const fullPath = path.resolve(fromDir, importPath + ext);
    if (fs.existsSync(fullPath)) return fullPath;
  }

  // Try index file in directory
  for (const ext of EXTENSIONS) {
    const indexPath = path.resolve(fromDir, importPath, 'index' + ext);
    if (fs.existsSync(indexPath)) return indexPath;
  }

  return null;
}

const broken = [];
const allFiles = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      allFiles.push(fullPath);
    }
  }
}

walk(ROOT);

for (const file of allFiles) {
  const content = fs.readFileSync(file, 'utf-8');

  // Match import statements
  const importRegex = /import\s+(?:[^'"]*\s+from\s+)?['"]([^'"]+)['"]/g;
  let match;

  while ((match = importRegex.exec(content)) !== null) {
    const importPath = match[1];

    // Skip external packages and absolute paths
    if (importPath.startsWith('.')) {
      const resolved = resolveImport(file, importPath);
      if (!resolved) {
        // Calculate line number
        const lineNum = content.substring(0, match.index).split('\n').length;
        broken.push({
          file: normalize(path.relative(ROOT, file)),
          line: lineNum,
          import: importPath,
        });
      }
    }
  }
}

console.log(`\n📊 Import Check Results:\n`);
console.log(`  Files scanned: ${allFiles.length}`);
console.log(`  Broken imports found: ${broken.length}\n`);

if (broken.length > 0) {
  console.table(broken);
  process.exit(1);
} else {
  console.log('  ✅ All imports resolve correctly!\n');
}
