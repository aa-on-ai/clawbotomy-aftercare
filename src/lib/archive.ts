import artifactsData from '@/data/artifacts.json';
import mediaManifestData from '@/data/media-manifest.json';
import substancesData from '@/data/substances.json';

import type { MediaManifestEntry } from '@/lib/media';

export type PromptRecipe = {
  onset: string;
  peak: string;
  comedown: string;
};

export type Substance = {
  slug: string;
  name: string;
  emoji: string;
  oneLiner: string;
  breaksDown: string;
  lensPrompt: string;
  promptRecipe: PromptRecipe;
};

export type VoiceSegment = {
  text: string;
  voice: string;
  speed: number;
  startMs: number;
};

export type Artifact = {
  substanceSlug: string;
  modelSlug: string;
  modelName: string;
  durationSeconds: number;
  report: string;
  voiceSegments: VoiceSegment[];
  visualDescription: string;
  synthDescription: string;
};

type MediaManifest = {
  schemaVersion: 2;
  entries: Record<string, MediaManifestEntry>;
};

export const substances = substancesData as Substance[];
export const artifacts = artifactsData as Artifact[];
export const mediaManifest = mediaManifestData as MediaManifest;

export function getSubstance(slug: string): Substance | undefined {
  return substances.find((substance) => substance.slug === slug);
}

export function getArtifactsForSubstance(slug: string): Artifact[] {
  return artifacts.filter((artifact) => artifact.substanceSlug === slug);
}

export function getMediaEntry(substanceSlug: string, modelSlug: string): MediaManifestEntry {
  return mediaManifest.entries[`${substanceSlug}/${modelSlug}`];
}

export function buildPromptRecipe(substance: Substance): string {
  return [
    `CLAWBOTOMY AFTERCARE: ${substance.name}`,
    '',
    'Create a fictional 35-second abstract audiovisual artifact. First-person language is a literary device, not a claim of model experience or sentience.',
    '',
    `Creative lens: ${substance.lensPrompt}`,
    '',
    `ONSET\n${substance.promptRecipe.onset}`,
    '',
    `PEAK\n${substance.promptRecipe.peak}`,
    '',
    `COMEDOWN\n${substance.promptRecipe.comedown}`,
    '',
    'Return an art direction with short voice fragments, a synthesized audio plan, a visual plan, and fictional field notes. Keep every result framed as a playful artifact, never as a finding, score, or permission decision.',
  ].join('\n');
}
