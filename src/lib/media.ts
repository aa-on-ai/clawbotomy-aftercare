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
  if (
    !entry.publicUrl
    || !entry.sourceSha256
    || !entry.byteSize
    || !entry.captionPublicUrl
    || !entry.captionPathname
    || !entry.captionSourceSha256
    || !entry.captionByteSize
  ) {
    return {
      status: 'missing',
      message: 'Media has not been uploaded yet.',
    };
  }

  return {
    status: 'ready',
    url: entry.publicUrl,
    pathname: entry.pathname,
    sourceSha256: entry.sourceSha256,
    byteSize: entry.byteSize,
    captionUrl: entry.captionPublicUrl,
    captionPathname: entry.captionPathname,
    captionSourceSha256: entry.captionSourceSha256,
    captionByteSize: entry.captionByteSize,
  };
}
