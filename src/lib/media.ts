import { validateMediaManifestEntry, type MediaManifestEntry } from './media-manifest.ts';

export type { MediaManifestEntry } from './media-manifest.ts';

export type MediaState =
  | { status: 'missing'; message: 'Media has not been uploaded yet.' }
  | {
      status: 'ready';
      url: string;
      pathname: string;
      sourceSha256: string;
      byteSize: number;
      captionUrl: string;
      captionPathname: string;
      captionSourceSha256: string;
      captionByteSize: number;
    };

export function resolveMedia(entry: MediaManifestEntry): MediaState {
  const validation = validateMediaManifestEntry(entry, `${entry.substanceSlug}/${entry.modelSlug}`);
  if (validation.status === 'placeholder') {
    return {
      status: 'missing',
      message: 'Media has not been uploaded yet.',
    };
  }

  const ready = validation.entry;
  return {
    status: 'ready',
    url: ready.publicUrl,
    pathname: ready.pathname,
    sourceSha256: ready.sourceSha256,
    byteSize: ready.byteSize,
    captionUrl: ready.captionPublicUrl,
    captionPathname: ready.captionPathname,
    captionSourceSha256: ready.captionSourceSha256,
    captionByteSize: ready.captionByteSize,
  };
}
