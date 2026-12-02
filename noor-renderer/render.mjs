import {spawn} from 'child_process'; import puppeteer from 'puppeteer-core'; import fs from 'fs';
// Renders the scene selected by src/scenes/render_index.ts to an mp4.
// Usage: OUT=renders/<id>-s<i>.mp4 node render.mjs
// Env: OUT (output mp4), CHROME_BIN (Chrome/Chromium executable), PORT (vite port).
const OUT = process.env.OUT || 'renders/clip.mp4';
const CHROME = process.env.CHROME_BIN || '/usr/bin/google-chrome';
const PORT = process.env.PORT || '9000';
fs.rmSync('output',{recursive:true,force:true});
const v=spawn('npx',['vite','--port',PORT],{stdio:'ignore'}); await new Promise(r=>setTimeout(r,6000));
const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:1400,height:800});
await p.goto(`http://localhost:${PORT}/`,{waitUntil:'networkidle0',timeout:60000}); await new Promise(r=>setTimeout(r,3000));
const clickRender=async()=>p.evaluate(()=>{const btns=[...document.querySelectorAll('button')];const e=btns.find(x=>x.textContent.trim()==='Render');if(e){e.click();return true}return false});
console.log('click1',await clickRender());
await new Promise(r=>setTimeout(r,3000));
console.log('click2',await clickRender());
let last=-1, stable=0;
for(let i=0;i<200;i++){
  await new Promise(r=>setTimeout(r,2000));
  let n=0; try{n=fs.readdirSync('output/project').filter(f=>f.endsWith('.png')).length;}catch(e){}
  if(n===last){stable++;}else{stable=0;last=n;}
  if(i%5===0)console.log('frames',n);
  if(n>10 && stable>=2)break;
}
await b.close(); v.kill();
const files=fs.readdirSync('output/project').filter(f=>f.endsWith('.png')).sort();
console.log('total frames',files.length,'first',files[0]);
const {execSync}=await import('child_process');
execSync(`ffmpeg -y -framerate 20 -i output/project/%06d.png -c:v libx264 -pix_fmt yuv420p -crf 20 -r 20 "${OUT}"`);
console.log('DONE',OUT);
