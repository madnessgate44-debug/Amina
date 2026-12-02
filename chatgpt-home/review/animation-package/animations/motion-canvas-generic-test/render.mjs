import {spawn} from 'child_process'; import puppeteer from 'puppeteer-core'; import fs from 'fs';
const v=spawn('npx',['vite','--port','9000'],{stdio:'ignore'}); await new Promise(r=>setTimeout(r,6000));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:1400,height:800});
await p.goto('http://localhost:9000/',{waitUntil:'networkidle0',timeout:60000}); await new Promise(r=>setTimeout(r,3000));
await p.evaluate(()=>{[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Render').click()});
for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,2000)); if(fs.existsSync('output')){const n=fs.readdirSync('output',{recursive:true}).length; if(i%5==0)console.log('files',n);} }
await p.screenshot({path:'/tmp/mc/after.png'}); await b.close(); v.kill();
