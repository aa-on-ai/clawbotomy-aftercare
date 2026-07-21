import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const fail = (message) => {
  throw new Error(`Invalid media manifest: ${message}`);
};

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

const validateBlobUrl = ({ key, label, publicUrl, pathname }) => {
  let url;
  try {
    url = new URL(publicUrl);
  } catch {
    fail(`${key} ${label} publicUrl must be an absolute URL`);
  }
  if (url.protocol !== 'https:') fail(`${key} ${label} publicUrl must use HTTPS`);
  if (!/^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/.test(url.hostname)) {
    fail(`${key} ${label} publicUrl must use a public Vercel Blob host`);
  }
  if (url.username || url.password) fail(`${key} ${label} publicUrl must not contain credentials`);
  if (url.pathname !== `/${pathname}` || url.search || url.hash) {
    fail(`${key} ${label} publicUrl must map exactly to pathname without query or fragment`);
  }
  return url.href;
};

export function validateManifest(manifest, artifacts) {
  if (!isRecord(manifest)) fail('root must be an object');
  if (manifest.schemaVersion !== 2) fail('schemaVersion must equal 2');
  if (!isRecord(manifest.entries)) fail('entries must be an object keyed by substance/model');
  if (!Array.isArray(artifacts)) fail('artifact catalog must be an array');

  const expectedKeys = artifacts.map(({ substanceSlug, modelSlug }) => `${substanceSlug}/${modelSlug}`);
  if (new Set(expectedKeys).size !== expectedKeys.length) fail('artifact catalog contains duplicate substance/model keys');

  const actualKeys = Object.keys(manifest.entries);
  const missing = expectedKeys.filter((key) => !actualKeys.includes(key));
  const extra = actualKeys.filter((key) => !expectedKeys.includes(key));
  if (missing.length) fail(`missing entries: ${missing.join(', ')}`);
  if (extra.length) fail(`unexpected entries: ${extra.join(', ')}`);

  const videoPathnames = new Set();
  const captionPathnames = new Set();
  const publicUrls = new Set();
  const sourceDigests = new Set();
  const captionDigests = new Set();
  let readyCount = 0;
  let placeholderCount = 0;

  for (const key of actualKeys) {
    const entry = manifest.entries[key];
    if (!isRecord(entry)) fail(`${key} must be an object`);

    const canonicalKey = `${entry.substanceSlug}/${entry.modelSlug}`;
    if (key !== canonicalKey) fail(`${key} does not match its substanceSlug/modelSlug fields`);
    if (typeof entry.pathname !== 'string') fail(`${key} pathname must be a string`);
    if (videoPathnames.has(entry.pathname)) fail(`duplicate pathname: ${entry.pathname}`);
    videoPathnames.add(entry.pathname);

    const integrity = [
      entry.sourceSha256,
      entry.byteSize,
      entry.publicUrl,
      entry.captionPathname,
      entry.captionSourceSha256,
      entry.captionByteSize,
      entry.captionPublicUrl,
    ];
    const nullCount = integrity.filter((value) => value === null).length;
    if (nullCount !== 0 && nullCount !== integrity.length) {
      fail(`${key} video and caption integrity fields must be all null or all populated`);
    }

    if (nullCount === integrity.length) {
      const expectedPlaceholderPath = `videos/${entry.modelSlug}/${entry.substanceSlug}.mp4`;
      if (entry.pathname !== expectedPlaceholderPath) {
        fail(`${key} placeholder pathname must equal ${expectedPlaceholderPath}`);
      }
      placeholderCount += 1;
      continue;
    }

    if (typeof entry.sourceSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(entry.sourceSha256)) {
      fail(`${key} sourceSha256 must be 64 lowercase hexadecimal characters`);
    }
    if (sourceDigests.has(entry.sourceSha256)) fail(`duplicate sourceSha256: ${entry.sourceSha256}`);
    sourceDigests.add(entry.sourceSha256);
    if (!Number.isSafeInteger(entry.byteSize) || entry.byteSize <= 0) {
      fail(`${key} byteSize must be a positive safe integer`);
    }
    if (typeof entry.publicUrl !== 'string') fail(`${key} publicUrl must be a string`);

    const escapedSlug = entry.substanceSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const escapedModel = entry.modelSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const videoPattern = new RegExp(`^lab/${escapedModel}/${escapedSlug}-([a-f0-9]{16})\\.mp4$`);
    const videoMatch = entry.pathname.match(videoPattern);
    if (!videoMatch) fail(`${key} ready pathname must be a content-addressed Blob path`);
    if (!entry.sourceSha256.startsWith(videoMatch[1])) fail(`${key} pathname digest prefix must match sourceSha256`);

    if (typeof entry.captionPathname !== 'string') fail(`${key} captionPathname must be a string`);
    if (captionPathnames.has(entry.captionPathname)) fail(`duplicate caption pathname: ${entry.captionPathname}`);
    captionPathnames.add(entry.captionPathname);
    if (typeof entry.captionSourceSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(entry.captionSourceSha256)) {
      fail(`${key} captionSourceSha256 must be 64 lowercase hexadecimal characters`);
    }
    if (captionDigests.has(entry.captionSourceSha256)) fail(`duplicate captionSourceSha256: ${entry.captionSourceSha256}`);
    captionDigests.add(entry.captionSourceSha256);
    if (!Number.isSafeInteger(entry.captionByteSize) || entry.captionByteSize <= 0) {
      fail(`${key} captionByteSize must be a positive safe integer`);
    }
    if (typeof entry.captionPublicUrl !== 'string') fail(`${key} captionPublicUrl must be a string`);

    const captionPattern = new RegExp(`^lab-captions/${escapedModel}/${escapedSlug}-([a-f0-9]{16})\\.vtt$`);
    const captionMatch = entry.captionPathname.match(captionPattern);
    if (!captionMatch) fail(`${key} captionPathname must be a content-addressed Blob path`);
    if (!entry.captionSourceSha256.startsWith(captionMatch[1])) {
      fail(`${key} caption pathname digest prefix must match captionSourceSha256`);
    }

    const videoUrl = validateBlobUrl({ key, label: 'video', publicUrl: entry.publicUrl, pathname: entry.pathname });
    const captionUrl = validateBlobUrl({ key, label: 'caption', publicUrl: entry.captionPublicUrl, pathname: entry.captionPathname });
    if (publicUrls.has(videoUrl)) fail(`duplicate public URL: ${videoUrl}`);
    publicUrls.add(videoUrl);
    if (publicUrls.has(captionUrl)) fail(`duplicate public URL: ${captionUrl}`);
    publicUrls.add(captionUrl);
    readyCount += 1;
  }

  return { entryCount: actualKeys.length, readyCount, placeholderCount };
}

const isDirectRun = process.argv[1]
  && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const manifest = JSON.parse(readFileSync(path.join(projectRoot, 'src/data/media-manifest.json'), 'utf8'));
  const artifacts = JSON.parse(readFileSync(path.join(projectRoot, 'src/data/artifacts.json'), 'utf8'));
  const result = validateManifest(manifest, artifacts);
  if (result.readyCount !== result.entryCount || result.placeholderCount !== 0) {
    fail('checked-in manifest must contain only ready media entries');
  }
  console.log(`Media manifest valid: ${result.entryCount} entries, ${result.readyCount} ready, ${result.placeholderCount} placeholders.`);
}
