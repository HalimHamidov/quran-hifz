import {sceneHTML,stopScenes,ayahTile} from './scenes.js?v=1.0.0.36';
import {KEY,dayKey,load,persist,freshState,verifyAyah,record,countRead} from '../../assets/js/progress.js';
import {completeReview} from '../../assets/js/murajaah.js';
import {splitBasmala} from '../../assets/js/arabic.js';
import {BLOCKS,PARTS,PLAN,range,key,partFor,tag,audioURL,learned,dueVerses,streak,choices} from './model.js?v=1.0.0.35';

const $=id=>document.getElementById(id), all=range(1,83);
const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,caption)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(caption)} ↗</a>`;
const btn=(label,action,value='',attrs='')=>`<button type="button" data-action="${action}" data-value="${esc(value)}" ${attrs}>${esc(label)}</button>`;
const json=async url=>{const r=await fetch(new URL(url,import.meta.url));if(!r.ok)throw Error('HTTP '+r.status);return r.json();};
const ar=(text,cls='')=>`<span lang="ar" dir="rtl" class="arabic ${cls}">${esc(text)}</span>`;
let texts,surahs,study,state,storageReady=true,active=1,scope=all,scopeLabel='Вся сура',revealed=false,quiz=[],turn=0,rangePractice=false;
const audio=$('audio'), audioUI=$('player');
let audioQueue=[],track=0,played=0,partPlayback=false;
let pictureStep=0, singlePicture=false;
const posKey='quran-hifz:yasin-position:v1', themeKey='quran-hifz:yasin-theme:v1';
function safeGet(k){try{return localStorage.getItem(k);}catch{return null;}}
function notify(text,isError=false){$('message').textContent=text;$('message').classList.toggle('error',isError);}
function applyTheme(theme){
 if(theme==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=theme;
 $('theme').textContent='Тема: '+({auto:'авто',light:'светлая',dark:'тёмная'}[theme]);
}
let theme=safeGet(themeKey);if(!['light','dark','auto'].includes(theme))theme='auto';applyTheme(theme);
$('theme').onclick=()=>{theme={auto:'dark',dark:'light',light:'auto'}[theme];applyTheme(theme);try{localStorage.setItem(themeKey,theme);}catch{}};
const at=n=>splitBasmala(texts[36][n-1].text,36,n);
const hint=(n,count=2)=>at(n).verse.split(/\s+/u).slice(0,count).join(' ');
function optionHint(n){let size=2;while(size<12&&quiz.some(other=>other!==n&&hint(other,size)===hint(n,size)))size++;return hint(n,size);}
const verseLabel=n=>'36:'+n;
function write(change){
 if(storageReady)try{state=load(localStorage,surahs,texts);}catch{storageReady=false;}
 change(state);
 if(storageReady)try{persist(localStorage,state);}catch{storageReady=false;}
 if(!storageReady)notify('Прогресс сейчас доступен только на этой открытой странице: хранилище недоступно или повреждено. Резервная копия не перезаписана.',true);
 refresh();
}
function savePosition(){
 try{localStorage.setItem(posKey,String(active));}catch{}
}
function refresh(){
 const count=all.filter(n=>learned(state,n)).length;
 const parts=PARTS.filter(([,a,b])=>range(a,b).every(n=>learned(state,n))).length;
 const blocks=BLOCKS.filter((_,i)=>PARTS.filter(p=>p[0]===i).every(([,a,b])=>range(a,b).every(n=>learned(state,n)))).length;
 $('stats').innerHTML=[[count+' / 83','аятов выучено'],[parts+' / 17','частей освоено'],[blocks+' / 7','блоков завершено'],[Math.round(count/83*100)+'%','суры выучено'],[streak(state.activity),'дней подряд · весь Quran Hifz']].map(([x,y])=>`<div class="metric"><strong>${x}</strong><small>${y}</small></div>`).join('');
 $('progress').value=count;$('resume').disabled=false;$('review').disabled=count===0;
 const due=dueVerses(state);$('due-list').innerHTML=due.length?`<p>К повторению: <strong>${due.length}</strong></p><div class="chips">${btn('Начать повторение','due')}${due.map(n=>btn(verseLabel(n),'due-one',n)).join('')}</div>`:'<p>На сегодня нет назначенных повторений.</p>';
 document.querySelectorAll('[data-part-count]').forEach(el=>{const [,a,b]=PARTS[Number(el.dataset.partCount)];el.textContent=range(a,b).filter(n=>learned(state,n)).length+'/'+(b-a+1);});
}
function drawStructure(){
 $('map').innerHTML=BLOCKS.map(([i,title,color],b)=>{const ps=PARTS.filter(p=>p[0]===b);return btn(i+' · '+title,'block',b,`style="--block:${color}" aria-controls="block-${b}" aria-expanded="false" title="Аяты ${tag(ps[0][1],ps.at(-1)[2])}"`);}).join('');
 $('blocks').innerHTML=BLOCKS.map(([i,title,color],b)=>{const ps=PARTS.map((p,index)=>[p,index]).filter(([p])=>p[0]===b);const a=ps[0][0][1],z=ps.at(-1)[0][2];return `<details class="panel block" id="block-${b}" style="--block:${color}"><summary>${i} · ${title} <small class="range-tag">· ${tag(a,z)}</small></summary><div class="actions">${btn('Слушать и повторять блок','play-block',b)}</div>${ps.map(([[,lo,hi,name],p])=>`<details class="part" id="part-${p}"><summary>${name} <small class="range-tag">· ${tag(lo,hi)} · <span data-part-count="${p}"></span></small></summary><div><div data-part-scene="${p}"></div><div class="actions">${btn('Учить часть','part',p)}${btn('Слушать часть','play-part',p)}${btn('Вспомнить по картинке','picture',p)}</div><div class="ayah-collage" aria-label="Карточки аятов"></div></div></details>`).join('')}</details>`;}).join('');
 for(const d of $('blocks').querySelectorAll('.part')) {
  d.addEventListener('toggle',()=>{
   const slot=d.querySelector('[data-part-scene]');
   if(d.open&&!slot.firstElementChild){
    const p=Number(slot.dataset.partScene),[,lo,hi]=PARTS[p];
    slot.innerHTML=sceneHTML('part',p+1,d.id);
    d.querySelector('.ayah-collage').innerHTML=range(lo,hi).map(ayahTile).join('');
   }
   if(!d.open)stopScenes(d);
  });
 }
 $('blocks').addEventListener('toggle',e=>{if(!e.target.open)stopScenes(e.target);},true);
 for(const d of $('blocks').querySelectorAll('.block'))d.addEventListener('toggle',()=>document.querySelector(`[aria-controls="${d.id}"]`)?.setAttribute('aria-expanded',String(d.open)));
 $('plan').innerHTML=PLAN.map(([a,b,title],i)=>`<li>${btn(title+' · '+tag(a,b),'plan',i,'aria-label="День '+(i+1)+': '+esc(title)+' · '+tag(a,b)+'"')}</li>`).join('');
}
function translations(v){const render=(value,label,lang)=>`<div class="translation" lang="${lang}"><small>${label}</small><p>${esc(typeof value==='string'?value:value?.text)}</p>${value?.footnotes?`<details><summary>${lang==='tg'?'Тавзеҳот':'Сноски'}</summary><p>${esc(value.footnotes)}</p></details>`:''}</div>`;return render(v.ru,'Перевод смыслов · Русский','ru')+render(v.tg,'Тарҷумаи маъноҳо · Тоҷикӣ','tg');}
function wordContent(v){
 const tokens=at(v.n).verse.split(/\s+/u).filter(s=>/\p{L}/u.test(s));const source=v.words||[];
 return `<details><summary>Пословный разбор</summary><p class="muted">Учебные значения отдельных слов, не связный перевод.</p><ol class="words" dir="rtl">${tokens.map((token,i)=>{const w=source[i];return `<li>${ar(token)}<bdi dir="ltr">${esc(Array.isArray(w)?w[1]:w?.ru||w?.en||w?.gloss||w||'')}</bdi><br><small>${link('https://corpus.quran.com/wordmorphology.jsp?location=(36:'+v.n+':'+(i+1)+')','Разбор')}</small></li>`;}).join('')}</ol></details>`;
}
function focusCurrent(){
 $('practice').scrollIntoView({block:'start'});
 $('practice-title').tabIndex=-1;$('practice-title').focus({preventScroll:true});
}
function renderPicture(p) {
 const previous=singlePicture?active>1:p>0;
 const following=singlePicture?active<83:p+1<PARTS.length;
 $('current').innerHTML=sceneHTML(singlePicture?'ayah':'part',singlePicture?active:p+1,'recall')+
  '<div id="picture-steps">'+
  '<button type="button" data-action="picture-answer" hidden>Показать аяты</button>'+
  '<div class="picture-answer" id="picture-answer" hidden></div></div>'+
  '<div class="actions">'+btn('← Предыдущая сцена','scene-prev','',previous?'':'disabled')+
  btn('Следующая сцена →','scene-next','',following?'':'disabled')+'</div>';
 if(pictureStep>0)$('picture-steps').querySelector('button').hidden=pictureStep>1;
 if(pictureStep===2)showPictureAnswer(p);
}
function showPictureAnswer(p) {
 const [,first,last,title]=PARTS[p];
 const lo=singlePicture?active:first,hi=singlePicture?active:last;
 pictureStep=2;
 const answer=$('picture-answer');
 $('picture-steps').querySelector('button').hidden=true;
 answer.hidden=false;
 answer.innerHTML='<h3 tabindex="-1">'+(singlePicture?verseLabel(active):esc(title)+' · '+tag(lo,hi))+'</h3>'+
  btn('Послушать аль-Хусари','picture-play',p,'class="primary"')+
  '<ul>'+range(lo,hi).map(n=>{const a=at(n);return '<li><small>'+verseLabel(n)+'</small>'+
   (a.basmala?ar(a.basmala,'basmala'):'')+ar(a.verse)+'</li>';}).join('')+'</ul>';
}
$('current').addEventListener('scenehint',()=>{
 if($('mode').value!=='picture'||pictureStep!==0)return;
 pictureStep=1;
 $('picture-steps').querySelector('button').hidden=false;
});
function render(){
 const mode=$('mode').value,v=study.verses[active-1],p=partFor(active);
 stopScenes($('current'));
 const picture=mode==='picture';
 document.body.classList.toggle('picture-mode',picture);
 $('range-summary').hidden=picture;
 if(picture){
  audioUI.hidden=!partPlayback;
  renderPicture(p);
  return;
 }
 const show=mode==='study'||mode==='listen'||revealed;
 prepareInlineAudio(show);
 const scopePos=scope.indexOf(active);
 $('range-summary').textContent=scopeLabel+' · '+(scopePos+1)+' из '+scope.length;
 const num=verseLabel(active);
 const top=mode==='study'||mode==='listen'?sceneHTML('ayah',active,'active'):'';
 const base=at(active), text=show?`${base.basmala?ar(base.basmala,'basmala'):''}${ar(base.verse)}`:mode==='hint'?ar(hint(active)+' …'):'';
 const quizBody=mode==='sequence'?`<div><p>${active===83?'Сура завершена. После 36:83 следующего аята в ней нет.':'Как начинается следующий аят? Выберите правильное продолжение.'}</p><div class="actions">${quiz.map(n=>btn(optionHint(n),'guess',n,'dir="rtl" lang="ar"')).join('')}</div><p id="quiz-feedback" role="status"></p></div>`:'';
 $('current').innerHTML=top+`<article class="verse" id="ayah-${active}"><div class="verse-bar"><h3>${num}</h3><label class="check"><input id="learned" type="checkbox" ${learned(state,active)?'checked':''}> Выучено</label></div>
 ${text?`<p dir="rtl">${text}</p>`:''}${!show&&mode!=='sequence'?btn('Показать ответ','reveal'):''}${mode==='sequence'?'<p class="muted">Текущий аят:</p>'+ar(base.verse):''}
 ${quizBody}
 ${show?`<p class="translit"><small>Латинская транскрипция · учебная подсказка, не замена чтению с учителем</small><br>${esc(v.transliteration)}</p>${translations(v)}<div class="tafsir"><h4>Смысл аята · по тафсиру ас-Саади</h4><p>${esc(v.tafsir)}</p>${link('https://quran.ksu.edu.sa/tafseer/saadi/sura36-aya'+active+'.html','Тафсир к аяту')}</div>${wordContent(v)}`:''}
 <div class="actions">${btn('← Предыдущий','move',-1,scopePos<1?'disabled':'')}${btn('Слушать аят','play',active)}${show?btn('Вспомнить этот аят','single-picture',active):''}${btn('Отметить чтение','read',active)}${btn('Следующий →','move',1,scopePos>=scope.length-1?'disabled':'')}</div>
 ${rangePractice&&learned(state,active)?`<div class="actions"><p>Удалось вспомнить?</p>${btn('Вспомнил','grade','yes')}${btn('Нужно повторить','grade','no')}</div>`:''}</article>`;
}
function select(n,{scroll=false,quiet=false}={}){
 active=n;revealed=false;pictureStep=0;quiz=choices(n);savePosition();if(!quiet)notify('');render();if(scroll)focusCurrent();
}
function stop(){
 turn++;partPlayback=false;audioQueue=[];audio.pause();audio.removeAttribute('src');audio.load();audioUI.hidden=true;$('audio-status').textContent='';
}
function startScope(ns,label,{auto=false,mode=null,loop=false,review=false,start=ns[0]}={}){
 if(!ns.length)return;
 stop();stopScenes($('blocks'));scope=ns;scopeLabel=label;rangePractice=review;
 if(mode)$('mode').value=mode;
 $('loop').checked=loop;if(auto)$('advance').checked=true;
 select(start,{scroll:true});if(auto)play(start);
}
function prepareInlineAudio(visible){
 audioUI.hidden=!visible;
 if(!visible)return;
 const url=audioURL(active);
 if(audio.src!==url){audio.src=url;$('audio-status').textContent='';}
}
function prepareQueue(n){
 const pos=scope.indexOf(n);
 audioQueue=$('advance').checked||$('loop').checked?scope.slice(Math.max(0,pos)):[n];
 track=0;played=0;
}
audio.addEventListener('play',()=>{
 if(!audioQueue.length){prepareQueue(active);updateAudioStatus(active);}
});
function play(n){
 partPlayback=false;prepareQueue(n);switchTrack(n);audioUI.scrollIntoView({block:'nearest'});
}
function updateAudioStatus(n){
 const repeats=Number($('repeats').value);
 $('audio-status').textContent=`${verseLabel(n)} · повтор ${Math.min(played+1,repeats)} из ${repeats}`;
}
function runAudio(){
 const token=++turn;
 audio.play().catch(()=>{if(token===turn&&!audio.error)$('audio-status').textContent+=' · Если звук не начался, нажмите ▶ на плеере.';});
}
function switchTrack(n){
 if(!partPlayback&&active!==n)select(n,{quiet:true});
 audioUI.hidden=false;audio.src=audioURL(n);updateAudioStatus(n);runAudio();
}
audio.addEventListener('error',()=>{
 if(!audio.getAttribute('src'))return;
 $('audio-status').innerHTML='Запись не загрузилась. '+btn('Повторить загрузку','audio-retry');
});
audio.addEventListener('ended',()=>{
 const n=audioQueue[track];if(!n)return;
 write(s=>{const r=record(s,key(n));r.listens=Math.min(1000000,r.listens+1);const day=dayKey();s.activity[day]=Math.min(1000000,(s.activity[day]||0)+1);});played++;
 if(played<Number($('repeats').value)){audio.currentTime=0;updateAudioStatus(n);runAudio();return;}
 played=0;
 if(track+1<audioQueue.length&&(partPlayback||$('advance').checked||$('loop').checked)){switchTrack(audioQueue[++track]);return;}
 if(!partPlayback&&$('loop').checked){audioQueue=[...scope];track=0;switchTrack(audioQueue[0]);return;}
 if(partPlayback){
  track=0;played=0;audio.src=audioURL(audioQueue[0]);
 }else{audioQueue=[];}
 $('audio-status').textContent='Прослушивание завершено.';
});
function move(delta){const next=scope[scope.indexOf(active)+delta];if(next){stop();select(next);const id=delta<0?-1:1;$('current').querySelector(`[data-action="move"][data-value="${id}"]:not(:disabled)`)?.focus();}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]');if(!b||!state)return;
 const action=b.dataset.action,x=Number(b.dataset.value),part=PARTS[x];
 if(action==='block'){const d=$('block-'+x);d.open=true;d.scrollIntoView({block:'start'});d.querySelector('summary').focus({preventScroll:true});return;}
 if(action==='quick-picture'||action==='quick-audio'||action==='single-picture'){
  const p=partFor(active),[,a,z,label]=PARTS[p];
  singlePicture=action==='single-picture';
  const listen=action==='quick-audio';
  startScope(range(a,z),label,{mode:listen?'listen':'picture',auto:listen,start:active});return;
 }
 if(action==='picture-answer'){
  showPictureAnswer(partFor(active));$('picture-answer').querySelector('h3').focus();return;
 }
 if(action==='picture-play'){
  const [,lo,hi]=PARTS[x];
  partPlayback=true;audioQueue=singlePicture?[active]:range(lo,hi);track=0;played=0;
  switchTrack(audioQueue[0]);audioUI.scrollIntoView({block:'nearest'});return;
 }
 if(action==='scene-prev'||action==='scene-next'){
  const delta=action==='scene-prev'?-1:1;
  if(singlePicture){
   const n=active+delta;
   if(n<1||n>83)return;
   const [,lo,hi,title]=PARTS[partFor(n)];
   startScope(range(lo,hi),title,{mode:'picture',start:n});return;
  }
  const p=partFor(active)+delta;
  if(!PARTS[p])return;
  const [,lo,hi,title]=PARTS[p];
  startScope(range(lo,hi),title,{mode:'picture'});return;
 }
 if(action==='audio-retry'){
  const n=audioQueue[track]||active;
  if(!audioQueue.length)prepareQueue(n);
  switchTrack(n);return;
 }
 if(action==='part'||action==='play-part'||action==='picture'){
  singlePicture=false;
  const [,a,z,label]=part;
  startScope(range(a,z),label,{mode:action==='picture'?'picture':action==='play-part'?'listen':'study',auto:action==='play-part'});return;
 }
 if(action==='play-block'){const ps=PARTS.filter(p=>p[0]===x);startScope(range(ps[0][1],ps.at(-1)[2]),BLOCKS[x][1],{mode:'listen',auto:true,loop:true});return;}
 if(action==='ayah'){const i=partFor(x),[,a,z,label]=PARTS[i];startScope(range(a,z),label,{start:x,mode:'study'});return;}
 if(action==='plan'){const [a,z,label]=PLAN[x];startScope(range(a,z),'День '+(x+1)+' · '+label,{mode:x>=17?'recall':'study'});return;}
 if(action==='due'||action==='due-one'){const ns=dueVerses(state);startScope(ns,'Интервальное повторение',{start:action==='due-one'?x:ns[0],mode:'recall',review:true});return;}
 if(action==='reveal'){revealed=true;render();$('current').querySelector('h3').tabIndex=-1;$('current').querySelector('h3').focus({preventScroll:true});return;}
 if(action==='play'){play(x);return;}
 if(action==='move'){move(x);return;}
 if(action==='read'){write(s=>countRead(s,key(active)));notify('Чтение отмечено.');return;}
 if(action==='grade'){
  const ok=b.dataset.value==='yes',n=active;
  write(s=>{if(learned(s,n)){completeReview(s,key(n),ok);const d=dayKey();s.activity[d]=Math.min(1000000,(s.activity[d]||0)+1);}});
  render();notify(ok?'Аят повторён.':'Следующая проверка завтра.');return;
 }
 if(action==='guess'){
  const feedback=$('quiz-feedback');if(x!==active+1){feedback.textContent='Не этот аят. Попробуйте ещё раз.';return;}
  feedback.innerHTML='Верно: '+verseLabel(x)+'. '+btn('Дальше','quizNext',x);feedback.querySelector('button').focus();return;
 }
 if(action==='quizNext'){scope=all;scopeLabel='Последовательность · вся сура';select(x);return;}
});
$('current').addEventListener('change',e=>{
 if(e.target.id!=='learned')return;const n=active,checked=e.target.checked;
 write(s=>{if(checked){verifyAyah(s,key(n));const d=dayKey();s.activity[d]=Math.min(1000000,(s.activity[d]||0)+1);}
 else{const r=record(s,key(n));Object.assign(r,{learned:false,verifiedAt:null,due:null,interval:0});}});
});
$('mode').onchange=()=>{if(!state)return;singlePicture=false;stop();stopScenes($('blocks'));revealed=false;pictureStep=0;quiz=choices(active);notify('');render();};
$('resume').onclick=()=>{const n=Number(safeGet(posKey));startScope(all,'Вся сура',{start:n>=1&&n<=83?n:active,mode:'study'});};
$('review').onclick=()=>startScope(all.filter(n=>learned(state,n)),'Все выученные аяты',{mode:'recall',review:true});
window.addEventListener('storage',e=>{if(!state||e.key!==KEY)return;try{state=load(localStorage,surahs,texts);refresh();if($('learned'))$('learned').checked=learned(state,active);}catch{storageReady=false;}});
function sourceHTML(){
 const entries=study.sources||[];
 return `<ul>${entries.map(x=>`<li>${link(x.url,x.label)}${x.note?' · '+esc(x.note):''}</li>`).join('')}</ul><p class="muted">Картинки не являются исторической реконструкцией или толкованием. Латиница не передаёт все правила таджвида. Изучайте произношение по записи и с преподавателем.</p>`;
}
(async()=>{
 const [q,s,d]=await Promise.all([json('../../data/ayahs.json'),json('../../data/surahs.json'),json('../../data/yasin-study.json?v=1.0.0.35')]);
 texts=q.surahs;surahs=s.surahs||s;study=d;
 if(texts[36]?.length!==83||study.verses?.length!==83||study.verses.some((v,i)=>v.n!==i+1))throw Error('Не совпало количество аятов.');
 try{state=load(localStorage,surahs,texts);}catch{state=freshState();storageReady=false;}
 drawStructure();$('sources').innerHTML=sourceHTML();
 const match=/^#ayah-(\d+)$/.exec(location.hash),n=Number(match?.[1]||safeGet(posKey));
 active=n>=1&&n<=83?n:1;quiz=choices(active);refresh();render();
 if(match&&active===n)focusCurrent();
 if(!storageReady)notify('Прогресс в браузере недоступен. Существующая резервная копия не перезаписана.',true);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('../../service-worker.js').catch(()=>{});
})().catch(e=>{console.error(e);$('due-list').textContent='Данные не загружены.';notify('Не удалось загрузить данные суры. Обновите страницу или проверьте соединение.',true);});
