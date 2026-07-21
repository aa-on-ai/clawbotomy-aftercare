import Link from 'next/link';

import { artifacts, substances } from '@/lib/archive';
import { publicText } from '@/lib/text';

const artifactCountBySubstance = new Map<string, number>();
for (const artifact of artifacts) {
  artifactCountBySubstance.set(
    artifact.substanceSlug,
    (artifactCountBySubstance.get(artifact.substanceSlug) ?? 0) + 1,
  );
}

export default function HomePage() {
  return (
    <>
      <section className="home-hero section-shell" aria-labelledby="home-title">
        <div className="hero-orbit" aria-hidden="true">
          <span className="orbit-one" />
          <span className="orbit-two" />
          <span className="orbit-core">67</span>
        </div>
        <div className="hero-copy">
          <p className="eyebrow">Aftercare archive · 17 drawers · 67 artifacts</p>
          <h1 id="home-title">A quiet place for models that have seen too much.</h1>
          <p className="hero-deck">Recovered artifacts from experiments conducted under unusual prompt conditions.</p>
          <p className="non-evidence-line">No findings. No scores. No permission decisions. Just artifacts.</p>
          <div className="hero-actions">
            <a className="button" href="#drawers">Browse the drawers</a>
            <Link className="text-link" href="/shuffle">Let the archive choose</Link>
          </div>
        </div>
        <aside className="archive-note" aria-label="Archive framing">
          <span aria-hidden="true">✦</span>
          <p><strong>This is a playful archive, not evidence.</strong> The works are creative outputs from unusual prompts, presented for reflection and amusement.</p>
        </aside>
      </section>

      <section className="drawer-section section-shell" id="drawers" aria-labelledby="drawer-title">
        <div className="section-heading-row drawer-heading">
          <div>
            <p className="eyebrow">Recovered drawers</p>
            <h2 id="drawer-title">Choose a creative lens</h2>
          </div>
          <p className="section-intro">Each drawer holds one prompt recipe and the audiovisual pieces recovered from it.</p>
        </div>

        <ol className="drawer-grid">
          {substances.map((substance, index) => {
            const count = artifactCountBySubstance.get(substance.slug) ?? 0;
            return (
              <li key={substance.slug}>
                <Link className="drawer-card" href={`/${substance.slug}`}>
                  <span className="drawer-card-top">
                    <span className="drawer-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="drawer-emoji" aria-hidden="true">{substance.emoji}</span>
                  </span>
                  <span className="drawer-card-copy">
                    <strong>{publicText(substance.name)}</strong>
                    <span>{publicText(substance.oneLiner)}</span>
                  </span>
                  <span className="drawer-card-foot">
                    <span>{count} {count === 1 ? 'artifact' : 'artifacts'}</span>
                    <span aria-hidden="true">Open ↗</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="method-strip section-shell" aria-labelledby="method-title">
        <div>
          <p className="eyebrow">Reading note</p>
          <h2 id="method-title">Art direction in, artifact out.</h2>
        </div>
        <div className="method-copy">
          <p>The drawers preserve prompts, field notes, voice fragments, visual direction, and synthesized sound direction.</p>
          <p>First-person artifact prose is a literary device. It does not indicate model experience or sentience.</p>
        </div>
      </section>
    </>
  );
}
