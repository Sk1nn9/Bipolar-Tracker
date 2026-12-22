const $=id=>document.getElementById(id),KEY='priliv';
const EMO=['Радость','Эйфория','Вдохновение','Любовь','Благодарность','Гордость','Уверенность','Энтузиазм','Общительность','Интерес','Азарт','Спокойствие','Усталость','Апатия','Одиночество','Грусть','Вина','Тревога','Злость','Страх','Безнадёжность','Суицидальные мысли'];
const EC=['#2fa96a','#38ae68','#42b467','#4dbb66','#5dc061','#6bc35e','#74c55c','#88c957','#9ccc52','#b4ce4e','#c3cf4a','#d6ca48','#e8c547','#ebb043','#ee9b3f','#ee8a3c','#e9753b','#e4603a','#da4c3a','#d13b3b','#b0263c','#8b1e3f'];
const HAB=[['sex','Секс'],['mas','Мастурбация'],['cig','Сигареты'],['alc','Алкоголь']],HC=['#4dbb66','#c3cf4a','#ee8a3c','#d13b3b'];
const ink=c=>['#8b1e3f','#b0263c','#d13b3b'].includes(c)?'#fff':'#121318';
const NAMES=['Крайне тяжёлый спад','Тяжёлый спад','Выраженный спад','Спад','Лёгкий спад','Ровно','Лёгкий подъём','Подъём','Гипомания','Выраженный подъём','Мания'];
const COL=['#8b1e3f','#b0263c','#d13b3b','#e4603a','#ee8a3c','#e8c547','#c3cf4a','#9ccc52','#74c55c','#4dbb66','#2fa96a'];
const pc=(k,m)=>k=='mood'?COL[Math.round(m)+5]:k=='energy'?[COL[2],COL[4],COL[5],COL[7],COL[10]][Math.round(m)-1]:k=='irr'?[COL[10],COL[5],COL[4],COL[1]][Math.round(m)]:k=='sleep'?(m<5?COL[2]:m<7?COL[5]:m<=9.5?COL[9]:COL[4]):HC[HAB.findIndex(x=>x[0]==k)];
const scale=e=>{if(e.s!==5){e.mood=Math.sign(e.mood)*Math.round(Math.abs(e.mood)*5/3);e.s=5}e.hab=e.hab||{};return e};
let data=[],canSave=true,draft,days=7;
try{data=JSON.parse(localStorage.getItem(KEY)||'[]').map(scale)}catch(e){canSave=false;$('msg').textContent='Не удалось прочитать данные, сохранение отключено.'}
const store=()=>{if(!canSave)return false;try{localStorage.setItem(KEY,JSON.stringify(data));return true}catch(e){return false}};
const local=t=>new Date(t-new Date(t).getTimezoneOffset()*6e4).toISOString().slice(0,16);
function group(id,opts,key,multi,cols){const box=$(id);box.innerHTML='';opts.forEach(([v,label])=>{const b=document.createElement('button');b.textContent=label;
const on=key=='hab'?!!draft.hab[v]:multi?draft.emo.includes(v):draft[key]===v,c=cols[opts.findIndex(o=>o[0]===v)];b.className=on?'c on':'c';b.style.setProperty('--c',c);b.style.setProperty('--ink',ink(c));b.setAttribute('aria-pressed',on);
b.onclick=()=>{if(key=='hab'){if(on)delete draft.hab[v];else draft.hab[v]=1}else if(multi)draft.emo=on?draft.emo.filter(x=>x!==v):[...draft.emo,v];else draft[key]=on?null:v;form()};box.append(b)})}
function form(){group('mood',[-5,-4,-3,-2,-1,0,1,2,3,4,5].map(v=>[v,v>0?'+'+v:v]),'mood',false,COL);
$('moodName').textContent=draft.mood==null?'−5 тяжёлый спад, 0 ровно, +5 мания':NAMES[draft.mood+5];
$('help').hidden=!draft.emo.includes('Суицидальные мысли');
group('emo',EMO.map(e=>[e,e]),'',true,EC);group('hab',HAB,'hab',true,HC);group('energy',[1,2,3,4,5].map(v=>[v,v]),'energy',false,[COL[2],COL[4],COL[5],COL[7],COL[10]]);
group('irr',[[0,'Нет'],[1,'Слабая'],[2,'Заметная'],[3,'Сильная']],'irr',false,[COL[10],COL[5],COL[4],COL[1]]);group('med',[[1,'Принял'],[0,'Пропустил']],'med',false,[COL[9],COL[2]])}
function reset(){draft={mood:null,emo:[],energy:null,irr:null,med:null,hab:{},s:5};$('sleep').value='';$('when').value=local(Date.now());form()}
$('save').onclick=()=>{if(draft.mood==null){$('msg').textContent='Выберите настроение от −5 до +5.';return}
const s=parseFloat($('sleep').value);
data.push({...draft,sleep:s>=0&&s<=24?s:null,t:new Date($('when').value).getTime()||Date.now()});data.sort((a,b)=>a.t-b.t);
$('msg').textContent=store()?'Запись сохранена.':'Не сохранилось: память браузера недоступна.';reset();render()};
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
function chart(title,key,min,max,rows,start,step,n,sum){
const X=i=>30+(n>1?i*(320/(n-1)):160),Y=v=>130-(v-min)/(max-min)*118;
let s='',path='',b=Array.from({length:n},()=>[]);
rows.forEach(e=>{if(e[key]!=null){const i=Math.floor((new Date(e.t).setHours(12,0,0,0)-start)/864e5/step);if(b[i])b[i].push(e[key])}});
if(sum)max=Math.max(1,...b.map(v=>v.reduce((x,y)=>x+y,0)));
[min,(min+max)/2,max].forEach(v=>s+=`<line x1="26" x2="354" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--l)"/><text x="0" y="${Y(v)+4}">${v}</text>`);
b.forEach((v,i)=>{if(!v.length)return;const m=sum?v.reduce((x,y)=>x+y,0):avg(v),c=pc(key,sum?0:m);
path+=(path?'L':'M')+X(i)+' '+Y(m);
if(!sum)s+=`<line x1="${X(i)}" x2="${X(i)}" y1="${Y(Math.min(...v))}" y2="${Y(Math.max(...v))}" stroke="${c}" stroke-width="3" opacity=".4"/>`;s+=`<circle cx="${X(i)}" cy="${Y(m)}" r="${n>40?2.5:4}" fill="${c}" stroke="#fff" stroke-width=".7"/>`});
[0,n-1].forEach(i=>s+=`<text x="${X(i)}" y="148" text-anchor="${i?'end':'start'}">${new Date(start+i*step*864e5).toLocaleDateString('ru',{day:'numeric',month:'short'})}</text>`);
return `<section><h2>${title}</h2>${path?`<svg viewBox="0 0 360 152" role="img" aria-label="${title}"><path d="${path}" fill="none" stroke="var(--a)" stroke-width="1.5"/>${s}</svg>`:'<small>Пока нет данных за этот период.</small>'}</section>`}
function render(){
group2();
const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-days+1);const start=d.getTime(),from=new Date(start).setHours(0,0,0,0);
const rows=data.filter(e=>e.t>=from&&new Date(e.t).setHours(0,0,0,0)<=Date.now()),step=days>90?7:1,n=Math.ceil(days/step);
const meds=rows.filter(e=>e.med!=null),count={};rows.forEach(e=>e.emo.forEach(x=>count[x]=(count[x]||0)+1));
const top=EMO.filter(x=>count[x]).map(x=>[x,count[x]]),most=Math.max(1,...top.map(x=>x[1]));
$('charts').innerHTML=chart('Настроение','mood',-5,5,rows,start,step,n)+chart('Сон, часов','sleep',0,16,rows,start,step,n)+chart('Энергия','energy',1,5,rows,start,step,n)+chart('Раздражительность','irr',0,3,rows,start,step,n)+
HAB.map(([k,l])=>chart(l+(step>1?', дней в неделю':', дни с отметкой'),k,0,1,[...new Map(rows.filter(e=>e.hab[k]).map(e=>[new Date(e.t).toDateString(),{t:e.t,[k]:1}])).values()],start,step,n,true)).join('')+
`<section><h2>Лекарства и эмоции</h2><div>${meds.length?`Приём отмечен в ${Math.round(avg(meds.map(e=>e.med))*100)}% записей о лекарствах`:'О лекарствах записей нет'}</div>${top.map(([k,v])=>`<div>${k}: ${v}<div style="height:6px;border-radius:3px;background:${EC[EMO.indexOf(k)]};width:${v/most*100}%"></div></div>`).join('')}<small>${step>1?'На графиках точка означает среднее за 7 дней':'Точка означает среднее за день'}, полоска — разброс от минимума до максимума.</small></section>`;
const L=$('list');L.innerHTML=rows.length?'':'<small>Здесь появятся ваши записи.</small>';
[...rows].reverse().slice(0,100).forEach(e=>{const el=document.createElement('div');el.className='item';
el.innerHTML=`<div><b style="color:${COL[e.mood+5]}">${NAMES[e.mood+5]}</b><br><small>${new Date(e.t).toLocaleString('ru',{dateStyle:'medium',timeStyle:'short'})}<br>${EMO.filter(x=>e.emo.includes(x)).map(x=>`<span class="tag" style="background:${EC[EMO.indexOf(x)]};color:${ink(EC[EMO.indexOf(x)])}">${x}</span>`).join('')}${HAB.filter(([k])=>e.hab[k]).map(([k,l])=>`<br>${l}`).join('')}</small></div>`;
const b=document.createElement('button');b.textContent='Удалить';let armed;b.onclick=()=>{if(!armed){armed=1;b.textContent='Точно удалить?';return}data=data.filter(x=>x!==e);store();render()};el.append(b);L.append(el)})}
function group2(){const box=$('range');box.innerHTML='';[[7,'Неделя'],[30,'Месяц'],[90,'3 мес'],[180,'6 мес'],[365,'Год']].forEach(([v,l])=>{const b=document.createElement('button');b.textContent=l;b.className=v==days?'on':'';b.onclick=()=>{days=v;render()};box.append(b)})}
$('pdf').onclick=()=>print();
$('exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='bipolyarka-'+local(Date.now()).slice(0,10)+'.json';a.click()};
$('imp').onchange=async ev=>{try{const num=(v,a,b)=>typeof v=='number'&&v>=a&&v<=b?v:null;
const inc=JSON.parse(await ev.target.files[0].text()).map(e=>({t:+e.t,s:e.s,mood:num(e.mood,-5,5),hab:Object.fromEntries(HAB.map(([k])=>[k,num((e.hab||{})[k],1,200)&&1]).filter(x=>x[1])),emo:(e.emo||[]).filter(x=>EMO.includes(x)),energy:num(e.energy,1,5),irr:num(e.irr,0,3),med:num(e.med,0,1),sleep:num(e.sleep,0,24)})).filter(e=>e.t&&Number.isInteger(e.mood)).map(scale);
const have=new Set(data.map(e=>e.t));data=data.concat(inc.filter(e=>!have.has(e.t))).sort((a,b)=>a.t-b.t);
$('msg').textContent=store()?'Копия загружена.':'Не удалось сохранить копию.';render()}catch(e){alert('Это не файл копии трекера.')}ev.target.value=''};
reset();render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
