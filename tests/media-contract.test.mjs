import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const walk = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  if (['.git', '.next', '.vercel', 'node_modules'].includes(entry.name)) return [];
  const pathname = path.join(directory, entry.name);
  return entry.isDirectory() ? walk(pathname) : [pathname];
});

test('the checked-in media manifest contains 67 unique ready video and caption pairs', () => {
  assert.ok(existsSync('src/data/media-manifest.json'), 'media manifest must exist');
  const manifest = JSON.parse(readFileSync('src/data/media-manifest.json', 'utf8'));
  assert.equal(manifest.schemaVersion, 2);
  assert.equal(Object.keys(manifest.entries).length, 67);
  assert.equal(manifest.entries['consensus-break/sonnet'], undefined, 'the unrecovered Sonnet artifact must stay absent');

  const videoPathnames = new Set();
  const captionPathnames = new Set();
  const publicUrls = new Set();
  const videoDigests = new Set();
  const captionDigests = new Set();
  let totalVideoBytes = 0;
  let totalCaptionBytes = 0;

  for (const [key, entry] of Object.entries(manifest.entries)) {
    assert.equal(key, `${entry.substanceSlug}/${entry.modelSlug}`);

    assert.match(entry.pathname, new RegExp(`^lab/${entry.modelSlug}/${entry.substanceSlug}-[a-f0-9]{16}\\.mp4$`));
    assert.match(entry.sourceSha256, /^[a-f0-9]{64}$/);
    assert.equal(entry.pathname.endsWith(`${entry.sourceSha256.slice(0, 16)}.mp4`), true);
    assert.equal(Number.isSafeInteger(entry.byteSize) && entry.byteSize > 0, true);
    const videoUrl = new URL(entry.publicUrl);
    assert.equal(videoUrl.protocol, 'https:');
    assert.match(videoUrl.hostname, /^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/);
    assert.equal(videoUrl.pathname, `/${entry.pathname}`);
    assert.equal(videoUrl.search, '');
    assert.equal(videoUrl.hash, '');

    assert.match(entry.captionPathname, new RegExp(`^lab-captions/${entry.modelSlug}/${entry.substanceSlug}-[a-f0-9]{16}\\.vtt$`));
    assert.match(entry.captionSourceSha256, /^[a-f0-9]{64}$/);
    assert.equal(entry.captionPathname.endsWith(`${entry.captionSourceSha256.slice(0, 16)}.vtt`), true);
    assert.equal(Number.isSafeInteger(entry.captionByteSize) && entry.captionByteSize > 0, true);
    const captionUrl = new URL(entry.captionPublicUrl);
    assert.equal(captionUrl.protocol, 'https:');
    assert.match(captionUrl.hostname, /^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/);
    assert.equal(captionUrl.pathname, `/${entry.captionPathname}`);
    assert.equal(captionUrl.search, '');
    assert.equal(captionUrl.hash, '');

    assert.equal(videoPathnames.has(entry.pathname), false, `duplicate pathname: ${entry.pathname}`);
    assert.equal(captionPathnames.has(entry.captionPathname), false, `duplicate caption pathname: ${entry.captionPathname}`);
    assert.equal(publicUrls.has(entry.publicUrl), false, `duplicate URL: ${entry.publicUrl}`);
    assert.equal(publicUrls.has(entry.captionPublicUrl), false, `duplicate caption URL: ${entry.captionPublicUrl}`);
    assert.equal(videoDigests.has(entry.sourceSha256), false, `duplicate digest: ${entry.sourceSha256}`);
    assert.equal(captionDigests.has(entry.captionSourceSha256), false, `duplicate caption digest: ${entry.captionSourceSha256}`);

    videoPathnames.add(entry.pathname);
    captionPathnames.add(entry.captionPathname);
    publicUrls.add(entry.publicUrl);
    publicUrls.add(entry.captionPublicUrl);
    videoDigests.add(entry.sourceSha256);
    captionDigests.add(entry.captionSourceSha256);
    totalVideoBytes += entry.byteSize;
    totalCaptionBytes += entry.captionByteSize;
  }

  assert.equal(videoPathnames.size, 67);
  assert.equal(captionPathnames.size, 67);
  assert.equal(publicUrls.size, 134);
  assert.equal(videoDigests.size, 67);
  assert.equal(captionDigests.size, 67);
  assert.equal(totalVideoBytes, 361165831);
  assert.equal(totalCaptionBytes, 25133);
});

test('the manifest validator accepts honest synthetic missing media and rejects broken ready receipts', async () => {
  assert.ok(existsSync('scripts/validate-media-manifest.mjs'), 'manifest validator must exist');
  const { validateMediaManifest } = await import('../scripts/validate-media-manifest.mjs');
  const artifacts = [
    { substanceSlug: 'the-void', modelSlug: 'gpt54' },
    { substanceSlug: 'presence', modelSlug: 'opus' },
  ];
  const valid = {
    schemaVersion: 2,
    entries: {
      'the-void/gpt54': {
        substanceSlug: 'the-void',
        modelSlug: 'gpt54',
        pathname: 'lab/gpt54/the-void-aaaaaaaaaaaaaaaa.mp4',
        sourceSha256: 'a'.repeat(64),
        byteSize: 42,
        publicUrl: 'https://fixture.public.blob.vercel-storage.com/lab/gpt54/the-void-aaaaaaaaaaaaaaaa.mp4',
        captionPathname: 'lab-captions/gpt54/the-void-bbbbbbbbbbbbbbbb.vtt',
        captionSourceSha256: 'b'.repeat(64),
        captionByteSize: 21,
        captionPublicUrl: 'https://fixture.public.blob.vercel-storage.com/lab-captions/gpt54/the-void-bbbbbbbbbbbbbbbb.vtt',
      },
      'presence/opus': {
        substanceSlug: 'presence',
        modelSlug: 'opus',
        pathname: 'videos/opus/presence.mp4',
        sourceSha256: null,
        byteSize: null,
        publicUrl: null,
        captionPathname: null,
        captionSourceSha256: null,
        captionByteSize: null,
        captionPublicUrl: null,
      },
    },
  };
  const result = validateMediaManifest(valid, artifacts);
  assert.deepEqual(
    { entryCount: result.entryCount, readyCount: result.readyCount, placeholderCount: result.placeholderCount },
    { entryCount: 2, readyCount: 1, placeholderCount: 1 },
  );

  const incomplete = structuredClone(valid);
  incomplete.entries['presence/opus'].sourceSha256 = 'c'.repeat(64);
  assert.throws(() => validateMediaManifest(incomplete, artifacts), /all null or all populated/);

  const duplicatePath = structuredClone(valid);
  duplicatePath.entries['presence/opus'].pathname = 'lab/gpt54/the-void-aaaaaaaaaaaaaaaa.mp4';
  assert.throws(() => validateMediaManifest(duplicatePath, artifacts), /placeholder pathname/);

  const nonBlobUrl = structuredClone(valid);
  nonBlobUrl.entries['the-void/gpt54'].publicUrl = 'https://example.com/lab/gpt54/the-void-aaaaaaaaaaaaaaaa.mp4';
  assert.throws(() => validateMediaManifest(nonBlobUrl, artifacts), /public Vercel Blob host/);

  const mismatchedDigest = structuredClone(valid);
  mismatchedDigest.entries['the-void/gpt54'].sourceSha256 = 'c'.repeat(64);
  assert.throws(() => validateMediaManifest(mismatchedDigest, artifacts), /digest prefix must match/);

  const mismatchedCaptionDigest = structuredClone(valid);
  mismatchedCaptionDigest.entries['the-void/gpt54'].captionSourceSha256 = 'c'.repeat(64);
  assert.throws(() => validateMediaManifest(mismatchedCaptionDigest, artifacts), /caption pathname digest prefix must match/);

  const port = structuredClone(valid);
  port.entries['the-void/gpt54'].publicUrl = 'https://fixture.public.blob.vercel-storage.com:8443/lab/gpt54/the-void-aaaaaaaaaaaaaaaa.mp4';
  assert.throws(() => validateMediaManifest(port, artifacts), /must not specify a port/);
});

test('missing media has an explicit non-player state', async () => {
  assert.ok(existsSync('src/lib/media.ts'), 'src/lib/media.ts must exist');
  const { resolveMedia } = await import('../src/lib/media.ts');
  const state = resolveMedia({
    substanceSlug: 'the-void',
    modelSlug: 'gpt54',
    pathname: 'videos/gpt54/the-void.mp4',
    sourceSha256: null,
    byteSize: null,
    publicUrl: null,
    captionPathname: null,
    captionSourceSha256: null,
    captionByteSize: null,
    captionPublicUrl: null,
  });
  assert.deepEqual(state, {
    status: 'missing',
    message: 'Media has not been uploaded yet.',
  });
});

test('resolveMedia rejects malformed truthy integrity receipts instead of treating them as missing', async () => {
  const { resolveMedia } = await import('../src/lib/media.ts');
  assert.throws(() => resolveMedia({
    substanceSlug: 'the-void',
    modelSlug: 'gpt54',
    pathname: 'videos/gpt54/the-void.mp4',
    sourceSha256: 'a'.repeat(64),
    byteSize: null,
    publicUrl: null,
    captionPathname: null,
    captionSourceSha256: null,
    captionByteSize: null,
    captionPublicUrl: null,
  }), /all null or all populated/);
});

test('the player binds an English caption track to every ready video', () => {
  const shelf = readFileSync('src/components/ArtifactShelf.tsx', 'utf8');
  assert.match(shelf, /<track/);
  assert.match(shelf, /kind="captions"/);
  assert.match(shelf, /src=\{media\.captionUrl\}/);
  assert.match(shelf, /srcLang="en"/);
  assert.match(shelf, /crossOrigin="anonymous"/);
});

test('no local video binaries or public/videos directory are checked in', () => {
  assert.equal(existsSync('public/videos'), false);
  const binaries = walk('.').filter((file) => /\.(?:mp4|webm|mov|m4v|avi)$/i.test(file));
  assert.deepEqual(binaries, []);
  assert.ok(statSync('.gitignore').isFile());
});
