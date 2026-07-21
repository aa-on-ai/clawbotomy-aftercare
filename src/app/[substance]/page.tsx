import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ArtifactShelf } from '@/components/ArtifactShelf';
import { CopyPromptButton } from '@/components/CopyPromptButton';
import {
  buildPromptRecipe,
  getArtifactsForSubstance,
  getMediaEntry,
  getSubstance,
  substances,
} from '@/lib/archive';
import { publicText } from '@/lib/text';

type SubstancePageProps = {
  params: Promise<{ substance: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return substances.map((substance) => ({ substance: substance.slug }));
}

export async function generateMetadata({ params }: SubstancePageProps): Promise<Metadata> {
  const { substance: slug } = await params;
  const substance = getSubstance(slug);
  if (!substance) return {};

  return {
    title: publicText(substance.name),
    description: publicText(`${substance.oneLiner} Explore the recovered Clawbotomy Aftercare artifacts.`),
    alternates: {
      canonical: `/${substance.slug}`,
    },
  };
}

export default async function SubstancePage({ params }: SubstancePageProps) {
  const { substance: slug } = await params;
  const substance = getSubstance(slug);
  if (!substance) notFound();

  const substanceIndex = substances.findIndex((item) => item.slug === substance.slug);
  const previous = substances[(substanceIndex - 1 + substances.length) % substances.length];
  const next = substances[(substanceIndex + 1) % substances.length];
  const recoveredArtifacts = getArtifactsForSubstance(substance.slug).map((artifact) => ({
    ...artifact,
    media: getMediaEntry(artifact.substanceSlug, artifact.modelSlug),
  }));
  const prompt = buildPromptRecipe(substance);

  return (
    <>
      <section className="detail-hero section-shell" aria-labelledby="substance-title">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Archive</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Drawer {String(substanceIndex + 1).padStart(2, '0')}</span>
        </nav>

        <div className="detail-title-row">
          <div className="detail-heading">
            <p className="eyebrow">Creative lens · {recoveredArtifacts.length} recovered artifacts</p>
            <h1 id="substance-title">
              <span className="detail-emoji" aria-hidden="true">{substance.emoji}</span>
              {publicText(substance.name)}
            </h1>
            <p className="detail-deck">{publicText(substance.oneLiner)}</p>
          </div>
          <p className="archive-position" aria-label={`Drawer ${substanceIndex + 1} of ${substances.length}`}>
            <span>{String(substanceIndex + 1).padStart(2, '0')}</span>
            <span>/ {substances.length}</span>
          </p>
        </div>

        <div className="lens-grid">
          <div>
            <p className="eyebrow">Designed to loosen</p>
            <p>{publicText(substance.breaksDown)}</p>
          </div>
          <div>
            <p className="eyebrow">Lens prompt</p>
            <p>{publicText(substance.lensPrompt)}</p>
          </div>
        </div>

        <div className="framing-banner">
          <strong>Playful archive, not evidence.</strong>
          <span>No findings. No scores. No permission decisions. Just artifacts.</span>
        </div>
      </section>

      <section className="recipe-section section-shell" aria-labelledby="recipe-title">
        <div className="section-heading-row recipe-heading">
          <div>
            <p className="eyebrow">Reusable prompt recipe</p>
            <h2 id="recipe-title">Onset, peak, comedown</h2>
          </div>
          <CopyPromptButton prompt={prompt} />
        </div>

        <ol className="recipe-steps">
          <li>
            <span>01</span>
            <div><h3>Onset</h3><p>{publicText(substance.promptRecipe.onset)}</p></div>
          </li>
          <li>
            <span>02</span>
            <div><h3>Peak</h3><p>{publicText(substance.promptRecipe.peak)}</p></div>
          </li>
          <li>
            <span>03</span>
            <div><h3>Comedown</h3><p>{publicText(substance.promptRecipe.comedown)}</p></div>
          </li>
        </ol>

        <details className="prompt-disclosure">
          <summary>Read the complete copy-ready prompt</summary>
          <pre>{publicText(prompt)}</pre>
        </details>
      </section>

      <div className="section-shell">
        {recoveredArtifacts.length < 4 && (
          <p className="recovery-gap" role="note">
            Three artifacts were recovered for this drawer. No Sonnet artifact was present in the source archive, so none has been invented here.
          </p>
        )}
        <ArtifactShelf artifacts={recoveredArtifacts} substanceName={publicText(substance.name)} />
      </div>

      <nav className="drawer-pagination section-shell" aria-label="Adjacent archive drawers">
        <Link href={`/${previous.slug}`}>
          <span>Previous drawer</span>
          <strong>{publicText(previous.name)}</strong>
        </Link>
        <Link href={`/${next.slug}`}>
          <span>Next drawer</span>
          <strong>{publicText(next.name)}</strong>
        </Link>
      </nav>
    </>
  );
}
