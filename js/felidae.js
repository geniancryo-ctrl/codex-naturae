import { gathering } from './felidae-group.js';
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
const asset=file=>'assets/felidae/'+file;
let home=true,land=Number(read('felidae_land','0')),labels=read('felidae_labels','0')==='1';
if(![0,1,2].includes(land))land=0;
function gather(){
  home=true;point=-1;acted=false;
  document.body.classList.add('home');
  document.title=t('猫科全家福 · 绒息猫书 | 万物息书','The Cat Family · Felidae | Codex Naturae');
  if(location.hash&&location.hash!=='#group'){
    try{history.replaceState(null,'','#group')}catch{}
  }
  header();
  $('gather').innerHTML=gathering(cats,t,asset,land,labels);
  display.set('land'+land,false);
}
function changeLand(i){
  land=i;write('felidae_land',String(i));
  $('panorama').dataset.land=i;
  $('gather').querySelectorAll('.locations button').forEach((node,j)=>node.setAttribute('aria-pressed',i===j));
  display.set('land'+land,false);
}
function showLabels(){
  labels=!labels;write('felidae_labels',labels?'1':'0');
  $('panorama').classList.toggle('labeled',labels);
  $('gather').querySelector('.label-toggle').setAttribute('aria-pressed',labels);
}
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
  $('nav').innerHTML=`<button data-do="atlas" class="current">${icon(home?'paw':'arrow')}${home?t('猫科合影','Portrait'):t('返回合影','All cats')}</button>
    <button data-do="compare">${icon('ruler')}${t('体型对比','Compare')}</button>
    <button data-do="journal">${icon('book')}${t('观察手册','Journal')}<small id="count">${count()} / ${total}</small></button>`;
  $('tools').innerHTML=`${button('sound',display.on?t('关闭环境音','Mute'):t('打开环境音','Enable ambience'),display.on?'sound':'mute')}
    ${button('lang',t('切换至英文','Switch to Chinese'),null,'lang',en?'中文':'EN')}
    <a class="back" href="index.html">${icon('arrow')}${t('总览厅','Library')}</a>`;
  $('footer').innerHTML=`<a href="index.html">${t('万物息书','CODEX NATURAE')}<i></i> VOL. IX &nbsp; · &nbsp; FELIDAE</a>
  <button data-do="sources">${icon('info')}${t('关于本卷与资料来源','About this volume & sources')}</button>`;
}
function pick(i){
  const fromGroup=home;
  home=false;
  document.body.classList.remove('home');
  if(fromGroup) header();
  index=(i+total)%total;
  const c=cats[index];
  acted=false;
  point=-1;
  document.title=name(c)+t(' · 绒息猫书 | 万物息书',' · Felidae | Codex Naturae');
  if(location.hash!=='#'+c.id){
    try{
      if(fromGroup)history.pushState(null,'','#'+c.id);
      else history.replaceState(null,'','#'+c.id);
    }catch{location.hash=c.id}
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
    <button class="secondary" data-do="model">${icon('cube')}${t('毛绒手办','3D plush')}</button></div>`;
  $('entry').querySelector('[data-do=like]').setAttribute('aria-pressed',!!liked);
}
function drawShelf(){
  $('shelf').innerHTML=`${button('prev',t('上一个物种','Previous cat'),'prev')}
  <div class="species">${[-2,-1,0,1,2].map(step=>(index+step+total)%total).map(i=>{const c=cats[i];return `<button data-do="cat-${i}" class="tab" aria-current="${index===i}" aria-label="${name(c)}">
    <span class="portrait">${thumb(c)}${log[c.id]?.seen?'<i>'+icon('check')+'</i>':''}</span>
    <span class="tabname">${name(c)}<small>${en?c.name[0]:c.name[1]}</small></span></button>`}).join('')}</div>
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
function compare(key='height'){
    const labels=[['肩高','Shoulder'],['头体长','Head & body'],['尾长','Tail'],['体重','Weight']];
    const unit=key==='weight'?'kg':'cm',data=c=>[].concat(c[key]);
    const entries=cats.map((c,i)=>({c,i,range:data(c)})).sort((a,b)=>b.range.at(-1)-a.range.at(-1));
    const max=entries[0].range.at(-1);
    openPanel('compare',t('体型对比','Size comparison'),`
      <div class="filters">${['height','body','tail','weight'].map((k,i)=>`<button data-do="measure-${k}" aria-pressed="${k===key}">${t(...labels[i])}</button>`).join('')}</div>
      <p class="note">${key==='height'?t('从脚底量到肩部，不算头顶和耳朵。合影用下列成年个体的代表值近似缩放，实际肩高随性别、种群和个体而变。','The portrait uses representative adult shoulder heights, measured from the ground, excluding the head and ears. Individuals vary.'):t('深色线段表示参考范围，圆点表示单个参考值。头体长从鼻尖量到尾根。','Bars show reference ranges and dots mark single estimates. Head and body length excludes the tail.')}</p>
      ${entries.map(({c,i,range})=>`<button class="size" data-do="cat-${i}">${thumb(c)}
      <span><span class="size-title">${name(c)}<b>${range.join('–')} ${unit}</b></span>
      <span class="bar"><i style="left:${key==='height'?0:100*range[0]/max}%;right:${100-100*range.at(-1)/max}%;${range.length===1&&key!=='height'?'min-width:9px;transform:translateX(-4px)':''}"></i></span></span></button>`).join('')}
      <div class="scale"><span>0</span><span>${max/2}</span><span>${max} ${unit}</span></div>
      <button class="source" data-do="sources">${t('数据来源','Sources')} ↗</button>`);
  }
  function sources(){
    const link=(url,label)=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${label} ↗</a>`;
    openPanel('sources',t('关于本卷与资料来源','About & sources'),`
      <p>${t('《绒息猫书》是《万物息书》第九卷，收录 13 种野生猫科动物和家猫。体尺、分布和行为参考 IUCN 猫科动物专家组及下列机构的资料。','Volume IX of Codex Naturae features thirteen wild cats and the domestic cat. The accounts draw on the IUCN Cat Specialist Group and the institutions below.')}</p>
      <p>${t('合影是想象中的集合场景，物种在野外并不都生活在一起。合影按代表性成年肩高近似缩放，头脸和毛量有夸张。各物种单页独立取景。','The cats do not all live together in the wild. The group portrait approximates relative adult shoulder heights, with oversized faces and coats. Individual scenes use separate scales.')}</p>
      <p>${t('插画和表情帧由 AI 生成，三维手办由程序绘制，环境音为合成音效。','AI-generated illustrations and expression frames, procedural 3D figurines and synthesized ambience.')}</p>
      ${cats.map(c=>`<div class="ref"><b>${name(c)}</b>${c.id==='domestic'?link('https://www.aphis.usda.gov/web/sites/default/files/free-ranging-and-feral-cats.pdf#page=13','USDA'):c.id==='lion'?'':link('https://www.catsg.org/living-species-'+c.species,'IUCN CatSG')}${c.ref?link(c.ref[1],c.ref[0]):''}${link(c.heightRef,t('肩高参考','Height'))}</div>`).join('')}`);
  }
async function model(){
  const c=cats[index];
  const gestures={
    snow:['围尾巴','Curl tail'],manul:['藏耳朵','Lower ears'],domestic:['擦擦脸','Wash face'],
    lion:['仰起头','Look up'],serval:['听声跳起','Listen & leap'],caracal:['跳起来','Jump'],
    fishing:['捞一捞','Scoop'],puma:['蹬地跃起','Leap'],cheetah:['摆动前肢','Sprint'],
    tiger:['划水','Paddle'],jaguar:['划水','Paddle'],leopard:['探出爪子','Reach'],
    lynx:['抬起前爪','Lift paw'],clouded:['向下探爪','Reach down']
  };
  openPanel('model',name(c)+' · '+t('毛绒手办','3D plush'),`<div id="stage"><p>${t('正在准备模型…','Preparing the model…')}</p></div>
  <div class="model-foot"><small>${t('拖动旋转 · 滚轮缩放 · 轻点互动','Drag to turn · Scroll to zoom · Tap to interact')}</small>
  <div class="controls">${button('smaller',t('缩小','Zoom out'),'minus')}${button('bigger',t('放大','Zoom in'),'plus')}${button('reset',t('复位','Reset'),'reset')}
  <button class="primary" id="perform" disabled>${icon('paw')}${t(...gestures[c.id])}</button></div></div>`);
  const stage=$('stage');
  try{
    const {mount}=await import('./felidae-model.js');
    if(!stage.isConnected||!sheet.open)return;
    const view=mount(stage,c.id,()=>display.effect(c.id));
    dispose=view.dispose;
    $('perform').disabled=false;
    $('perform').onclick=view.play;
    for(const action of ['smaller','bigger','reset'])sheet.querySelector('[data-do='+action+']').onclick=()=>view.move(action);
  }catch(err){
    console.error(err);
    if(stage.isConnected){
      stage.innerHTML=`<button class="fallback" aria-label="${name(c)}" style="background-image:url('${asset(c.id+'-stand.webp')}')"></button>`;
      stage.querySelector('button').onclick=e=>e.currentTarget.classList.toggle('smile');
      sheet.querySelector('.model-foot').textContent=t('此设备未能载入 3D 手办。轻点毛绒肖像切换表情。','3D unavailable. Tap the portrait to change its expression.');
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
  labels:showLabels,
  atlas:()=>{gather();window.scrollTo(0,0)},
  close:()=>sheet.close(),
  lang:()=>{en=!en;write('codex_lang',en?'en':'zh');if(home){gather();return}header();drawEntry();drawShelf();drawPoints();$('viewer').innerHTML=button('zoom',t('放大画面','Enlarge illustration'),'expand','glass round');$('art').querySelector('button').setAttribute('aria-label',acted?t('回到原景','Reset scene'):t(...cats[index].action));document.title=name(cats[index])+t(' · 绒息猫书 | 万物息书',' · Felidae | Codex Naturae')},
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
  else if(type==='cat'){if(sheet.open)sheet.close();pick(+arg);window.scrollTo(0,0)}
  else if(type==='land')changeLand(+arg);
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
  if(home||sheet.open||e.metaKey||e.altKey||e.ctrlKey)return;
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
  if(sheet.open)sheet.close();
  const found=cats.findIndex(c=>c.id===id);
  if(found<0)gather();else pick(found);
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',fromHash);
header();fromHash();
