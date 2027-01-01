import { cats } from './data/felidae.js';
import { icon } from './felidae-icons.js';
import { habitat } from './felidae-habitat.js';

const $=id=>document.getElementById(id);
const sheet=$('sheet');
const read=(key,fallback)=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}};
const write=(key,val)=>{try{localStorage.setItem(key,val);return true}catch{return false}};
function historyData(){
  try{return JSON.parse(read('felidae_log_v1','{}'))||{}}catch{return {}}
}
const log=historyData(), total=cats.length;
let en=read('codex_lang','zh')==='en', index=0, acted=false, point=-1, dispose, toastTimer;
const t=(cn,us)=>en?us:cn, name=c=>t(...c.name);
const num=n=>String(n).padStart(2,'0');
const count=()=>cats.filter(c=>log[c.id]?.seen).length;
const button=(action,label,glyph,cls='round',inside='')=>`<button type="button" data-do="${action}" class="${cls}" title="${label}" aria-label="${label}">${glyph?icon(glyph):''}${inside}</button>`;
const thumb=c=>`<img src="assets/felidae/${c.id}-small.webp" alt="" style="object-position:${Math.max(0,c.focus[0]*3-100)}% 50%">`;
const display=habitat($('weather'));
function toast(s){
  $('notice').textContent=s;
  $('notice').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('notice').classList.remove('show'),2400);
}
function save(changes){
  const id=cats[index].id;
  log[id]={...log[id],...changes};
  return write('felidae_log_v1',JSON.stringify(log));
}
function header(){
  document.documentElement.lang=en?'en':'zh-CN';
  document.querySelector('.brand').title=t('万物息书 · 总览厅','Codex Naturae · Library');
  $('nav').innerHTML=`<button data-do="atlas" class="current">${icon('grid')}${t('物种图鉴','Field guide')}</button>
    <button data-do="compare">${icon('ruler')}${t('体型对比','Compare')}</button>
    <button data-do="journal">${icon('book')}${t('观察手册','Journal')}<small id="count">${count()} / ${total}</small></button>`;
  $('tools').innerHTML=`${button('sound',display.on?t('关闭环境音','Mute'):t('打开环境音','Enable ambience'),display.on?'sound':'mute')}
    ${button('lang',t('切换至英文','Switch to Chinese'),null,'lang',en?'中文':'EN')}
    <a class="back" href="index.html">${icon('arrow')}${t('总览厅','Library')}</a>`;
  $('footer').innerHTML=`<a href="index.html">${t('万物息书','CODEX NATURAE')}<i></i> VOL. IX &nbsp; · &nbsp; FELIDAE</a>
  <button data-do="sources">${icon('info')}${t('关于本卷与资料来源','About this volume & sources')}</button>`;
}
function pick(i){
  index=(i+total)%total;
  const c=cats[index];
  acted=false;
  point=-1;
  document.title=name(c)+t(' · 绒息猫书 | 万物息书',' · Felidae | Codex Naturae');
  if(location.hash!=='#'+c.id){
    try{history.replaceState(null,'','#'+c.id)}catch{}
  }
  $('habitat').dataset.cat=c.id;
  $('scene').classList.remove('acted');
  $('art').innerHTML=`<button data-do="act" class="image-action" aria-label="${t(...c.action)}">
     <img class="still" src="assets/felidae/${c.id}.webp" alt="${name(c)}" fetchpriority="high">
     <img class="event" src="assets/felidae/${c.id}-act.webp" alt="${t(...c.title)}" aria-hidden="true">
  </button>`;
  display.set(c.id,false);
  drawEntry();
  drawPoints();
  drawShelf();
  $('viewer').innerHTML=button('zoom',t('放大画面','Enlarge illustration'),'expand','glass round');
}
function drawEntry(){
  const c=cats[index],liked=log[c.id]?.liked;
  $('entry').innerHTML=`<div class="eyebrow">${icon('paw')} FELIDAE <i></i> ${num(index+1)} <span>/ ${num(total)}</span></div>
    <div class="title"><h1>${name(c)}</h1>
    ${button('like',liked?t('取消收藏','Remove favorite'):t('收藏','Favorite'),'heart',liked?'round liked':'round')}</div>
    <div class="subtitle">${en?c.name[0]:c.name[1]}<em>${c.latin}</em></div>
    <div class="place">${icon(c.icon)} ${t(...c.place)}</div>
    <p class="text">${acted?`<b>${t(...c.title)} · </b>`:''}${t(...(acted?c.record:c.intro))}</p>
    <dl>${['body','tail','weight'].map((key,i)=>`<div><dt>${t(['头体长','尾长','体重'][i],['Head & body','Tail','Weight'][i])}</dt><dd>${c[key].join('–')} <small>${i===2?'kg':'cm'}</small></dd></div>`).join('')}</dl>
    <div class="actions"><button class="primary" data-do="act">${icon(acted?'reset':c.glyph)}${acted?t('回到原景','Reset scene'):t(...c.action)}</button>
    <button class="secondary" data-do="model">${icon('cube')}${t('立体观察','View in 3D')}</button></div>`;
  $('entry').querySelector('[data-do=like]').setAttribute('aria-pressed',!!liked);
}
function drawShelf(){
  $('shelf').innerHTML=`${button('prev',t('上一个物种','Previous cat'),'prev')}
  <div class="species">${cats.map((c,i)=>`<button data-do="cat-${i}" class="tab" aria-current="${index===i}" aria-label="${name(c)}">
    <span class="portrait">${thumb(c)}${log[c.id]?.seen?'<i>'+icon('check')+'</i>':''}</span>
    <span class="tabname">${name(c)}<small>${en?c.name[0]:c.name[1]}</small></span></button>`).join('')}</div>
  ${button('next',t('下一个物种','Next cat'),'next')}`;
}
// Match object-fit:cover and object-position:50% 14% in the stage.
function alignMarkers(){
  const scene=$('scene'),layer=$('markers');
  const w=scene.clientWidth,h=scene.clientHeight;
  const scale=Math.max(w/3,h/2);
  Object.assign(layer.style,{width:scale*3+'px',height:scale*2+'px',
    left:(w-3*scale)*.5+'px',top:(h-2*scale)*.14+'px'});
  const tip=layer.querySelector('.tip');
  if(tip){
    tip.style.transform='';
    const box=scene.getBoundingClientRect(),r=tip.getBoundingClientRect();
    const x=Math.min(box.right-8-r.right,Math.max(0,box.left+8-r.left));
    const y=Math.min(box.bottom-8-r.bottom,Math.max(0,box.top+8-r.top));
    tip.style.transform='translate('+x+'px,'+y+'px)';
  }
}
new ResizeObserver(alignMarkers).observe($('scene'));
function drawPoints(){
  const points=cats[index].points;
  $('markers').innerHTML=acted?'':points.map(([x,y,cn,us,cnText,enText],i)=>`
    <div class="spot" style="left:${x}%;top:${y}%">
    ${button('point-'+i,t(cn,us),point===i?'close':'plus','dot')}
    ${point===i?`<div class="tip ${x>63?'align-end':''} ${y<50?'below':''}" role="status"><b>${t(cn,us)}</b>${t(cnText,enText)}</div>`:''}</div>`).join('');
  alignMarkers();
}
async function act(){
  if(point!==-1){point=-1;drawPoints()}
  const c=cats[index], wanted=!acted;
  const img=$('art').querySelector('.event');
  if(wanted&&!img.naturalWidth){
    try{await img.decode()}catch{if(img.isConnected) toast(t('画面未加载，请重试','Please try loading this scene again'));return}
    if(!img.isConnected)return;
  }
  acted=wanted;point=-1;
  $('scene').classList.toggle('acted',acted);
  img.setAttribute('aria-hidden',!acted);
  $('art').querySelector('.still').setAttribute('aria-hidden',acted);
  $('art').querySelector('button').setAttribute('aria-label',acted?t('回到原景','Reset scene'):t(...c.action));
  display.set(c.id,acted);
  if(acted) observe();
  drawEntry();drawPoints();
}
function observe(){
  const c=cats[index];
  if(!log[c.id]?.seen){
    const saved=save({seen:Date.now()});
    toast(saved?t('已记入观察手册 · ','Added to journal · ')+t(...c.title):t('仅在本页记录','Saved for this session'));
    $('count').textContent=count()+' / '+total;
    drawShelf();
  }
}
function openPanel(type,title,content){
  dispose?.(); dispose=null;
  sheet.className=type;
  sheet.innerHTML=`<div class="sheet-top"><h2 id="sheet-title">${title}</h2>${button('close',t('关闭','Close'),'close')}</div>${content}`;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
}
function journal(onlyLikes=false){
  openPanel('journal',t('观察手册','Field journal'),`
    <div class="filters"><button data-do="journal" aria-pressed="${!onlyLikes}">${t('观察记录','Observations')} · ${count()}/${total}</button>
    <button data-do="likes" aria-pressed="${onlyLikes}">${t('我的收藏','Favorites')} · ${cats.filter(c=>log[c.id]?.liked).length}</button></div>
    ${cats.map((c,i)=>{
      const stamp=log[c.id]?.seen;
      if(onlyLikes&&!log[c.id]?.liked)return '';
      return `<button data-do="cat-${i}" class="row">${thumb(c)}<span><strong>${name(c)}${stamp?' · '+t(...c.title):''}</strong>
      <small>${stamp?new Date(stamp).toLocaleDateString(en?'en-US':'zh-CN')+' · '+t(...c.record):t('去观察','Try it')+' · '+t(...c.action)}</small></span>${icon(stamp?'check':'next')}</button>`
    }).join('')||'<p>'+t('轻点物种名称旁的爱心，收藏喜欢的猫。','Tap the heart next to a species name to save it.')+'</p>'}
    <p class="note">${t('观察与收藏记录仅保存在当前浏览器。','Observations and favorites stay in this browser.')}</p>`);
}
function compare(key='body'){
  const labels=[['头体长','Head & body'],['尾长','Tail'],['体重','Weight']];
  const isWeight=key==='weight',max=Math.max(...cats.map(c=>c[key][1]));
  openPanel('compare',t('体型对比','Size comparison'),`
    <div class="filters">${['body','tail','weight'].map((k,i)=>`<button data-do="measure-${k}" aria-pressed="${k===key}">${t(...labels[i])}</button>`).join('')}</div>
    <p class="note">${t('深色线段为各物种的参考范围。头体长从鼻尖量到尾根。','Dark bars show the range for each species. Head and body length excludes the tail.')}</p>
    ${cats.map((c,i)=>`<button class="size" data-do="cat-${i}">${thumb(c)}
    <span><span class="size-title">${name(c)}<b>${c[key].join('–')} ${isWeight?'kg':'cm'}</b></span>
    <span class="bar"><i style="left:${100*c[key][0]/max}%;right:${100-100*c[key][1]/max}%"></i></span></span></button>`).join('')}
    <div class="scale"><span>0</span><span>${max/2}</span><span>${max} ${isWeight?'kg':'cm'}</span></div>
    <button class="source" data-do="sources">${t('数据来源','Sources')} ↗</button>`);
}
function sources(){
  openPanel('sources',t('关于本卷与资料来源','About & sources'),`
    <p>${t('《绒息猫书》是《万物息书》第九卷。五种野生猫科动物的体尺、分布和食性资料参考 IUCN 猫科动物专家组的物种档案。体尺会随年龄、性别和种群而变化。','This ninth volume of Codex Naturae follows five wild cats. Measurements and ranges come from the IUCN Cat Specialist Group species accounts. Size varies with age, sex and population.')}</p>
    <p>${t('场景与行为图为 AI 生成的毛绒风格插画，立体模型为程序化创作，环境音为合成音效。造型与行为经过艺术简化，插画和模型不按同一比例呈现。','AI-generated plush illustrations, procedural 3D models and synthesized ambience. The scenes simplify behavior and anatomy. Illustrations and models are not to scale.')}</p>
    ${cats.map(c=>`<div class="ref"><b>${name(c)}</b><a target="_blank" rel="noopener noreferrer" href="https://www.catsg.org/living-species-${c.species}">IUCN CatSG ↗</a>${c.ref?`<a target="_blank" rel="noopener noreferrer" href="${c.ref[1]}">${c.ref[0]} ↗</a>`:''}</div>`).join('')}`);
}
async function model(){
  const c=cats[index];
  openPanel('model',name(c)+' · '+t('立体观察','3D study'),`<div id="stage"><p>${t('正在准备模型…','Preparing the model…')}</p></div>
  <div class="model-foot"><small>${t('拖动旋转 · 滚轮缩放 · 轻点互动','Drag to turn · Scroll to zoom · Tap to interact')}</small>
  <div class="controls">${button('smaller',t('缩小','Zoom out'),'minus')}${button('bigger',t('放大','Zoom in'),'plus')}${button('reset',t('复位','Reset'),'reset')}
  <button class="primary" id="perform" disabled>${icon(c.glyph)}${t(...c.action)}</button></div></div>`);
  const stage=$('stage');
  try{
    const {mount}=await import('./felidae-model.js');
    if(!stage.isConnected||!sheet.open)return;
    const view=mount(stage,c.id,()=>{observe();display.effect(c.id)});
    dispose=view.dispose;
    $('perform').disabled=false;
    $('perform').onclick=view.play;
    for(const action of ['smaller','bigger','reset'])sheet.querySelector('[data-do='+action+']').onclick=()=>view.move(action);
  }catch(err){
    console.error(err);
    if(stage.isConnected){
      stage.innerHTML=`<img src="assets/felidae/${c.id}.webp" alt="${name(c)}">`;
      sheet.querySelector('.model-foot').textContent=t('此浏览器暂时无法显示 WebGL 立体模型，可在图鉴中观察行为。','3D requires WebGL. Try the behavior in the field guide.');
    }
  }
}
function zoom(){
  const c=cats[index];
  openPanel('zoom',name(c)+' · '+c.latin,`<div class="loupe"><img id="detail" src="assets/felidae/${c.id}${acted?'-act':''}.webp" alt="${name(c)}" draggable="false"></div>
    <p class="note">${t('轻点放大或还原，移动指针或拖动查看细节。','Tap to zoom or reset. Move or drag to examine details.')}</p>`);
  const photo=$('detail');
  let start,drag;
  function focus(e){
    const r=photo.parentNode.getBoundingClientRect();
    photo.style.transformOrigin=(e.clientX-r.left)/r.width*100+'% '+(e.clientY-r.top)/r.height*100+'%';
  }
  photo.onpointerdown=e=>{start=e;drag=false;photo.setPointerCapture(e.pointerId);focus(e)};
  photo.onpointermove=e=>{
    if(start&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>5)drag=true;
    focus(e);
  };
  photo.onpointerup=e=>{if(!drag)photo.classList.toggle('magnified');start=null};
}
const actions={
  prev:()=>pick(index-1),next:()=>pick(index+1),act,model,zoom,compare:()=>compare(),journal:()=>journal(),likes:()=>journal(true),sources,
  atlas:()=>{pick(index);window.scrollTo(0,0)},
  close:()=>sheet.close(),
  lang:()=>{en=!en;write('codex_lang',en?'en':'zh');header();drawEntry();drawShelf();drawPoints();$('viewer').innerHTML=button('zoom',t('放大画面','Enlarge illustration'),'expand','glass round');$('art').querySelector('button').setAttribute('aria-label',acted?t('回到原景','Reset scene'):t(...cats[index].action));document.title=name(cats[index])+t(' · 绒息猫书 | 万物息书',' · Felidae | Codex Naturae')},
  sound:async()=>{try{await display.toggle();header()}catch{toast(t('浏览器不支持环境音','Audio unavailable'))}},
  like:()=>{
    const liked=!log[cats[index].id]?.liked;
    const ok=save({liked});drawEntry();
    toast(ok?(liked?t('已收藏到观察手册','Saved to favorites'):t('已取消收藏','Removed from favorites')):t('仅在本页记录','Saved for this session'));
  }
};
document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-do]');
  if(!btn){
    if(point!==-1&&!e.target.closest('.tip')){point=-1;drawPoints()}
    return;
  }
  const action=btn.dataset.do;
  const [type,arg]=action.split('-');
  if(type==='point'){point=point===+arg?-1:+arg;drawPoints()}
  else if(type==='cat'){sheet.close();pick(+arg)}
  else if(type==='measure')compare(arg);
  else actions[action]?.();
  if(e.detail===0&&!btn.isConnected)document.querySelector((sheet.open?'dialog ':'')+'[data-do="'+action+'"]')?.focus({preventScroll:true});
});
sheet.addEventListener('close',()=>{dispose?.();dispose=null;sheet.innerHTML=''});
sheet.addEventListener('click',e=>{
  const r=sheet.getBoundingClientRect();
  if(e.target===sheet&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))sheet.close();
});
document.addEventListener('keydown',e=>{
  if(sheet.open||e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='ArrowLeft')pick(index-1);
  if(e.key==='ArrowRight')pick(index+1);
  if(e.key==='Escape'&&point!==-1){point=-1;drawPoints()}
});
// A horizontal swipe turns the page. Vertical gestures stay available for scrolling.
let swipeStart;
$('art').style.touchAction='pan-y';
$('art').onpointerdown=e=>{if(e.isPrimary)swipeStart=e};
$('art').onpointercancel=()=>{swipeStart=null};
$('art').onpointerup=e=>{
  if(!swipeStart||swipeStart.pointerId!==e.pointerId)return;
  const dx=e.clientX-swipeStart.clientX,dy=e.clientY-swipeStart.clientY;
  swipeStart=null;
  if(Math.abs(dx)>54&&Math.abs(dx)>1.5*Math.abs(dy)){
    pick(index+(dx>0?-1:1));
  }
};
function fromHash(){
  const id=location.hash.slice(1).replace(/^open=/,'');
  pick(Math.max(0,cats.findIndex(c=>c.id===id)));
}
window.addEventListener('hashchange',fromHash);
header();fromHash();
