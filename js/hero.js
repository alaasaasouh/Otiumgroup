/* Scroll-driven movie frames. Compressed frames preload; decoded images stay bounded. */
(() => {
  'use strict';
  const section = document.querySelector('.home-scroll');
  const config = window.OTIUM_HERO_SEQUENCE;
  if (!section || !config) return;
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d', {alpha:false});
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 600px)');
  const opening = section.querySelector('.hero-standalone');
  const loadStatus = section.querySelector('.hero-load');
  const count = config.count;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const images = new Map();
  let blobs = new Array(count), requested = new Set(), settled = 0, inFlight = 0;
  let enabled = false, failed = false, generation = 0, controller;
  let current = 0, target = 0, drawn = -1, frameTick = 0, prefetchCursor = 0;
  let folder, trigger, lenis, ticker, introAnimation, openingAnimated = false;
  const clamp = value => Math.min(1,Math.max(0,value));
  const url = index => new URL(`${folder}frame_${String(index+1).padStart(4,'0')}.${config.extension}`,document.baseURI).href;
  if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  function choreograph(value) {
    section.dataset.progress = value.toFixed(4);
    section.style.setProperty('--hero-progress',value);
    // The same centered copy remains readable and interactive for the whole film.
    opening.style.opacity = String(.96+.04*clamp(value/.12));
    opening.style.transform = `translateY(${8*(1-clamp(value/.12))}px)`;
    target = value*(count-1);
    if (!frameTick) frameTick = requestAnimationFrame(animateFrames);
  }

  function drawFrame() {
    const wanted = Math.round(current);
    let nearest, distance = Infinity;
    for (const [index,entry] of images) if (entry.ready && Math.abs(index-wanted)<distance) {
      nearest = index; distance = Math.abs(index-wanted);
    }
    if (nearest===undefined || nearest===drawn) return;
    const img = images.get(nearest).image;
    // Match object-fit: cover. Fill every pixel, cropping excess image area.
    const scale = Math.max(canvas.width/img.naturalWidth,canvas.height/img.naturalHeight);
    const width = Math.ceil(img.naturalWidth*scale), height = Math.ceil(img.naturalHeight*scale);
    const x = Math.floor((canvas.width-width)/2), y = Math.floor((canvas.height-height)/2);
    ctx.drawImage(img,x,y,width,height);
    drawn = nearest;
    section.dataset.frame = String(nearest+1);
    section.classList.add('has-frame');
  }

  function decode(index) {
    if (!blobs[index] || images.has(index)) return;
    const token = generation, objectURL = URL.createObjectURL(blobs[index]);
    const image = new Image();
    const entry = {image,ready:false,objectURL};
    images.set(index,entry);
    image.onload = () => {
      URL.revokeObjectURL(objectURL);
      if (token!==generation || !enabled) return;
      entry.ready=true;drawFrame();
      const candidates = [...images.keys()].filter(i=>i!==drawn && images.get(i).ready)
        .sort((a,b)=>Math.abs(b-target)-Math.abs(a-target));
      while(images.size>(phone.matches?24:30) && candidates.length) images.delete(candidates.shift());
    };
    image.onerror = () => {URL.revokeObjectURL(objectURL);images.delete(index);};
    image.src=objectURL;
  }

  function prepareNearby() {
    const center=Math.round(target);
    decode(center);decode(Math.round(current));
    for(let offset=1;offset<=5;offset++){if(center+offset<count)decode(center+offset);if(center-offset>=0)decode(center-offset);}
  }

  function nextFrame() {
    for(let i=0;i<Math.min(10,count);i++) if(!requested.has(i))return i;
    const center=Math.round(target);
    for(let offset=0;offset<=8;offset++) for(const i of [center+offset,center-offset]) if(i>=0 && i<count && !requested.has(i))return i;
    while(prefetchCursor<count && requested.has(prefetchCursor))prefetchCursor++;
    return prefetchCursor<count?prefetchCursor++:undefined;
  }

  function preload() {
    if(!enabled || document.hidden)return;
    while(inFlight<4){
      const index=nextFrame();
      if(index===undefined)return;
      requested.add(index);inFlight++;
      const token=generation;
      fetch(url(index),{signal:controller.signal}).then(response=>{
        if(!response.ok)throw new Error('Frame unavailable');
        return response.blob();
      }).then(blob=>{
        if(token!==generation)return;
        blobs[index]=blob;
        if(index<10)decode(index);
        prepareNearby();
      }).catch(error=>{
        if(token!==generation || error.name==='AbortError')return;
        if(index===0){failed=true;configure();}
      }).finally(()=>{
        if(token!==generation)return;
        settled++;
        window.OtiumIntro?.progress(settled,count);
        loadStatus.querySelector('progress').value=settled/count;
        loadStatus.hidden=settled===count;
        inFlight--;preload();
      });
    }
  }

  function animateFrames() {
    frameTick=0;
    if(!enabled)return;
    current+=(target-current)*.24;
    if(Math.abs(target-current)<.08)current=target;
    prepareNearby();drawFrame();preload();
    if(current!==target)frameTick=requestAnimationFrame(animateFrames);
  }

  function update() {
    if(!enabled)return;
    choreograph(clamp(-section.getBoundingClientRect().top/Math.max(1,section.offsetHeight-innerHeight)));
  }

  function resizeCanvas() {
    if(!enabled)return;
    // A short preview window must still animate. Let a long introduction scroll
    // naturally before pinning the stage against the bottom of the viewport.
    const stageHeight=Math.max(innerHeight,opening.querySelector('.hero-content').offsetHeight);
    const overflow=Math.max(0,stageHeight-innerHeight);
    section.style.setProperty('--hero-stage-height',stageHeight+'px');
    section.style.setProperty('--hero-stage-top',-overflow+'px');
    section.style.setProperty('--hero-overflow',overflow+'px');
    const rect=canvas.getBoundingClientRect();
    const dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
    drawn=-1;drawFrame();update();
  }

  function animateOpening() {
    if(openingAnimated || !enabled || !gsap || document.documentElement.classList.contains('intro-pending'))return;
    openingAnimated=true;
    introAnimation=gsap.fromTo(opening.querySelectorAll('.hero-title,.hero-description,.hero-actions'),
      {y:12,opacity:.85},{y:0,opacity:1,duration:.75,stagger:.1,ease:'power3.out',clearProps:'transform,opacity'});
  }

  function configure() {
    const active=!!ctx && !failed && !motion.matches && !navigator.connection?.saveData;
    const newFolder=phone.matches?config.mobileFolder:config.folder;
    if(active===enabled && folder===newFolder){resizeCanvas();return;}
    enabled=active;folder=newFolder;generation++;
    controller?.abort();controller=new AbortController();
    cancelAnimationFrame(frameTick);frameTick=0;
    trigger?.kill();trigger=undefined;
    lenis?.destroy();lenis=undefined;
    if(ticker && gsap)gsap.ticker.remove(ticker);ticker=undefined;
    for(const entry of images.values())URL.revokeObjectURL(entry.objectURL);
    images.clear();blobs=new Array(count);requested=new Set();settled=0;inFlight=0;prefetchCursor=0;drawn=-1;
    current=target=0;
    section.classList.toggle('is-active',active);section.classList.remove('has-frame');
    loadStatus.hidden=!active;
    if(!active){
      opening.removeAttribute('style');opening.inert=false;opening.removeAttribute('aria-hidden');
      introAnimation?.kill();
      if(gsap)gsap.set(opening.querySelectorAll('.hero-title,.hero-description,.hero-actions'),{clearProps:'all'});
      window.OtiumIntro?.static();return;
    }
    if(gsap && ScrollTrigger){
      if(window.Lenis){
        lenis=new window.Lenis({duration:1.2,smoothWheel:true,anchors:true,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)),prevent:node=>node.matches?.('dialog,.mobile-menu')});
        lenis.on('scroll',ScrollTrigger.update);
        ticker=time=>lenis?.raf(time*1000);gsap.ticker.add(ticker);gsap.ticker.lagSmoothing(0);
      }
      trigger=ScrollTrigger.create({trigger:section,start:'top top',end:()=>`+=${section.offsetHeight-innerHeight}`,onUpdate:self=>choreograph(self.progress),invalidateOnRefresh:true});
    }
    resizeCanvas();preload();animateOpening();
  }
  function syncDialogs(){
    animateOpening();
    if(lenis){
      const blocked=document.documentElement.classList.contains('intro-pending') || !!document.querySelector('dialog[open],.mobile-menu:not([hidden])');
      if(blocked)lenis.stop();else lenis.start();
    }
  }
  const dialogObserver=new MutationObserver(syncDialogs);
  dialogObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  dialogObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
  for(const dialog of document.querySelectorAll('dialog'))dialogObserver.observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){update();preload();}});
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',resizeCanvas);
  motion.addEventListener('change',configure);phone.addEventListener('change',configure);
  document.fonts?.ready.then(resizeCanvas);
  configure();syncDialogs();
})();
