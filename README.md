# Clawbotomy Aftercare

A standalone Next.js 15 archive for 67 recovered audiovisual artifacts across 17 unusual prompt lenses.

The public framing is intentionally narrow: this is a playful archive, not evidence. It presents creative artifacts and their source notes. It does not present findings, scores, model rankings, trust claims, or permission decisions. First-person artifact prose is a literary device, not a claim of model experience or sentience.

## Archive shape

- 17 static substance routes
- 67 artifact records
- 67 ready remote video and caption pairs
- 4 source model labels, with one honest gap
- 361,165,831 video bytes plus 25,133 caption bytes represented in the integrity manifest

There is no Sonnet artifact for `consensus-break`. The archive renders the three recovered artifacts and names the gap instead of synthesizing a replacement.

## Source provenance

The archive was recovered from the original [Clawbotomy repository](https://github.com/aa-on-ai/clawbotomy) at commit `252c9e5`. The complete pre-cleanup source, including the retired Lab implementation and original media files, remains preserved under the immutable archive tag [`archive/pre-focus-cleanup-2026-07-21`](https://github.com/aa-on-ai/clawbotomy/tree/archive/pre-focus-cleanup-2026-07-21).

The checked-in JSON is the public archive projection of that source. Video and caption bytes were migrated separately to content-addressed Blob objects, then bound back to each artifact through the integrity receipts below. No synthetic replacement was added for missing source material.

## Blob boundary

Video binaries and generated caption tracks are not stored in this repository and must not be added under `public/` or any other tracked path. Playback crosses a single explicit boundary:

1. `src/data/artifacts.json` holds the recovered prose and creative metadata.
2. `src/data/media-manifest.json` maps each `<substanceSlug>/<modelSlug>` key to content-addressed video and WebVTT objects in Vercel Blob.
3. `src/lib/media.ts` resolves a manifest record into either a ready player state or an honest missing-media state.
4. The browser streams video and its English caption track directly from the paired public Blob URLs.

The app has no upload code and needs no Blob write token at runtime. Publishing or replacing media is a separate operation outside this repository transaction.

## Integrity manifest

Every ready record in `src/data/media-manifest.json` contains:

- `pathname`: the unique `lab/<model>/<substance>-<sha-prefix>.mp4` Blob pathname
- `sourceSha256`: a 64-character lowercase SHA-256 digest of the source object
- `byteSize`: a positive integer
- `publicUrl`: a unique HTTPS URL on a public Vercel Blob host that maps exactly to `pathname`
- `captionPathname`: the unique `lab-captions/<model>/<substance>-<sha-prefix>.vtt` Blob pathname
- `captionSourceSha256`: the source caption SHA-256 digest
- `captionByteSize`: the source caption byte count
- `captionPublicUrl`: the matching public WebVTT Blob URL

Run the validator with:

```sh
npm run validate:media
```

The validator requires the checked-in manifest to contain 67 complete video-caption pairs and zero placeholders. Unit tests retain a synthetic placeholder fixture so the missing-media branch remains honest and testable without weakening the production manifest contract.

## Local setup

Requirements:

- Node.js 22.6.0 or newer (required for native TypeScript stripping in release validators)
- npm

```sh
npm install
npm run dev
```

Open `http://localhost:3000`.

Run the full local release gate with:

```sh
NEXT_PUBLIC_SITE_URL=https://aftercare.clawbotomy.com npm run verify
```

Individual gates are also available:

```sh
npm run validate:media
npm test
npm run lint
npm run typecheck
NEXT_PUBLIC_SITE_URL=https://aftercare.clawbotomy.com npm run build
```

## Deployment contract

A valid deployment must satisfy all of the following:

1. Use Node.js 22.6.0 or newer.
2. Install from the committed `package-lock.json` with `npm ci`.
3. Set `NEXT_PUBLIC_SITE_URL` to the final clean HTTPS origin before `npm run build`. Credentials, ports, paths beyond `/`, queries, and fragments are rejected. Development and tests may fall back to `http://localhost:3000`; production builds never do.
4. Run `npm run verify` before release. Standard `npm run build` invokes `prebuild`, which fails closed on a missing or malformed site origin, malformed manifest, any placeholder, or an incomplete media receipt.
5. Serve the generated Next.js standalone output or deploy the project through a Next.js-compatible platform.
6. Preserve public access to the exact Blob URLs in `src/data/media-manifest.json`.
7. Do not inject an upload token into the browser. Runtime playback is read-only.
8. Do not deploy if any manifest URL, pathname, digest, byte size, or artifact key changes without a new integrity receipt and a green validation run.

This repository does not create, link, or configure a hosting project. Deployment remains an explicit external action.

## Accessibility and motion

The interface uses semantic headings, a skip link, keyboard-operable tabs, visible focus rings, 44px or larger primary targets, wrapped responsive layouts, and reduced-motion overrides. The app does not rely on animation to communicate state.
