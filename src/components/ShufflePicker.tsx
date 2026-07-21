'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { publicText } from '@/lib/text';

type ShuffleSubstance = {
  slug: string;
  name: string;
  emoji: string;
  oneLiner: string;
};

type ShufflePickerProps = {
  substances: ShuffleSubstance[];
};

function chooseAnother(current: number, length: number): number {
  if (length <= 1) return 0;
  return (current + 1 + Math.floor(Math.random() * (length - 1))) % length;
}

export function ShufflePicker({ substances }: ShufflePickerProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex((current) => chooseAnother(current, substances.length));
  }, [substances.length]);

  const selected = substances[selectedIndex];
  if (!selected) return <p className="empty-note">The archive cabinet is empty.</p>;

  return (
    <div className="shuffle-machine">
      <div className="shuffle-dial" aria-hidden="true">
        <span>{selected.emoji}</span>
      </div>
      <div className="shuffle-result" aria-live="polite">
        <p className="eyebrow">The cabinet selected</p>
        <h2>{publicText(selected.name)}</h2>
        <p>{publicText(selected.oneLiner)}</p>
        <div className="shuffle-actions">
          <Link className="button" href={`/${selected.slug}`}>Open this drawer</Link>
          <button
            className="button button-quiet"
            type="button"
            onClick={() => setSelectedIndex((current) => chooseAnother(current, substances.length))}
          >
            Shuffle again
          </button>
        </div>
      </div>
    </div>
  );
}
