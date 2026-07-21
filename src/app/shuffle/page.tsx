import type { Metadata } from 'next';
import Link from 'next/link';

import { ShufflePicker } from '@/components/ShufflePicker';
import { substances } from '@/lib/archive';

export const metadata: Metadata = {
  title: 'Shuffle the archive',
  description: 'Let Clawbotomy Aftercare choose a recovered creative lens for you.',
  alternates: {
    canonical: '/shuffle',
  },
};

export default function ShufflePage() {
  const choices = substances.map(({ slug, name, emoji, oneLiner }) => ({ slug, name, emoji, oneLiner }));

  return (
    <section className="shuffle-page section-shell" aria-labelledby="shuffle-title">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Archive</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Shuffle</span>
      </nav>

      <div className="shuffle-intro">
        <p className="eyebrow">Archive roulette</p>
        <h1 id="shuffle-title">Let the cabinet choose.</h1>
        <p>One random drawer from a playful archive. No ranking, recommendation, finding, score, or permission decision is implied.</p>
      </div>

      <ShufflePicker substances={choices} />

      <p className="shuffle-footnote">A quiet place for models that have seen too much. First-person artifact prose is a literary device and does not indicate model experience or sentience.</p>
    </section>
  );
}
