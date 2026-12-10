import { chromium } from 'file:///C:/Users/naone/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const url = process.argv[2] || 'http://127.0.0.1:4173/card/';
const out = process.argv[3] || 'artifacts/ae-site-qa';
const mediaTag = process.env.AE_MEDIA_TAG || 'ae';
const reviewTimes = process.env.AE_REVIEW_TIMES?.split(',').map(Number);
await mkdir(out,{recursive:true});
const browser = await chromium.launch({headless:true, executablePath:'C:/Users/naone/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'});
const report = {url, checkedAt:new Date().toISOString(), viewports:[]};
try {
  for(const width of [320,390,1440]){
    const context=await browser.newContext({viewport:{width,height:width===1440?900:844},deviceScaleFactor:1});
    const page=await context.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url,{waitUntil:'networkidle'});
    await page.waitForFunction(()=>document.querySelector('#hero-video')?.readyState>=2);
    await page.waitForFunction(()=>document.querySelector('.hero').dataset.playback==='playing');
    const result=await page.evaluate(()=>{
      const v=document.querySelector('#hero-video'),n=document.querySelector('h1'),r=n.getBoundingClientRect();
      return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,source:v.currentSrc,duration:v.duration,videoWidth:v.videoWidth,videoHeight:v.videoHeight,muted:v.muted,loop:v.loop,name:n.textContent,nameBounds:{x:r.x,y:r.y,width:r.width,height:r.height},controlHeight:document.querySelector('.hero-control').getBoundingClientRect().height};
    });
    assert.equal(result.overflow,false);assert.equal(result.duration,18);assert.equal(result.muted,true);assert.equal(result.loop,true);
    assert.ok(result.source.endsWith(`hero-${width<768?'mobile':'desktop'}-${mediaTag}.mp4`));
    assert.ok(result.nameBounds.x>=0&&result.nameBounds.x+result.nameBounds.width<=width);
    assert.ok(result.controlHeight>=44);
    await page.getByRole('button',{name:'動画を停止',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#hero-video').paused);
    const stopped=await page.locator('#hero-video').evaluate(v=>v.currentTime);
    await page.waitForTimeout(300);
    assert.equal(await page.locator('#hero-video').evaluate(v=>v.currentTime),stopped);
    await page.getByRole('button',{name:'動画を再生',exact:true}).click();
    await page.waitForFunction(()=>!document.querySelector('#hero-video').paused);
    await page.locator('#hero-video').evaluate(v=>{v.currentTime=17.8;});
    await page.waitForFunction(()=>document.querySelector('#hero-video').currentTime<1,{},{timeout:4000});
    result.playPauseAndLoop=true;
    await page.getByRole('button',{name:'動画を停止',exact:true}).click();
    for(const time of (reviewTimes || (process.env.AE_REVIEW_ALL==='1'?[0,1.65,2.25,3.15,4.2,5.25,6.7,7.7,8.7,9.65,10.25,11.1,12.2,13.1,13.75,14.45,15.2,16.2,17.15,17.9]:(width<768?[0,6.5,8.5,14]:[8.5])))){
      await page.locator('#hero-video').evaluate((v,t)=>new Promise(resolve=>{if(Math.abs(v.currentTime-t)<.001)return resolve();v.addEventListener('seeked',resolve,{once:true});v.currentTime=t;}),time);
      await page.screenshot({path:`${out}/${width}-${time}.png`});
    }
    result.events=await page.locator('[data-events-state]').evaluateAll(es=>es.map(e=>e.getAttribute('data-events-state')));
    result.errors=errors;assert.deepEqual(errors,[]);
    report.viewports.push(result);
    await context.close();
  }
  const reduced=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const page=await reduced.newPage();await page.goto(url,{waitUntil:'networkidle'});
  report.reducedMotion=await page.locator('#hero-video').evaluate(v=>({paused:v.paused,source:v.getAttribute('src')}));
  assert.equal(report.reducedMotion.paused,true);assert.equal(report.reducedMotion.source,null);
  await reduced.close();
  console.log(JSON.stringify(report,null,2));
  await writeFile(`${out}/report.json`,JSON.stringify(report,null,2));
} finally {await browser.close();}
