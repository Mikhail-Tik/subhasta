/* data/stories/tell.ts — how a line of a small story says where it is from: `once` one source tells it (and what it leaves out), `ours` it is our guess and why (BOARD H-25, H-27). */
import type { Sourced } from '../../types/sandbox';
import type { Provenance } from '../../types/chronoglobe';

export const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
export const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
export const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
