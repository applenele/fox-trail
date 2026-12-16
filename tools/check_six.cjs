const {chromium}=require('playwright')
process.chdir(require('node:path').resolve(__dirname,'..'))
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1060,height:720}})
  await page.route('**/models/Meadow.glb',route=>route.fulfill({path:'art/variants/Meadow-six.glb',contentType:'model/gltf-binary'}))
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:5219/'))
  await page.waitForFunction(()=>document.querySelector('#total').innerText==='/ 6',null,{timeout:6500})
  await page.locator('canvas').click()
  await page.waitForFunction(()=>document.querySelector('#score').innerText==='1',null,{timeout:8000})
  console.log('Six-coin edit passed:',await page.locator('.score').innerText())
}finally{await browser.close()}
})()
