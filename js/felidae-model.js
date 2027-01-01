import * as T from './vendor/three.module.min.js';

const tau=Math.PI*2, {sin,cos,max,min,pow}=Math;
const clamp=(n,a=0,b=1)=>max(a,min(b,n));
const V=(...a)=>new T.Vector3(...a);
const palettes={
  snow: ['#d3cec6','#484241','#a6ccd7','#e5ebed','#858890'],
  tiger:['#df8639','#312620','#c59845','#79aba4','#465e40'],
  fishing:['#ab9575','#4d4031','#bfbe6a','#75ae9f','#748751'],
  manul:['#afa08e','#61534b','#eeb342','#b7ac83','#8c7355'],
  serval:['#e6b362','#3b2c25','#daad5c','#d8b66e','#977849']
};
export function mount(stage,id,onAct){
  const snow=id==='snow',tiger=id==='tiger',fish=id==='fishing',manul=id==='manul',serval=id==='serval';
  const [fur,ink,iris,earth,rim]=palettes[id],cream='#fff2db';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.clippingPlanes=[new T.Plane(V(0,1,0),.32)];
  renderer.setPixelRatio(min(2,devicePixelRatio||1));
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-3,3,3,-3,.1,60);
  const canvas=renderer.domElement;
  stage.replaceChildren(canvas);
  let seed=1471;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  };
  const world=group(scene),cat=group(world),eyes=[],ears=[],paws=[];
  const sphere=new T.SphereGeometry(1,44,30);
  const matCache=new Map();
  function mat(c){
    if(c.isMaterial)return c;
    if(!matCache.has(c))matCache.set(c,new T.MeshStandardMaterial({color:c,roughness:.93}));
    return matCache.get(c);
  }
  function mesh(parent,geometry,color,x,y,z){
    const m=new T.Mesh(geometry,mat(color));m.position.set(x,y,z);parent.add(m);return m;
  }
  function ball(p,col,x,y,z,a,b=a,c=a){
    const m=mesh(p,sphere,col,x,y,z);m.scale.set(a,b,c);return m;
  }
  function line(parent,color,r,points){
    return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),16,r,7,false),color,0,0,0);
  }
  // Paint markings in object space, then use the same pigments for short individual fibres.
  const color=new T.Color(fur),dark=new T.Color(ink),light=new T.Color(cream);
  function pattern(part,x,y,z){
    let v=color.clone(),a=Math.abs(x),theta=Math.atan2(a,z);
    if(part==='chest'||part==='muzzle')return light.clone();
    if(part==='inner')return new T.Color('#d9987d').lerp(light,Math.abs(y)*.7);
    if(part==='ear')return y>.62?dark.clone():v;
    if(part==='head'&&z>.2){
      v.lerp(light,clamp((-y-.06)*3.7));
      if(a>.51&&y<.06&&y>-.35&&cos(29*(y+.42*(a-.5)))>.37)return dark.clone();
      if(y<.34&&a<.64)return v;
    }
    if(part==='body')v.lerp(light,clamp((z-.68)*4+(y+.2)*.32));
    if(part==='leg'&&y<-.35)return v.lerp(light,.5);
    if(tiger){
      const u=part==='head'?theta*12+sin(7*y)*.75:part==='leg'?y*12+sin(theta*3):z*18+sin(y*6+z*3)*1.4;
      if(cos(u)>.56+.23*sin(y*11+theta*2)&&!(part==='head'&&y<.37&&z>.2))v=dark.clone();
    }else{
      const k=part==='leg'?2.2:part==='head'&&z>.1?4.2:3.05;
      const row=Math.floor((1+y)*k);
      const dx=((theta*k+row*.51+.12*sin(4*theta+7*y)+.08*sin(17*y))%1)-.5,dy=(((y+1)*k+.11*sin(7*theta+4*y))%1)-.5;
      const d=Math.hypot(dx,dy);
      if(manul){
        if(part==='head'&&d<.115&&y>.32)v.lerp(dark,.86);
        if(z<.1&&cos(z*20)>.72)v.lerp(dark,.37);
      }else if(snow){
        if(d<.34&&(d>.165||part==='head'&&z>.48))v.lerp(dark,.94);
      }else if(fish&&part==='head'&&y>.29&&z>.1&&cos(22*theta+.4*sin(7*y))>.28)v=dark.clone();
      else if(d<(fish?.18:.25)+.05*sin(theta*23+y*3))v=dark.clone();
    }
    return v;
  }
  function fluff(p,part,x,y,z,rx,ry,rz,n,depth=.03){
    const obj=group(p,x,y,z);
    const base=new T.SphereGeometry(1,104,76),attr=base.attributes.position,shade=[];
    for(let i=0;i<attr.count;i++)shade.push(...pattern(part,attr.getX(i),attr.getY(i),attr.getZ(i)).toArray());
    base.setAttribute('color',new T.Float32BufferAttribute(shade,3));
    const core=mesh(obj,base,new T.MeshStandardMaterial({vertexColors:true,roughness:1}),0,0,0);
    core.scale.set(rx,ry,rz);
    const pos=[],rgb=[];
    for(let i=0;i<n;i++){
      const b=random()*2-1,angle=tau*random(),r=Math.sqrt(1-b*b),a=r*cos(angle),c=r*sin(angle);
      const f=depth*(.35+random()*.8),down=part==='ear'?-.5:.43;
      const v=pattern(part,a,b,c).multiplyScalar((.76+.34*b+.15*a+.12*c)*(.62+.53*random()));
      pos.push(rx*a,ry*b,rz*c,rx*a+f*(a+random()*.5-.25),ry*b+f*(b-down),rz*c+f*(c+random()*.4-.2));
      rgb.push(...v.toArray(),...v.multiplyScalar(1.42).toArray());
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    obj.add(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false})));
    return obj;
  }
  scene.add(new T.HemisphereLight(0xfff6eb,0xd5beab,1.68));
  const key=new T.DirectionalLight(0xfff0da,2.04);key.position.set(4,7,4);scene.add(key);
  const edge=new T.DirectionalLight(0xffefd7,2.35);edge.position.set(-3,3,-4);scene.add(edge);
  const pedestal=(rad,h,y,c)=>mesh(world,new T.CylinderGeometry(rad,rad-.04,h,84),c,0,y,0);
  pedestal(2.05,.24,-.18,'#856143');pedestal(2.06,.05,-.079,'#ddbb7e');
  pedestal(2.05,.1,-.05,earth);
  function shadow(p,x,z,dx,dz){
    const gradient=document.createElement('canvas');gradient.width=gradient.height=100;
    const ctx=gradient.getContext('2d'),g=ctx.createRadialGradient(50,50,2,50,50,50);
    g.addColorStop(0,'#372816a0');g.addColorStop(1,'#37281600');
    ctx.fillStyle=g;ctx.fillRect(0,0,100,100);
    const m=mesh(p,new T.PlaneGeometry(dx,dz),new T.MeshBasicMaterial({map:new T.CanvasTexture(gradient),transparent:true,depthWrite:false}),x,.012,z);
    m.rotation.x=-Math.PI/2;
  }
  shadow(world,0,0,3.2,3.8);
  const hide=group(world,0,0,1.46),pond=group(world),leaves=group(world);
  if(manul){
    for(let i=0;i<5;i++){
      const stone=mesh(hide,new T.DodecahedronGeometry(.64,0),i%2?'#8e7762':'#a78e73',(i-2)*.445,.17,0);
      stone.scale.set(.74,.78,.46);stone.rotation.x=random();
    }
  }
  if(tiger||fish){
    const water=mesh(pond,new T.CylinderGeometry(2.035,2.035,.09,80),new T.MeshStandardMaterial({color:'#6ab9b6',transparent:true,opacity:.95,roughness:.22}),0,-.045,0);
    for(let i=0;i<5;i++){
      const ripple=mesh(pond,new T.TorusGeometry(.4+.32*i,.008,6,64),'#d8f6e4',0,.02,0);
      ripple.rotation.x=Math.PI/2;
    }
    water.renderOrder=1;
  }
  for(let i=0;i<29;i++){
    const a=(i+.5)*tau/29,r=1.66+random()*.24,x=r*sin(a),z=r*cos(a);
    if((tiger||fish)&&z>.6)continue;
    if(i%3===0||snow){
      const stone=mesh(world,new T.DodecahedronGeometry(.08+random()*.14,0),i%3?rim:earth,x,.04,z);
      stone.rotation.x=a;stone.scale.y=.5+random()*.7;
    }else{
      const height=(serval?.4:.17)+random()*.25;
      for(let j=-1;j<=1;j++){
        const grass=ball(leaves,j===0?rim:serval?'#bc8b41':'#7e8952',x,height*.5,z,.04,height*.66,.031);
        grass.rotation.z=.55*j;grass.rotation.x=.24;
      }
    }
  }
  const headY=serval?2.48:manul?1.64:1.98;
  const body=fluff(cat,'body',0,serval?1.17:.90,-.27,manul?.94:serval?.62:.785,serval?1.04:.88,1.04,27000,manul?.095:.054);
  body.rotation.x=.28;
  fluff(cat,'chest',0,serval?1.44:.99,.43,.55,serval?.75:.62,.38,7500,.055);
  const head=group(cat,0,headY,.54);
  head.scale.set(manul?1.13:serval?.86:1,manul?.95:serval?.88:1,1);
  fluff(head,'head',0,0,0,.949,.813,.802,46000,manul?.092:snow?.065:.039);
  const earLift=manul?.26:serval?.82:.621;
  const legSize=serval?.749:.525;
  const glass=new T.MeshStandardMaterial({color:'#1c1412',roughness:.22,metalness:.1});
  const shine=new T.MeshBasicMaterial({color:0xfffef5});
  for(const s of [-1,1]){
    const ear=group(head,s*(manul?.82:.64),earLift,-.013);
    ear.rotation.z=-s*(manul?.9:.48);
    ear.scale.set(manul?.68:1,serval?1.74:manul?.69:1,1);
    fluff(ear,'ear',0,0,0,.294,.359,.19,3500,.035);
    fluff(ear,'inner',0,.012,.097,.215,.264,.123,1300,.02);
    ears.push(ear);
    const eye=group(head,s*.36,.032,.713);
    eye.rotation.y=s*.29;
    ball(eye,glass,0,0,0,.168,.176,.09);
    ball(eye,iris,0,-.006,.025,.152,.156,.078);
    ball(eye,glass,0,.016,.05,.122,.14,.07);
    ball(eye,shine,-.053,.075,.115,.036);
    ball(eye,shine,.054,-.042,.108,.013);
    eyes.push(eye);
    ball(head,cream,s*.379,.236,.686,.138,.042,.046).rotation.z=s*(manul?.38:-.17);
    fluff(head,'muzzle',s*.153,-.232,.707,.242,.178,.178,2100,.02);
    for(let i=0;i<3;i++){
      ball(head,'#836754',s*(.21+.052*i),-.23+.034*(i%2),.877-i*.012,.012);
      line(head,'#fff0dc',.0055,[[s*.31,-.25+i*.04,.8],[s*.68,-.24+i*.075,.827],[s*1.09,-.37+i*.12,.733]]);
    }
    line(head,'#422f27',.013,[[0,-.214,.887],[s*.04,-.276,.88],[s*.1,-.295,.878],[s*.157,-.279,.878]]);
    const paw=group(cat,s*(serval?.276:.345),legSize*2+.144,.61);
    fluff(paw,'leg',0,-legSize,0,serval?.159:.214,legSize+.052,.218,4200,.035);
    fluff(paw,'muzzle',0,-legSize*2+.036,.088,serval?.208:.267,.174,.313,3600,.029);
    for(let j of [-1,1])ball(paw,'#cdb99e',.078*j,-legSize*2.0+.025,.379,.009,.073,.012);
    paws.push(paw);
    fluff(cat,'leg',s*.536,.48,-.425,.382,.475,.637,4700,.04);
    ball(cat,cream,s*.586,.184,-.08,.241,.173,.376);
    shadow(world,s*.33,.7,.95,.86);
  }
  ball(head,'#54332a',0,-.133,.87,.125,.083,.064);
  ball(head,'#c57d70',0,-.12,.899,.111,.059,.042);
  line(head,'#483128',.012,[[0,-.16,.928],[0,-.203,.913],[0,-.235,.892]]);
  const tail=group(cat),links=[];
  for(let i=0;i<43;i++){
    const r=(snow?.184:manul?.141:.105)*(1-.14*i/43);
    links.push(ball(tail,i<4||Math.floor(i/3)%2?ink:fur,0,0,0,r,r,r));
  }
  const flurry=group(world);
  if(snow)for(let n=0;n<103;n++)ball(flurry,shine,(random()-.5)*3.8,random()*3.6,(random()-.5)*3.4,.012+random()*.017);
  let yaw=-.42,pitch=.20,zoom=1,mouseX=0,mouseY=0,drag=null,action=-10,raf;
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h,false);
    const scale=(serval?2.5:2.24)*max(1,h/w)/zoom;
    cam.top=scale;cam.bottom=-scale;cam.right=scale*w/h;cam.left=-cam.right;
    cam.updateProjectionMatrix();
  }
  const observer=new ResizeObserver(resize);observer.observe(stage);resize();
  const play=()=>{action=performance.now()/1000;onAct()};
  function move(cmd){
    if(cmd==='reset'){zoom=1;yaw=-.42;pitch=.20;mouseX=mouseY=0}
    else zoom=clamp(zoom*(cmd==='smaller'?.86:1.163),.77,2.35);
    resize();
  }
  canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch};canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    if(drag){
      yaw=drag.yaw+(e.clientX-drag.x)*.012;
      pitch=clamp(drag.pitch+(e.clientY-drag.y)*.009,.02,1.32);
    }else{
      const r=canvas.getBoundingClientRect();
      mouseX=clamp((e.clientX-r.left)/r.width)*2-1;mouseY=clamp((e.clientY-r.top)/r.height)*2-1;
    }
  };
  canvas.onpointerleave=()=>{mouseX=mouseY=0};
  canvas.onpointercancel=()=>{drag=null};
  canvas.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)play();drag=null};
  canvas.onwheel=e=>{e.preventDefault();move(e.deltaY>0?'smaller':'bigger')};
  function frame(time){
    const now=time/1000,t=reduced?0:now,dt=now-action;
    const ramp=n=>{n=clamp(n);return n*n*(3-2*n)};
    const a=reduced?Number(dt<4):ramp(dt*1.38)*ramp(5-dt);
    const mid=serval?1.68:1.32;
    cam.position.set(0,mid+10*sin(pitch),10*cos(pitch));cam.lookAt(0,mid,0);
    world.rotation.y=yaw;
    body.scale.y=1+.018*sin(t*2.6);
    const sw=tiger?a*sin(6*dt):0;
    cat.position.y=-(manul?.39:serval?.31:snow?.22:tiger?1.24:fish?.11:0)*a;
    cat.rotation.y=sw*.10;
    cat.rotation.x=tiger?-.09*a:0;
    head.position.y=headY+.018*sin(t*2.6)-(snow?.32:fish?.5:manul?.31:serval?.37:.06)*a;
    head.rotation.y+=((.30*mouseX+.09*sin(t*1.5))*(1-a)-a*(serval?.79:fish?.39:.04)-head.rotation.y)*.12;
    head.rotation.x+=((.18*mouseY+.027*sin(t*1.35))*(1-a)+a*(snow?.24:fish?.56:serval?.21:0)-head.rotation.x)*.12;
    head.rotation.z=.043*sin(t*1.1)+a*(manul?.11:serval?.23:0);
    const blink=max(.036,1-pow(max(0,cos(t*1.66+.82)),130));
    eyes.forEach(e=>e.scale.y=min(blink,snow?1-.965*a:manul?.84:.99));
    ears.forEach((e,i)=>{e.rotation.y=serval?a*(-.66+.25*sin(t*5)):.09*sin(3*t+i);e.rotation.x=.06*sin(4*t+i)+a*(snow?.29:.06)});
    paws[0].position.y=legSize*2+.144-(fish?a*(.31+.19*cos(dt*5)):0);
    paws[0].rotation.x=fish?-a*(.72+.24*sin(dt*5)):tiger?-.7*a+sw*.54:0;
    paws[1].rotation.x=tiger?-.7*a-sw*.54:0;
    for(let i=0;i<links.length;i++){
      const u=1-i/(links.length-1),phi=-1.53+u*(snow?5.10-a*1.65:serval||fish?2.32:4.44);
      const s=snow?a:0;
      const lift=s*ramp((u-.38)*2.2);
      links[i].position.set(1.2*cos(phi),.21+.07*u*(1+sin(t*2.3+u*4))+lift*1.02,
        1.24*sin(phi)+.06*u*sin(t*1.7)+lift*.31);
    }
    hide.visible=a>.01;hide.scale.y=a*1.30;
    pond.position.y=.023+.025*a;
    pond.children.forEach((m,i)=>{if(i)m.scale.setScalar(1+.056*sin(t*5+i))});
    leaves.rotation.z=serval?.05*a*sin(9*t):0;
    flurry.visible=a>0;
    flurry.children.forEach((p,i)=>{p.position.y=3.75-((i*.371+dt*.95)%3.75);p.scale.setScalar(a*(.01+i%4*.009))});
    renderer.render(scene,cam);raf=requestAnimationFrame(frame);
  }
  frame(performance.now());
  function dispose(){
    cancelAnimationFrame(raf);observer.disconnect();
    const resources=new Set();
    scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}});
    resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss();
  }
  return {play,move,dispose};
}
