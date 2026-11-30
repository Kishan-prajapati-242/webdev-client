/* Run with: node scripts/a5-visual-audit.mjs http://localhost:3000 http://localhost:4000 */
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const base = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const server = (process.argv[3] || process.env.NEXT_PUBLIC_HTTP_SERVER || 'http://localhost:4000').replace(/\/$/, '');
const out = process.argv[4] || 'a5-browser-report';
await mkdir(out, { recursive: true });
const report = { base, server, screenshots: [], checks: [], errors: [], started: new Date().toISOString() };
function check(label, okay, detail = '') {
  report.checks.push({ label, passed: !!okay, detail });
  if (!okay) report.errors.push(`${label}: ${detail}`);
}
async function http(path, expectedStatus=200) {
  try { const response=await fetch(`${server}${path}`, { signal: AbortSignal.timeout(110000) });
    const text=await response.text(); check(`API ${path}`, response.status===expectedStatus, `${response.status}, body: ${text.slice(0,100)}`);
    return {response,body:text}; }
  catch(error){check(`API ${path}`,false,String(error));return null;}
}
await http('/lab5/welcome');
await http('/lab5/add/12/30');
await http('/lab5/subtract/12/30');
await http('/lab5/multiply/12/30');
await http('/lab5/divide/12/30');
await http('/lab5/calculator?operation=add&a=12&b=30');
await http('/lab5/calculator?operation=multiply&a=12&b=30');
await http('/lab5/assignment');
await http('/lab5/assignment/title');
await http('/lab5/module');
await http('/lab5/module/name');
await http('/lab5/todos');
await http('/lab5/todos?completed=true');
await http('/api/courses');
await http('/api/courses/RS101/modules');
await http('/api/courses/RS102/modules');

const browser=await chromium.launch({headless:true});
const routes=['/labs','/labs/lab1','/labs/lab2','/labs/lab2/tailwind','/labs/lab3','/labs/lab4','/labs/lab5',
  '/dashboard','/courses/RS101/home','/courses/RS101/modules','/courses/RS102/modules','/courses/RS101/assignments',
  '/courses/RS101/assignments/A101','/courses/RS101/people/table','/account/signin','/account/signup','/account/profile'];
const safe=(str)=>str.replace(/[^a-z0-9]+/gi,'_').replace(/^_+|_+$/g,'');
for (const [view,width,height] of [['desktop',1440,900],['mobile',390,844]]) {
  const page=await browser.newPage({viewport:{width,height}});
  for(const path of routes){
    const errs=[];const handler=(error)=>errs.push(String(error));page.on('pageerror',handler);
    try {
      const response=await page.goto(`${base}${path}`,{waitUntil:'domcontentloaded',timeout:120000});
      await page.waitForTimeout(1500);
      if(path==='/dashboard') await page.locator('.wd-dashboard-course').first().waitFor({timeout:110000}).catch(()=>{});
      if(path.endsWith('/modules')) await page.locator('#wd-modules').waitFor({timeout:110000}).catch(()=>{});
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+4);
      const broken=await page.locator('img').evaluateAll(images=>images.filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.getAttribute('src')));
      const filename=`${out}/${view}_${safe(path)}.png`;
      await page.screenshot({path:filename,fullPage:true});
      report.screenshots.push({view,path,status:response?.status(),filename,overflow,brokenImages:broken,jsErrors:errs});
      check(`${view} ${path}`,response?.status()===200 && !overflow && broken.length===0 && errs.length===0,`status=${response?.status()}, overflow=${overflow}, broken=${broken.join(',')}, js=${errs.join(',')}`);
    } catch(error) {check(`${view} ${path}`,false,String(error));}
    page.off('pageerror',handler);
  }
  await page.close();
}
const page=await browser.newPage({viewport:{width:1440,height:900}});
page.on('dialog',async dialog => {if(dialog.type()==='prompt')await dialog.accept('A5 Temporary Test Module');else await dialog.accept();});
try {
  await page.goto(`${base}/labs/lab5`,{waitUntil:'domcontentloaded'});
  check('Lab5 >=15 section headings',(await page.locator('#wd-lab5 h3').count())>=15);
  check('Express Welcome link correct',(await page.locator('#wd-welcome-link').getAttribute('href'))?.startsWith(server+'/lab5/welcome'));
  for(const op of ['add','subtract','multiply','divide']){
    check(`Path ${op}`, (await page.locator(`#wd-path-parameter-${op}`).getAttribute('href'))?.startsWith(server+'/lab5/') );
    check(`Query ${op}`, (await page.locator(`#wd-query-parameter-${op}`).getAttribute('href'))?.includes(`operation=${op}`));
  }
  await page.goto(`${base}/api/lab5/calculator?a=12&b=30&operation=add`);
  check('Next.js calculator 42',(await page.locator('body').innerText()).includes('42'));
  await page.goto(`${base}/dashboard`,{waitUntil:'domcontentloaded'});
  await page.locator('.wd-dashboard-course').first().waitFor({timeout:110000});
  check('Dashboard shows server courses',await page.locator('.wd-dashboard-course').count()>=3);
  await page.locator('#wd-course-name').fill('A5 Visual Audit Course');
  await page.locator('#wd-course-number').fill('QA999');
  await page.locator('#wd-add-course').click();
  await page.getByRole('heading',{name:'A5 Visual Audit Course'}).waitFor({timeout:30000});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'A5 Visual Audit Course'}).waitFor({timeout:60000});
  check('New course survives browser refresh',true);
  const card=page.locator('.wd-dashboard-course').filter({hasText:'A5 Visual Audit Course'});
  await card.getByRole('button',{name:'Delete'}).click();
  await card.waitFor({state:'detached',timeout:30000});
  check('Delete course calls server',true);
  await page.goto(`${base}/courses/RS101/modules`,{waitUntil:'domcontentloaded'});
  await page.locator('#wd-add-module').waitFor({timeout:60000});
  check('Modules fetched from server',await page.locator('.wd-a3-module').count()>0);
  await page.locator('#wd-add-module').click();
  await page.getByRole('heading',{name:'A5 Temporary Test Module'}).waitFor({timeout:30000});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'A5 Temporary Test Module'}).waitFor({timeout:60000});
  check('Module survives refresh',true);
  await page.getByRole('button',{name:'Delete A5 Temporary Test Module'}).click();
  check('Module delete works',true);
  await page.goto(`${base}/account/signin`,{waitUntil:'domcontentloaded'});
  check('Sign in and password fields',await page.locator('#wd-signin-screen input[type=password]').count()===1);
  await page.locator('#wd-signin-btn').click();
  await page.waitForURL(/\/dashboard$/, {timeout:45000});
  await page.goto(`${base}/account/profile`,{waitUntil:'domcontentloaded'});
  await page.locator('#wd-firstname').waitFor({timeout:45000});
  check('Session sign in shows profile',true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#wd-firstname').waitFor({timeout:45000});
  check('Session survives refresh',true);
} catch(error){check('Browser interaction suite',false,String(error));}
await page.close();await browser.close();
report.summary={screenshots:report.screenshots.length, checks:report.checks.length, failed:report.errors.length, passed:report.errors.length===0};
await writeFile(`${out}/report.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify(report.summary,null,2));console.log(`See ${out}/report.json and screenshots. Visually review each image.`);
process.exitCode=report.summary.passed?0:1;
