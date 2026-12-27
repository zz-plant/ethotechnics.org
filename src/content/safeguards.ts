/**
 * The six state variables the laws, safeguards, and tools are written over.
 * One list so types, glyphs, filters, and schemas cannot drift apart.
 */
export const SAFEGUARD_IDS = [
  "capability",
  "authority",
  "evidence",
  "dependency",
  "standing",
  "correction",
] as const;

export type SafeguardId = (typeof SAFEGUARD_IDS)[number];

export const SAFEGUARD_LABELS: Record<SafeguardId, string> = {
  capability: "Capability",
  authority: "Authority",
  evidence: "Evidence",
  dependency: "Dependency",
  standing: "Standing",
  correction: "Correction",
};
