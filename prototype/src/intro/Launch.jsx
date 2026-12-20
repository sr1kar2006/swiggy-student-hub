import React, { useLayoutEffect, useRef } from 'react';
import { stage as paint, plate } from './art.js';
import score from './launch.mp3';
import './launch.css';

const unit=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,x)=>a+(b-a)*x;
function ease(t,a,b) {const s=unit((t-a)/(b-a));return s*s*s*(10+s*(-15+6*s))}
const sections=[
  ['logo',512,126,-204,0,4],
  ['type',1376,374,22,.105,10],
  ['line',1100,84,214,.20,3],
  ['cap',1376,374,22,.14,0]
];
function create(tag,parent,cls) {
  const el=document.createElement(tag);el.className=cls;parent.appendChild(el);return el;
}
function layer(parent,[name,w,h,y,lag,n]) {
  const el=create('div',parent,'intro-part');
  const sides=[];
  for(let i=n;i>=0;--i) {
    const cv=create('canvas',el,'');cv.width=w;cv.height=h;
    Object.assign(cv.style,{left:-w/2+'px',top:-h/2+'px'});
    plate(cv,name,i>0);
    if(i) sides.push([cv,i]);
  }
  return {name,el,sides,y,lag};
}

export default function Launch({stageRef,phoneRef,finish}) {
  const input=useRef(),base=useRef(),planes=useRef(),mute=useRef();
  useLayoutEffect(()=>{
    const root=base.current.parentElement,phone=phoneRef.current,wrap=phone.parentElement;
    const display=phone.querySelector('.screen-root'),guide=root.querySelector('.coach-launcher');
    const backdrop=base.current,art=backdrop.firstChild,controls=input.current;
    const live=root.querySelector('.stage-live-badge'),labels=root.querySelector('.stage-features-text');
    const glow=create('div',backdrop,'intro-light');
    const music=new Audio(score),button=mute.current;
    wrap.inert=true;guide.inert=true;
    const parts=sections.map(s=>layer(planes.current,s));
    const body=Array.from({length:16},(_,i)=>{
      const rim=create('div',phone,'launch-plate');
      rim.style.transform='translateZ('+(-1-i*1.35)+'px)';
      rim.style.color=['#454a54','#7f8590','#b8bec4','#737985','#51555e','#434853','#3d424c','#343940','#2d323b','#292c34','#252931','#23252a','#51555d','#777b83','#444955','#23262e'][i];
      return rim;
    });
    const front=create('div',phone,'launch-front'),mask=create('div',display,'launch-mask');
    const edge=create('div',phone,'rim-side'),keycap=create('div',phone,'rim-button');
    const gleam=create('div',phone,'launch-gleam'),shine=create('i',gleam,'');
    let w,h,m,f,dpr,dy,sw,sh,mobile,portrait,cam,dirty=true;
    function size(){
      w=root.clientWidth;h=root.clientHeight;
      wrap.style.transform='none';
      const rect=phone.getBoundingClientRect();
      sw=rect.width;sh=rect.height;dy=rect.y+sh/2-h/2;
      mobile=w<=460;portrait=w/h<1.06;
      f=Math.min(w/1920,h/1080);
      if(portrait) f=Math.min(w/1490,h/1080);
      dpr=Math.min(2,window.devicePixelRatio||1);
      cam=Math.max(900,h*1.76);
      art.width=Math.max(1,Math.ceil(w*dpr));art.height=Math.max(1,Math.ceil(h*dpr));
      art.style.width=w+'px';art.style.height=h+'px';
      m=Math.min(w*.285/sw,h*.806/sh);
      if(portrait)m=Math.min(w*.66/sw,h*.595/sh);
      dirty=true;
    }
    size();
    const pose=(x,y,z,rz,ry,rx,s)=>new DOMMatrix().translate(x,y,z).rotate(0,0,rz).rotate(0,ry,0).rotate(rx,0,0).scale(s,s,s);
    // Follow a point on the handset, travelling from the glass to the power
    // button and up to the top bevel. Every layer shares the same camera.
    function orbit(t,device){
      const follow=ease(t,7.23,8.36)-ease(t,9.03,10.26);
      const pan=ease(t,8.02,8.91)-ease(t,9.02,10.31);
      const slide=ease(t,8.47,9.48);
      const dive=ease(t,7.39,8.99)-ease(t,9.04,10.36);
      const swing=ease(t,7.92,8.95)-ease(t,8.95,10.17);
      const focus=device.transformPoint(new DOMPoint(sw*.469*pan,sh*pan*(.121-.50*slide),0));
      const distance=cam*(portrait?.55:.685)*dive;
      const shift=(portrait?.028:.078)*w*pan*(1-1.48*slide);
      const bank=-23*swing+3*(ease(t,9.45,10.04)-ease(t,10.04,10.57));
      const view=new DOMMatrix().translate(shift,0,distance)
        .rotate(0,0,bank).rotate(0,-32*swing,0).rotate(9*swing,0,0)
        .translate(-follow*focus.x,-follow*focus.y,-follow*focus.z);
      return m=>'perspective('+cam+'px) '+view.multiply(m).toString();
    }
    function draw(t){
      const show=t>=6;
      backdrop.style.display=t<9.64?'block':'none';
      planes.current.style.display=show&&t<8.96?'block':'none';
      wrap.style.visibility=show?'visible':'hidden';
      const enter=ease(t,9.86,10.55);
      guide.style.opacity=enter;
      guide.style.translate=((-25*(1-enter)))+'px '+(10*(1-enter))+'px';
      guide.style.scale=.84+.16*enter+.035*(ease(t,10.12,10.39)-ease(t,10.39,10.59));
      live.style.opacity=ease(t,10.04,10.54);
      labels.style.opacity=ease(t,9.97,10.57);
      labels.style.translate='0 '+(15*(1-ease(t,9.97,10.57)))+'px';
      glow.style.opacity=0;backdrop.style.opacity=1;
      if(!show){
        paint(art,t,false,f*dpr);dirty=true;backdrop.style.clipPath='none';return;
      }
      if(dirty){paint(art,6,true,f*dpr);dirty=false}
      const pop=ease(t,6.02,6.95),recoil=ease(t,6.79,7.27);
      const move=ease(t,8.07,9.68),settle=ease(t,9.78,10.56);
      const turn=ease(t,8.04,8.91),straight=ease(t,8.94,10.14);
      const launch=1-pop,travel=1-move;
      const px=(portrait?0:w*.246)*travel+w*.13*launch-w*.018*(move-settle);
      const py=dy*move+h*(launch*.94+(portrait?.098:0)*travel-.027*(pop-recoil));
      const rz=32*launch+11*travel-13*(turn-straight)-1.4*(straight-settle);
      const ry=-39*launch-25*travel-29*(turn-straight)+5*(straight-settle);
      const rx=20*launch+5*travel-4*(turn-straight)-2.8*(straight-settle);
      const sc=m*(.49+.51*pop+.065*(pop-recoil))+(1-m)*move-.03*(turn-straight)-.017*(straight-settle);
      const z=-cam*.155*launch;
      const device=pose(px,py,z,rz,ry,rx,sc),project=orbit(t,device);
      wrap.style.transform='translateY('+(-dy)+'px) '+project(device);
      const finishTurn=ease(t,9.77,10.46);
      edge.style.setProperty('--shine',(-69+154*ease(t,8.04,9.49))+'%');
      edge.style.opacity=keycap.style.opacity=1-finishTurn;
      phone.style.setProperty('--intro-round',52*(1-finishTurn)+'px');
      for(const rim of body)rim.style.opacity=1-finishTurn;
      gleam.style.opacity=.82*(1-finishTurn);
      shine.style.transform='translateX('+(-75+160*ease(t,6.15,7.14)-165*ease(t,8.72,9.93))+'%)';
      // The live home screen remains mounted under the orange glass.
      const gold=ease(t,6.92,7.53),uncover=ease(t,8.73,9.33);
      mask.style.clipPath=t<8.65?'circle('+(gold*73)+'% at 50% 50%)':'polygon('+(124*uncover-24)+'% 0,100% 0,100% 100%,'+124*uncover+'% 100%)';
      mask.style.background=uncover>0?'linear-gradient(84deg,#ffe2b8 '+(uncover*122-15)+'%,#ff812a '+(uncover*122-10)+'%,#ff5200 '+(uncover*122+6)+'%)':'#ff5200';
      mask.style.opacity=gold>0?1:0;
      const reveal=ease(t,8.07,9.63),rush=ease(t,7.28,8.96);
      glow.style.opacity=ease(t,6.24,8.3);
      glow.style.transform='translate3d('+(-28*rush)+'%,'+(11*rush)+'%,0) rotate('+(-19*rush)+'deg)';
      backdrop.style.opacity=1-reveal;
      art.style.transform='translate(-50%,-50%) scale('+(1+.33*rush)+') rotate('+(-9*rush)+'deg)';
      // All artwork uses the handset's own projection as it reaches the glass.
      for(const {name,el,sides,y,lag} of parts) {
        const open=ease(t,6+lag*.28,6.96+lag*.35),q=ease(t,6.94+lag,7.85+lag);
        const arc=Math.sin(q*Math.PI),side=open*(1-q);
        const anchor=portrait?0:-w*.185;
        const sy=portrait?-h*.331:0;
        const tx=mix(anchor*open,px,q);
        const ty=mix(sy*open,py,q)-arc*h*(name==='logo'?.125:name==='line'?-.078:.046);
        const delta=name==='cap'?20:0;
        const tz=mix((name==='type'||name==='cap'?45:14)*open,z,q)+arc*cam*.105;
        const targetScale=sw*sc/1560;
        const k=mix(f*(1-open*(portrait?.19:.24)),targetScale,q);
        const ax=mix(-4*open,rz,q)+arc*4,ay=mix(19*open,ry,q)-arc*12;
        const spin=project(pose(tx,ty,tz,ax,ay,mix(-5*open,rx,q),k));
        el.style.transform=spin+' translate3d(0,'+(y*1.013-side*delta)+'px,0)';
        el.style.opacity=1-ease(t,8.51+lag*.22,8.89+lag*.21);
        for(const [can,i] of sides) {
          can.style.transform='translateZ('+(-i*2.35*side)+'px)';
          can.style.opacity=Math.min(1,4*side);
        }
      }
    }
    let frame,t0=performance.now(),elapsed=0,hiddenAt=0,done=false,hideTimer;
    const stop=()=>{
      if(done)return;
      done=true; cancelAnimationFrame(frame);music.pause();finish(false);
    };
    const sound=()=>{
      if(!music.paused){music.pause();setMute(true);return}
      music.currentTime=elapsed;music.play().then(()=>setMute(false)).catch(()=>setMute(true));
    };
    function setMute(off) {
      button.classList.toggle('sound-off',off);
      button.setAttribute('aria-label',off?'Play sound':'Mute');
      button.querySelector('path:last-child').setAttribute('d',off?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19');
    }
    const mouse=()=>{controls.classList.add('moving');clearTimeout(hideTimer);hideTimer=setTimeout(()=>controls.classList.remove('moving'),1100)};
    const key=e=>{if(e.key==='Escape')stop();if(e.key.toLowerCase()==='m')sound()};
    function tick(now){
      if(done)return;
      elapsed=(now-t0)*.001;
      draw(elapsed);
      if(elapsed>=10.60){
        done=true;
        // Retain the sound's natural tail after focus returns to the website.
        if(!music.paused)music.onended=()=>music.remove();
        finish(false);
      }else frame=requestAnimationFrame(tick);
    }
    let resume=false;
    function visibility(){
      if(document.hidden){hiddenAt=performance.now();cancelAnimationFrame(frame);resume=!music.paused;music.pause()}
      else if(hiddenAt){t0+=performance.now()-hiddenAt;hiddenAt=0;if(resume)music.play().catch(()=>setMute(true));frame=requestAnimationFrame(tick)}
    }
    function resized(){size();draw(elapsed)}
    controls.lastChild.onclick=stop;button.onclick=sound;
    window.addEventListener('keydown',key);window.addEventListener('resize',resized);
    controls.addEventListener('pointermove',mouse);
    draw(0);
    if(window.__studioCapture){
      controls.style.display='none';
      window.__studioCapture.draw=draw;
    }else{
      document.addEventListener('visibilitychange',visibility);
      music.play().then(()=>setMute(false)).catch(()=>setMute(true));
      t0=performance.now();frame=requestAnimationFrame(tick);
    }
    return ()=>{
      cancelAnimationFrame(frame);clearTimeout(hideTimer);
      window.removeEventListener('keydown',key);window.removeEventListener('resize',resized);
      document.removeEventListener('visibilitychange',visibility);
      controls.removeEventListener('pointermove',mouse);
      wrap.inert=guide.inert=false;
      for(const el of [...body,mask,front,gleam,edge,keycap])el.remove();
      wrap.style.removeProperty('transform');wrap.style.removeProperty('visibility');
      for(const item of [guide,live,labels]){
        for(const prop of ['opacity','translate','scale'])item.style.removeProperty(prop);
      }
      phone.style.removeProperty('--intro-round');
    }
  },[stageRef,phoneRef,finish]);
  return <>
    <div ref={base} className="intro-bg" aria-hidden="true"><canvas/></div>
    <div ref={planes} className="intro-planes" aria-hidden="true"/>
    <div ref={input} className="intro-input">
      <button ref={mute} aria-label="Mute" title="Sound (M)"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9H7L13 4V20L7 15H3Z"/><path d="M16 8Q20 12 16 16M19 5Q26 12 19 19"/></svg></button>
      <button aria-label="Skip intro" title="Skip intro (Esc)"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 5L15 12L5 19ZM19 5V19"/></svg></button>
    </div>
  </>;
}

