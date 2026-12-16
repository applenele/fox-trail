const { chromium }=require('playwright')
process.chdir(require('node:path').resolve(__dirname,'..'))
const {pathToFileURL}=require('url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  for (const kind of ['offline','build','moved']){
    const page=await browser.newPage({viewport:{width:1100,height:770}})
    page.setDefaultTimeout(11000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('requestfailed',req=>errors.push(req.url().slice(0,60)))
    if(kind==='moved')await page.route('**/models/Meadow.glb',route=>route.fulfill({path:'art/variants/Meadow-moved.glb',contentType:'model/gltf-binary'}))
    const url=kind==='offline'?pathToFileURL('demo/林间寻金-试玩.html').href:(process.env.PREVIEW_URL || 'http://127.0.0.1:5219/')
    await page.goto(url)
    if(kind==='offline')await page.context().setOffline(true)
    await page.locator('#status').waitFor({state:'hidden'})
    await page.waitForTimeout(360)
    const canvas=page.locator('canvas')
    const b=await canvas.boundingBox()
    const scale=b.height/(2*Math.max(5.85,8.42*b.height/b.width))
    const go=(x,z)=>page.mouse.click(b.x+b.width*.5+x*scale,b.y+b.height*.5+.8*z*scale)
    const waitScore=async n=>page.waitForFunction(value=>document.querySelector('#score').innerText===String(value),n)
    if(kind==='offline'){
      await page.locator('#block').click()
      assert.equal(await page.getAttribute('#block','aria-pressed'),'true')
      await page.keyboard.down('Shift')
      await page.keyboard.down('ArrowLeft')
      await waitScore(1)
      await page.keyboard.up('ArrowLeft')
      await page.keyboard.up('Shift')
      await page.locator('#fox').click()
      assert.equal(await page.innerText('#score'),'1')
      await page.locator('#about').click()
      await page.locator('dialog button').click()
      await page.locator('#restart').click()
      await waitScore(0)
      console.log('offline keyboard, toggles, score persistence and reset OK')
    }
    if(kind==='moved'){
      await go(-2.38,1.66);await waitScore(1)
      await go(-4.38,1.66);await page.waitForTimeout(1100);assert.equal(await page.innerText('#score'),'1')
      console.log('moved coin imported and picked up only once')
    } else {
      if(kind==='build') await page.locator('#block').click()
      const points=[[-4.38,1.66],[-4.38,-1.66],[0,-2.15],[4.38,-1.66],[4.38,1.66]]
      for (let i=0;i<points.length;i++) {
        await go(...points[i]); await waitScore(i+1)
        console.log(kind,i+1)
      }
      await page.locator('#win').waitFor()
      await page.locator('#again').click()
      await waitScore(0)
      assert.equal(await page.isVisible('#win'),false)
      if (kind==='build') {
        await page.setViewportSize({width:375,height:760})
        await page.waitForTimeout(300)
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      }
    }
    assert.deepEqual(errors,[])
    await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
