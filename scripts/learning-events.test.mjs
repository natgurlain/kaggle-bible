import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFile, readdir} from 'node:fs/promises';
import {parse} from 'yaml';
import {learningEvent, completionTransition} from '../src/content/learning-events.js';
const known = {guides:['titanic'], exercises:['titanic-group-rules']};
test('events use only known content and reconstruct minimal payloads', () => {
 assert.deepEqual(learningEvent('guide_discovery','titanic',known),{version:1,name:'guide_discovery',guide:'titanic'});
 for(const id of ['unknown','titanic?email=private','https://example.org/titanic']) assert.equal(learningEvent('guide_discovery',id,known),null);
 assert.equal(learningEvent('guide_discovery','titanic-group-rules',known),null);
 assert.equal(learningEvent('arbitrary','titanic',known),null);
 assert.equal(learningEvent('exercise_start',{id:'titanic-group-rules',text:'secret'},known),null);
 assert.deepEqual(Object.keys(learningEvent('exercise_start','titanic-group-rules',known)),['version','name','exercise']);
});
test('download never completes, report is reversible and duplicate report is ignored', () => {
 assert.deepEqual(completionTransition(false,'download'),{completed:false,event:null});
 assert.deepEqual(completionTransition(false,'report'),{completed:true,event:'self_reported_completion'});
 assert.deepEqual(completionTransition(true,'report'),{completed:true,event:null});
 assert.deepEqual(completionTransition(true,'undo'),{completed:false,event:'completion_withdrawn'});
 assert.deepEqual(completionTransition(false,'undo'),{completed:false,event:null});
});

// Derivation drift guard (#144): LearningEvents.astro derives its allowlist from
// learningLibrary(). This case derives the same set and pins it to the content: every
// published guide/exercise slug stays eligible and every draft/blocked slug stays
// rejected. learningLibrary() needs the astro:content runtime, so the virtual module is
// stubbed with a loader reading the same content files Astro loads (entry ids from
// data.id; competition references resolved like reference('competitions')).
registerHooks({
 resolve(specifier,context,nextResolve){
  if(specifier==='astro:content') return {url:'astro-content-collection-stub',shortCircuit:true};
  return nextResolve(specifier,context);
 },
 load(url,context,nextLoad){
  if(url!=='astro-content-collection-stub') return nextLoad(url,context);
  return {format:'module',source:`
   const cache=new Map();
   export async function getCollection(name){
    if(!cache.has(name)) cache.set(name,await globalThis.__loadContentCollection(name));
    return cache.get(name);
   }
   export function defineCollection(config){return config;}
  `,shortCircuit:true};
 },
});

async function loadContentCollection(name){
 const root=new URL('..',import.meta.url);
 const directories={
  competitions:['src/content/competitions','.md'],
  solutions:['src/content/solutions','.yaml'],
  sources:['src/content/sources','.yaml'],
  practices:['src/content/practices','.md'],
  exercises:['src/content/exercises','.json'],
 };
 if(!Object.hasOwn(directories,name)) throw new Error(`unsupported collection ${name}`);
 const [dir,extension]=directories[name];
 const entries=[];
 if(extension==='.json'){
  const competitions=await loadContentCollection('competitions');
  const byId=new Map(competitions.map(entry=>[entry.id,entry]));
  for(const file of await readdir(new URL(dir,root))){
   if(!file.endsWith('.json')) continue;
   const data=JSON.parse(await readFile(new URL(`${dir}/${file}`,root),'utf8'));
   if(typeof data.competition_id==='string') data.competition_id=byId.get(data.competition_id);
   entries.push({id:data.id,data,body:''});
  }
  return entries;
 }
 for(const file of await readdir(new URL(dir,root))){
  if(!file.endsWith(extension)) continue;
  const raw=await readFile(new URL(`${dir}/${file}`,root),'utf8');
  const frontmatter=extension==='.md'?raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)/):null;
  const data=parse(frontmatter?frontmatter[1]:raw);
  entries.push({id:data.id,data,body:frontmatter?.[2]??''});
 }
 return entries;
}
globalThis.__loadContentCollection=loadContentCollection;

test('derived allowlist covers every published slug and rejects drafts',async()=>{
 const [{learningLibrary},{filterPublicGuides}]=await Promise.all([
  import('../src/content/learning-library.ts'),
  import('../src/content/publication-policy.js'),
 ]);
 const library=await learningLibrary();
 const derived={guides:library.guides.map(x=>x.data.slug),exercises:library.exercises.map(x=>x.entry.data.slug)};
 // Ground truth read straight from the content files, independent of learningLibrary().
 const [competitions,solutions,sources,practices,exercises]=await Promise.all([
  loadContentCollection('competitions'),
  loadContentCollection('solutions'),
  loadContentCollection('sources'),
  loadContentCollection('practices'),
  loadContentCollection('exercises'),
 ]);
 const context={solutions:new Map(solutions.map(x=>[x.id,x])),sources:new Map(sources.map(x=>[x.id,x])),practices:new Map(practices.map(x=>[x.id,x]))};
 const publishedGuideSlugs=filterPublicGuides(competitions,context).map(x=>x.data.slug);
 const publishedExerciseSlugs=exercises.filter(x=>x.data.status==='published').map(x=>x.data.slug);
 for(const slug of publishedGuideSlugs){
  assert.ok(derived.guides.includes(slug),`published guide ${slug} is missing from the derived allowlist`);
  assert.deepEqual(learningEvent('guide_discovery',slug,derived),{version:1,name:'guide_discovery',guide:slug});
 }
 for(const slug of publishedExerciseSlugs){
  assert.ok(derived.exercises.includes(slug),`published exercise ${slug} is missing from the derived allowlist`);
  assert.deepEqual(learningEvent('exercise_start',slug,derived),{version:1,name:'exercise_start',exercise:slug});
 }
 // The documented example payloads (docs/learning-events.md) stay eligible under the derivation.
 for(const slug of known.guides) assert.deepEqual(learningEvent('guide_discovery',slug,derived),{version:1,name:'guide_discovery',guide:slug});
 for(const slug of known.exercises) assert.deepEqual(learningEvent('exercise_start',slug,derived),{version:1,name:'exercise_start',exercise:slug});
 // Every draft/blocked slug (e.g. nlp-actual-data) stays rejected.
 for(const entry of competitions){
  if(publishedGuideSlugs.includes(entry.data.slug)) continue;
  assert.equal(learningEvent('guide_discovery',entry.data.slug,derived),null,`draft guide ${entry.data.slug} must be rejected`);
 }
 for(const entry of exercises){
  if(entry.data.status==='published') continue;
  assert.equal(learningEvent('exercise_start',entry.data.slug,derived),null,`draft exercise ${entry.data.slug} must be rejected`);
 }
});
