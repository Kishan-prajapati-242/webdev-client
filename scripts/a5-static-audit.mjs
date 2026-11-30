import { readFileSync, existsSync } from 'node:fs';
const needed=['app/labs/page.tsx','app/labs/TOC.tsx','app/labs/lab5/page.tsx','app/api/lab5/hello/route.ts',
'app/api/lab5/calculator/route.ts','app/(kambaz)/dashboard/page.tsx','app/(kambaz)/courses/client.ts',
'app/(kambaz)/courses/[cid]/modules/page.tsx','app/(kambaz)/account/AccountContext.tsx'];
let fail=0;for(const f of needed){const ok=existsSync(f);console.log(ok?'OK':'MISSING',f);if(!ok)fail++;}
const lab=readFileSync('app/labs/lab5/page.tsx','utf8');
for(const field of ['wd-welcome-link','PathParameters','QueryParameters','WorkingWithRemoteObjects','WorkingWithRemoteArrays','HelloRoute','Calculator']){
 const ok=lab.includes(field);console.log(ok?'OK':'MISSING',field);if(!ok)fail++;}
const dependencies=JSON.parse(readFileSync('package.json','utf8')).dependencies;
if(!dependencies.axios){console.error('MISSING axios');fail++;}
console.log(`${needed.length+7+1-fail} passed; ${fail} failed`);process.exitCode=fail?1:0;
