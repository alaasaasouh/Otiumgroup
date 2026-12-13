/* Live Server regression: one centered, persistent message over the movie. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:4173/';
(async()=>{
  fs.mkdirSync('preview/live-preview',{recursive:true});
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const errors=[];
  const cases=[[1366,650,'en'],[390,844,'en'],[320,568,'en'],[844,390,'en'],[320,568,'fr'],[390,667,'ar']];
  const selected=new Set(process.argv.slice(2));
  try{
    for(const [width,height,lang] of cases.filter(([w,h,l])=>!selected.size||selected.has(w+'x'+h+'-'+l))){
      const page=await browser.newPage({viewport:{width,height}});
      await require('./preview-test-utils.cjs')(page);
      page.on('pageerror',e=>errors.push(e.message));
      page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
      try{
        assert.equal((await page.goto(new URL('?lang='+lang,base).href,{waitUntil:'domcontentloaded'})).status(),200);
        if(await page.locator('[data-language="'+lang+'"]').count())await page.locator('[data-language="'+lang+'"]').click();
        else await page.locator('[data-language-select]').selectOption(lang);
        await page.waitForFunction(()=>document.querySelector('.home-scroll').dataset.frame==='1');
        assert.equal(await page.locator('.home-scroll.is-active').count(),1);
        assert.equal(await page.locator('.hero-scene,.hero-marquee,.hero-stats,.hero-finale,.hero-scroll-cue,.hero-kicker,.hero-geography').count(),0);
        const copy=await page.locator('.group-hero').innerText();
        for(const selector of ['.hero-title','.hero-description','.hero-actions']){
          assert(await page.locator(selector).evaluate(el=>{const r=el.getBoundingClientRect();return Math.abs(r.left+r.width/2-innerWidth/2)<2;}),selector+' centered on entry');
        }
        const initialFrame=await page.locator('.home-scroll').getAttribute('data-frame');
        const distance=await page.evaluate(()=>document.querySelector('.home-scroll').offsetHeight-innerHeight);
        await page.mouse.wheel(0,distance*.6);
        await page.waitForFunction(()=>Number(document.querySelector('.home-scroll').dataset.frame)>55);
        await page.waitForFunction(()=>!document.documentElement.classList.contains('lenis-scrolling'));
        assert.notEqual(await page.locator('.home-scroll').getAttribute('data-frame'),initialFrame);
        assert.equal(await page.locator('.group-hero').innerText(),copy);
        assert(await page.locator('.hero-standalone').evaluate(el=>!el.inert&&Number(getComputedStyle(el).opacity)>.95));
        for(const selector of ['.hero-title','.hero-description','.hero-actions']){
          assert(await page.locator(selector).evaluate(el=>{const r=el.getBoundingClientRect();return Math.abs(r.left+r.width/2-innerWidth/2)<2;}),selector+' centered during scrolling');
        }
        await page.screenshot({path:'preview/live-preview/centered-'+width+'-'+height+'-'+lang+'.png'});
        await page.locator('[data-story-open]').click();
        assert(await page.locator('#our-story').evaluate(el=>el.open));
        await page.keyboard.press('Escape');
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        console.log(width+'x'+height+' '+lang+': centered original copy and button, no extra text, real wheel changes the film, Our Story works');
      }catch(error){await page.screenshot({path:'preview/live-preview/failure-centered-'+width+'-'+height+'-'+lang+'.png'});throw error;}
      finally{await page.close();}
    }
    assert.deepEqual(errors,[]);
    console.log('Centered hero passed on '+base+' with no JavaScript errors or missing assets');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
