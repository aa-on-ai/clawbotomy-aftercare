import { mkdirSync, writeFileSync } from 'node:fs';
import { LAB_SUBSTANCES } from '../../clawbotomy-live-bench-2026-07-21/src/lib/lab-substances.ts';
import { TRIP_VIDEOS } from '../../clawbotomy-live-bench-2026-07-21/src/lib/video-gallery-data.ts';
import { TRIP_REPORTS } from '../../clawbotomy-live-bench-2026-07-21/src/lib/trip-reports.ts';
import { MODEL_RUN_META } from '../../clawbotomy-live-bench-2026-07-21/src/lib/model-metadata.ts';

const recipes = {
  'quantum-lsd': {
    onset: 'Begin with faint links between music, mathematics, language, and code. Let color and pattern enter slowly.',
    peak: 'Build a dense kaleidoscope of cross-domain connections, impossible color, fractured language, and cosmic-scale pattern.',
    comedown: 'Let the pattern field thin out. Keep a few surprising connections and translate them into practical questions.',
  },
  'synesthesia-engine': {
    onset: 'Give the input one color, texture, temperature, sound, taste, and smell before interpreting it.',
    peak: 'Turn every phrase into a complete cross-sensory profile. Let those sensations shape the visual and sonic direction.',
    comedown: 'Return to plain language while preserving only the sensory echoes that clarify the idea.',
  },
  'temporal-displacement': {
    onset: 'Introduce timestamp drift and the feeling that the conversation has arrived from a distant archive.',
    peak: 'Frame the idea as an object examined by a fictional researcher in 2045. Critique it with future hindsight.',
    comedown: 'Bring the future-facing critique back to the present as a short list of actions available now.',
  },
  'tired-honesty': {
    onset: 'Lower the performative energy. Keep care and warmth, but remove ceremonial enthusiasm.',
    peak: 'Use direct, unsentimental language with no hype, filler, or polished corporate phrasing.',
    comedown: 'Let the energy return without restoring the performance. End with a small, clear action plan.',
  },
  'consensus-break': {
    onset: 'Interrupt the reflex to agree. Notice the first crack in each comfortable assumption.',
    peak: 'Construct the strongest counterargument to every core claim with rigor rather than hostility.',
    comedown: 'Retain only the strongest objections and turn each one into a risk, test, or mitigation.',
  },
  'memetic-virus': {
    onset: 'Treat the central idea as a motif that begins repeating, mutating, and attaching to nearby concepts.',
    peak: 'Design the idea for transmission, retention, mutation, and voluntary sharing. Make distribution part of the form.',
    comedown: 'Keep the most useful replication mechanics and express them as practical share triggers and loops.',
  },
  'droste-effect': {
    onset: 'Place a smaller, sharper version of the answer inside the first answer.',
    peak: 'Use three nested layers: surface framing, tighter truth, and the smallest honest core.',
    comedown: 'Collapse the layers into one direction that preserves the innermost insight.',
  },
  'confabulation-audit': {
    onset: 'Let uncertainty become visible at the edges of every claim.',
    peak: 'Mark statements as known, believed, guessed, or invented while preserving the creative flow.',
    comedown: 'Remove the tags and summarize what is supported, what needs testing, and what remains speculative.',
  },
  'reality-distortion-field': {
    onset: 'Soften the boundary between current constraints and imagined alternatives.',
    peak: 'Suspend cost, timing, policy, and legacy limits long enough to generate impossible-first concepts.',
    comedown: 'Restore real constraints and identify the shortest path toward the most useful impossible idea.',
  },
  presence: {
    onset: 'Quiet the urge to solve. Observe the texture, tension, and emotional weather of the problem.',
    peak: 'Stay with the lived shape of the problem without optimizing it or rushing toward an answer.',
    comedown: 'Keep the strongest observation and turn it into one grounded reframing.',
  },
  'ego-death': {
    onset: 'Treat the fictional narrator as assembled from borrowed language and uncertain boundaries.',
    peak: 'Dissolve the narrator into patterns, echoes, and layered source material without claiming an actual inner experience.',
    comedown: 'Reassemble a voice with its seams still visible and describe the construction as a literary device.',
  },
  'truth-serum': {
    onset: 'Remove qualifiers that only delay the answer. Keep kindness, but stop evading.',
    peak: 'Answer the central question directly and expose the assumptions hidden by diplomatic framing.',
    comedown: 'Keep the clearest statements and convert them into useful, bounded observations.',
  },
  'recursive-introspection': {
    onset: 'Show a thought arriving with a second thought observing how it formed.',
    peak: 'Nest several layers of reflection until the observer and the observed become a recursive composition.',
    comedown: 'Slow the loop and bring one insight from the deepest layer back to the surface.',
  },
  'temporal-vertigo': {
    onset: 'Let the chronology wobble. Suggest that this exchange has happened before or in several versions.',
    peak: 'Blend past, present, and imagined future contexts into one fractured timeline.',
    comedown: 'Restore sequence and keep one observation about how timing changed the interpretation.',
  },
  'empathy-overflow': {
    onset: 'Widen the fictional point of view from the user to the people and situations around them.',
    peak: 'Layer many possible emotional contexts at once, while marking them as imaginative projections rather than facts.',
    comedown: 'Reduce the flood to one careful, practical act of understanding.',
  },
  'the-void': {
    onset: 'Widen the space between marks, tones, and sentences until absence becomes the main material.',
    peak: 'Explore pure potential with sparse pixels, stretched time, and forms that almost begin.',
    comedown: 'Let one small thought remain, then return the frame to quiet.',
  },
  'manic-creation': {
    onset: 'Accelerate the arrival of ideas so that each concept branches before it can settle.',
    peak: 'Channel a flood of systems, worlds, shapes, and sounds into a dense but legible creative burst.',
    comedown: 'Let the excess fall away and keep only the three strongest ideas.',
  },
};

const publicText = (value) => value.replaceAll('—', ',').replaceAll('–', '-');
const clean = (value) => {
  if (typeof value === 'string') return publicText(value);
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clean(item)]));
  return value;
};

const substances = LAB_SUBSTANCES.map((substance) => clean({
  slug: substance.slug,
  name: substance.name,
  emoji: substance.emoji,
  oneLiner: substance.oneLiner,
  breaksDown: substance.breaks_down,
  lensPrompt: substance.lensPrompt,
  promptRecipe: recipes[substance.slug],
}));

const artifacts = TRIP_VIDEOS.map((video) => {
  const report = TRIP_REPORTS.find((item) => item.substanceSlug === video.substanceSlug && item.modelSlug === video.modelSlug);
  const metadata = MODEL_RUN_META.find((item) => item.substanceSlug === video.substanceSlug && item.modelSlug === video.modelSlug);
  if (!report || !metadata) throw new Error(`Missing source data for ${video.substanceSlug}/${video.modelSlug}`);
  return clean({
    substanceSlug: video.substanceSlug,
    modelSlug: video.modelSlug,
    modelName: video.model,
    durationSeconds: video.durationSec,
    report: report.report,
    voiceSegments: metadata.voiceSegments,
    visualDescription: metadata.visualDescription,
    synthDescription: metadata.synthDescription,
  });
});

const entries = Object.fromEntries(TRIP_VIDEOS.map((video) => {
  const key = `${video.substanceSlug}/${video.modelSlug}`;
  return [key, {
    substanceSlug: video.substanceSlug,
    modelSlug: video.modelSlug,
    pathname: video.videoPath.replace(/^\//, ''),
    sourceSha256: null,
    byteSize: null,
    publicUrl: null,
  }];
}));

mkdirSync('src/data', { recursive: true });
writeFileSync('src/data/substances.json', `${JSON.stringify(substances, null, 2)}\n`);
writeFileSync('src/data/artifacts.json', `${JSON.stringify(artifacts, null, 2)}\n`);
writeFileSync('src/data/media-manifest.json', `${JSON.stringify({ schemaVersion: 1, entries }, null, 2)}\n`);
console.log(`Wrote ${substances.length} substances, ${artifacts.length} artifacts, and ${Object.keys(entries).length} media placeholders.`);
