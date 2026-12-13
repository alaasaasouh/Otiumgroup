const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:4173/';
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  const page=await browser.newPage({reducedMotion:'reduce'});
  await require('./preview-test-utils.cjs')(page);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  page.on('requestfailed',r=>errors.push(r.url()));
  for(const route of ['', 'about/', 'divisions/', 'production/', 'events/', 'contact/']){
    await page.goto(new URL(route,base).href,{waitUntil:'networkidle'});
    if(!route)await page.locator('[data-language="en"]').click();
    await page.locator('img').evaluateAll(images=>images.forEach(img=>img.loading='eager'));
    await page.waitForFunction(()=>[...document.images].every(img=>img.complete));
    assert(await page.locator('img').evaluateAll(images=>images.every(img=>img.naturalWidth>0)),`Broken image on ${route}`);
    console.log(`Assets intact: /${route}`);
  }
  const scope={window:{}};
  require('node:vm').runInNewContext(fs.readFileSync(path.resolve(__dirname,'../data/hero-video.js'),'utf8'),scope);
  const sequence=scope.window.OTIUM_HERO_SEQUENCE;
  for(const folder of [sequence.folder,sequence.mobileFolder]) for(let i=1;i<=sequence.count;i++){
    assert(fs.existsSync(path.resolve(__dirname,'..',folder,`frame_${String(i).padStart(4,'0')}.${sequence.extension}`)));
  }
  assert.deepEqual(errors,[]);
  console.log(`All six pages and ${sequence.count*2} video animation frames verified.`);
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
