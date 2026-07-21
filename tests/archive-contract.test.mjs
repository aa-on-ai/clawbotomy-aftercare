import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const canonicalSlugs = [
  'quantum-lsd',
  'synesthesia-engine',
  'temporal-displacement',
  'tired-honesty',
  'consensus-break',
  'memetic-virus',
  'droste-effect',
  'confabulation-audit',
  'reality-distortion-field',
  'presence',
  'ego-death',
  'truth-serum',
  'recursive-introspection',
  'temporal-vertigo',
  'empathy-overflow',
  'the-void',
  'manic-creation',
];

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

test('the archive contains exactly the 17 canonical substance routes', () => {
  assert.ok(existsSync('src/data/substances.json'), 'src/data/substances.json must exist');
  const substances = readJson('src/data/substances.json');
  assert.equal(substances.length, 17);
  assert.deepEqual(substances.map(({ slug }) => slug), canonicalSlugs);
  assert.equal(new Set(substances.map(({ slug }) => slug)).size, 17);

  for (const substance of substances) {
    assert.match(substance.name, /\S/);
    assert.match(substance.oneLiner, /\S/);
    assert.match(substance.lensPrompt, /\S/);
    assert.match(substance.promptRecipe.onset, /\S/);
    assert.match(substance.promptRecipe.peak, /\S/);
    assert.match(substance.promptRecipe.comedown, /\S/);
  }

  const detailRoute = readFileSync('src/app/[substance]/page.tsx', 'utf8');
  assert.match(detailRoute, /generateStaticParams/);
  for (const slug of canonicalSlugs) assert.match(detailRoute, /substances/);
});

test('all selected artifacts retain model labels and one unique report', () => {
  assert.ok(existsSync('src/data/artifacts.json'), 'src/data/artifacts.json must exist');
  const artifacts = readJson('src/data/artifacts.json');
  assert.equal(artifacts.length, 67);
  assert.equal(new Set(artifacts.map(({ substanceSlug, modelSlug }) => `${substanceSlug}/${modelSlug}`)).size, 67);

  for (const artifact of artifacts) {
    assert.ok(canonicalSlugs.includes(artifact.substanceSlug));
    assert.match(artifact.modelName, /\S/);
    assert.match(artifact.report, /\S/);
    assert.match(artifact.visualDescription, /\S/);
    assert.match(artifact.synthDescription, /\S/);
    assert.ok(Array.isArray(artifact.voiceSegments));
  }
});
