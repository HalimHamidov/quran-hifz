import {dayKey,dateAfter,dayNumber} from '../../assets/js/progress.js';
export const BLOCKS=[
 ['I','Пророчество','#b58b36'],['II','История города','#b27352'],['III','Знамения природы','#58936f'],
 ['IV','Неблагодарность','#8a7a51'],['V','Судный день','#8267a3'],['VI','Милости Аллаха','#498990'],['VII','Воскрешение','#587ba7']
];
export const PARTS=[
 [0,1,6,'Коран и пророческая миссия','Открытый Коран'],
 [0,7,12,'Предостережение и запись деяний','Закрытая дорога и книга деяний'],
 [1,13,19,'Три посланника','Древний город'],
 [1,20,27,'Верующий мужчина','Дорога от окраины города'],
 [1,28,32,'Гибель отвергшего посланников народа','Опустевший древний город'],
 [2,33,36,'Оживление земли','Плодородная земля и растения'],
 [2,37,40,'День, ночь, Солнце и Луна','Небесные светила'],
 [2,41,44,'Корабли и спасение','Корабль в море'],
 [3,45,50,'Неблагодарность и наступление Часа','Пустые весы и тревожное небо'],
 [4,51,54,'Воскрешение и суд','Условные весы справедливости'],
 [4,55,58,'Обитатели Рая','Условный образ сада с реками'],
 [4,59,62,'Грешники и обман шайтана','Разветвляющиеся дороги'],
 [4,63,68,'Воздаяние и свидетельство тела','Условная книга деяний'],
 [5,69,70,'Коран не является поэзией','Оформление рукописи без надписей'],
 [5,71,76,'Милости Аллаха','Пастбища и природные богатства'],
 [6,77,80,'Доказательство воскрешения','Сухие кости и зелёное дерево'],
 [6,81,83,'Всемогущество Аллаха','Земля, звёзды и галактики']
];
export const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
export const PLAN=[...PARTS.map(([,a,b,title])=>[a,b,title]),[1,32,'Повторение'],[33,50,'Повторение'],[51,83,'Повторение'],[1,83,'Вся сура наизусть']];
export const key=n=>'36:'+n;
export const partFor=n=>PARTS.findIndex(([,a,b])=>a<=n&&n<=b);
export const tag=(a,b)=>a===b?String(a):a+'–'+b;
export const audioURL=n=>'https://everyayah.com/data/Husary_128kbps/036'+String(n).padStart(3,'0')+'.mp3';
export const learned=(state,n)=>state.ayahs[key(n)]?.learned===true;
export const dueVerses=(state,today=dayKey())=>range(1,83).filter(n=>{const r=state.ayahs[key(n)];return r?.learned&&r.due&&r.due<=today;});
export function streak(activity,today=dayKey()){
 let d=activity[today]>0?today:dateAfter(today,-1),total=0;
 for (;activity[d]>0&&total<dayNumber(today)+1;d=dateAfter(d,-1))total++;
 return total;
}
export function choices(n,rng=Math.random){
 if(n<1||n>=83)return [];
 const answer=n+1, opts=[answer];
 const pool=range(Math.max(1,n-4),Math.min(83,n+5)).filter(x=>x!==answer&&x!==n);
 while(opts.length<3)opts.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);
 for(let i=opts.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]];}
 return opts;
}
