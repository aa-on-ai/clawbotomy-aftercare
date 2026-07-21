'use client';

import { useRef, useState, type KeyboardEvent } from 'react';

import type { Artifact } from '@/lib/archive';
import { resolveMedia, type MediaManifestEntry } from '@/lib/media';
import { publicText } from '@/lib/text';

type ShelfArtifact = Artifact & {
  media: MediaManifestEntry;
};

type ArtifactShelfProps = {
  artifacts: ShelfArtifact[];
  substanceName: string;
};

export function ArtifactShelf({ artifacts, substanceName }: ArtifactShelfProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const artifact = artifacts[activeIndex];

  if (!artifact) {
    return <p className="empty-note">No artifact notes were recovered for this drawer.</p>;
  }

  const media = resolveMedia(artifact.media);
  const paragraphs = artifact.report.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();

    let nextIndex = index;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + artifacts.length) % artifacts.length;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % artifacts.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = artifacts.length - 1;

    setActiveIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <section className="shelf" aria-labelledby="artifact-heading">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Recovered set</p>
          <h2 id="artifact-heading">Model artifacts</h2>
        </div>
        <p className="shelf-count">{artifacts.length} {artifacts.length === 1 ? 'entry' : 'entries'}</p>
      </div>

      <div className="model-tabs" role="tablist" aria-label={`${substanceName} model artifacts`}>
        {artifacts.map((item, index) => (
          <button
            key={item.modelSlug}
            ref={(element) => { tabRefs.current[index] = element; }}
            className="model-tab"
            id={`tab-${item.modelSlug}`}
            type="button"
            role="tab"
            aria-selected={activeIndex === index}
            aria-controls={`panel-${item.modelSlug}`}
            tabIndex={activeIndex === index ? 0 : -1}
            onClick={() => setActiveIndex(index)}
            onKeyDown={(event) => handleTabKey(event, index)}
          >
            <span className="model-tab-index">{String(index + 1).padStart(2, '0')}</span>
            {item.modelName}
          </button>
        ))}
      </div>

      <div
        className="artifact-panel"
        id={`panel-${artifact.modelSlug}`}
        role="tabpanel"
        aria-labelledby={`tab-${artifact.modelSlug}`}
      >
        <div className="media-column">
          {media.status === 'ready' ? (
            <div className="video-shell">
              <video
                className="artifact-video"
                controls
                crossOrigin="anonymous"
                playsInline
                preload="metadata"
                src={media.url}
                aria-label={`${substanceName}, ${artifact.modelName} audiovisual artifact`}
              >
                <track
                  kind="captions"
                  src={media.captionUrl}
                  srcLang="en"
                  label="English"
                  default
                />
                Your browser does not support embedded video.
              </video>
              <p className="media-caption">
                {artifact.durationSeconds} seconds · {(media.byteSize / 1_000_000).toFixed(1)} MB
              </p>
            </div>
          ) : (
            <div className="missing-media" role="status">
              <span className="missing-orbit" aria-hidden="true"><span /></span>
              <p className="missing-kicker">Playback shelf empty</p>
              <h3>{media.message}</h3>
              <p>The catalog entry is present, but no public URL or integrity receipt has been supplied.</p>
              <code>{artifact.media.pathname}</code>
            </div>
          )}

          <div className="creative-notes">
            <p className="eyebrow">Source notes</p>
            <dl>
              <div>
                <dt>Visual direction</dt>
                <dd>{publicText(artifact.visualDescription)}</dd>
              </div>
              <div>
                <dt>Synth direction</dt>
                <dd>{publicText(artifact.synthDescription)}</dd>
              </div>
            </dl>
            {artifact.voiceSegments.length > 0 && (
              <div className="voice-fragments">
                <h3>Voice fragments</h3>
                <ul>
                  {artifact.voiceSegments.map((segment, index) => (
                    <li key={`${segment.startMs}-${index}`}>
                      <q>{publicText(segment.text)}</q>
                      <span>{segment.voice}, {segment.speed}x, {(segment.startMs / 1000).toFixed(1)}s</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <article className="report-column">
          <p className="eyebrow">Fictional field notes · {artifact.modelName}</p>
          <p className="artifact-disclaimer">
            First-person language is a writing device. It does not indicate model experience or sentience.
          </p>
          <div className="report-prose">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{publicText(paragraph)}</p>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
