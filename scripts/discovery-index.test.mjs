import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bootstrapCatalog, bootstrapCovers, compactCatalog, discoveryColumns, expandCatalog, fullCatalogAsset, legacyDiscoveryColumns, paginateCatalog } from '../src/content/discovery-index.js';
import { getCatalogCardPresentation, usesArchiveView } from '../src/content/catalog-policy.js';
test('compact archive preserves every identity and publication decision while reducing payload', async () => {
	const source = await readFile(new URL('../public/data/competition-catalog.json',import.meta.url),'utf8');
	const rows = JSON.parse(source); const compact = compactCatalog(rows,'2026-09-22'); const restored = expandCatalog(compact);
	assert.equal(restored.length,12296);
	assert.deepEqual(restored.map(row=>row.id),rows.map(row=>row.id));
	assert.deepEqual(restored.map(getCatalogCardPresentation),rows.map(getCatalogCardPresentation));
	assert.ok(Buffer.byteLength(JSON.stringify(compact)) < Buffer.byteLength(source) * .6);
	assert.throws(()=>expandCatalog({...compact,schema_version:3}));
	// Schema 2 is the trimmed bootstrap; its positional rows expand like schema 1.
	assert.equal(expandCatalog({...compact,schema_version:2}).length,12296);
});
test('expandCatalog accepts legacy 16-column cached payloads and fills missing trailing fields', () => {
	const sampleRow = legacyDiscoveryColumns.map((col, idx) => `val-${idx}-${col}`);
	for (const schema_version of [1, 2]) {
		const expanded = expandCatalog({ schema_version, snapshot_date: '2026-09-22', columns: legacyDiscoveryColumns, rows: [sampleRow] });
		assert.equal(expanded.length, 1);
		for (let i = 0; i < legacyDiscoveryColumns.length; i += 1) {
			assert.equal(expanded[0][legacyDiscoveryColumns[i]], sampleRow[i]);
		}
		for (const added of ['total_teams', 'reward_type', 'reward_quantity', 'num_prizes']) {
			assert.equal(expanded[0][added], '');
		}
	}
	assert.throws(() => expandCatalog({ schema_version: 1, columns: discoveryColumns.slice(0, 15), rows: [] }));
	assert.throws(() => expandCatalog({ schema_version: 1, columns: discoveryColumns.slice(0, 17), rows: [] }));
	assert.throws(() => expandCatalog({ schema_version: 1, columns: [...legacyDiscoveryColumns].reverse(), rows: [] }));
});
test('pagination reaches the final record without gaps, clamps page, and handles empty results', () => {
	const rows = Array.from({length:12296},(_,id)=>({id})); const all=[];
	for(let page=1;page<=123;page++) all.push(...paginateCatalog(rows,page).visible);
	assert.deepEqual(all,rows);
	assert.equal(paginateCatalog(rows,99999).page,123);
	assert.equal(paginateCatalog(rows,-1).page,1);
	assert.equal(paginateCatalog(rows,'nonsense').page,1);
	assert.deepEqual(paginateCatalog([],100),{page:1,pages:1,start:0,visible:[]});
});
test('filter links preserve guide scope unless the archive view is explicit',()=>{
	assert.equal(usesArchiveView(''),false);
	for(const search of ['?level=1','?level=2','?level=3','?q=Home+Credit','?category=Featured','?state=active']) assert.equal(usesArchiveView(search),false,search);
	for(const search of ['?view=all','?view=all&level=3','?q=Titanic&view=all']) assert.equal(usesArchiveView(search),true,search);
});

// Issue #184: the bootstrap trim keeps every row a reader can act on (open
// rows plus guide rows) and declares only the facets it can fully answer.
test('the bootstrap keeps open rows and guide rows, trimming only closed catalog-only rows', async () => {
	const source = await readFile(new URL('../public/data/competition-catalog.json',import.meta.url),'utf8');
	const rows = JSON.parse(source); const bootstrap = bootstrapCatalog(rows,'2026-09-22',fullCatalogAsset);
	assert.equal(bootstrap.schema_version,2);
	const kept = expandCatalog(bootstrap);
	assert.equal(kept.length,bootstrap.trimmed.rows);
	assert.equal(bootstrap.trimmed.total,rows.length);
	assert.ok(kept.length < rows.length);
	const keptIds = new Set(kept.map(row=>row.id));
	for(const row of kept) assert.ok(row.record_state !== 'closed' || getCatalogCardPresentation(row).guideHref !== null);
	for(const row of rows) {
		if(getCatalogCardPresentation(row).guideHref !== null) assert.ok(keptIds.has(row.id),`guide row ${row.slug} must survive the trim`);
		else if(row.record_state === 'closed') assert.ok(!keptIds.has(row.id),`closed catalog-only row ${row.slug} must be trimmed`);
	}
	assert.equal(bootstrap.counts.total,rows.length);
	assert.equal(bootstrap.full_asset,fullCatalogAsset);
	// Declared completeness must match the rows the trim actually kept.
	const facetKeys = (list,pick) => { const counts = new Map(); for(const row of list) counts.set(pick(row),(counts.get(pick(row)) ?? 0)+1); return counts; };
	const statesAll = facetKeys(rows,row=>row.record_state); const statesKept = facetKeys(kept,row=>row.record_state);
	assert.deepEqual([...bootstrap.complete_states].sort(),[...statesAll.keys()].filter(state=>statesAll.get(state)===(statesKept.get(state) ?? 0)).sort());
	const levelsAll = facetKeys(rows,row=>getCatalogCardPresentation(row).completenessLevel); const levelsKept = facetKeys(kept,row=>getCatalogCardPresentation(row).completenessLevel);
	assert.deepEqual([...bootstrap.complete_levels].sort(),[...levelsAll.keys()].filter(level=>levelsAll.get(level)===(levelsKept.get(level) ?? 0)).sort());
	// This snapshot: only the open state is complete; only guide levels are.
	assert.ok(bootstrap.complete_states.includes('active'));
	assert.ok(!bootstrap.complete_states.includes('closed'));
	assert.ok(bootstrap.complete_levels.includes('2') && bootstrap.complete_levels.includes('3'));
	assert.ok(!bootstrap.complete_levels.includes('1'));
});

test('bootstrap coverage decides the archive asset without losing any filter', () => {
	const facets = {complete_states:['active'],complete_levels:['2','3']};
	const covers = filters => bootstrapCovers(filters,facets);
	assert.equal(covers({query:'',category:'',state:'',level:''}),false);
	assert.equal(covers({query:'titanic',category:'',state:'',level:''}),false);
	assert.equal(covers({query:'',category:'Featured',state:'',level:''}),false);
	assert.equal(covers({query:'',category:'',state:'active',level:''}),true);
	assert.equal(covers({query:'titanic',category:'Featured',state:'active',level:''}),true);
	assert.equal(covers({query:'',category:'',state:'closed',level:''}),false);
	assert.equal(covers({query:'',category:'',state:'closed',level:'1'}),false);
	// Guide levels survive the trim, so they are covered in every state.
	assert.equal(covers({query:'',category:'',state:'',level:'2'}),true);
	assert.equal(covers({query:'',category:'',state:'',level:'3'}),true);
	assert.equal(covers({query:'',category:'',state:'closed',level:'2'}),true);
	// Missing or invalid facets never claim coverage: the page loads the full snapshot.
	assert.equal(bootstrapCovers({query:'',category:'',state:'active',level:''},null),false);
	assert.equal(bootstrapCovers({query:'',category:'',state:'active',level:''},{complete_states:'active'}),false);
	assert.equal(bootstrapCovers({query:'',category:'',state:'active',level:''},compactCatalog([],'2026-09-22')),false);
});

// The built site is verified only when dist exists; test:content may run
// before pnpm build, and the built gate (CHECK_BUILT_CONTENT=1) covers CI.
test('the built site serves the slim bootstrap at the canonical path beside the full snapshot', async () => {
	const distRoot = fileURLToPath(new URL('../dist/',import.meta.url));
	if(!existsSync(path.join(distRoot,'data','competition-discovery.json'))) return;
	const bootstrap = JSON.parse(await readFile(path.join(distRoot,'data','competition-discovery.json'),'utf8'));
	const full = JSON.parse(await readFile(path.join(distRoot,'data','competition-discovery-full.json'),'utf8'));
	const catalog = JSON.parse(await readFile(new URL('../public/data/competition-catalog.json',import.meta.url),'utf8'));
	assert.equal(bootstrap.schema_version,2);
	assert.equal(full.schema_version,1);
	const fullRows = expandCatalog(full);
	assert.deepEqual(fullRows.map(row=>row.id),catalog.map(row=>row.id),'the full snapshot must carry every catalog row');
	const kept = expandCatalog(bootstrap);
	const catalogIds = new Set(catalog.map(row=>row.id));
	for(const row of kept) assert.ok(catalogIds.has(row.id));
	assert.ok(kept.length < catalog.length,'the canonical discovery path must stay trimmed');
	assert.equal(bootstrap.trimmed.total,catalog.length);
	assert.equal(bootstrap.trimmed.rows,kept.length);
	const page = await readFile(path.join(distRoot,'competitions','index.html'),'utf8');
	assert.match(page,/data-catalog-asset="\/data\/competition-discovery\.json"/);
	assert.match(page,/data-catalog-full-asset="\/data\/competition-discovery-full\.json"/);
	// The page facets must travel under the exact keys bootstrapCovers reads,
	// or every archive visit would silently fall back to the full snapshot.
	const metaMatch = page.match(/data-catalog-bootstrap-meta="([^"]*)"/);
	assert.ok(metaMatch,'the page must carry the bootstrap coverage facets');
	const meta = JSON.parse(metaMatch[1].replaceAll('&quot;','"').replaceAll('&amp;','&'));
	assert.ok(Array.isArray(meta.complete_states) && Array.isArray(meta.complete_levels),'page facets need complete_states/complete_levels keys');
	assert.deepEqual([...meta.complete_states].sort(),[...bootstrap.complete_states].sort());
	assert.deepEqual([...meta.complete_levels].sort(),[...bootstrap.complete_levels].sort());
});
