import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = path.resolve('src');

function getTsFiles(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        return getTsFiles(fullPath);
      }

      return entry.isFile() && entry.name.endsWith('.ts') ? [fullPath] : [];
    });
}

function updateImportPath(importPath) {
  // 1. Oude @/ alias → nieuwe #/ alias
  if (importPath.startsWith('@/')) {
    importPath = '#/' + importPath.slice(2);
  }

  // 2. Oude src/ alias → nieuwe #/ alias
  if (importPath.startsWith('src/')) {
    importPath = '#/' + importPath.slice(4);
  }

  // 3. Alleen lokale imports moeten .js krijgen.
  // Externe packages zoals @nestjs/common blijven ongemoeid.
  const isLocal =
    importPath.startsWith('./') ||
    importPath.startsWith('../') ||
    importPath.startsWith('#/');

  if (!isLocal) {
    return importPath;
  }

  // Al voorzien van een extensie? Niets doen.
  if (/\.(js|mjs|cjs|json)$/.test(importPath)) {
    return importPath;
  }

  // TypeScript-bestanden worden in ESM naar .js gecompileerd.
  return `${importPath}.js`;
}

const files = getTsFiles(SRC_DIR);

let changedFiles = 0;
let changedImports = 0;

for (const file of files) {
  const original = fs.readFileSync(file, 'utf8');

  // Match:
  // import ... from '...'
  // export ... from '...'
  // import('...')
  //
  // We passen uitsluitend module-specifiers aan.
  const updated = original.replace(
    /((?:from\s*|import\s*\(\s*|import\s*)['"])([^'"]+)(['"])/g,
    (match, prefix, importPath, suffix) => {
      const newPath = updateImportPath(importPath);

      if (newPath === importPath) {
        return match;
      }

      changedImports++;

      return `${prefix}${newPath}${suffix}`;
    },
  );

  if (updated !== original) {
    fs.writeFileSync(file, updated, 'utf8');

    changedFiles++;
    console.log(`Updated: ${path.relative(process.cwd(), file)}`);
  }
}

console.log('');
console.log(`Files changed:   ${changedFiles}`);
console.log(`Imports changed: ${changedImports}`);