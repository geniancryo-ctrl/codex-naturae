export function habitat(canvas){
  const ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let scene,active,frame,start=0,w,h,ac,bed,noise;
  const seeds=Array.from({length:156},()=>[Math.random(),Math.random(),Math.random()]);
  function render(now){
    ctx.clearRect(0,0,w,h);
    const snow=['snow','lynx'].includes(scene),water=['tiger','fishing','jaguar'].includes(scene);
    const t=(now-start)/1000;
    if(water&&active){
      ctx.strokeStyle='#fff8e3';ctx.lineWidth=1.2;
      for(let i=0;i<4;i++){
        const f=(t*.44+i/4)%1;
        ctx.globalAlpha=.62*(1-f);
        ctx.beginPath();ctx.ellipse(w*(scene==='tiger'?.44:.29),h*(scene==='tiger'?.88:.86),f*w*.36,f*h*.11,0,0,Math.PI*2);ctx.stroke();
      }
    }
    for(const [u,v,r] of seeds.slice(0,snow&&active?156:26)){
      const x=((u+t*.014)%1)*w+Math.sin(3*r+t)*16;
      const y=((v+t*(snow?(active?.102:.028):-.016)*(.6+r)+10)%1)*h;
      ctx.globalAlpha=(active?.78:.46)*(.7+Math.sin(7*v+t*1.8)*.3);
      ctx.fillStyle=snow?'#fff':'#fff1bb';
      ctx.beginPath();ctx.arc(x,y,.7+r*r*(snow?2.7:2),0,7);ctx.fill();
    }
    if(active&&!snow&&!water&&t<1.7){
      ctx.strokeStyle='#fff7d7';
      for(let j=0;j<3;j++){
        const r=(t-j*.18)/1.2;
        if(r<=0||r>=1)continue;
        ctx.globalAlpha=1-r;
        ctx.beginPath();ctx.arc(.23*w,.7*h,r*w*.16,-1.45,.35);ctx.stroke();
      }
    }
    frame=requestAnimationFrame(render);
  }
  function resize(){
    cancelAnimationFrame(frame);
    w=canvas.width=canvas.clientWidth;h=canvas.height=canvas.clientHeight;
    if(w&&h&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(render);
  }
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange',()=>{
    resize();
    if(ac&&bed){if(document.hidden)ac.suspend();else ac.resume()}
  });
  reduced.addEventListener('change',resize);
  // Shape white noise into a quiet wind or water bed. Never request microphone access.
  function breeze(freq,gain,s=0,delay=0){
    const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),vol=ac.createGain();
    src.buffer=noise;src.loop=true;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.67;
    src.connect(filter).connect(vol).connect(ac.destination);
    const t=ac.currentTime+delay;
    vol.gain.setValueAtTime(.0001,t);
    vol.gain.exponentialRampToValueAtTime(gain,t+(s?.045:.42));
    if(s){vol.gain.exponentialRampToValueAtTime(.0001,t+s);src.stop(t+s)}
    src.start(t);
    return ()=>{vol.gain.setTargetAtTime(.0001,ac.currentTime,.05);src.stop(ac.currentTime+.3)};
  }
  function effect(id){
    if(!bed)return;
    if(id==='snow')breeze(450,.22,3);
    else if(id==='fishing'||id==='tiger'||id==='jaguar'){
      breeze(800,.35,1.5);breeze(2900,.13,.6,.12);
    }else for(let n=0;n<3;n++)breeze(id==='manul'?350:2600,.14,.43,n*.19);
  }
  function ambient(){
    return breeze(({snow:260,manul:480,serval:1300,fishing:850,tiger:620,lynx:310,jaguar:940,land0:750,land1:1080,land2:310})[scene]??620,.085);
  }
  return {
    set(id,on){
      if(scene!==id&&bed){bed();scene=id;bed=ambient()}
      scene=id;active=on;start=performance.now();if(active)effect(id);
    },
    get on(){return !!bed},effect,
    async toggle(){
      if(bed){bed();bed=null;return}
      if(!ac){
        ac=new AudioContext();noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);
        const samples=noise.getChannelData(0);
        for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1;
      }
      await ac.resume();bed=ambient();
    }
  };
}
