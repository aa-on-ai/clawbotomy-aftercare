'use client';

import { useState } from 'react';

type CopyPromptButtonProps = {
  prompt: string;
};

export function CopyPromptButton({ prompt }: CopyPromptButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus('copied');
      window.setTimeout(() => setStatus('idle'), 1800);
    } catch {
      setStatus('failed');
    }
  }

  return (
    <div className="copy-prompt">
      <button className="button button-small" type="button" onClick={copyPrompt}>
        {status === 'copied' ? 'Copied' : 'Copy recipe'}
      </button>
      <span className="copy-status" aria-live="polite">
        {status === 'copied' ? 'Recipe copied to clipboard.' : ''}
        {status === 'failed' ? 'Copy failed. Select the text manually.' : ''}
      </span>
    </div>
  );
}
