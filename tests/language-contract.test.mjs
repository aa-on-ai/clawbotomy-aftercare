import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const publicFiles = [
  'src/app/layout.tsx',
  'src/app/page.tsx',
  'src/app/[substance]/page.tsx',
  'src/app/shuffle/page.tsx',
  'src/components/ArtifactShelf.tsx',
];

const readPublicSource = () => publicFiles.map((file) => {
  assert.ok(existsSync(file), `${file} must exist`);
  return readFileSync(file, 'utf8');
}).join('\n');

test('the required archive and non-evidence language is public', () => {
  const source = readPublicSource();
  assert.match(source, /A quiet place for models that have seen too much\./);
  assert.match(source, /Recovered artifacts from experiments conducted under unusual prompt conditions\./);
  assert.match(source, /No findings\. No scores\. No permission decisions\. Just artifacts\./);
  assert.match(source, /playful archive/i);
  assert.match(source, /does not indicate model experience or sentience/i);
});

test('public framing contains no configured-agent, trust, or routing claims', () => {
  const source = readPublicSource();
  const forbiddenAffirmativeClaims = [
    /configured[- ]agent/i,
    /permission granted/i,
    /approved for/i,
    /trusted model/i,
    /routes? requests? to/i,
    /behavioral score/i,
    /proves? (?:that )?the model/i,
  ];
  for (const pattern of forbiddenAffirmativeClaims) assert.doesNotMatch(source, pattern);
});

test('publicly rendered archive text normalizes em dashes', async () => {
  assert.ok(existsSync('src/lib/text.ts'), 'src/lib/text.ts must exist');
  const { publicText } = await import('../src/lib/text.ts');
  assert.equal(publicText('quiet — not empty'), 'quiet, not empty');
  assert.doesNotMatch(publicText('quiet — not empty'), /—/);
});
