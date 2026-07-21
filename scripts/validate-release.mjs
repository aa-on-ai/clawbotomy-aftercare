import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveSiteOrigin } from '../src/lib/site.ts';
import { validateCheckedInManifest } from './validate-media-manifest.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const siteOrigin = resolveSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL, 'production');
const manifest = validateCheckedInManifest(projectRoot);

console.log(`Release inputs valid for ${siteOrigin.origin}: ${manifest.readyCount} media receipts.`);
