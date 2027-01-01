import * as T from './vendor/three.module.min.js';

const {sin,cos,max,min,pow,abs,sqrt,PI}=Math, tau=2*PI;
const clamp=(n,a=0,b=1)=>max(a,min(b,n));
const V=(...a)=>new T.Vector3(...a);
// Guard coat, markings, iris, coat length, ear height and body width.
const palettes={
  domestic:['#fff8ef','#d3c6b9','#9e6c38',1.36,.39,1.04],
  manul:   ['#b7a391','#5b4940','#d29935',1.48,.26,1.16],
  snow:    ['#ddd9d0','#484440','#73a5af',1.23,.32,1.04],
  tiger:   ['#f79b42','#362725','#c98428',.93,.32,1],
  lion:    ['#efb55e','#974017','#a6682f',1.05,.42,1.08],
  serval:  ['#e9b760','#3d2a21','#b47b28',.71,.74,.84],
  fishing: ['#b49e79','#463631','#a3a054',.86,.32,.98],
  jaguar:  ['#e8a046','#362520','#c79445',.81,.34,1.05],
  leopard: ['#ffbf60','#3d2820','#a1a956',.81,.33,.98],
  cheetah: ['#f4c26d','#3f2d24','#a16934',.68,.34,.88],
  puma:    ['#d49b66','#6c4430','#91a357',.74,.39,.98],
  lynx:    ['#c29264','#58392c','#bf8633',1.19,.50,1.04],
  caracal: ['#d7844a','#422920','#ab994d',.77,.56,.91],
  clouded: ['#c99352','#45302a','#acaf69',.98,.35,.96]
};
export function mount(stage,id,onAct){
  const [base,ink,iris,length,earH,width]=palettes[id];
  const white=id==='domestic',lion=id==='lion',tuft=['lynx','caracal'].includes(id);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,small=stage.clientWidth<600;
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(min(2,devicePixelRatio||1));
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-3,3,3,-3,.1,60),canvas=renderer.domElement;
  stage.replaceChildren(canvas);
  let seed=842015;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const put=(parent,obj,x=0,y=0,z=0)=>{obj.position.set(x,y,z);parent.add(obj);return obj};
  const group=(parent,...xyz)=>put(parent,new T.Group(),...xyz);
  const world=group(scene),doll=group(world),torso=group(doll),eyes=[],arms=[],ears=[];
  const color=c=>new T.Color(c),hair=color(base),dark=color(ink),milk=color(white?'#fffaf0':'#fff1d8');
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
  // Ribbons keep their interpolated coat normals on both sides.
  const fuzz=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94,alphaToCoverage:true});
  fuzz.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''));
  };
  const mesh=(parent,g,m,...xyz)=>put(parent,new T.Mesh(g,m),...xyz);
  function ellipsoid(rx,ry,rz,segments=32){
    return new T.SphereGeometry(1,segments,segments/2).scale(rx,ry,rz);
  }
  function bead(parent,c,x,y,z,rx,ry,rz,gloss=false){
    return mesh(parent,ellipsoid(rx,ry,rz),gloss==='light'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:gloss?.17:.85}),x,y,z);
  }
  function line(parent,points,r,c){
    const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
    return mesh(parent,new T.TubeGeometry(curve,18,r,6,false),new T.MeshStandardMaterial({color:c}));
  }
  // Sample the actual surface by triangle area, not by UV spacing.
  // Each strand tapers along a bent guide from a shaded root to a lighter tip.
  function coat(parent,geo,paint,budget,groom,fur=length){
    const p=geo.attributes.position,n=geo.attributes.normal,index=geo.index.array;
    const colors=new Float32Array(p.count*3),cdf=new Float32Array(index.length/3);
    const a=V(),b=V(),c=V(),v=V(),normal=V(),brush=V(),side=V();
    let total=0;
    for(let i=0;i<p.count;i++)paint(a.fromBufferAttribute(p,i)).multiplyScalar(.77).toArray(colors,i*3);
    geo.setAttribute('color',new T.BufferAttribute(colors,3));
    mesh(parent,geo,skin);
    for(let i=0;i<index.length;i+=3){
      a.fromBufferAttribute(p,index[i]);b.fromBufferAttribute(p,index[i+1]);c.fromBufferAttribute(p,index[i+2]);
      cdf[i/3]=total+=b.sub(a).cross(c.sub(a)).length();
    }
    const count=Math.floor(budget*(small?.64:1));
    const xyz=new Float32Array(count*21),normals=new Float32Array(count*21),tint=new Float32Array(count*28);
    const tri=new Uint32Array(count*15),indices=[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6];
    function sample(attr,out,i,u,w){
      return out.fromBufferAttribute(attr,index[i]).multiplyScalar(1-u-w)
        .addScaledVector(b.fromBufferAttribute(attr,index[i+1]),u)
        .addScaledVector(c.fromBufferAttribute(attr,index[i+2]),w);
    }
    for(let j=0;j<count;j++){
      let lo=0,hi=cdf.length-1,key=random()*total;
      while(lo<hi){const mid=(lo+hi)>>1;if(cdf[mid]<key)lo=mid+1;else hi=mid}
      const u=random(),w=random(),r=u+w>1?1-u:u,s=u+w>1?1-w:w;
      sample(p,v,lo*3,r,s);sample(n,normal,lo*3,r,s).normalize();
      const pigment=paint(v),variation=random();
      const flow=sin(18*v.x+3*sin(9*v.z+3*v.y))+sin(9*v.y+11*v.z);
      const l=fur*(.094+.099*variation+.064*pow(random(),7))*(1+flow*.067)*(groom?groom(v,normal):1);
      const stroke=(small?.0085:.0068)*(.55+.65*random())*min(1,l*12+.32);
      const angle=random()*tau;
      side.set(cos(angle),random()-.5,sin(angle)).normalize();
      brush.set(.42*normal.x+.14*flow+.33*(random()-.5),-.88+.17*normal.y,.35*normal.z+.15*sin(v.x*13+v.y*8));
      brush.addScaledVector(normal,-brush.dot(normal)).normalize();
      brush.y-=.09;
      const shine=.67+random()*.49+.061*flow,lift=.53+.39*random();
      for(let k=0;k<7;k++){
        const t=(k>>1)/3,ofs=(k%2?1:-1)*stroke*(1-t*.87),m=j*7+k;
        a.copy(v).addScaledVector(normal,l*(lift*t-.25*t*t-.025)).addScaledVector(brush,l*t*(.40+.61*t)).addScaledVector(side,ofs);
        a.toArray(xyz,3*m);
        a.copy(normal).addScaledVector(side,.13).addScaledVector(brush,-.13*t).normalize().toArray(normals,3*m);
        const light=(.61+.66*t)*shine;
        tint[4*m]=pigment.r*light;tint[4*m+1]=pigment.g*light;tint[4*m+2]=pigment.b*light;
        tint[4*m+3]=1-.82*t*t;
      }
      for(let k=0;k<15;k++)tri[j*15+k]=7*j+indices[k];
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(xyz,3));
    g.setAttribute('normal',new T.BufferAttribute(normals,3));
    g.setAttribute('color',new T.BufferAttribute(tint,4));
    g.setIndex(new T.BufferAttribute(tri,1));
    mesh(parent,g,fuzz);
  }
  // Continuous pear silhouette. Surface depth also locates the eyes, nose,
  // whiskers and forepaws, including those on taller, narrower species.
  const mid=1.565,radius=1.445;
  function shape(q){
    return pow(max(0,1-q*q),.44)*(1.14-.30*q+.036*cos(5*q+1.7));
  }
  function front(x,y){
    return .827*sqrt(max(0,shape((y-mid)/radius)**2-(x/width)**2));
  }
  function sculpt(g,fn){
    const p=g.attributes.position,v=V();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);fn(v);
      p.setXYZ(i,v.x,v.y,v.z);
    }
    g.computeVertexNormals();
    return g;
  }
  const body=sculpt(ellipsoid(1,1,1,144),v=>{
    const q=v.y,r=shape(q)/sqrt(max(.000001,1-q*q));
    v.set(v.x*width*r,mid+radius*q,v.z*r*.827);
  });
  const dotted=['cheetah','serval','fishing','lynx'].includes(id);
  const rosettes=['snow','jaguar','leopard','clouded'].includes(id);
  const eyeY=2.48,eyeX=.215*width;
  function pigment(v){
    let x=abs(v.x),y=v.y,z=v.z;
    const c=hair.clone(),forehead=z>0&&y>2.55;
    const bibEdge=(.34+.29*clamp(2-y))*(.9+.10*sin(y*4))+.022*sin(17*y+x);
    const bib=z>.1&&x<bibEdge&&y<2.33;
    const cheek=z>0&&x<.43&&y>2.05&&y<2.36+.065*cos(x*11);
    const face=z>0&&y>2.08&&x<.48&&y<2.7;
    const angle=Math.atan2(x/width,z);
    if(lion&&(y>1.59&&(!face||x>.45))&&!(z>.1&&x<.49&&y>2.25&&y<2.88)){
      c.lerp(dark,.86+.12*sin(13*angle+sin(y*6)));
    }else if(!face&&!bib){
      if(id==='tiger'||id==='manul'){
        const wave=y*22+4*angle+1.6*sin(6*angle+y*5)+.4*cos(angle*15);
        if(cos(wave)>.44+.22*sin(5*y+angle*2)&&angle>.26)c.lerp(dark,id==='manul'?.59:1);
      }
      if(dotted||rosettes){
        const unit=id==='clouded'?.57:id==='jaguar'?.415:rosettes?.32:.226;
        const U=(angle+.06*sin(y*5))*.97/unit,V=(y+.043*cos(angle*9))/unit;
        const row=Math.floor(V),col=Math.floor(U+.5*row);
        const dx=U+row*.5-col-.5+.135*sin(row*38+col),dy=V-row-.5+.115*cos(col*21+row);
        let dist=sqrt(dx*dx+dy*dy)+.05*sin(17*dx+col)*cos(11*dy+col);
        if(dotted) {
          if(dist<(id==='lynx'?.19:.253))c.lerp(dark,.98);
        }else if(dist<.40){
          const center=dist<(id==='jaguar'?.245:.221);
          if(!center||id==='jaguar'&&dist<.10)c.lerp(dark,.985);
          else c.multiplyScalar(.73);
        }
      }
      if(forehead&&!lion&&!white&&id!=='puma'&&id!=='caracal'&&x<.42&&y<2.89&&y>2.65){
        if(abs(x-.11-.31*(y-2.68))<.041||x<.031)c.lerp(dark,.86);
      }
    }
    if(bib||cheek)c.lerp(milk,cheek?.97:.91*clamp((bibEdge-x)*9));
    if(z>0&&abs(x-eyeX)<.173&&abs(y-eyeY-.118)<.055)c.lerp(milk,.68);
    if(id==='cheetah'&&z>.1&&y>2.13&&y<eyeY&&abs(x-.17-(eyeY-y)*.55)<.049)c.copy(dark);
    if(id==='caracal'&&z>0&&abs(x-.10)<.029&&abs(y-2.39)<.07)c.lerp(dark,.92);
    const ao=1-.38*clamp((.55-y)*2.1)-.27*clamp(1-Math.hypot(x-.72*width,y-1.7)*2.5)*clamp(z*2);
    return c.multiplyScalar(ao);
  }
  coat(torso,body,pigment,79200,v=>{
    const face=v.z>0&&v.y>1.95&&abs(v.x)<.49&&v.y<2.81;
    const mane=lion&&!face&&v.y>1.68;
    return face?.22:mane?2.15:v.y<.33?.42:1+.27*abs(v.x);
  });
  for(const sign of [-1,1]){
    const x=sign*eyeX,y=eyeY;
    const eye=group(torso,x,y,front(x,y)+.022);
    eye.rotation.x=-.32;eye.rotation.y=.12*sign;
    eyes.push(eye);
    bead(eye,0x331c19,0,.009,0,.151,.163,.091);
    bead(eye,0xfff7de,0,0,.009,.144,.148,.091);
    bead(eye,iris,-sign*.012,0,.047,.119,.132,.083,true);
    bead(eye,0x1c100c,-sign*.017,.012,.078,.091,.107,.066,true);
    bead(eye,0xfffef9,-.044,.065,.137,.029,.030,.009,'light');
    bead(eye,0xffefd6,.041,-.021,.139,.011,.010,.005,'light');

    const offset=id==='manul'?.79:lion?.57:.48;
    const ear=group(torso,sign*offset*width,id==='manul'?2.48:2.74,.065);
    ears.push(ear);
    ear.rotation.z=-sign*(id==='manul'?.89:tuft?.27:.38);
    const pointy=white||tuft;
    const earGeo=sculpt(ellipsoid(1,1,1,48),v=>{
      const taper=1-(pointy?.66:.2)*v.y;
      v.set(v.x*(id==='serval'?.29:.235)*taper,v.y*earH*.8+earH*.29,v.z*.142*taper);
    });
    coat(ear,earGeo,v=>{
      const edge=v.z<.071||abs(v.x)>.176-.14*v.y;
      if(edge)return (tuft||id==='tiger'||id==='serval'?dark:hair).clone();
      return color(white?'#dfa69a':'#c67b64').multiplyScalar(.82+v.y*.66);
    },2600,null,.46);
    if(tuft)for(let i=0;i<17;i++){
      const a=random()*.073-.036,b=earH*.98;
      line(ear,[[a,b,0],[a*1.3+sign*.02,b+.12,0],[sign*.11+a*1.6,b+.17+random()*.17,-.08]],.0065,0x322420);
    }
    const arm=group(torso,sign*.79*width,1.84,front(.75*width,1.84)+.052);
    arms.push(arm);
    arm.rotation.order='ZXY';
    arm.rotation.z=-sign*.92;arm.rotation.x=-.58;
    coat(arm,ellipsoid(.173,.307,.184).translate(0,-.19,0),v=>hair.clone().lerp(milk,clamp(-v.y*2-.13)),4000,null,length*.59);
    const foot=group(doll,sign*.395,.146,.47);
    coat(foot,ellipsoid(.251,.159,.317),()=>milk.clone().lerp(hair,.24),2400,null,.48);
    for(let i=-1;i<=1;i++)bead(foot,milk.clone().lerp(hair,.34).multiplyScalar(.76),i*.104,-.019,.228,.085,.09,.082);
    for(let j=0;j<5;j++){
      const a=2.285-.037*j;
      line(torso,[[sign*.17,a,front(.17,a)+.036],[sign*.56,a+.024*(2-j),.797],[sign*(.91+.095*sin(j)),a+.071*(1-j),.746]],.0036,0xfff5dc);
    }
  }
  const noseY=2.346,noseZ=front(0,noseY)+.052;
  const nose=bead(torso,white||id==='snow'?0xc57774:0x6a3630,0,noseY,noseZ,.068,.046,.037,true);
  sculpt(nose.geometry,v=>{v.x*=1+v.y*12});
  line(torso,[[0,noseY-.017,noseZ],[0,2.295,front(0,2.295)+.049],[0,2.276,front(0,2.276)+.052]],.008,0x643938);
  for(const sign of [-1,1])line(torso,[[0,2.276,front(0,2.276)+.052],[sign*.045,2.25,front(.045,2.25)+.05],[sign*.098,2.262,front(.098,2.262)+.052]],.007,0x643938);

  const pivot=group(doll),tail=group(pivot,0,.39,-.82);
  const short=id==='lynx';
  const path=new T.CatmullRomCurve3((id==='snow'?[[0,0,0],[.84,-.1,-.41],[1.36,-.15,.05],[1.54,.09,.48],[1.53,.24,.81],[1.36,.43,1.44]]:short?[[0,0,0],[.35,.06,-.24],[.71,.15,-.28]]:
    [[0,0,0],[.86,-.108,-.41],[1.38,-.15,.06],[1.55,.16,.37],[1.51,.54,.54],[1.33,.69,.57]]).map(p=>V(...p)));
  const thick=id==='snow'?.197:white?.19:.118;
  const pattern=v=>{
    if(short||lion)return dark.clone();
    const stripe=cos(11*(v.x+v.y+v.z*.25));
    return hair.clone().lerp(dark,(dotted||rosettes||id==='tiger'||id==='manul')&&stripe>.13?.94:0);
  };
  coat(tail,new T.TubeGeometry(path,64,thick,20,false),pattern,6600,null,length*.94);
  const tip=path.getPoint(1);
  coat(tail,ellipsoid(thick,thick,thick).translate(...tip.toArray()),()=>white?hair.clone():dark.clone(),1100,null,lion?1.4:.8);
  // Warm softbox and cool rim light. The shadow fades outside the figurine.
  put(scene,new T.HemisphereLight(0xfff7ee,0xe5cbbb,1.56));
  put(scene,new T.DirectionalLight(0xffead6,1.86),4,6,4);
  put(scene,new T.DirectionalLight(0xfff6e5,2.35),-3,4,-3);
  put(scene,new T.DirectionalLight(0xe3f2ff,.52),-4,1,3);
  const pad=document.createElement('canvas');pad.width=pad.height=256;
  const ctx=pad.getContext('2d'),grad=ctx.createRadialGradient(128,128,0,128,128,128);
  grad.addColorStop(0,'#381708b0');grad.addColorStop(.48,'#56290e66');grad.addColorStop(1,'#8b5e3000');
  ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
  const sm=new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true,depthWrite:false});
  const shade=mesh(world,new T.PlaneGeometry(4.6,2.95),sm,0,.02,0);
  shade.rotation.x=-1.49;
  let zoom=1,yaw=-.23,pitch=.08,mouseX=0,mouseY=0,action=-20,drag,raf;
  function resize(){
    const w=max(1,stage.clientWidth),h=max(1,stage.clientHeight);
    renderer.setSize(w,h,false);
    const scale=(1.78+earH*.36+(tuft?.14:0))*max(1,1.045*h/w)/zoom;
    cam.top=scale;cam.bottom=-scale;cam.right=scale*w/h;cam.left=-cam.right;
    cam.updateProjectionMatrix();
  }
  const observer=new ResizeObserver(resize);observer.observe(stage);resize();
  const play=()=>{action=performance.now()/1000;onAct()};
  function move(cmd){
    if(cmd==='reset'){zoom=1;yaw=-.23;pitch=.08;mouseX=mouseY=0}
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
    const a=reduced?Number(dt<1.6):sin(PI*clamp(dt/2.15))**2;
    const look=tuft||id==='serval',sleepy=white||id==='manul'||id==='snow';
    const mid=1.52+.21*earH+(tuft?.10:0);
    cam.position.set(0,mid+10*sin(pitch),10*cos(pitch));cam.lookAt(0,mid,0);
    world.rotation.y=yaw;
    torso.scale.y=1+.009*sin(t*2.4);
    torso.rotation.y+=((.11*mouseX+.042*sin(1.7*t))*(1-a)+a*(look?-.36:.095)-torso.rotation.y)*.13;
    torso.rotation.x+=((.055*mouseY+.01*sin(2*t))*(1-a)+a*(sleepy?.105:-.059)-torso.rotation.x)*.11;
    torso.rotation.z=.012*sin(t*1.6)+a*(look?.134:-.066);
    const blink=1-.975*pow(max(0,cos(t*1.56+1)),148);
    eyes.forEach(e=>e.scale.y=min(blink,sleepy?1-.97*clamp(a*2):1));
    ears.forEach((e,i)=>{
      e.rotation.x=.045*sin(3*t+i)+a*(look?-.34:.26);
      e.rotation.y=.07*sin(2.3*t+i)+a*(i?-.38:.38);
    });
    arms[0].rotation.z=.92+a*(sleepy?1.49:1.04+.46*sin(dt*11));
    arms[1].rotation.z=-.92-a*(sleepy?1.49:look?.90:.18);
    arms[0].rotation.x=arms[1].rotation.x=-.58+.19*a;
    if(['jaguar','tiger','fishing'].includes(id)){
      const stroke=.38*a*sin(dt*8);
      arms[0].rotation.z=.92+.75*a+stroke;
      arms[1].rotation.z=-.92-.75*a+stroke;
    }else if(['puma','cheetah','caracal','serval'].includes(id)){
      const jump=reduced?0:clamp((dt-.45)/.96);
      doll.position.y=.92*jump*(1-jump);
      shade.scale.setScalar(1-doll.position.y*.8);
    }
    // The long tail sweeps around the base of the coat. A low angle keeps
    // the underside out of the ground as the tip moves across the belly.
    pivot.rotation.y=id==='snow'?-1.47*a:.03*a;
    tail.rotation.y=.14*sin(t*1.52)*(1-a);
    tail.rotation.z=.033*(1+sin(t*2.3))+(id==='snow'?.22:.16)*a;
    if(id==='manul'){
      torso.position.y=-.074*a;
      ears.forEach((e,i)=>e.rotation.z=(i?-1:1)*(.89+.52*a));
    }
    if(lion)torso.rotation.x-=.014*a;
    if(id==='fishing'){
      torso.rotation.x+=.019*a;
      arms[0].rotation.z=.92-a*(.89+.26*sin(9*dt));
      arms[0].rotation.x=-.58-.65*a;
    }
    if(id==='lynx'||id==='leopard'||id==='clouded'){
      torso.rotation.x+=.011*a;
      arms[1].rotation.z+=.53*a;
      arms[1].rotation.x-=.53*a;
    }
    if(id==='cheetah'){
      arms[0].rotation.z=.92+a*.83*sin(19*dt);
      arms[1].rotation.z=-.92+a*.83*sin(19*dt);
    }
    if(white){
      arms[0].rotation.z+=.31*a*sin(9*dt);
      arms[1].rotation.z+=.95*a;
    }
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
