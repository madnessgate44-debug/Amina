import {spawn} from 'child_process'; import puppeteer from 'puppeteer-core';
const v=spawn('npx',['vite','--port','9000'],{stdio:'ignore'}); await new Promise(r=>setTimeout(r,6000));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:1400,height:800});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:9000/',{waitUntil:'networkidle0',timeout:60000}); await new Promise(r=>setTimeout(r,4000));
await p.screenshot({path:'/tmp/mc/editor.png'});
console.log(await p.evaluate(()=>[...document.querySelectorAll('button,a')].map(e=>e.textContent.trim()+'|'+(e.title||e.getAttribute('aria-label')||'')).join('\n')).then(s=>s.slice(0,800)));
await b.close(); v.kill();
