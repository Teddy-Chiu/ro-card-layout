// 用法：node test.js <RO紙娃娃配裝.html> <卡片配置.html> [組數]
// 隨機的裝備＋卡片＋寵物配置：比對兩頁的各件 GS、總 GS、能力總和；並檢查分享代碼來回、錯字與截斷
const {chromium}=require('/opt/node22/lib/node_modules/playwright');const path=require('path');const N=+process.argv[4]||1200;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
const open=async f=>{const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));await p.route(/^https/,r=>r.abort());await p.goto('file://'+path.resolve(f),{waitUntil:'domcontentloaded'});return p};
const[D,P]=await Promise.all([open(process.argv[2]),open(process.argv[3])]);await D.waitForFunction(()=>window.RO&&RO.I.size);await P.waitForFunction(()=>window.ROC);
const made=await P.evaluate(N=>{const R=ROC;let sd=11;const rnd=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=a=>a[Math.floor(rnd()*a.length)],J=JSON.stringify;
 const items=[...R.I.values()],cards={},pets=[...R.PETS.values()];for(const c of R.C.values())(cards[c.s]??=[]).push(c);
 const TWO=['sword2','spear2','axe2','bow','pistol','rifle','shotgun','shuriken','katar','instrument','whip'],A=['str','agi','vit','int','dex','luk'],X=[...A,'crit','cd','area','pierce','hp','armor','spd','flee'];
 const out=[],bad={trip:0,typo:0,cut:0},len=[];
 for(let z=0;z<N;z++){const m=z%3,job=m===2?pick(['assassin','guillotine_cross']):pick(R.JL),sex=pick(['m','f']),eq={},c={};
  for(const s of['head_top','head_mid','head_low','weapon','shield','off','armor','garment','shoes','acc1','acc2']){if((s==='shield'&&m)||(s==='off'&&m!==2))continue;const kd=s.startsWith('head')?'head':s.startsWith('acc')?'acc':s==='off'?'weapon':s,b=s.startsWith('acc')?'acc':s;
   const its=items.filter(i=>(s==='off'?['dagger','sword'].includes(i.t):s==='weapon'?i.s==='weapon'&&TWO.includes(i.t)===(m===1):i.s===b)&&R.usable(i,job)&&(!i.g||i.g===sex));if(!its.length||(m!==2&&rnd()<.1))continue;const it=pick(its);
   eq[s==='weapon'&&m===1?'weapon2':s]={i:it.i,v:pick(R.vars(it)),q:Math.floor(rnd()*5),r:Math.floor(rnd()*11),s:Math.floor(rnd()*11),a:[pick(A),pick(A),pick(['crit','cd','area']),pick(['hp','armor','spd','flee'])],d:pick(X),k:rnd()<.5?rnd()*20:0,f:rnd()<.3?rnd()*100:0,l:Math.floor(rnd()*7),h:rnd()<.5?[pick(A),7]:null,x:rnd()<.4?[pick([...X,'dmg','cast']),pick([.05,.08,2,3])]:null};
   if(!it.st)c[s]=Array.from({length:s==='weapon'?(m===1?8:6):s==='off'?6:s==='shield'?5:4},()=>{if(rnd()<.25)return null;const x=pick(cards[kd]);return[x.i,pick([...x.v])]})}
  const S=R.clean({m,job,sex,eq,c,pet:rnd()<.5?{id:pick(pets).i,lv:Math.floor(rnd()*3),lap:1+Math.floor(rnd()*6),acc:1}:null,ex:rnd()<.5?{cdx:rnd()*10,mer:Math.floor(rnd()*9999),real:Math.floor(rnd()*99999)}:null});
  if(m===2&&(!S.eq.weapon||!S.eq.off||S.eq.weapon2))continue;R.S=S;const r=R.calc(),t=R.enc();len.push(t.length);if(J(R.dec(t))!==J(S))bad.trip++;
  const q=2+Math.floor(rnd()*(t.length-2)),e=t.slice(0,q)+(t[q]==='A'?'B':'A')+t.slice(q+1);for(const[x,k]of[[e,'typo'],[t.slice(0,-1),'cut']])try{R.dec(x);bad[k]++}catch{}
  out.push({S,all:r.all,by:r.by,T:Object.fromEntries(Object.entries(r.T).map(([k,x])=>[k,x.v]))})}
 return{out,bad,len:[Math.min(...len),Math.max(...len)]}},N);
const ref=await D.evaluate(a=>a.map(({S})=>{const eq={};for(const k in S.eq){const s=k==='weapon2'?'weapon':k,sl=k==='off'?'shield':s;eq[sl]={...S.eq[k],c:S.c[s]||[]}}RO.S=RO.clean({job:S.job,sex:S.sex,eq,pet:S.pet,ex:S.ex});const r=RO.calc();return{all:r.all,by:r.by,T:Object.fromEntries(Object.entries(r.T).map(([k,x])=>[k,x.v]))}}),made.out);
let bad=0,cmp=0;made.out.forEach((o,i)=>{const e=ref[i],chk=(n,a,b)=>{cmp++;if(Math.abs((a||0)-(b||0))>1e-6&&bad++<6)console.log(i,o.S.m,o.S.job,n,a,b)};chk('all',o.all,e.all);for(const k in o.by)chk(k,o.by[k],e.by[k==='off'?'shield':k]);for(const k of new Set([...Object.keys(o.T),...Object.keys(e.T)]))chk(k,o.T[k],e.T[k])});
console.log({cases:made.out.length,compared:cmp,bad,code:made.bad,codeLen:made.len,errs:errs.slice(0,5)});await b.close()})();
