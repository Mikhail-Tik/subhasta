/* Optional integration point for a bundler. One static graph for
 * Chrono's single-script packer. Build the in-memory index on first use. */
import art from './art.json' with { type: 'json' };
import collectors from './collectors.json' with { type: 'json' };
import science from './science.json' with { type: 'json' };
import letters from './letters.json' with { type: 'json' };
import state from './state.json' with { type: 'json' };
import institutions from './institutions.json' with { type: 'json' };
import quests from './sandbox_primitives.json' with { type: 'json' };
import exam_mappings from './exam_mappings.json' with { type: 'json' };
import exam_quests from './exam_quests.json' with { type: 'json' };
import city_walks from './city_walks.json' with { type: 'json' };
import painting_evidence from './painting_evidence.json' with { type: 'json' };
import regions from './regions.json' with { type: 'json' };
import regional_alignment from './regional_alignment.json' with { type: 'json' };
import museum_trails from './museum_trails.json' with { type: 'json' };
import dillon from './dillon.json' with { type: 'json' };
import source_duels from './source_duels.json' with { type: 'json' };
import museum_catalogue from './museum_catalogue.json' with { type: 'json' };
import { makeAtlas } from './atlas.mjs';
import { mountSandbox } from './sandbox.mjs';

let cached;
export function openSandbox(container, options = {}) {
  cached ??= makeAtlas([art, collectors, science, letters, state, institutions, quests, exam_mappings, exam_quests, city_walks, painting_evidence, regions, regional_alignment, museum_trails, dillon, source_duels, museum_catalogue]);
  return mountSandbox(container, cached, options);
}
