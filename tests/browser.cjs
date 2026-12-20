// Ejecutar con Playwright desde la raíz del proyecto. No usa servicios externos.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
async function test(browser,width){
  const page=await browser.newPage({viewport:{width,height:820}});
  const failures=[];
  page.setDefaultTimeout(5000);
  page.on('pageerror',err=>failures.push(err.message));
  const click=selector=>page.locator(selector).first().click();
  const act=id=>click('[data-act="'+id+'"]');
  async function checkWidth(){
    const w=await page.evaluate(()=>document.documentElement.scrollWidth);
    assert.ok(w<=width,'Desbordamiento a '+width+' en '+page.url()+' ('+w+')');
  }
  await page.goto(process.env.ACADEMY_URL||pathToFileURL(path.resolve('index.html')).href);
  await page.evaluate(()=>document.fonts.ready);
  await checkWidth();
  assert.equal(await page.locator('.topicRow').count(),10);
  assert.equal(await page.locator('.kpi strong').first().textContent(),'50%');
  await page.selectOption('#scope','weekly');
  assert.equal(await page.locator('[data-tip]').count(),7);
  await page.selectOption('#period','5');
  assert.equal(await page.locator('[data-tip]').count(),5);
  await click('[data-tip] circle:last-of-type');await act('close');
  await click('.topicRow');
  await page.waitForSelector('.guide');await checkWidth();
  await click('nav a[href="#resumen"]');
  await click('.feature a');
  await act('reveal');await checkWidth();
  await act('nextCard');
  await click('nav a[href="#practica"]');
  await page.selectOption('#subject','4');
  await act('start');await checkWidth();
  await act('flag');
  await act('answer');await act('check');
  await page.reload();
  assert.ok(await page.locator('.feedback').isVisible());
  assert.equal(await page.locator('button.flag').count(),1);
  await act('end');await act('finish');
  await page.waitForSelector('details');await checkWidth();
  await act('data');
  const download=page.waitForEvent('download');await act('export');
  const file=await (await download).path();
  await page.locator('#file').setInputFiles(file);
  await page.waitForSelector('dialog',{state:'hidden'});
  await click('nav a[href="#historial"]');
  await act('register');
  await page.fill('input[name=number]','1234');
  await page.fill('input[name=t4-0]','2');
  await page.fill('input[name=t4-1]','3');
  await click('#external button[type=submit]');
  await page.waitForSelector('dialog [data-act="editQuiz"]');
  await act('editQuiz');
  assert.equal(await page.inputValue('input[name=t4-1]'),'3');
  await act('close');
  await page.selectOption('#filter','learn');
  assert.equal(await page.locator('.sessionRow').count(),1);
  await click('nav a[href="#practica"]');
  await click('[data-id="exam"]');await act('start');
  await act('answer');
  assert.equal(await page.locator('[data-act="check"]').count(),0);
  await page.evaluate(()=>{
    const s=JSON.parse(localStorage.getItem('ocp25.session'));
    s.start-=1000000;localStorage.setItem('ocp25.session',JSON.stringify(s));
  });
  await page.reload();await page.waitForSelector('details');
  await act('theme');await page.reload();
  assert.equal(await page.locator('html.dark').count(),1);
  assert.deepEqual(failures,[]);
  console.log('OK '+width+'px');
  await page.close();
}
(async()=>{
  const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
  try{for(const width of [320,390,768,1024,1366])await test(browser,width)}
  finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
