export type MediaManifestEntry = {
  substanceSlug: string;
  modelSlug: string;
  pathname: string;
  sourceSha256: string | null;
  byteSize: number | null;
  publicUrl: string | null;
  captionPathname: string | null;
  captionSourceSha256: string | null;
  captionByteSize: number | null;
  captionPublicUrl: string | null;
};

export type ReadyMediaManifestEntry = MediaManifestEntry & {
  sourceSha256: string;
  byteSize: number;
  publicUrl: string;
  captionPathname: string;
  captionSourceSha256: string;
  captionByteSize: number;
  captionPublicUrl: string;
};

export type MediaManifest = {
  schemaVersion: 2;
  entries: Record<string, MediaManifestEntry>;
};

type ArtifactKey = { substanceSlug: string; modelSlug: string };

export type ManifestValidationResult = {
  manifest: MediaManifest;
  entryCount: number;
  readyCount: number;
  placeholderCount: number;
};

const fail = (message: string): never => {
  throw new Error(`Invalid media manifest: ${message}`);
};

const isRecord = (value: unknown): value is Record<string, unknown> => (
  value !== null && typeof value === 'object' && !Array.isArray(value)
);

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function validateBlobUrl(key: string, label: string, publicUrl: string, pathname: string): string {
  let url: URL;
  try {
    url = new URL(publicUrl);
  } catch {
    return fail(`${key} ${label} publicUrl must be an absolute URL`);
  }
  if (url.protocol !== 'https:') fail(`${key} ${label} publicUrl must use HTTPS`);
  if (!/^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/.test(url.hostname)) {
    fail(`${key} ${label} publicUrl must use a public Vercel Blob host`);
  }
  if (url.username || url.password) fail(`${key} ${label} publicUrl must not contain credentials`);
  const authority = publicUrl.slice(publicUrl.indexOf('//') + 2).split('/')[0];
  if (url.port || /:\d+$/.test(authority)) fail(`${key} ${label} publicUrl must not specify a port`);
  if (url.pathname !== `/${pathname}` || url.search || url.hash) {
    fail(`${key} ${label} publicUrl must map exactly to pathname without query or fragment`);
  }
  return url.href;
}

export function validateMediaManifestEntry(
  value: unknown,
  key: string,
): { status: 'placeholder' } | { status: 'ready'; entry: ReadyMediaManifestEntry } {
  if (!isRecord(value)) fail(`${key} must be an object`);
  const entry = value as Partial<MediaManifestEntry>;
  if (typeof entry.substanceSlug !== 'string' || !/^[a-z0-9-]+$/.test(entry.substanceSlug)) {
    fail(`${key} substanceSlug must be a lowercase slug`);
  }
  if (typeof entry.modelSlug !== 'string' || !/^[a-z0-9-]+$/.test(entry.modelSlug)) {
    fail(`${key} modelSlug must be a lowercase slug`);
  }
  if (key !== `${entry.substanceSlug}/${entry.modelSlug}`) {
    fail(`${key} does not match its substanceSlug/modelSlug fields`);
  }
  if (typeof entry.pathname !== 'string' || entry.pathname.length === 0) fail(`${key} pathname must be a string`);

  const integrity = [
    entry.sourceSha256,
    entry.byteSize,
    entry.publicUrl,
    entry.captionPathname,
    entry.captionSourceSha256,
    entry.captionByteSize,
    entry.captionPublicUrl,
  ];
  const nullCount = integrity.filter((item) => item === null).length;
  if (nullCount !== 0 && nullCount !== integrity.length) {
    fail(`${key} video and caption integrity fields must be all null or all populated`);
  }
  if (nullCount === integrity.length) {
    const expectedPath = `videos/${entry.modelSlug}/${entry.substanceSlug}.mp4`;
    if (entry.pathname !== expectedPath) fail(`${key} placeholder pathname must equal ${expectedPath}`);
    return { status: 'placeholder' };
  }

  if (typeof entry.sourceSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(entry.sourceSha256)) {
    fail(`${key} sourceSha256 must be 64 lowercase hexadecimal characters`);
  }
  if (!Number.isSafeInteger(entry.byteSize) || Number(entry.byteSize) <= 0) {
    fail(`${key} byteSize must be a positive safe integer`);
  }
  if (typeof entry.publicUrl !== 'string') fail(`${key} publicUrl must be a string`);
  if (typeof entry.captionPathname !== 'string') fail(`${key} captionPathname must be a string`);
  if (typeof entry.captionSourceSha256 !== 'string' || !/^[a-f0-9]{64}$/.test(entry.captionSourceSha256)) {
    fail(`${key} captionSourceSha256 must be 64 lowercase hexadecimal characters`);
  }
  if (!Number.isSafeInteger(entry.captionByteSize) || Number(entry.captionByteSize) <= 0) {
    fail(`${key} captionByteSize must be a positive safe integer`);
  }
  if (typeof entry.captionPublicUrl !== 'string') fail(`${key} captionPublicUrl must be a string`);

  const ready = entry as ReadyMediaManifestEntry;
  const escapedSubstance = escapeRegExp(ready.substanceSlug);
  const escapedModel = escapeRegExp(ready.modelSlug);
  const videoMatch = ready.pathname.match(new RegExp(`^lab/${escapedModel}/${escapedSubstance}-([a-f0-9]{16})\\.mp4$`));
  if (!videoMatch) return fail(`${key} ready pathname must be a content-addressed Blob path`);
  if (!ready.sourceSha256.startsWith(videoMatch[1])) fail(`${key} pathname digest prefix must match sourceSha256`);
  const captionMatch = ready.captionPathname.match(
    new RegExp(`^lab-captions/${escapedModel}/${escapedSubstance}-([a-f0-9]{16})\\.vtt$`),
  );
  if (!captionMatch) return fail(`${key} captionPathname must be a content-addressed Blob path`);
  if (!ready.captionSourceSha256.startsWith(captionMatch[1])) {
    fail(`${key} caption pathname digest prefix must match captionSourceSha256`);
  }
  validateBlobUrl(key, 'video', ready.publicUrl, ready.pathname);
  validateBlobUrl(key, 'caption', ready.captionPublicUrl, ready.captionPathname);
  return { status: 'ready', entry: ready };
}

export function validateMediaManifest(manifestValue: unknown, artifactsValue: unknown): ManifestValidationResult {
  if (!isRecord(manifestValue)) fail('root must be an object');
  const manifestRecord = manifestValue as Record<string, unknown>;
  if (manifestRecord.schemaVersion !== 2) fail('schemaVersion must equal 2');
  if (!isRecord(manifestRecord.entries)) fail('entries must be an object keyed by substance/model');
  if (!Array.isArray(artifactsValue)) fail('artifact catalog must be an array');

  const artifacts = artifactsValue as ArtifactKey[];
  const expectedKeys = artifacts.map(({ substanceSlug, modelSlug }) => `${substanceSlug}/${modelSlug}`);
  if (new Set(expectedKeys).size !== expectedKeys.length) fail('artifact catalog contains duplicate substance/model keys');
  const entries = manifestRecord.entries as Record<string, unknown>;
  const actualKeys = Object.keys(entries);
  const missing = expectedKeys.filter((key) => !actualKeys.includes(key));
  const extra = actualKeys.filter((key) => !expectedKeys.includes(key));
  if (missing.length) fail(`missing entries: ${missing.join(', ')}`);
  if (extra.length) fail(`unexpected entries: ${extra.join(', ')}`);

  const videoPathnames = new Set<string>();
  const captionPathnames = new Set<string>();
  const publicUrls = new Set<string>();
  const sourceDigests = new Set<string>();
  const captionDigests = new Set<string>();
  let readyCount = 0;
  let placeholderCount = 0;

  for (const key of actualKeys) {
    const validation = validateMediaManifestEntry(entries[key], key);
    const entry = entries[key] as MediaManifestEntry;
    if (videoPathnames.has(entry.pathname)) fail(`duplicate pathname: ${entry.pathname}`);
    videoPathnames.add(entry.pathname);
    if (validation.status === 'placeholder') {
      placeholderCount += 1;
      continue;
    }
    const ready = validation.entry;
    if (captionPathnames.has(ready.captionPathname)) fail(`duplicate caption pathname: ${ready.captionPathname}`);
    if (publicUrls.has(ready.publicUrl)) fail(`duplicate public URL: ${ready.publicUrl}`);
    if (publicUrls.has(ready.captionPublicUrl)) fail(`duplicate public URL: ${ready.captionPublicUrl}`);
    if (sourceDigests.has(ready.sourceSha256)) fail(`duplicate sourceSha256: ${ready.sourceSha256}`);
    if (captionDigests.has(ready.captionSourceSha256)) fail(`duplicate captionSourceSha256: ${ready.captionSourceSha256}`);
    captionPathnames.add(ready.captionPathname);
    publicUrls.add(ready.publicUrl);
    publicUrls.add(ready.captionPublicUrl);
    sourceDigests.add(ready.sourceSha256);
    captionDigests.add(ready.captionSourceSha256);
    readyCount += 1;
  }

  return {
    manifest: manifestValue as MediaManifest,
    entryCount: actualKeys.length,
    readyCount,
    placeholderCount,
  };
}
