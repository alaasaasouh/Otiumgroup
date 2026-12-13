const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:4173/';
(async()=>{
  fs.mkdirSync('preview',{recursive:true});
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const errors=[];
  try{
    for(const width of [1440,390,320]){
      const page=await browser.newPage({viewport:{width,height:900}});
      await require('./preview-test-utils.cjs')(page);
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(base);
      if(await page.locator('[data-language="en"]').count())await page.locator('[data-language="en"]').click();
      await page.waitForFunction(()=>document.querySelector('.home-scroll').dataset.frame==='1');
      await page.waitForFunction(()=>document.querySelector('.hero-load').hidden);
      const count=await page.evaluate(()=>window.OTIUM_HERO_SEQUENCE.count);
      assert.equal(count,120);
      assert.equal(await page.locator('.group-hero video').count(),0);
      assert.equal(await page.locator('.hero-scene,.hero-marquee,.hero-stats,.hero-finale,.hero-scroll-cue,.hero-kicker,.hero-geography').count(),0,'The hero must have no additional copy or scroll cue');
      assert(await page.locator('html').evaluate(el=>el.classList.contains('lenis')));
      const copy=await page.locator('.group-hero').innerText();
      const originalCanvas=await page.locator('canvas').evaluate(el=>el.toDataURL());
      const scroll=async progress=>{
        await page.evaluate(p=>scrollTo({top:p*(document.querySelector('.home-scroll').offsetHeight-innerHeight),behavior:'instant'}),progress);
        await page.waitForFunction(p=>Math.abs(Number(document.querySelector('.home-scroll').dataset.progress)-p)<.002,progress);
      };
      for(const progress of [.25,.5,.98]){
        await scroll(progress);
        await page.waitForFunction(p=>Math.abs(Number(document.querySelector('.home-scroll').dataset.frame)-(1+p*119))<2,progress);
        assert.equal(await page.locator('.group-hero').innerText(),copy,'Scrolling must keep exactly the same text');
        assert(await page.locator('.hero-standalone').evaluate(el=>!el.inert&&getComputedStyle(el).visibility==='visible'&&Number(getComputedStyle(el).opacity)>.95));
        for(const selector of ['.hero-title','.hero-description','.hero-actions']){
          assert(await page.locator(selector).evaluate(el=>{const r=el.getBoundingClientRect();return Math.abs(r.left+r.width/2-innerWidth/2)<2;}),selector+' must remain centered');
        }
      }
      assert.notEqual(await page.locator('canvas').evaluate(el=>el.toDataURL()),originalCanvas,'The background movie changes while text stays in place');
      await page.screenshot({path:'preview/hero-scroll-'+width+'.png'});
      await page.locator('[data-story-open]').click();
      assert(await page.locator('#our-story').evaluate(el=>el.open));
      assert(await page.locator('html').evaluate(el=>el.classList.contains('lenis-stopped')));
      await page.locator('#our-story').hover();
      await page.mouse.wheel(0,450);
      await page.waitForFunction(()=>document.querySelector('#our-story').scrollTop>0);
      await page.locator('[data-story-close]').click();
      await scroll(1);
      await page.waitForFunction(n=>Number(document.querySelector('.home-scroll').dataset.frame)===n,count);
      await scroll(0);
      await page.waitForFunction(()=>document.querySelector('.home-scroll').dataset.frame==='1');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.waitForFunction(()=>!document.querySelector('.home-scroll').classList.contains('is-active'));
      assert(await page.locator('.hero-standalone').evaluate(el=>!el.inert));
      await page.close();
      console.log(width+'px: centered original copy persists, movie moves forward/reverse, Our Story stays usable, reduced motion passed');
    }
    const plain=await browser.newPage({javaScriptEnabled:false});
    await plain.goto(base);
    assert(await plain.locator('.hero-media img').evaluate(el=>el.complete&&el.naturalWidth>0));
    assert.equal(await plain.locator('.home-scroll.is-active').count(),0);
    await plain.close();
    const partial=await browser.newPage();
    await require('./preview-test-utils.cjs')(partial);
    let missed=false;
    await partial.route('**/frames/hero-video/**/frame_0050.webp',route=>{missed=true;return route.abort();});
    await partial.goto(base);
    if(await partial.locator('[data-language="en"]').count())await partial.locator('[data-language="en"]').click();
    await partial.waitForFunction(()=>document.querySelector('.hero-load').hidden);
    assert(missed);
    assert.equal(await partial.locator('.home-scroll.is-active').count(),1);
    await partial.close();
    assert.deepEqual(errors,[]);
    console.log('Static and individual-frame failure fallbacks passed; no page errors');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
