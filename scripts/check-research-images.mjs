import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
if (!process.argv.includes('--materialized')) {
  execFileSync(process.execPath, ['scripts/apply-curated-research-images.mjs'], { stdio: 'inherit' });
}
const articleDir = path.join(root, 'src/data/articles');
const manifestPath = path.join(root, 'src/data/research-image-manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const failures = [];

const imageToFile = (src) => path.join(root, 'public', src.replace(/^\//, ''));
const parseFrontmatter = (text) => {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = match?.[1] ?? '';
  const get = (key) => {
    const value = fm.match(new RegExp('^' + key + ':[ \\t]*([^\\r\\n]*)', 'm'))?.[1]?.trim();
    if (value === undefined) return undefined;
    const quoted = value.match(/^(['"])(.*)\1(?:[ \t]+#.*)?$/);
    return quoted ? quoted[2] : value.replace(/(?:^|[ \t]+)#.*$/, '').trim();
  };
  return {
    title: get('title') ?? '',
    series: get('series'),
    draft: /^draft:[ \t]*true[ \t]*(?:#.*)?$/im.test(fm),
    heroImage: get('heroImage'),
    heroAlt: get('heroAlt'),
    ogImage: get('ogImage')
  };
};

const readFrontmatter = (file) => parseFrontmatter(fs.readFileSync(file, 'utf8'));

const validateLocalAsset = (articleId, src, label) => {
  if (!src.startsWith('/')) {
    failures.push(`${articleId}: ${label} must use a local /public asset path`);
    return;
  }
  const file = imageToFile(src);
  if (!fs.existsSync(file)) failures.push(`${articleId}: missing asset ${src}`);
};

for (const [articleId, visual] of Object.entries(manifest)) {
  const images = [visual?.hero, ...(visual?.supporting ?? [])].filter(Boolean);
  if (!visual?.hero?.src) failures.push(`${articleId}: hero image is missing`);
  if ((visual?.supporting ?? []).length < 2) failures.push(`${articleId}: at least 2 supporting images are required`);
  if (images.length < 3) failures.push(`${articleId}: minimum 3 research images are required`);

  const seen = new Set();
  for (const image of images) {
    if (!image?.src || !image?.alt) {
      failures.push(`${articleId}: every image requires src and alt`);
      continue;
    }
    if (seen.has(image.src)) failures.push(`${articleId}: duplicate image path ${image.src}`);
    seen.add(image.src);
    validateLocalAsset(articleId, image.src, 'research image');
  }
}

let publishedArticleCount = 0;
let publishedResearchCount = 0;
const markdownFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const file = path.join(dir, entry.name);
  return entry.isDirectory() ? markdownFiles(file) : (entry.isFile() && file.endsWith('.md') ? [file] : []);
});
for (const file of markdownFiles(articleDir).sort()) {
  const { title, series, draft, heroImage, heroAlt } = readFrontmatter(file);
  const articleId = path.relative(articleDir, file).split(path.sep).join('/').slice(0, -3);
  if (draft) continue;

  publishedArticleCount += 1;
  const visual = manifest[articleId];
  const effectiveHero = visual?.hero?.src ?? heroImage;
  const effectiveAlt = visual?.hero?.alt ?? heroAlt;

  if (!effectiveHero) {
    failures.push(`${articleId}: every published article requires a Hero image`);
  } else {
    if (!effectiveAlt) failures.push(`${articleId}: every published article Hero requires alt text`);
    validateLocalAsset(articleId, effectiveHero, 'Hero image');
  }

  if (!series) continue;
  publishedResearchCount += 1;

  if (!visual) {
    failures.push(`${articleId}: every published series research article must be registered in research-image-manifest.json`);
    continue;
  }

  const supportingCount = visual.supporting?.length ?? 0;
  const isCompare = /compare|value-chain|-vs-/i.test(articleId) || /비교|밸류체인/.test(title);
  if (!isCompare && supportingCount !== 2) {
    failures.push(`${articleId}: standard research requires exactly 2 supporting visuals`);
  }
  if (isCompare && (supportingCount < 2 || supportingCount > 3)) {
    failures.push(`${articleId}: compare/value-chain research requires 2 or 3 supporting visuals`);
  }
}

// New publications must have article-specific imagery. Existing published pages
// are not retroactively blocked just because a legacy cover is still in use.
// Fixed pre-policy baseline: later pushes and manual redeployments must not
// forget a post-cutover article just because this particular commit is unrelated.
const publicationCutover = '568f3b95a165b408ebce1d7fb6b2f8adb7ff4bad';
const baseSha = process.env.RESEARCH_IMAGE_BASE_SHA
  ?? (process.env.GITHUB_ACTIONS === 'true' ? publicationCutover : undefined);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const knownFallback = /(?:^|[-_/])(?:default|fallback|placeholder|generic)(?:[-_.\/]|$)/i;
let newPublications = 0;

function validatePublicationAsset(articleId, src, role) {
  const localImage = /^\/images\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:webp|png|jpe?g|svg)$/i;
  if (!localImage.test(src ?? '')) {
    failures.push(articleId + ': ' + role + ' must point to a local image under /images/');
    return;
  }
  if (knownFallback.test(src)) {
    failures.push(articleId + ': ' + role + ' cannot use a shared fallback: ' + src);
    return;
  }
  const file = imageToFile(src);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile() || fs.statSync(file).size === 0) {
    failures.push(articleId + ': ' + role + ' asset missing or empty: ' + src);
  }
}

if (baseSha || process.env.GITHUB_ACTIONS === 'true') {
  try {
    if (!/^[a-f0-9]{40}$/i.test(baseSha ?? '') || /^0+$/.test(baseSha)) {
      throw new Error('expected a valid RESEARCH_IMAGE_BASE_SHA for the publication range');
    }
    git('merge-base', '--is-ancestor', baseSha, 'HEAD');
    // Compare the checked-out change to the fixed publication baseline.
    const before = new Set(git('ls-tree', '-r', '--name-only', '-z', baseSha, '--', 'src/data/articles').split('\0'));
    const changed = git('diff', '--no-renames', '--diff-filter=AM', '--name-only', '-z', baseSha, 'HEAD', '--', 'src/data/articles')
      .split('\0').filter((file) => file.endsWith('.md'));
    for (const rel of changed) {
      const { draft, heroImage, heroAlt, ogImage } = readFrontmatter(path.join(root, rel));
      if (draft || (before.has(rel) && !parseFrontmatter(git('show', baseSha + ':' + rel)).draft)) continue;
      newPublications += 1;
      const articleId = rel.slice('src/data/articles/'.length, -3);
      const hero = manifest[articleId]?.hero;
      const effectiveHero = hero?.src ?? heroImage;
      const effectiveAlt = hero?.alt ?? heroAlt;
      validatePublicationAsset(articleId, effectiveHero, 'Hero');
      if (!effectiveAlt?.trim()) failures.push(articleId + ': new publication requires meaningful Hero alt text');
      validatePublicationAsset(articleId, ogImage ?? effectiveHero, 'OG');
    }
  } catch (error) {
    failures.push('Publication range validation failed: ' + error.message);
  }
}

if (failures.length) {
  console.error('\nResearch Image Gate FAILED\n');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Research Image Gate PASS: ${publishedArticleCount} published articles have Hero assets; ${publishedResearchCount} series research articles have full visual sets; ${newPublications} new publications checked for dedicated Hero and OG.`);
