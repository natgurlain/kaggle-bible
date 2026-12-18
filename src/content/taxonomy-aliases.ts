import { taxonomy } from './taxonomy';

type TaxonomyItem = { readonly id: string; readonly label: string; readonly aliases: readonly string[] };

const indexAliases = (items: readonly TaxonomyItem[]) =>
	new Map(items.map((item) => [item.id, item.aliases]));

const modalityAliases = indexAliases(taxonomy.modalities);
const taskAliases = indexAliases(taxonomy.tasks);
const techniqueAliases = indexAliases(taxonomy.techniques);

/**
 * Collect unique, non-empty taxonomy alias strings for a competition or practice
 * record so Pagefind full-text search hits abbreviations and synonyms (e.g. OOF,
 * LoRA, LightGBM, GBDT, RL, ArcFace, RAG, TabM, DeBERTa, LLM).
 */
export function collectTaxonomyAliases(record: {
	modalities?: readonly string[];
	tasks?: readonly string[];
	techniques?: readonly string[];
}): string[] {
	const aliases = new Set<string>();
	const addFrom = (ids: readonly string[] | undefined, lookup: Map<string, readonly string[]>) => {
		for (const id of ids ?? []) {
			for (const alias of lookup.get(id) ?? []) {
				const trimmed = alias.trim();
				if (trimmed) aliases.add(trimmed);
			}
		}
	};
	addFrom(record.modalities, modalityAliases);
	addFrom(record.tasks, taskAliases);
	addFrom(record.techniques, techniqueAliases);
	return [...aliases];
}
