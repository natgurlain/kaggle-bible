import { renderGuideCardDetails } from '../src/content/guide-card-policy.js';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
	catalogGuideMatchesRecord,
	getCatalogCardPresentation,
	readCatalogFilters,
	serializeCatalogFilters,
    serializeCatalogState,
    usesArchiveView,
    filterCatalog,
    levelFilterRequiresArchiveView,
    resolveCatalogView,
} from '../src/content/catalog-policy.js';

test('unreviewed guide metadata never upgrades a catalog card or exposes a guide link', () => {
	for (const editorialStatus of ['queued', 'in-progress', 'in-review']) {
		assert.deepEqual(
			getCatalogCardPresentation({
				completeness_level: '2',
				completeness_label: 'evidence-map',
				editorial_status: editorialStatus,
				guide_slug: 'home-credit-default-risk',
			}),
			{ completenessLevel: '1', completenessLabel: 'Catalog', guideHref: null },
		);
	}
});

test('Level 2 and Level 3 appear only for published entries with a guide route', () => {
	assert.deepEqual(
		getCatalogCardPresentation({
			completeness_level: '2',
			editorial_status: 'published',
			guide_slug: 'home-credit-default-risk',
			reviewed_by: 'GPT-6 Luna Max',
			reviewed_at: '2026-09-23',
		}),
		{
			completenessLevel: '2',
			completenessLabel: 'Evidence map',
			guideHref: '/competitions/home-credit-default-risk/',
		},
	);
	assert.deepEqual(
		getCatalogCardPresentation({
			completeness_level: '3',
			editorial_status: 'published',
			guide_slug: 'm5-forecasting-accuracy',
			reviewed_by: 'GPT-6 Luna Max',
			reviewed_at: '2026-09-23',
		}),
		{
			completenessLevel: '3',
			completenessLabel: 'Full guide',
			guideHref: '/competitions/m5-forecasting-accuracy/',
		},
	);
});

test('missing guide route keeps even a published Level 2 entry at Guide pending', () => {
	assert.deepEqual(
		getCatalogCardPresentation({
			completeness_level: '2',
			editorial_status: 'published',
			guide_slug: '',
	}),
	{ completenessLevel: '1', completenessLabel: 'Catalog', guideHref: null },
	);
});

test('published evidence guides require valid evidence-review metadata', () => {
	for (const receipt of [
		{},
		{ reviewed_by: 'GPT-6 Luna Max', reviewed_at: '' },
		{ reviewed_by: 'GPT-6 Luna Max', reviewed_at: '2026-02-30' },
	]) {
		assert.deepEqual(
			getCatalogCardPresentation({
				completeness_level: '2',
				editorial_status: 'published',
				guide_slug: 'home-credit-default-risk',
				...receipt,
			}),
			{ completenessLevel: '1', completenessLabel: 'Catalog', guideHref: null },
		);
	}
});

test('catalog guide mapping must match the exact Meta Kaggle competition identity', () => {
	const homeCreditRow = { id: '9120', slug: 'home-credit-default-risk', guide_slug: 'home-credit-default-risk' };
	const homeCreditGuide = { meta_kaggle_id: '9120', kaggle_slug: 'home-credit-default-risk', slug: 'home-credit-default-risk' };
	const m5Row = { id: '18599', slug: 'm5-forecasting-accuracy', guide_slug: 'm5-forecasting-accuracy' };
	const m5Guide = { meta_kaggle_id: '18599', kaggle_slug: 'm5-forecasting-accuracy', slug: 'm5-forecasting-accuracy' };

	assert.equal(catalogGuideMatchesRecord(homeCreditRow, homeCreditGuide), true);
	assert.equal(catalogGuideMatchesRecord(m5Row, m5Guide), true);
	assert.equal(catalogGuideMatchesRecord({ ...homeCreditRow, guide_slug: m5Row.guide_slug }, m5Guide), false);
	assert.equal(catalogGuideMatchesRecord({ ...m5Row, id: homeCreditRow.id }, m5Guide), false);
	assert.equal(catalogGuideMatchesRecord({ ...homeCreditRow, slug: m5Row.slug }, homeCreditGuide), false);
});

test('catalog filters restore from and round-trip to shareable URLs', () => {
	const filters = readCatalogFilters('?q=WRMSSE+validation&category=Featured&state=closed&level=2');
	assert.deepEqual(filters, {
		query: 'WRMSSE validation',
		category: 'Featured',
		state: 'closed',
		level: '2',
	});
	assert.equal(serializeCatalogFilters(filters), 'q=WRMSSE+validation&category=Featured&state=closed&level=2');
	assert.equal(serializeCatalogFilters({ query: '  ', category: '', state: '', level: '' }), '');
});

test('the catalog page uses the shared publication and URL filter policies', async () => {
	const page = await readFile(new URL('../src/pages/competitions/index.astro', import.meta.url), 'utf8');
	assert.match(page, /getCatalogCardPresentation\(competition\)/);
	assert.match(page, /readCatalogFilters\(window\.location\.search\)/);
	assert.match(page, /serializeCatalogState\(/);
});

const publishedTitanic = {
 id: '1', title: 'Titanic', slug: 'titanic', category: 'Getting Started', record_state: 'active',
 completeness_level: '2', editorial_status: 'published', guide_slug: 'titanic',
 reviewed_by: 'GPT-6 Luna Max', reviewed_at: '2026-10-01',
};
const rows = [publishedTitanic,
 {...publishedTitanic, id: '2', title: 'Titanic archive', editorial_status: 'queued'},
 {...publishedTitanic, id: '3', title: 'Titanic draft', editorial_status: 'in-review'},
 {...publishedTitanic, id: '4', title: 'House Prices', slug: 'house-prices', guide_slug: 'house-prices'},
];

test('typing, filtering and clearing never widen available-guide scope', () => {
 for (const query of ['T', 'Ti', 'Tit', 'Titanic', '']) {
  const filters = {query, category: '', state: '', level: ''};
  const url = serializeCatalogState(filters, false);
  assert.equal(usesArchiveView(url), false);
  const restored = readCatalogFilters(url);
  assert.deepEqual(filterCatalog(rows, restored, usesArchiveView(url)).map(row=>row.id), query ? ['1'] : ['1', '4']);
 }
 for (const search of ['?category=Getting+Started', '?state=active', '?level=2', '?page=2&q=Titanic']) {
  assert.equal(usesArchiveView(search), false);
 }
});

test('only an explicit archive action widens scope and retains filters', () => {
 const filters = {query:'Titanic', category:'Getting Started', state:'active', level:''};
 const url = serializeCatalogState(filters, true, 2);
 assert.equal(usesArchiveView(url), true);
 assert.equal(new URLSearchParams(url).get('page'), '2');
 assert.deepEqual(readCatalogFilters(url), filters);
 assert.deepEqual(filterCatalog(rows, readCatalogFilters(url), true).map(row=>row.id), ['1', '2', '3']);
 assert.equal(new URLSearchParams(serializeCatalogState(filters, false, 2)).has('page'), false);
 assert.deepEqual(filterCatalog(rows, {...filters, level:'2'}, true).map(row=>row.id), ['1']);
});

test('guide-empty results remain empty until archive is explicitly selected', () => {
 const archiveOnly = {...publishedTitanic, title:'Unpublished lesson', editorial_status:'draft'};
 const filters = {query:'Unpublished', category:'', state:'', level:''};
 assert.deepEqual(filterCatalog([archiveOnly], filters, false), []);
 assert.deepEqual(filterCatalog([archiveOnly], filters, true), [archiveOnly]);
});

test('Level 1 is structurally guide-less: the guide view can never match it', () => {
 const filters = {query:'', category:'', state:'', level:'1'};
 // Every guide-view row carries a Level 2/3 presentation, so Level 1 is empty there.
 assert.deepEqual(filterCatalog(rows, filters, false), []);
 // The archive view shows the catalog-only (Level 1) rows instead.
 assert.deepEqual(filterCatalog(rows, filters, true).map(row=>row.id), ['2', '3']);
 assert.equal(levelFilterRequiresArchiveView('1', false), true);
 assert.equal(levelFilterRequiresArchiveView('1', true), false);
 assert.equal(levelFilterRequiresArchiveView('2', false), false);
 assert.equal(levelFilterRequiresArchiveView('', false), false);
 assert.equal(resolveCatalogView(filters, false), true);
 assert.equal(resolveCatalogView(filters, true), true);
 assert.equal(resolveCatalogView({...filters, level:'2'}, false), false);
 assert.equal(resolveCatalogView({...filters, level:''}, false), false);
});

test('a Level 1 selection persists view=all and level=1 and restores the catalog rows', () => {
 const filters = {query:'', category:'', state:'', level:'1'};
 const url = serializeCatalogState(filters, resolveCatalogView(filters, false));
 assert.equal(usesArchiveView(url), true);
 assert.equal(new URLSearchParams(url).get('level'), '1');
 const restored = readCatalogFilters(url);
 assert.deepEqual(restored, filters);
 assert.equal(resolveCatalogView(restored, usesArchiveView(url)), true);
 assert.deepEqual(filterCatalog(rows, restored, usesArchiveView(url)).map(row=>row.id), ['2', '3']);
});

test('the state filter is generated from the snapshot, never hard-coded dead options', async () => {
 const page = await readFile(new URL('../src/pages/competitions/index.astro', import.meta.url), 'utf8');
 assert.match(page, /statesInSnapshot\.has\(option\.value\)/);
 assert.match(page, /stateOptions\.map/);
 assert.doesNotMatch(page, /<option value="upcoming">/);
 assert.doesNotMatch(page, /<option value="undated">/);
});

// Execute the page's real event handlers with a deterministic DOM, history and fetch.
// This catches wiring errors that URL-policy-only tests cannot see.
async function catalogPageHarness(fetchRequest, initialSearch = '') {
 const { default: ts } = await import('typescript');
 const { runInNewContext } = await import('node:vm');
 const { bootstrapCovers, compactCatalog, expandCatalog, paginateCatalog } = await import('../src/content/discovery-index.js');
 const { createLatestTask } = await import('../src/content/loading-policy.js');
 const source = await readFile(new URL('../src/pages/competitions/index.astro', import.meta.url), 'utf8');
 const script = source.match(/<script>\s*([\s\S]*?)<\/script>/)[1].replace(/import[\s\S]*?from ['"][^'"]+['"];\s*/g, '');
 const archive = [publishedTitanic, rows[3], ...Array.from({length: 249}, (_,index) => ({...rows[1], id:String(index+5)}))];
 class Element {
  value = ''; hidden = false; disabled = false; textContent = ''; innerHTML = ''; dataset = {}; attrs = {}; listeners = {};
  addEventListener(event, callback) { this.listeners[event] = callback; }
  setAttribute(name,value) { this.attrs[name] = value; }
  getAttribute(name) { return this.attrs[name]; }
  emit(event) { this.listeners[event]?.(); }
 }
 const elements = Object.fromEntries(['query','category','state','level','summary','results','published-guides','result-region','retry','pagination','previous','next','last','page-label','guide-records','archive-view','guide-view'].map(id=>['#'+id,new Element()]));
 elements['#guide-records'].textContent = JSON.stringify([publishedTitanic, rows[3]]);
 const cards = [publishedTitanic, rows[3]].map(row=> {
  const card = new Element();
  card.querySelector = () => ({getAttribute:()=>getCatalogCardPresentation(row).guideHref});
  return card;
 });
 elements['#published-guides'].querySelectorAll = () => cards;
 // Issue #184: the built page ships the bootstrap asset, the full asset and
 // the coverage facets; the harness mirrors that wiring.
 elements['.catalog-shell'] = {dataset:{catalogAsset:'/data/competition-discovery.json',catalogFullAsset:'/data/competition-discovery-full.json',catalogBootstrapMeta:JSON.stringify({complete_states:['active'],complete_levels:['2']})}};
 const location = new URL(`http://local.test/competitions/${initialSearch}`);
 const entries = [location.href]; let cursor = 0;
 const listeners = {};
 const setUrl = url => { location.href = new URL(url,location).href; };
 const history = {
  pushState(_state,_title,url) { entries.splice(cursor+1); setUrl(url); entries.push(location.href); cursor++; },
  replaceState(_state,_title,url) { setUrl(url); entries[cursor] = location.href; },
  go(delta) { cursor += delta; setUrl(entries[cursor]); listeners.popstate(); },
 };
 const timers = new Map(); let timerId = 0; let fetchCount = 0; const fetchedUrls = [];
 // The bootstrap answer keeps only what the trim keeps (open rows plus guide
 // rows) and reports schema 2; the full snapshot keeps every row at schema 1.
 const bootstrapArchive = archive.filter(row=>row.record_state!=='closed' || getCatalogCardPresentation(row).guideHref!==null);
 runInNewContext(ts.transpileModule(script, {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText, {
  document:{querySelector:selector=>elements[selector], documentElement:{dataset:{}}},
  window:{location,history,addEventListener:(event,callback)=>{listeners[event]=callback;}}, location,
  URLSearchParams, Intl, Date, setTimeout:callback=>{timers.set(++timerId,callback);return timerId;}, clearTimeout:id=>timers.delete(id),
  fetch:async(url)=>{fetchCount++; fetchedUrls.push(String(url)); if (fetchRequest) await fetchRequest(fetchCount);
   const payload = String(url).endsWith('-full.json') ? compactCatalog(archive,'2026-10-02') : {...compactCatalog(bootstrapArchive,'2026-10-02'),schema_version:2};
   return {ok:true,json:async()=>payload};},
  createLatestTask, bootstrapCovers, expandCatalog, paginateCatalog, getCatalogCardPresentation, readCatalogFilters, serializeCatalogState, usesArchiveView, filterCatalog, levelFilterRequiresArchiveView, resolveCatalogView, renderGuideCardDetails,
 });
 const flush = async()=>{ for(const callback of [...timers.values()]) {timers.clear();callback();} await new Promise(resolve=>setImmediate(resolve)); };
 return {elements,cards,entries,location,history,flush,fetchCount:()=>fetchCount,fetchedUrls};
}

test('page handlers group typing and restore guide query/filter/results through Back and Forward', async()=>{
 const h = await catalogPageHarness();
 const {elements:e} = h;
 assert.equal(e['#summary'].textContent,'Showing 1–2 of 2 available guides.');
 for(const value of ['T','Ti','Titanic']) {e['#query'].value=value;e['#query'].emit('input');}
 assert.equal(h.entries.length,1,'keystrokes must not replace or append committed history');
 assert.equal(h.location.search,'');
 await h.flush();
 assert.equal(h.entries.length,2);
 assert.equal(h.location.search,'?q=Titanic');
 assert.equal(e['#summary'].textContent,'Showing 1–1 of 1 available guides.');
 assert.deepEqual(h.cards.map(card=>card.hidden),[false,true]);
 e['#category'].value='Featured';e['#category'].emit('change');
 assert.equal(h.entries.length,3);
 assert.equal(e['#summary'].textContent,'No available guides match these filters.');
 assert.match(e['#results'].innerHTML,/view=all/);
 // Empty guide state with a query also offers the full-text search cross-link.
 assert.match(e['#results'].innerHTML,/href="\/search\/\?q=Titanic"/);
 assert.match(e['#results'].innerHTML,/Search guide text for/);
 h.history.go(-1);await h.flush();
 assert.equal(e['#query'].value,'Titanic');assert.equal(e['#category'].value,'');
 assert.equal(e['#summary'].textContent,'Showing 1–1 of 1 available guides.');
 h.history.go(1);await h.flush();
 assert.equal(e['#category'].value,'Featured');
 assert.equal(e['#summary'].textContent,'No available guides match these filters.');
 assert.equal(h.entries.length,3,'restoring history must not append entries');
 assert.equal(h.fetchCount(),0,'guide filtering must not request the archive');
 e['#category'].value='';e['#category'].emit('change');
 e['#query'].value='';e['#query'].emit('input');await h.flush();
 assert.equal(e['#summary'].textContent,'Showing 1–2 of 2 available guides.');
 h.history.go(-1);await h.flush();
 assert.equal(e['#query'].value,'Titanic');
 assert.equal(e['#summary'].textContent,'Showing 1–1 of 1 available guides.');
 h.history.go(1);await h.flush();
 assert.equal(e['#query'].value,'');
 assert.deepEqual(h.cards.map(card=>card.hidden),[false,false]);
});

test('empty states offer full-text guide search only when a query exists',async()=>{
 // Guide view: a filter-only empty state (no query) keeps the archive link and
 // must not advertise a full-text search for an empty query.
 const h=await catalogPageHarness(), e=h.elements;
 e['#state'].value='closed';e['#state'].emit('change');
 assert.equal(e['#summary'].textContent,'No available guides match these filters.');
 assert.match(e['#results'].innerHTML,/view=all/);
 assert.doesNotMatch(e['#results'].innerHTML,/\/search\/\?q=/);
 // Archive view: a query that matches nothing offers the /search/?q= cross-link.
 h.history.pushState({},'',e['#archive-view'].href);h.history.go(0);await h.flush();
 e['#query'].value='no-such-competition';e['#query'].emit('input');await h.flush();
 assert.equal(e['#summary'].textContent,'No archive competitions match these filters.');
 assert.match(e['#results'].innerHTML,/href="\/search\/\?q=no-such-competition"/);
 assert.match(e['#results'].innerHTML,/Search guide text for &ldquo;no-such-competition&rdquo;/);
});

test('page handlers retain explicit archive scope and restore archive counts/pages in both directions',async()=>{
 const h=await catalogPageHarness(), e=h.elements;
 // Following a scope link performs browser navigation, represented here by its URL.
 h.history.pushState({},'',e['#archive-view'].href);h.history.go(0);await h.flush();
 assert.equal(h.fetchCount(),1);
 assert.equal(e['#summary'].textContent,'Showing 1–100 of 251 archive matches.');
 e['#next'].emit('click');
 assert.equal(e['#page-label'].textContent,'Page 2 of 3');
 assert.equal(new URLSearchParams(h.location.search).get('page'),'2');
 e['#query'].value='House';e['#query'].emit('input');await h.flush();
 assert.equal(e['#page-label'].textContent,'Page 1 of 1');
 assert.equal(e['#summary'].textContent,'Showing 1–1 of 1 archive matches.');
 h.history.go(-1);await h.flush();
 assert.equal(e['#query'].value,'');assert.equal(e['#page-label'].textContent,'Page 2 of 3');
 assert.equal(e['#summary'].textContent,'Showing 101–200 of 251 archive matches.');
 assert.equal(e['#previous'].disabled,false);assert.equal(e['#next'].disabled,false);
 h.history.go(1);await h.flush();
 assert.equal(e['#query'].value,'House');assert.equal(e['#page-label'].textContent,'Page 1 of 1');
 assert.equal(e['#summary'].textContent,'Showing 1–1 of 1 archive matches.');
 assert.equal(usesArchiveView(h.location.search),true);
 assert.equal(h.entries.length,4);
 h.history.go(-3);await h.flush();
 assert.equal(usesArchiveView(h.location.search),false);
 assert.equal(e['#guide-view'].attrs['aria-current'],'page');
 assert.equal(e['#summary'].textContent,'Showing 1–2 of 2 available guides.');
 h.history.go(3);await h.flush();
 assert.equal(usesArchiveView(h.location.search),true);
 assert.equal(e['#query'].value,'House');
 assert.equal(e['#summary'].textContent,'Showing 1–1 of 1 archive matches.');
 assert.equal(h.fetchCount(),1);
});


test('history restoration cancels a pending archive result and its late failure',async()=>{
 let reject;
 const delayed = new Promise((_resolve,onReject)=>{reject=onReject;});
 const h=await catalogPageHarness(count=>count===1 ? delayed : Promise.resolve()), e=h.elements;
 h.history.pushState({},'',e['#archive-view'].href);h.history.go(0);await h.flush();
 assert.equal(e['#result-region'].attrs['aria-busy'],'true');
 e['#query'].value='Titanic';e['#query'].emit('input');
 h.history.go(-1);await h.flush();
 assert.equal(e['#summary'].textContent,'Showing 1–2 of 2 available guides.');
 assert.equal(e['#result-region'].attrs['aria-busy'],'false');
 reject(new Error('late offline failure'));await h.flush();
 assert.equal(e['#summary'].textContent,'Showing 1–2 of 2 available guides.');
 assert.equal(e['#retry'].hidden,true);
 h.history.go(1);await h.flush();
 assert.equal(e['#summary'].textContent,'Showing 1–100 of 251 archive matches.');
 assert.equal(h.fetchCount(),2);
});


test('scope links capture the latest typed query before the debounce commits history',async()=>{
 const h=await catalogPageHarness(), e=h.elements;
 e['#query'].value='Titanic';e['#query'].emit('input');
 assert.equal(h.entries.length,1);
 assert.equal(h.location.search,'');
 assert.equal(new URLSearchParams(e['#archive-view'].href).get('q'),'Titanic');
 assert.equal(new URLSearchParams(e['#guide-view'].href).get('q'),'Titanic');
 // Follow the archive link immediately, without flushing the pending typing timer.
 h.history.pushState({},'',e['#archive-view'].href);h.history.go(0);await h.flush();
 assert.equal(e['#query'].value,'Titanic');
 assert.equal(usesArchiveView(h.location.search),true);
 assert.equal(e['#summary'].textContent,'Showing 1–100 of 250 archive matches.');
 assert.equal(h.entries.length,2);
});

test('selecting Level 1 in the guide view switches to the archive with the level applied',async()=>{
 const h=await catalogPageHarness(), e=h.elements;
 assert.equal(e['#summary'].textContent,'Showing 1–2 of 2 available guides.');
 e['#level'].value='1';e['#level'].emit('change');
 await h.flush();
 assert.equal(usesArchiveView(h.location.search),true);
 assert.equal(new URLSearchParams(h.location.search).get('level'),'1');
 assert.equal(h.fetchCount(),1,'the Level 1 rows must actually load from the archive');
 assert.equal(e['#summary'].textContent,'Showing 1–100 of 249 archive matches.');
 assert.equal(e['#archive-view'].attrs['aria-current'],'page');
 assert.equal(e['#guide-view'].attrs['aria-current'],'false');
 assert.equal(new URLSearchParams(e['#guide-view'].href).has('level'),false,'the guide link must not return to an unsatisfiable Level 1 filter');
 // Back returns to the guide view without the unsatisfiable Level 1 filter.
 h.history.go(-1);await h.flush();
 assert.equal(usesArchiveView(h.location.search),false);
 assert.equal(e['#level'].value,'');
 assert.equal(e['#summary'].textContent,'Showing 1–2 of 2 available guides.');
 assert.equal(h.fetchCount(),1,'restoring the guide view must not refetch the archive');
 assert.equal(h.entries.length,2,'restoring history must not append entries');
});

test('a persisted Level 1 URL without the archive view resolves to the archive view',async()=>{
 const h=await catalogPageHarness(null,'?level=1'), e=h.elements;
 await h.flush();
 assert.equal(e['#level'].value,'1');
 assert.equal(usesArchiveView(h.location.search),true);
 assert.equal(new URLSearchParams(h.location.search).get('level'),'1');
 assert.equal(h.fetchCount(),1);
 assert.equal(e['#summary'].textContent,'Showing 1–100 of 249 archive matches.');
 assert.equal(e['#archive-view'].attrs['aria-current'],'page');
});

// Issue #184: asset selection for the archive fetch. Covered filters take the
// slim bootstrap at the canonical path; filters that reach past the trim load
// the full snapshot, and a bootstrap load tops up lazily when filters deepen.
test('covered archive filters fetch the slim bootstrap; uncovered filters load the full snapshot',async()=>{
 const h=await catalogPageHarness(null,'?view=all&state=active');
 await h.flush();
 assert.equal(h.fetchCount(),1);
 assert.deepEqual(h.fetchedUrls,['/data/competition-discovery.json']);
 assert.equal(h.elements['#summary'].textContent,'Showing 1–100 of 251 archive matches.');
 // Level 2 is covered too: every guide row survives the bootstrap trim.
 const g=await catalogPageHarness(null,'?view=all&level=2');
 await g.flush();
 assert.equal(g.fetchCount(),1);
 assert.deepEqual(g.fetchedUrls,['/data/competition-discovery.json']);
 assert.equal(g.elements['#summary'].textContent,'Showing 1–2 of 2 archive matches.');
 // Uncovered entries go straight to the full snapshot: no bootstrap round trip.
 const i=await catalogPageHarness(null,'?view=all');
 await i.flush();
 assert.deepEqual(i.fetchedUrls,['/data/competition-discovery-full.json']);
 const j=await catalogPageHarness(null,'?view=all&state=closed');
 await j.flush();
 assert.deepEqual(j.fetchedUrls,['/data/competition-discovery-full.json']);
 assert.equal(j.elements['#summary'].textContent,'No archive competitions match these filters.');
 // Query-only and category-only filters are never covered by the facets.
 const k=await catalogPageHarness(null,'?view=all&q=Titanic');
 await k.flush();
 assert.deepEqual(k.fetchedUrls,['/data/competition-discovery-full.json']);
 assert.equal(k.elements['#summary'].textContent,'Showing 1–100 of 250 archive matches.');
});

test('deepening filters after a bootstrap load lazily fetches the full snapshot',async()=>{
 const h=await catalogPageHarness(null,'?view=all&state=active');
 await h.flush();
 assert.deepEqual(h.fetchedUrls,['/data/competition-discovery.json']);
 assert.equal(h.elements['#summary'].textContent,'Showing 1–100 of 251 archive matches.');
 // closed reaches past the trim: the bootstrap tops up with the full snapshot.
 h.elements['#state'].value='closed';h.elements['#state'].emit('change');
 await h.flush();
 assert.deepEqual(h.fetchedUrls,['/data/competition-discovery.json','/data/competition-discovery-full.json']);
 assert.equal(h.elements['#summary'].textContent,'No archive competitions match these filters.');
 // Back to a covered filter: the loaded full snapshot answers it without a refetch.
 h.elements['#state'].value='active';h.elements['#state'].emit('change');
 await h.flush();
 assert.equal(h.fetchCount(),2);
 assert.equal(h.elements['#summary'].textContent,'Showing 1–100 of 251 archive matches.');
});
