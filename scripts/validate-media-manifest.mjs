import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { validateMediaManifest } from '../src/lib/media-manifest.ts';

export { validateMediaManifest, validateMediaManifest as validateManifest } from '../src/lib/media-manifest.ts';

const fail = (message) => {
  throw new Error(`Invalid media manifest: ${message}`);
};

export function validateCheckedInManifest(projectRoot) {
  const manifest = JSON.parse(readFileSync(path.join(projectRoot, 'src/data/media-manifest.json'), 'utf8'));
  const artifacts = JSON.parse(readFileSync(path.join(projectRoot, 'src/data/artifacts.json'), 'utf8'));
  const result = validateMediaManifest(manifest, artifacts);
  if (result.readyCount !== result.entryCount || result.placeholderCount !== 0) {
    fail('checked-in manifest must contain only ready media entries');
  }
  return result;
}

const isDirectRun = process.argv[1]
  && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const result = validateCheckedInManifest(projectRoot);
  console.log(`Media manifest valid: ${result.entryCount} entries, ${result.readyCount} ready, ${result.placeholderCount} placeholders.`);
}
