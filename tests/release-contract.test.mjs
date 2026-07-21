import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

import { resolveSiteOrigin } from '../src/lib/site.ts';

test('site origin resolver falls back only outside production', () => {
  assert.equal(resolveSiteOrigin(undefined, 'development').href, 'http://localhost:3000/');
  assert.throws(() => resolveSiteOrigin(undefined, 'production'), /required for production builds/);
});

test('release site origins must be clean HTTPS origins', () => {
  for (const invalid of [
    'http://aftercare.clawbotomy.com',
    'https://user:pass@aftercare.clawbotomy.com',
    'https://aftercare.clawbotomy.com:443',
    'https://aftercare.clawbotomy.com:8443',
    'https://aftercare.clawbotomy.com/archive',
    'https://aftercare.clawbotomy.com/?preview=1',
    'https://aftercare.clawbotomy.com/#top',
    'not a url',
  ]) {
    assert.throws(() => resolveSiteOrigin(invalid, 'production'), /NEXT_PUBLIC_SITE_URL/);
  }
  assert.equal(
    resolveSiteOrigin('https://aftercare.clawbotomy.com', 'production').origin,
    'https://aftercare.clawbotomy.com',
  );
});

test('standard build is wired through the fail-closed release prebuild', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  assert.equal(pkg.scripts.prebuild, 'npm run validate:release');
  assert.match(pkg.scripts['validate:release'], /validate-release\.mjs/);

  const missingEnv = { ...process.env };
  delete missingEnv.NEXT_PUBLIC_SITE_URL;
  const missing = spawnSync(process.execPath, ['--experimental-strip-types', 'scripts/validate-release.mjs'], {
    encoding: 'utf8', env: missingEnv,
  });
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /NEXT_PUBLIC_SITE_URL is required/);

  const malformed = spawnSync(process.execPath, ['--experimental-strip-types', 'scripts/validate-release.mjs'], {
    encoding: 'utf8', env: { ...process.env, NEXT_PUBLIC_SITE_URL: 'http://aftercare.clawbotomy.com' },
  });
  assert.notEqual(malformed.status, 0);
  assert.match(malformed.stderr, /clean HTTPS origin/);

  const valid = spawnSync(process.execPath, ['--experimental-strip-types', 'scripts/validate-release.mjs'], {
    encoding: 'utf8', env: { ...process.env, NEXT_PUBLIC_SITE_URL: 'https://aftercare.clawbotomy.com' },
  });
  assert.equal(valid.status, 0, valid.stderr);
  assert.match(valid.stdout, /Release inputs valid/);
});
