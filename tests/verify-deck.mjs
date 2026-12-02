#!/usr/bin/env node
// tests/verify-deck.mjs - zero external dependencies, Node only
// Validates super-slides repository invariants or a single generated HTML deck.
// Usage:
//   node tests/verify-deck.mjs                    (full repo suite)
//   node tests/verify-deck.mjs path/to/deck.html  (single-file deck check)
// Exits non-zero if any FAIL is detected.

import { readFileSync, readdirSync, existsSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import vm from 'vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

let passed = 0;
let failed = 0;

function check(label, ok, detail) {
  const mark = ok ? 'PASS' : 'FAIL';
  console.log(`  [${mark}] ${label}`);
  if (!ok && detail) console.error(`    ${detail}`);
  if (ok) passed++; else failed++;
}

function stripComments(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

function walkDir(dir, exts = ['.html', '.css', '.md']) {
  const files = [];
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkDir(full, exts));
    } else if (exts.some(ext => entry.name.endsWith(ext))) {
      files.push({ rel: full.slice(root.length + 1).replace(/\\/g, '/'), full, content: readFileSync(full, 'utf8') });
    }
  }
  return files;
}

const REQUIRED_TOKENS = [
  '--bg', '--bg-gradient', '--surface', '--surface-border', '--surface-border-subtle',
  '--text', '--text-muted', '--accent', '--accent-ink', '--accent-on', '--accent-soft',
  '--accent-alt', '--accent-alt-soft',
  '--state-idle', '--state-candidate', '--state-active', '--state-committed', '--state-rejected',
  '--series-1', '--series-2', '--series-3',
  '--radius-sm', '--radius-md',
  '--font-display', '--font-primary', '--font-mono', '--font-code',
];

function findExternalAssetUrls(htmlOrCss) {
  const hits = [];
  const patterns = [
    /<link\b[^>]*href\s*=\s*["']\s*((?:https?:)?\/\/[^"'\s>]+)/gi,
    /<script\b[^>]*src\s*=\s*["']\s*((?:https?:)?\/\/[^"'\s>]+)/gi,
    /<img\b[^>]*src\s*=\s*["']\s*((?:https?:)?\/\/[^"'\s>]+)/gi,
    /<image\b[^>]*?(?:xlink:)?href\s*=\s*["']\s*((?:https?:)?\/\/[^"'\s>]+)/gi,
    /@import\b[^;]*(?:url\(\s*["']?|["'])((?:https?:)?\/\/[^"')\s;]+)/gi,
    /url\(\s*["']?\s*((?:https?:)?\/\/[^"')\s]+)/gi,
  ];
  for (const re of patterns) {
    for (const m of htmlOrCss.matchAll(re)) {
      hits.push(m[1]);
    }
  }
  return hits;
}

function findNonInlineDeckUrls(html) {
  const hits = [];
  const noComments = html.replace(/<!--[\s\S]*?-->/g, '');
  const noScripts = noComments.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  const styles = [...noScripts.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n');
  const markup = noScripts.replace(/<style\b[\s\S]*?<\/style>/gi, '');

  for (const m of markup.matchAll(/\b(?:src|href|xlink:href)\s*=\s*["']([^"']+)["']/gi)) {
    const val = m[1].trim();
    if (!/^(?:data:|#)/i.test(val)) hits.push(val);
  }
  for (const m of styles.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^"')\s]+))\s*\)/gi)) {
    const val = (m[1] ?? m[2] ?? m[3] ?? '').trim();
    if (!/^(?:data:|#|%23)/i.test(val)) hits.push(val);
  }
  for (const m of markup.matchAll(/\bstyle\s*=\s*["']([^"']*)["']/gi)) {
    for (const u of m[1].matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^"')\s]+))\s*\)/gi)) {
      const val = (u[1] ?? u[2] ?? u[3] ?? '').trim();
      if (!/^(?:data:|#|%23)/i.test(val)) hits.push(val);
    }
  }
  return hits;
}

function checkBalancedTags(html, tags = ['svg', 'g', 'text', 'section']) {
  const clean = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '');
  const mismatches = [];
  for (const tag of tags) {
    const opens = (clean.match(new RegExp(`<${tag}\\b(?![^>]*\\/>)`, 'gi')) || []).length;
    const closes = (clean.match(new RegExp(`<\\/${tag}>`, 'gi')) || []).length;
    if (opens !== closes) mismatches.push(`${tag}(open=${opens}, close=${closes})`);
  }
  return mismatches;
}

function checkDuplicateSvgIds(html) {
  const clean = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '');
  const seen = new Map();
  const dups = [];
  for (const m of clean.matchAll(/<(pattern|marker|title|desc)\b[^>]*\bid\s*=\s*["']([^"']+)["']/gi)) {
    const id = m[2];
    if (seen.has(id)) dups.push(`${id} (${m[1]})`);
    else seen.set(id, m[1]);
  }
  return dups;
}

function checkSvgGeometryAndFonts(html) {
  const clean = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '');
  const smallFonts = [];
  const outOfBounds = [];
  for (const m of clean.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi)) {
    const attrs = m[1];
    const body = m[2];
    for (const fm of body.matchAll(/\bfont-size\s*=\s*["']?([0-9.]+)(?:px)?/gi)) {
      const sz = parseFloat(fm[1]);
      if (!Number.isNaN(sz) && sz < 14) smallFonts.push(`${sz}px`);
    }
    const vbMatch = attrs.match(/\bviewBox\s*=\s*["']([^"']+)["']/i);
    if (!vbMatch) continue;
    const vb = vbMatch[1].trim().split(/[\s,]+/).map(Number);
    if (vb.length !== 4 || vb.some(Number.isNaN)) continue;
    const [vx, vy, vw, vh] = vb;
    const noDefs = body.replace(/<defs\b[\s\S]*?<\/defs>/gi, '');
    const tokens = [...noDefs.matchAll(/<\/?g\b[^>]*>|<(?:rect|circle)\b[^>]*\/?>/gi)];
    const stack = [{ tx: 0, ty: 0 }];
    for (const [tag] of tokens) {
      if (/^<\/g>/i.test(tag)) {
        if (stack.length > 1) stack.pop();
        continue;
      }
      if (/^<g\b/i.test(tag)) {
        const prev = stack[stack.length - 1];
        const tr = tag.match(/\btransform\s*=\s*["'][^"']*translate\(\s*([+-]?[0-9.]+)(?:[\s,]+([+-]?[0-9.]+))?\s*\)/i);
        const dx = tr ? parseFloat(tr[1]) : 0;
        const dy = tr && tr[2] !== undefined ? parseFloat(tr[2]) : 0;
        if (!/\/>$/.test(tag)) stack.push({ tx: prev.tx + dx, ty: prev.ty + dy });
        continue;
      }
      const { tx, ty } = stack[stack.length - 1];
      if (/^<rect\b/i.test(tag)) {
        const wM = tag.match(/\bwidth\s*=\s*["']([^"']+)["']/i);
        const hM = tag.match(/\bheight\s*=\s*["']([^"']+)["']/i);
        if (!wM || !hM || /%/.test(wM[1]) || /%/.test(hM[1])) continue;
        const x = parseFloat((tag.match(/\bx\s*=\s*["']([^"']+)["']/i) || [0, '0'])[1]);
        const y = parseFloat((tag.match(/\by\s*=\s*["']([^"']+)["']/i) || [0, '0'])[1]);
        const w = parseFloat(wM[1]);
        const h = parseFloat(hM[1]);
        if ([x, y, w, h].some(Number.isNaN)) continue;
        if (tx + x < vx || ty + y < vy || tx + x + w > vx + vw || ty + y + h > vy + vh) {
          outOfBounds.push(`rect(${tx + x},${ty + y},${w}x${h}) outside viewBox(${vx},${vy},${vw},${vh})`);
        }
      } else if (/^<circle\b/i.test(tag)) {
        const rM = tag.match(/\br\s*=\s*["']([^"']+)["']/i);
        if (!rM || /%/.test(rM[1])) continue;
        const cx = parseFloat((tag.match(/\bcx\s*=\s*["']([^"']+)["']/i) || [0, '0'])[1]);
        const cy = parseFloat((tag.match(/\bcy\s*=\s*["']([^"']+)["']/i) || [0, '0'])[1]);
        const r = parseFloat(rM[1]);
        if ([cx, cy, r].some(Number.isNaN)) continue;
        if (tx + cx - r < vx || ty + cy - r < vy || tx + cx + r > vx + vw || ty + cy + r > vy + vh) {
          outOfBounds.push(`circle(${tx + cx},${ty + cy},r=${r}) outside viewBox(${vx},${vy},${vw},${vh})`);
        }
      }
    }
  }
  return { smallFonts, outOfBounds };
}

function relativeLuminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function resolveThemeColors(css) {
  const map = {};
  for (const m of css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    map[m[1]] = m[2].trim();
  }
  return function getHex(name, seen = new Set()) {
    if (seen.has(name) || !(name in map)) return null;
    seen.add(name);
    const val = map[name];
    const vmMatch = val.match(/^var\(\s*(--[a-z0-9-]+)\s*\)$/i);
    if (vmMatch) return getHex(vmMatch[1], seen);
    return /^#[0-9a-f]{6}$/i.test(val) ? val : null;
  };
}

function checkThemeWcagContrast(css) {
  const getHex = resolveThemeColors(css);
  const bg = getHex('--bg');
  const surf = getHex('--surface');
  const acc = getHex('--accent');
  const failures = [];
  if (!bg || !surf || !acc) {
    failures.push('Missing --bg/--surface/--accent hex');
    return failures;
  }
  for (const tok of ['--text', '--text-muted', '--accent-ink', '--state-committed', '--state-rejected']) {
    const fg = getHex(tok);
    if (!fg) { failures.push(`${tok} unresolved`); continue; }
    const rBg = contrastRatio(fg, bg);
    const rSurf = contrastRatio(fg, surf);
    if (rBg < 4.5 || rSurf < 4.5) {
      failures.push(`${tok} (${rBg.toFixed(2)}:1 bg, ${rSurf.toFixed(2)}:1 surface < 4.5:1)`);
    }
  }
  const accOn = getHex('--accent-on');
  if (!accOn || contrastRatio(accOn, acc) < 4.5) {
    failures.push(`--accent-on on --accent (${accOn ? contrastRatio(accOn, acc).toFixed(2) : 'missing'} < 4.5:1)`);
  }
  for (const sTok of ['--series-1', '--series-2', '--series-3']) {
    const sHex = getHex(sTok);
    if (!sHex || contrastRatio(sHex, bg) < 3.0 || contrastRatio(sHex, surf) < 3.0) {
      failures.push(`${sTok} < 3.0:1`);
    }
  }
  return failures;
}

function checkInlineScriptsValid(html, label) {
  const scripts = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  if (scripts.length === 0) {
    check(`${label} contains inline <script>`, false);
    return;
  }
  let ok = true;
  let errDetail = '';
  for (let i = 0; i < scripts.length; i++) {
    try {
      new vm.Script(scripts[i][1], { filename: `${label}#script-${i + 1}` });
    } catch (err) {
      ok = false;
      errDetail = err.message;
      break;
    }
  }
  check(`${label} inline <script> JS syntax valid`, ok, errDetail);
}

function verifySingleDeck(filePath, label, { requireSlides = true, requireTokens = false, requireEmbeddedFont = false } = {}) {
  if (!existsSync(filePath)) {
    check(`${label} exists`, false, `Missing file: ${filePath}`);
    return;
  }
  const content = readFileSync(filePath, 'utf8');
  const codeOnly = stripComments(content);

  check(`${label} has zero mojibake (U+FFFD)`, !/\ufffd/.test(content));

  const extUrls = findExternalAssetUrls(content);
  check(`${label} has zero external HTTP/HTTPS asset requests`, extUrls.length === 0, extUrls.join(', '));

  const nonInlineUrls = findNonInlineDeckUrls(content);
  check(`${label} has zero non-inline src/href/url() references`, nonInlineUrls.length === 0, nonInlineUrls.join(', '));

  const has1920 = /1920px/i.test(content);
  const has1080 = /1080px/i.test(content);
  check(`${label} references 1920x1080 canvas`, has1920 && has1080);

  const fontFaceBlocks = [...codeOnly.matchAll(/@font-face\s*\{[^}]*\}/gi)].map(m => m[0]);
  const badFontBlocks = fontFaceBlocks.filter(
    b => !/src:\s*url\(\s*["']?data:(?:font|application)\/(?:woff2|woff|x-font-woff);base64,/i.test(b)
  );
  const needsEmbeddedFonts = requireEmbeddedFont || /--font-(?:display|primary)\s*:\s*['"]?(?:Archivo Black|Sora|Space Grotesk|DM Sans)\b/i.test(codeOnly);
  if (needsEmbeddedFonts) {
    check(`${label} has embedded base64 @font-face`, fontFaceBlocks.length > 0 && badFontBlocks.length === 0);
  } else {
    check(`${label} @font-face rules (if any) are inline base64`, badFontBlocks.length === 0);
  }

  check(`${label} has @media print block`, /@media\s+print\b/.test(content));
  check(`${label} includes DeckEngine`, content.includes('class DeckEngine'));

  if (requireSlides) {
    const hasSlides = /<section\b[^>]*class=["'][^"']*\bslide\b[^"']*["']/i.test(content);
    check(`${label} contains at least one <section class="slide">`, hasSlides);
  }

  const tagMismatches = checkBalancedTags(content);
  check(`${label} has balanced <svg>, <g>, <text>, <section> tags`, tagMismatches.length === 0, tagMismatches.join(', '));

  const dupIds = checkDuplicateSvgIds(content);
  check(`${label} has zero duplicate SVG pattern/marker/title/desc IDs`, dupIds.length === 0, dupIds.join(', '));

  const svgIssues = checkSvgGeometryAndFonts(content);
  check(`${label} SVG text >= 14px`, svgIssues.smallFonts.length === 0, svgIssues.smallFonts.join(', '));
  check(`${label} SVG rects/circles fit within viewBox`, svgIssues.outOfBounds.length === 0, svgIssues.outOfBounds.join('; '));

  const hasShadow = /box-shadow|drop-shadow/i.test(codeOnly);
  check(`${label} has zero box-shadow or drop-shadow`, !hasShadow);

  const hasEmDash = /\u2014/.test(content);
  check(`${label} has zero em-dashes`, !hasEmDash);

  const hasForbiddenTranslate = /translate(?:3d|X)\s*\(/i.test(codeOnly);
  check(`${label} has zero translate3d or translateX`, !hasForbiddenTranslate);

  if (requireTokens) {
    const missing = REQUIRED_TOKENS.filter(t => !new RegExp(`${t}\\s*:`).test(content));
    check(`${label} defines full shared token contract`, missing.length === 0, missing.length ? `Missing: ${missing.join(', ')}` : '');
    const styleCss = [...content.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n');
    const wcagFailures = checkThemeWcagContrast(styleCss);
    check(`${label} passes WCAG 2.1 contrast (>=4.5:1 text/accent-on, >=3:1 series)`, wcagFailures.length === 0, wcagFailures.join('; '));
  }

  checkInlineScriptsValid(content, label);
}

// ── CLI Single-Deck Mode ─────────────────────────────────────────────────────
const cliTarget = process.argv.slice(2).find(arg => arg !== '--');
if (cliTarget) {
  const resolvedTarget = resolve(process.cwd(), cliTarget);
  console.log(`\n--- Verifying Single-File Deck: ${cliTarget} ---`);
  verifySingleDeck(resolvedTarget, cliTarget, { requireSlides: true, requireTokens: true });
  console.log(`\n──────────────────────────────`);
  console.log(`Results: ${passed} passed, ${failed} failed.`);
  if (failed > 0) {
    console.error(`\nFAIL - ${failed} check(s) did not pass.`);
    process.exit(1);
  }
  console.log(`\nPASS - all checks passed.`);
  process.exit(0);
}

// ── Full Repository Suite Mode ───────────────────────────────────────────────
console.log('\n--- Checking Root & Architecture Invariants ---');

const skillPath = join(root, 'SKILL.md');
if (existsSync(skillPath)) {
  const skillText = readFileSync(skillPath, 'utf8');
  const skillLines = skillText.split('\n').length;
  check(`SKILL.md line count < 180 (currently ${skillLines})`, skillLines < 180);
  check('SKILL.md has zero em-dashes and zero mojibake', !/\u2014|\ufffd/.test(skillText));
} else {
  check('SKILL.md exists', false);
}

const oldComponentsDir = join(root, 'library/components');
check('Directory library/components/ does not exist (migrated to layouts/diagrams)', !existsSync(oldComponentsDir));

// References check
console.log('\n--- Checking References (references/*.md) ---');
const refsDir = join(root, 'references');
if (existsSync(refsDir)) {
  const refFiles = readdirSync(refsDir).filter(f => f.endsWith('.md'));
  check('references/ contains expected markdown guides (>= 4)', refFiles.length >= 4);
  const badRefs = refFiles.filter(f => /\u2014|\ufffd/.test(readFileSync(join(refsDir, f), 'utf8')));
  check('Zero em-dashes or mojibake in references/*.md', badRefs.length === 0, badRefs.join(', '));

  const ref03Path = join(refsDir, '03-svg-diagram-rules.md');
  if (existsSync(ref03Path)) {
    const ref03 = readFileSync(ref03Path, 'utf8');
    check('references/03-svg-diagram-rules.md has zero box-shadow or drop-shadow',
      !/box-shadow|drop-shadow/i.test(ref03.split('\n').filter(l => !l.includes('BANNED')).join('\n')));
  } else {
    check('references/03-svg-diagram-rules.md exists', false);
  }
} else {
  check('references/ directory exists', false);
}

// Engine Skeleton Verification
console.log('\n--- Checking Engine Skeleton & Tokens (templates/) ---');
const skeletonPath = join(root, 'templates/deck-skeleton.html');
if (existsSync(skeletonPath)) {
  const skeleton = readFileSync(skeletonPath, 'utf8');
  const skeletonCode = stripComments(skeleton);

  const hasSlideSections = /<section\b[^>]*class=["'][^"']*\bslide\b[^"']*["']/i.test(skeleton);
  check('deck-skeleton.html contains zero dummy slides (<section class="slide")', !hasSlideSections);
  check('DeckEngine class present', skeleton.includes('class DeckEngine'));
  check('_readMotion timing reader present', skeleton.includes('_readMotion()'));

  const hasOverviewClick = /addEventListener\s*\(\s*['"]click['"][\s\S]*?isOverview[\s\S]*?goTo\b/.test(skeleton);
  check('Click listener calling goTo during overview present', hasOverviewClick);

  const hasPrintCSS = /@media\s+print\b/.test(skeleton) &&
    /\.slide\s*\{[^}]*page-break-after[^}]*transform:\s*none\s*!important[^}]*visibility:\s*visible\s*!important/i.test(skeleton);
  check('@media print rule resets off-canvas slide hiding', hasPrintCSS);

  const hasPrintLastChildAndColor = /@media\s+print\b[\s\S]*:last-child[\s\S]*break-after:\s*auto/i.test(skeleton) &&
    /print-color-adjust:\s*exact/i.test(skeleton);
  check('@media print resets :last-child page-break and preserves print-color-adjust: exact', hasPrintLastChildAndColor);

  const hasEngineHooks = skeleton.includes('motion-ready') &&
    skeleton.includes("'slidechange'") &&
    skeleton.includes("'request-state'") &&
    skeleton.includes("'beforeprint'");
  check('DeckEngine includes motion-ready, slidechange, request-state, and beforeprint hooks', hasEngineHooks);

  const canvasBlock = skeleton.match(/\.deck-canvas\s*\{[^}]*\}/);
  check('.deck-canvas has flex-shrink: 0 (stage never shrinks)',
    canvasBlock ? /flex-shrink\s*:\s*0/.test(canvasBlock[0]) : false);

  check('#shortcut-hud element present', skeleton.includes('id="shortcut-hud"'));
  check('#deck-announcer element present', skeleton.includes('id="deck-announcer"'));

  const styleBlock = (skeleton.match(/<style>([\s\S]*?)<\/style>/i) || ['', ''])[1];
  const hasFontSlotInsideStyle = styleBlock.includes('<!-- FONTS: inline library/fonts/*.css') && !/yang didaftar/i.test(styleBlock);
  check('English font slot comment present inside <style>', hasFontSlotInsideStyle);

  const missingSkeletonTokens = REQUIRED_TOKENS.filter(t => !new RegExp(`${t}\\s*:`).test(skeleton));
  check('deck-skeleton.html defines full shared token contract', missingSkeletonTokens.length === 0, missingSkeletonTokens.join(', '));
  check('deck-skeleton.html has zero box-shadow or drop-shadow', !/box-shadow|drop-shadow/i.test(skeletonCode));
  check('deck-skeleton.html has zero em-dashes or mojibake', !/\u2014|\ufffd/.test(skeleton));
  check('deck-skeleton.html has zero external URLs', findExternalAssetUrls(skeleton).length === 0);
  check('deck-skeleton.html has zero translate3d/translateX', !/translate(?:3d|X)\s*\(/i.test(skeletonCode));
  checkInlineScriptsValid(skeleton, 'templates/deck-skeleton.html');
} else {
  check('templates/deck-skeleton.html exists', false);
}

const tokensPath = join(root, 'templates/tokens.css');
if (existsSync(tokensPath)) {
  const tokensCss = readFileSync(tokensPath, 'utf8');
  const canonicalThemes = [
    'bold-signal', 'editorial-cream', 'ink-paper', 'apple-clean',
    'forest-editorial', 'cobalt-blueprint', 'warm-terracotta', 'midnight-plum',
  ];
  const missingPresets = canonicalThemes.filter(t => !tokensCss.includes(`data-theme="${t}"`));
  check('templates/tokens.css defines all 8 canonical themes', missingPresets.length === 0, missingPresets.join(', '));
  const missingTokensCss = REQUIRED_TOKENS.filter(t => !new RegExp(`${t}\\s*:`).test(tokensCss));
  check('templates/tokens.css defines full shared token contract', missingTokensCss.length === 0, missingTokensCss.join(', '));
  check('templates/tokens.css has zero em-dashes or mojibake', !/\u2014|\ufffd/.test(tokensCss));
  check('templates/tokens.css has zero external URLs', findExternalAssetUrls(tokensCss).length === 0);
} else {
  check('templates/tokens.css exists', false);
}

// Font Library Verification
console.log('\n--- Checking Font Library (library/fonts/*.css) ---');
const fontsDir = join(root, 'library/fonts');
if (existsSync(fontsDir)) {
  const fontFiles = readdirSync(fontsDir).filter(f => f.endsWith('.css'));
  check('library/fonts/ contains 4 font families', fontFiles.length === 4);
  for (const f of fontFiles) {
    const content = readFileSync(join(fontsDir, f), 'utf8');
    const hasFontFace = /@font-face\s*\{/.test(content);
    const hasBase64 = /url\(["']?data:(?:font|application)\/(?:woff2|woff|x-font-woff);base64,/i.test(content);
    const noExt = findExternalAssetUrls(content).length === 0;
    check(`library/fonts/${f} contains @font-face, base64 data, and zero external URLs`, hasFontFace && hasBase64 && noExt);
  }
} else {
  check('library/fonts/ exists', false);
}

// Themes & WCAG 2.1 Contrast Verification
console.log('\n--- Checking Themes & WCAG Contrast (library/themes/*.css) ---');
const themesDir = join(root, 'library/themes');
if (existsSync(themesDir)) {
  const themeFiles = readdirSync(themesDir).filter(f => f.endsWith('.css')).sort();
  check('library/themes/ contains 9 theme presets', themeFiles.length === 9);
  for (const t of themeFiles) {
    const content = readFileSync(join(themesDir, t), 'utf8');
    const missing = REQUIRED_TOKENS.filter(tok => !new RegExp(`${tok}\\s*:`).test(content));
    check(`Theme ${t} defines full shared token contract`, missing.length === 0, missing.join(', '));

    const contrastFailures = checkThemeWcagContrast(content);
    check(`Theme ${t} passes WCAG 2.1 contrast (>=4.5:1 text/accent-on, >=3:1 series)`, contrastFailures.length === 0, contrastFailures.join('; '));

    const headerFontMatch = content.match(/Required Fonts:\s*([^\n\r*]+)/i);
    if (headerFontMatch) {
      const fontList = headerFontMatch[1].trim();
      if (!fontList.toLowerCase().includes('none')) {
        const requiredFonts = fontList.split(',').map(s => s.trim()).filter(Boolean);
        for (const rf of requiredFonts) {
          check(`Theme ${t} required font ${rf} exists in library/fonts/`, existsSync(join(root, 'library/fonts', rf)));
        }
      } else {
        check(`Theme ${t} documents system font stack (no font files needed)`, true);
      }
    } else {
      check(`Theme ${t} documents Required Fonts header`, false);
    }
  }

  // Explicit assertion for sage-calm.css
  const sagePath = join(themesDir, 'sage-calm.css');
  check('Theme sage-calm.css exists', existsSync(sagePath));
  if (existsSync(sagePath)) {
    const sageContent = readFileSync(sagePath, 'utf8');
    const hasSageAccentInk = /--accent-ink\s*:\s*var\(--primitive-sage-800\)/i.test(sageContent);
    check('Theme sage-calm.css defines dark sage --accent-ink (reads on light bg/surface)', hasSageAccentInk);
    const hasSageAccentOn = /--accent-on\s*:\s*#ffffff/i.test(sageContent);
    check('Theme sage-calm.css defines white --accent-on (#ffffff)', hasSageAccentOn);
    check('Theme sage-calm.css documents system font stack', /Required Fonts:\s*none/i.test(sageContent));
  }
} else {
  check('library/themes/ exists', false);
}

// State Motion & Patterns Verification
console.log('\n--- Checking Animations & Patterns ---');
const motionPath = join(root, 'library/animations/state-motion.css');
if (existsSync(motionPath)) {
  const content = readFileSync(motionPath, 'utf8');
  const hasPrimitives = [/\.path-draw\b/, /\.bar-grow\b/, /\.node-beacon\b/, /\.focus-dim\b/, /\.stagger-item\b/].every(r => r.test(content));
  check('state-motion.css contains 5 micro-primitives (path-draw, bar-grow, node-beacon, focus-dim, stagger)', hasPrimitives);

  const hasLoopCycle = /\.loop-cycle\b/.test(content);
  const hasStreamDrift = /\.stream-drift\b/.test(content);
  check('state-motion.css contains loop-cycle and stream-drift primitives', hasLoopCycle && hasStreamDrift);

  const hasStates = [/\.state-idle\b/, /\.state-candidate\b/, /\.state-active\b/, /\.state-committed\b/, /\.state-rejected\b/].every(r => r.test(content));
  check('state-motion.css contains 5 state classes (idle, candidate, active, committed, rejected)', hasStates);

  check('state-motion.css gates stagger on body.motion-ready', content.includes('body.motion-ready'));
  check('state-motion.css has zero margin-left reflow animations', !/margin-left\s*:/i.test(content));
} else {
  check('library/animations/state-motion.css exists', false);
}

const patternsDir = join(root, 'library/patterns');
if (existsSync(patternsDir)) {
  const expectedPatterns = [
    'accent-focal-block.css', 'callout-strip.css', 'code-block.css',
    'data-table.css', 'diff-block.css', 'metric-cards.css',
    'roadmap-grid.css', 'timeline-rail.css', 'code-diff.css'
  ];
  for (const p of expectedPatterns) {
    check(`Pattern ${p} exists`, existsSync(join(patternsDir, p)));
  }
} else {
  check('library/patterns/ exists', false);
}

// Library Layouts & Diagrams Verification
console.log('\n--- Checking Layouts & Diagrams ---');
const layoutsDir = join(root, 'library/layouts');
const diagramsDir = join(root, 'library/diagrams');

const expectedLayouts = [
  'pole-hero.html', 'pole-stat.html', 'open-columns.html', 'numbered-rows.html',
  'split-canvas.html', 'horizontal-track.html', 'full-diagram.html',
  'bento-grid.html', 'statement-quote.html',
  'timeline-roadmap.html', 'visual-compare.html',
  'comparison-scorecard.html', 'kpi-dashboard.html'
];
for (const l of expectedLayouts) {
  const full = join(layoutsDir, l);
  const exists = existsSync(full);
  let ok = false;
  let detail = '';
  if (exists) {
    const content = readFileSync(full, 'utf8');
    const hasAttr = /data-layout=["'][^"']+["']/i.test(content);
    const bal = checkBalancedTags(content);
    const svg = checkSvgGeometryAndFonts(content);
    ok = hasAttr && bal.length === 0 && svg.smallFonts.length === 0 && svg.outOfBounds.length === 0;
    detail = [!hasAttr && 'missing data-layout', ...bal, ...svg.smallFonts, ...svg.outOfBounds].filter(Boolean).join('; ');
  }
  check(`Layout ${l} valid (data-layout, balanced tags, SVG >=14px & in viewBox)`, exists && ok, detail);
}

// Layout-specific assertions
if (existsSync(join(layoutsDir, 'timeline-roadmap.html'))) {
  const trContent = readFileSync(join(layoutsDir, 'timeline-roadmap.html'), 'utf8');
  check('timeline-roadmap.html declares data-layout="timeline-roadmap"', trContent.includes('data-layout="timeline-roadmap"'));
  check('timeline-roadmap.html contains roadmap-content and horizons-header-row',
    trContent.includes('roadmap-content') && trContent.includes('horizons-header-row'));
}

if (existsSync(join(layoutsDir, 'visual-compare.html'))) {
  const vcContent = readFileSync(join(layoutsDir, 'visual-compare.html'), 'utf8');
  check('visual-compare.html declares data-layout="visual-compare"', vcContent.includes('data-layout="visual-compare"'));
  check('visual-compare.html contains compare-grid and frame-locked',
    vcContent.includes('compare-grid') && vcContent.includes('frame-locked'));
}

if (existsSync(join(layoutsDir, 'comparison-scorecard.html'))) {
  const csContent = readFileSync(join(layoutsDir, 'comparison-scorecard.html'), 'utf8');
  check('comparison-scorecard.html declares data-layout="comparison-scorecard"',
    csContent.includes('data-layout="comparison-scorecard"'));
  check('comparison-scorecard.html contains scorecard-table and cell-criteria',
    csContent.includes('scorecard-table') && csContent.includes('cell-criteria'));
}

if (existsSync(join(layoutsDir, 'kpi-dashboard.html'))) {
  const kpiContent = readFileSync(join(layoutsDir, 'kpi-dashboard.html'), 'utf8');
  check('kpi-dashboard.html declares data-layout="kpi-dashboard"',
    kpiContent.includes('data-layout="kpi-dashboard"'));
  check('kpi-dashboard.html contains kpi-grid and spine-committed',
    kpiContent.includes('kpi-grid') && kpiContent.includes('spine-committed'));
}

const expectedDiagrams = [
  'node-link-graph.html', 'data-charts.html', 'mechanism-anatomy.html',
  'counter-example.html', 'pipeline-flow.html', 'architecture-stack.html',
  'matrix-2x2.html', 'sequence-flow.html', 'before-after-delta.html',
  'causal-loop-diagram.html', 'waterfall-bridge.html',
  'sankey-flow.html', 'conversion-funnel.html', 'tier-pyramid.html'
];
for (const d of expectedDiagrams) {
  const full = join(diagramsDir, d);
  const exists = existsSync(full);
  let ok = false;
  let detail = '';
  if (exists) {
    const content = readFileSync(full, 'utf8');
    const hasRole = /<svg\b[^>]*\brole=["']img["']/i.test(content);
    const hasAria = /<svg\b[^>]*\baria-labelledby=["'][^"']+["']/i.test(content);
    const hasTitle = /<title\b[^>]*\bid=["'][^"']+["'][^>]*>[\s\S]*?<\/title>/i.test(content);
    const hasDesc = /<desc\b[^>]*\bid=["'][^"']+["'][^>]*>[\s\S]*?<\/desc>/i.test(content);
    const bal = checkBalancedTags(content);
    const svg = checkSvgGeometryAndFonts(content);
    ok = hasRole && hasAria && hasTitle && hasDesc && bal.length === 0 && svg.smallFonts.length === 0 && svg.outOfBounds.length === 0;
    detail = [
      !hasRole && 'missing role="img"',
      !hasAria && 'missing aria-labelledby',
      !hasTitle && 'missing <title id>',
      !hasDesc && 'missing <desc id>',
      ...bal,
      ...svg.smallFonts,
      ...svg.outOfBounds,
    ].filter(Boolean).join('; ');
  }
  check(`Diagram ${d} valid (role/aria-labelledby/title/desc, balanced tags, SVG >=14px & in viewBox)`, exists && ok, detail);
}

// Diagram-specific assertions
if (existsSync(join(diagramsDir, 'causal-loop-diagram.html'))) {
  const cldContent = readFileSync(join(diagramsDir, 'causal-loop-diagram.html'), 'utf8');
  check('causal-loop-diagram.html declares data-diagram="causal-loop-diagram"',
    cldContent.includes('data-diagram="causal-loop-diagram"'));
  check('causal-loop-diagram.html contains 1200x675 viewBox',
    /viewBox=["']0 0 1200 675["']/.test(cldContent));
}

if (existsSync(join(diagramsDir, 'waterfall-bridge.html'))) {
  const wbContent = readFileSync(join(diagramsDir, 'waterfall-bridge.html'), 'utf8');
  check('waterfall-bridge.html declares data-diagram="waterfall-bridge"',
    wbContent.includes('data-diagram="waterfall-bridge"'));
  check('waterfall-bridge.html contains 1200x675 viewBox',
    /viewBox=["']0 0 1200 675["']/.test(wbContent));
}

if (existsSync(join(diagramsDir, 'sankey-flow.html'))) {
  const sfContent = readFileSync(join(diagramsDir, 'sankey-flow.html'), 'utf8');
  check('sankey-flow.html declares data-diagram="sankey-flow"',
    sfContent.includes('data-diagram="sankey-flow"'));
  check('sankey-flow.html contains 1200x675 viewBox',
    /viewBox=["']0 0 1200 675["']/.test(sfContent));
}

if (existsSync(join(diagramsDir, 'conversion-funnel.html'))) {
  const cfContent = readFileSync(join(diagramsDir, 'conversion-funnel.html'), 'utf8');
  check('conversion-funnel.html declares data-diagram="conversion-funnel"',
    cfContent.includes('data-diagram="conversion-funnel"'));
  check('conversion-funnel.html contains 1200x675 viewBox',
    /viewBox=["']0 0 1200 675["']/.test(cfContent));
}

if (existsSync(join(diagramsDir, 'tier-pyramid.html'))) {
  const tpContent = readFileSync(join(diagramsDir, 'tier-pyramid.html'), 'utf8');
  check('tier-pyramid.html declares data-diagram="tier-pyramid"',
    tpContent.includes('data-diagram="tier-pyramid"'));
  check('tier-pyramid.html contains 1200x675 viewBox',
    /viewBox=["']0 0 1200 675["']/.test(tpContent));
}

// CSS Patterns Verification: code-diff.css
check('Pattern code-diff.css exists', existsSync(join(patternsDir, 'code-diff.css')));
if (existsSync(join(patternsDir, 'code-diff.css'))) {
  const diffCss = readFileSync(join(patternsDir, 'code-diff.css'), 'utf8');
  check('Pattern code-diff.css defines .code-diff container', /\.code-diff\b/.test(diffCss));
  check('Pattern code-diff.css defines diff line additions and deletions',
    /\.diff-add\b/.test(diffCss) && /\.diff-del\b/.test(diffCss));
  check('Pattern code-diff.css enforces font floor >= 16px', /font-size:\s*(?:1[6-9]|[2-9][0-9])px/.test(diffCss));
}

// Quality Checks across library/
console.log('\n--- Checking Quality Invariants in library/ ---');
const libFiles = walkDir(join(root, 'library'));
check('library/ contains files to validate', libFiles.length > 0);

const boxShadowViolations = [];
const illustrativeViolations = [];
const translateViolations = [];
const externalUrlViolations = [];
const emDashLibViolations = [];
const mojibakeLibViolations = [];
const pathLengthViolations = [];
const svgTextTransformViolations = [];

const definedCssVars = new Set();
const usedCssVars = new Map();

if (existsSync(skeletonPath)) {
  for (const m of readFileSync(skeletonPath, 'utf8').matchAll(/(--[a-z0-9-]+)\s*:/gi)) {
    definedCssVars.add(m[1]);
  }
}

for (const { rel, content } of libFiles) {
  const codeOnly = stripComments(content);

  if (/box-shadow|drop-shadow/i.test(codeOnly)) boxShadowViolations.push(rel);
  if (/Illustrative concept/i.test(content)) illustrativeViolations.push(rel);
  if (/translate(?:3d|X)\s*\(/i.test(codeOnly)) translateViolations.push(rel);
  if (/\u2014/.test(content)) emDashLibViolations.push(rel);
  if (/\ufffd/.test(content)) mojibakeLibViolations.push(rel);

  if (rel.endsWith('.html') || rel.endsWith('.css')) {
    const extHits = findExternalAssetUrls(content);
    const rawHttp = content.match(/https?:\/\/[^\s"'>)]+/i);
    if (extHits.length || rawHttp) {
      externalUrlViolations.push(`${rel} (${extHits[0] || rawHttp[0]})`);
    }
    for (const m of content.matchAll(/(--[a-z0-9-]+)\s*:/gi)) {
      definedCssVars.add(m[1]);
    }
    for (const m of content.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) {
      if (!usedCssVars.has(m[1])) usedCssVars.set(m[1], rel);
    }
  }

  if (rel.endsWith('.html')) {
    for (const m of content.matchAll(/<[^>]*\bclass=["'][^"']*\bpath-draw\b[^"']*["'][^>]*>/gi)) {
      if (!/\bpathLength\s*=\s*["']100["']/i.test(m[0])) {
        pathLengthViolations.push(rel);
      }
    }
    if (/\btext-transform\s*=\s*["']/i.test(content)) {
      svgTextTransformViolations.push(rel);
    }
  }
}

const unresolvedVars = [...usedCssVars.entries()]
  .filter(([name]) => !definedCssVars.has(name))
  .map(([name, rel]) => `${name} (in ${rel})`);

check('Zero box-shadow or drop-shadow in library/', boxShadowViolations.length === 0, boxShadowViolations.join(', '));
check('Zero literal "Illustrative concept" in library/', illustrativeViolations.length === 0, illustrativeViolations.join(', '));
check('Zero translate3d or translateX code in library/', translateViolations.length === 0, translateViolations.join(', '));
check('Zero em-dashes in library/', emDashLibViolations.length === 0, emDashLibViolations.join(', '));
check('Zero mojibake (U+FFFD) in library/', mojibakeLibViolations.length === 0, mojibakeLibViolations.join(', '));
check('Zero external URLs in library/ HTML and CSS files', externalUrlViolations.length === 0, externalUrlViolations.join(', '));
check('All .path-draw elements in library/ define pathLength="100"', pathLengthViolations.length === 0, pathLengthViolations.join(', '));
check('Zero invalid text-transform SVG attributes in library/', svgTextTransformViolations.length === 0, svgTextTransformViolations.join(', '));
check('All var(--*) references in library/ resolve to defined tokens', unresolvedVars.length === 0, unresolvedVars.join(', '));

// Examples Verification
console.log('\n--- Checking Examples (examples/*.html) ---');
const examplesDir = join(root, 'examples');
if (existsSync(examplesDir)) {
  const exampleFiles = readdirSync(examplesDir).filter(f => f.endsWith('.html')).sort();
  check('examples/ contains expected example decks (>= 3)', exampleFiles.length >= 3);
  for (const ef of exampleFiles) {
    verifySingleDeck(join(examplesDir, ef), `examples/${ef}`, { requireSlides: true, requireTokens: true, requireEmbeddedFont: true });
  }
} else {
  check('examples/ directory exists', false);
}

// ── Summary ──────────────────────────────────────────────────────────────────
console.log(`\n──────────────────────────────`);
console.log(`Results: ${passed} passed, ${failed} failed.`);

if (failed > 0) {
  console.error(`\nFAIL - ${failed} check(s) did not pass.`);
  process.exit(1);
} else {
  console.log(`\nPASS - all checks passed.`);
}
