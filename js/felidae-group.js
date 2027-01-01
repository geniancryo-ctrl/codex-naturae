import { icon } from './felidae-icons.js';

// Face centre, foot line (wide / portrait), shoulder to feet as a fraction
// of the square artboard, face x, hit width. The final three values are calibrated per pose.
const arrangement = {
  cheetah: [134,506, 100,465, .61,.46,.38],
  jaguar:  [341,512, 159,669, .55,.44,.58],
  lion:    [622,527, 307,460, .56,.46,.70],
  tiger:   [950,527, 569,459, .55,.46,.58],
  puma:    [1191,510,411,666, .59,.45,.49],
  leopard: [1378,509,633,662, .58,.44,.48],
  serval:  [1513,523,724,476, .57,.44,.37],
  lynx:    [226,640,  83,835, .53,.44,.56],
  clouded: [444,645, 236,856, .52,.43,.64],
  caracal: [567,656, 339,838, .52,.46,.49],
  domestic:[740,675, 422,928, .49,.44,.84],
  manul:   [893,666, 499,844, .48,.46,.84],
  fishing: [1084,644,605,858, .51,.43,.68],
  snow:    [1297,648,702,830, .55,.42,.56]
};
function placement(c,narrow){
  const [x,y,u,v,shoulder,face,hit]=arrangement[c.id];
  const [w,h,k]=narrow?[800,1000,1.51]:[1600,760,1.89];
  const s=c.height*k/shoulder,foot=narrow?v:y,center=narrow?u:x;
  return {s,foot,center,face,hit,w,h,left:center-face*s,top:foot-.962*s};
}

export function gathering(cats,t,asset,scene,labels){
  const lands=[t('金色草原','Savanna'),t('林间草地','Woodland'),t('雪山晨光','Snow peaks')];
  const layout=(c,portrait)=>{
      const {s,foot,center,w,h,hit,face}=placement(c,portrait);
      const k=portrait?'p':'d';
      return `--${k}z:${foot};--${k}x:${100*center/w}%;--${k}y:${100*foot/h}%;--${k}w:${100*s*hit/w}%;--ratio:${hit};--origin:${100*face}%`;
    };
    return `<div id="panorama" class="${labels?'labeled':''}" data-land="${scene}">
      ${lands.map((_,i)=>`<div class="terrain" style="--land:url('${asset('land'+i+'.webp')}')" aria-hidden="true"></div>`).join('')}
      <div class="heading"><span>FELIDAE &nbsp; · &nbsp; ${cats.length} SPECIES</span><h1>${t('猫科全家福','The Cat Family')}</h1></div>
      <div class="company">${cats.map((c,i)=>{
        const label=t(...c.name);
        const hint=label+' · '+t('肩高约 ','Shoulder height ≈ ')+c.height+' cm';
        return `<button class="friend" data-do="cat-${i}" aria-label="${hint}" style="${layout(c,false)};${layout(c,true)};--pause:${(5.3+(i*7%16)*.27).toFixed(2)}s;--delay:${(-.66*i-.15).toFixed(2)}s">
          <span class="coat" style="background-image:url('${asset(c.id+'-stand.webp')}')"></span>
          <span class="target" aria-hidden="true"></span>
          <span class="tag">${label}<small> · ${c.height} cm</small></span></button>
          <span class="caption" aria-hidden="true" style="${layout(c,false)};${layout(c,true)}">${label}</span>`;
      }).join('')}</div>
      <div class="dust" aria-hidden="true">${Array.from({length:32},(_,i)=>`<i style="left:${(i*39+8)%100}%;animation-duration:${8+i%11}s;animation-delay:-${i*3.11}s"></i>`).join('')}</div>
    </div>
    <div class="group-tools">
      <button class="ratio-note" data-do="compare">${icon('ruler')}<span>${t('按成年肩高近似缩放','Scaled by adult shoulder height')}<small>${t('轻点一只猫，翻开它的图鉴','Pick a cat to open its story')}</small></span></button>
      <div class="locations" role="group" aria-label="${t('切换场景','Change landscape')}">${lands.map((land,i)=>`<button data-do="land-${i}" aria-pressed="${scene===i}"><img alt="" src="${asset('land'+i+'.webp')}">${land}</button>`).join('')}</div>
      <button class="label-toggle" data-do="labels" aria-pressed="${labels}">${t('显示名字','Show names')}<i></i></button>
    </div>`;
  }
