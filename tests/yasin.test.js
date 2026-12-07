import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {freshState,verifyAyah} from '../assets/js/progress.js';
import {completeReview} from '../assets/js/murajaah.js';
import {splitBasmala} from '../assets/js/arabic.js';
import {BLOCKS,PARTS,PLAN,range,partFor,audioURL,choices,dueVerses,streak} from '../surahs/036-yasin/model.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url));
const study=JSON.parse(read('data/yasin-study.json'));
const text=JSON.parse(read('data/ayahs.json')).surahs[36];
test('Yasin learning map and plan are contiguous',()=>{
  assert.equal(BLOCKS.length,7);assert.equal(PARTS.length,17);assert.equal(PLAN.length,21);
  assert.deepEqual(PARTS.flatMap(([,a,b])=>range(a,b)),range(1,83));
  assert.deepEqual(PLAN.slice(17).map(p=>p.slice(0,2)),[[1,32],[33,50],[51,83],[1,83]]);
  assert.equal(partFor(83),16);
});
test('83 verses, both complete translations and exact local Uthmani token counts',()=>{
  assert.equal(text.length,83);assert.equal(study.verses.length,83);
  assert.ok(splitBasmala(text[0].text,36,1).basmala);
  study.verses.forEach((v,i)=>{
    assert.equal(v.n,i+1);assert.ok(v.ru.text.trim()&&v.tg.text.trim()&&v.tafsir.trim()&&v.transliteration.trim());
    assert.equal(v.words.length,splitBasmala(text[i].text,36,v.n).verse.split(/\s+/u).filter(w=>/\p{L}/u.test(w)).length);
    assert.ok(v.words.every(w=>w.trim()));
    assert.match(audioURL(v.n),/\/Husary_128kbps\/036\d{3}\.mp3$/);
  });
});
test('17 unique local WebP illustrations',()=>{
 const images=range(1,17).map(n=>read('assets/images/yasin/'+String(n).padStart(2,'0')+'.webp'));
 assert.equal(new Set(images.map(b=>b.toString('base64'))).size,17);
 for(const b of images){assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');}
});
test('shared spaced review intervals and overdue filters',()=>{
 const s=freshState();verifyAyah(s,'36:1','2026-01-01');
 assert.deepEqual(dueVerses(s,'2026-01-01'),[]);
 for(const [today,next] of [['2026-01-02','2026-01-05'],['2026-01-05','2026-01-12'],['2026-01-12','2026-01-26'],['2026-01-26','2026-02-25']]){
   assert.deepEqual(dueVerses(s,today),[1]);completeReview(s,'36:1',true,today);assert.equal(s.ayahs['36:1'].due,next);
 }
 completeReview(s,'36:1',false,'2026-02-26');assert.equal(s.ayahs['36:1'].due,'2026-02-27');
 assert.equal(streak({'2026-01-01':1,'2026-01-02':2},'2026-01-03'),2);
 for(const n of range(1,82)){const q=choices(n,()=>.5);assert.equal(new Set(q).size,3);assert.ok(q.includes(n+1));assert.ok(!q.includes(n));}
 assert.deepEqual(choices(83),[]);
});

test('all 100 visual cues have independent WebP files and an accessible recall question',async()=>{
 const {partScenes,ayahScenes}=await import('../surahs/036-yasin/scene-data.js');
 assert.equal(partScenes.length,17);
 assert.equal(ayahScenes.length,83);
 const images=new Set();
 for(const [folder,scenes] of [['',partScenes],['ayah/',ayahScenes]]){
  scenes.forEach(([description,question,x,y,movement],i)=>{
   assert.ok(description.length>8&&question.endsWith('?'));
   assert.ok(x>0&&x<100&&y>0&&y<100);
   assert.ok(['boat','water','cloud','leaves','light'].includes(movement));
   const b=read('assets/images/yasin/'+folder+String(i+1).padStart(2,'0')+'.webp');
   assert.equal(b.toString('ascii',8,12),'WEBP');
   images.add(b.toString('base64'));
  });
 }
 assert.equal(images.size,100);
});
