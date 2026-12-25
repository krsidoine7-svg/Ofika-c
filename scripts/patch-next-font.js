const fs = require('fs');
const path = require('path');

const googleFontDir = path.join(
  __dirname,
  '..',
  'node_modules',
  'next',
  'dist',
  'compiled',
  '@next',
  'font',
  'dist',
  'google'
);

const findFontFilesPath = path.join(googleFontDir, 'find-font-files-in-css.js');
const loaderPath = path.join(googleFontDir, 'loader.js');

function patchFindFontFiles() {
  if (!fs.existsSync(findFontFilesPath)) return false;
  const content = fs.readFileSync(findFontFilesPath, 'utf8');
  if (content.includes('formatToExtension')) return false;

  const oldPushBlock = `                // Found the font file in the @font-face declaration.
                fontFiles.push({
                    googleFontFileUrl,
                    preloadFontFile: !!(subsetsToPreload === null || subsetsToPreload === void 0 ? void 0 : subsetsToPreload.includes(currentSubset)),
                });`;

  if (!content.includes(oldPushBlock)) {
    return false;
  }

  const patched = `"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findFontFilesInCss = findFontFilesInCss;
const formatToExtension = new Map([
    ['woff', 'woff'],
    ['woff2', 'woff2'],
    ['truetype', 'ttf'],
    ['opentype', 'otf'],
    ['embedded-opentype', 'eot'],
]);
/**
 * Find all font files in the CSS response and determine which files should be preloaded.
 * In Google Fonts responses, the @font-face's subset is above it in a comment.
 * Walk through the CSS from top to bottom, keeping track of the current subset.
 */
function findFontFilesInCss(css, subsetsToPreload) {
    var _a, _b, _c, _d, _e, _f;
    // Find font files to download
    const fontFiles = [];
    // Keep track of the current subset
    let currentSubset = '';
    for (const line of css.split('\\n')) {
        const newSubset = (_a = /\\/\\* (.+?) \\*\\//.exec(line)) === null || _a === void 0 ? void 0 : _a[1];
        if (newSubset) {
            // Found new subset in a comment above the next @font-face declaration
            currentSubset = newSubset;
        }
        else {
            const googleFontFileUrl = (_b = /src: url\\((.+?)\\)/.exec(line)) === null || _b === void 0 ? void 0 : _b[1];
            if (googleFontFileUrl &&
                !fontFiles.some((foundFile) => foundFile.googleFontFileUrl === googleFontFileUrl)) {
                // Google Fonts can intermittently return extensionless /l/font?kit=... URLs.
                const pathname = googleFontFileUrl.split(/[?#]/, 1)[0];
                const format = (_c = /format\\(['"](.+?)['"]\\)/.exec(line)) === null || _c === void 0 ? void 0 : _c[1];
                const ext = (_f = (_e = (_d = /\\.(woff|woff2|eot|ttf|otf)$/.exec(pathname)) === null || _d === void 0 ? void 0 : _d[1]) !== null && _e !== void 0 ? _e : formatToExtension.get(format !== null && format !== void 0 ? format : '')) !== null && _f !== void 0 ? _f : 'woff2';
                fontFiles.push({
                    googleFontFileUrl,
                    preloadFontFile: !!(subsetsToPreload === null || subsetsToPreload === void 0 ? void 0 : subsetsToPreload.includes(currentSubset)),
                    ext,
                });
            }
        }
    }
    return fontFiles;
}
`;

  fs.writeFileSync(findFontFilesPath, patched, 'utf8');
  return true;
}

function patchLoader() {
  if (!fs.existsSync(loaderPath)) return false;
  let content = fs.readFileSync(loaderPath, 'utf8');

  const unsafeExtLine = 'const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];';
  if (!content.includes(unsafeExtLine)) return false;

  content = content.replace(
    'fontFiles.map(async ({ googleFontFileUrl, preloadFontFile }) => {',
    'fontFiles.map(async ({ googleFontFileUrl, preloadFontFile, ext }) => {'
  );
  content = content.replace(
    unsafeExtLine,
    "const extMatch = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl.split(/[?#]/, 1)[0]); const resolvedExt = ext || (extMatch ? extMatch[1] : 'woff2');"
  );
  content = content.replace(
    'emitFontFile(fontFileBuffer, ext, preloadFontFile, !!adjustFontFallbackMetrics)',
    'emitFontFile(fontFileBuffer, resolvedExt, preloadFontFile, !!adjustFontFallbackMetrics)'
  );

  fs.writeFileSync(loaderPath, content, 'utf8');
  return true;
}

const changedFind = patchFindFontFiles();
const changedLoader = patchLoader();

if (changedFind || changedLoader) {
  console.log('[patch-next-font] Patched next/font/google for extensionless Google Fonts URLs.');
}
