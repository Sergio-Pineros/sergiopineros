/* 04 · Say hi — a sticker playground footer */
(function(){
const T=window.TOMO;
const COLS=['#fff2b0','#f9deeb','#ddf0da','#deddfb','#d9eefc','#fcfaf0'];
const KINDS=['tomo','tomo','tomo','heart','cloud','sparkle','check','tomo'];
const BLOBC={heart:'#f3a8c6',cloud:'#fcfaf0',pie:'#e6ad73'};
const SAYS=['hi!','yay','thank you!','hehe','wheee','gobble gobble','proud of you','🦃','✨','<3'];
let root,box,raf,bodies=[],W=0,H=0,mouse={x:-999,y:-999},drag=null,last=0,ro;
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
function eyes(){return `<g class="pe"><circle cx="160" cy="215" r="26" fill="#fff"/><circle cx="240" cy="215" r="26" fill="#fff"/><circle class="pp" cx="160" cy="215" r="13" fill="#1d1a1f"/><circle class="pp" cx="240" cy="215" r="13" fill="#1d1a1f"/></g><path d="M175 262q25 22 50 0" stroke="#1d1a1f" stroke-width="10" fill="none" stroke-linecap="round"/>`}
function art(kind,face){
  if(kind==='tomo')return T.svg({face});
  if(kind==='sparkle'||kind==='check'){
    const src=kind==='sparkle'?'/tomo-studio/sticker-sparkle.webp':'/tomo-studio/sticker-check.webp';
    return `<svg viewBox="0 0 400 420" aria-hidden="true"><image href="${src}" x="30" y="30" width="340" height="340" preserveAspectRatio="xMidYMid meet"/>${eyes()}</svg>`}
  return `<svg viewBox="0 0 400 420" aria-hidden="true"><path d="${T.blob[kind]}" fill="${BLOBC[kind]}" stroke="#1d1a1f" stroke-width="12" stroke-linejoin="round"/>${eyes()}<circle cx="128" cy="258" r="14" fill="#ff8fa3" opacity=".7"/><circle cx="272" cy="258" r="14" fill="#ff8fa3" opacity=".7"/></svg>`}
function spawn(x,y,o={}){
  const kind=o.kind||pick(KINDS),r=o.r||rnd(innerWidth<=760?27:34,innerWidth<=760?45:58);
  const el=document.createElement('div');el.className='stkr k-'+kind;
  el.style.width=el.style.height=r*2+'px';
  if(kind==='tomo'){el.style.background=o.col||pick(COLS);el.style.padding=(r*.3)+'px';el.classList.add('round')}
  el.innerHTML=art(kind,o.face||pick(T.faces));
  box.appendChild(el);
  const b={el,x,y:REDUCE?Math.max(r,Math.min(H-r-18,y)):y,r,vx:o.vx??rnd(-3,3),vy:o.vy??rnd(-2,1),a:rnd(-16,16),va:rnd(-2,2),kind};
  bodies.push(b);if(bodies.length>24){const old=bodies.shift();old.el.remove()}
  el.addEventListener('pointerdown',e=>{e.stopPropagation();el.setPointerCapture(e.pointerId);drag={b,ox:e.offsetX-r,oy:e.offsetY-r,hist:[]};el.classList.add('grab');bubble(b)});
  return b}
function bubble(b){const s=document.createElement('span');s.className='say';s.textContent=pick(SAYS);s.style.left=b.x+'px';s.style.top=(b.y-b.r-8)+'px';box.appendChild(s);setTimeout(()=>s.remove(),1300)}
function pos(e){const r=box.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function step(t){
  const dt=Math.min(2,(t-(last||t))/16.7||1);last=t;
  for(const b of bodies){
    if(drag&&drag.b===b)continue;
    if(!REDUCE){b.vy+=.45*dt;b.vx*=.995;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;b.va*=.98}
    if(b.y+b.r>H-18){b.y=H-b.r-18;b.vy*=-.55;b.vx*=.9;b.va=b.vx*.8;if(Math.abs(b.vy)<1)b.vy=0}
    if(b.y-b.r<0){b.y=b.r;b.vy*=-.5}
    if(b.x-b.r<0){b.x=b.r;b.vx*=-.7}
    if(b.x+b.r>W){b.x=W-b.r;b.vx*=-.7}
  }
  if(!REDUCE)for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
    const a=bodies[i],c=bodies[j],dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy),m=a.r+c.r;
    if(d>0&&d<m){const nx=dx/d,ny=dy/d,ov=(m-d)/2;
      const fa=drag&&drag.b===a,fc=drag&&drag.b===c;
      if(!fa){a.x-=nx*ov*(fc?2:1);a.y-=ny*ov*(fc?2:1)}if(!fc){c.x+=nx*ov*(fa?2:1);c.y+=ny*ov*(fa?2:1)}
      const rv=(c.vx-a.vx)*nx+(c.vy-a.vy)*ny;if(rv<0){const im=-(1.4)*rv/2;if(!fa){a.vx-=im*nx;a.vy-=im*ny}if(!fc){c.vx+=im*nx;c.vy+=im*ny}a.va-=rv*.3;c.va+=rv*.3}}}
  for(const b of bodies){b.el.style.transform=`translate(${b.x-b.r}px,${b.y-b.r}px) rotate(${b.a}deg)`;
    const pp=b.el.querySelectorAll('.pp,.tm-face');
    const dx=mouse.x-b.x,dy=mouse.y-b.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/200);
    const ex=dx/d*k,ey=dy/d*k,rad=-b.a*Math.PI/180,lx=ex*Math.cos(rad)-ey*Math.sin(rad),ly=ex*Math.sin(rad)+ey*Math.cos(rad);
    pp.forEach(p=>p.style.transform=p.classList.contains('pp')?`translate(${lx*11}px,${ly*11}px)`:`translate(${lx*14}px,${ly*14}px)`)}
  raf=requestAnimationFrame(step)}
function size(){const r=box.getBoundingClientRect();W=r.width;H=r.height}
function shake(){bodies.forEach(b=>{b.vy=rnd(-18,-9);b.vx=rnd(-9,9);b.va=rnd(-12,12)});box.classList.add('shook');setTimeout(()=>box.classList.remove('shook'),500)}
function rain(n=12){for(let i=0;i<n;i++)setTimeout(()=>{if(box.isConnected)spawn(rnd(60,W-60),-60,{vy:rnd(0,3)})},i*90)}
function render(host){
  root=host;
  root.innerHTML=`<div class="play">
    <div class="play-box" aria-label="Sticker playground"><div class="play-msg">
       <p class="hand">psst, the stickers are for you</p>
       <h1>Happy Thanksgiving,<br>Tomo team <span class="turkey">🦃</span></h1>
       <p class="lede">I made you a little desktop. I’d love to make the real thing with you.</p>
       <div class="play-cta"><a class="cta" href="mailto:s.dpineros@gmail.com?subject=Hi%20from%20Tomo%20%F0%9F%A6%83&body=Hi%20Sergio%2C%20let%E2%80%99s%20grab%20a%20coffee.">Grab a coffee with me ☕</a><a class="cta dark" href="https://sergiopineros.com" target="_blank" rel="noopener">sergiopineros.com</a></div>
     </div>
     <div class="play-tools"><button data-rain>Make it rain</button><button data-shake>Shake</button><button data-tday>Thanksgiving mode</button><button data-clear>Clear</button><span>click anywhere to drop a sticker · drag to throw</span></div>
    </div>
    <footer class="play-foot"><span class="pf-brand">${T.svg({face:'love'})}<b>Tomo</b><i>×</i>Sergio</span><span>Made with Claude Code, a lot of SVG and gratitude.</span><button data-home>Back to start ↺</button></footer>
  </div>`;
  box=root.querySelector('.play-box');bodies=[];size();
  ro=new ResizeObserver(size);ro.observe(box);
  box.addEventListener('pointermove',e=>{const p=pos(e);mouse=p;if(drag){const b=drag.b;b.x=Math.max(b.r,Math.min(W-b.r,p.x-drag.ox));b.y=Math.max(b.r,Math.min(H-b.r-18,p.y-drag.oy));drag.hist.push([b.x,b.y,performance.now()]);if(drag.hist.length>5)drag.hist.shift()}});
  box.addEventListener('pointerleave',()=>{mouse={x:-999,y:-999}});
  box.addEventListener('pointerup',()=>{if(!drag)return;const h=drag.hist,b=drag.b;if(h.length>1){const[a,c]=[h[0],h[h.length-1]],dt=Math.max(16,c[2]-a[2]);b.vx=(c[0]-a[0])/dt*16;b.vy=(c[1]-a[1])/dt*16;b.va=b.vx}b.el.classList.remove('grab');drag=null});
  box.addEventListener('click',e=>{if(e.target.closest('button,a,.stkr'))return;const p=pos(e);const b=spawn(p.x,p.y,{vy:-6});bubble(b)});
  root.querySelector('[data-rain]').onclick=()=>rain(innerWidth<=760?8:12);
  root.querySelector('[data-shake]').onclick=shake;
  root.querySelector('[data-clear]').onclick=()=>{bodies.forEach(b=>b.el.remove());bodies=[]};
  root.querySelector('[data-tday]').onclick=()=>{['#f2a65a','#e0703a','#ffd23f','#b5562d'].forEach((c,i)=>setTimeout(()=>spawn(rnd(80,W-80),-60,{kind:'tomo',col:c,face:pick(['happy','love','smile'])}),i*120));
    for(let i=0;i<5;i++)setTimeout(()=>spawn(rnd(80,W-80),-60,{kind:'pie'}),500+i*130);
    const t=document.createElement('span');t.className='say big';t.textContent='gobble gobble 🦃';t.style.left=W/2+'px';t.style.top=H*.35+'px';box.appendChild(t);setTimeout(()=>t.remove(),1600)};
  root.querySelector('[data-home]').onclick=()=>DESK.open('readme');
  setTimeout(()=>{size();rain(innerWidth<=760?7:10)},350);
  cancelAnimationFrame(raf);last=0;raf=requestAnimationFrame(step);
}
const NOTES=`<p class="kicker">Idea 04 · The footer as a goodbye</p><h3>End on a smile, not a sitemap.</h3>
 <div class="note"><span class="tag tag-before">Before</span><p>The footer had a few interactive faces, but they were all the same and you couldn’t do much with them.</p></div>
 <div class="note"><span class="tag tag-now">Now</span><p>A small sticker playground. There are new characters (hearts, stars, clouds, suns, drops, pie) built from the same rules as the brand lab. Their eyes follow your cursor, and you can throw them, stack them and shake them.</p></div>
 <div class="note"><span class="tag tag-why">Why</span><p>The last thing you see on a page is what you remember. For a product that’s meant to feel like a friend, the goodbye should feel like one too: playful, a little silly, and impossible not to touch.</p></div>
 <div class="note"><b>How it’s built</b><p>About 100 lines of vanilla JS: gravity, bouncing off walls, circles pushing each other, and eyes tracking the cursor. Designed and built directly in code.</p></div>
 <div class="note"><b>Try this</b><p>Press Thanksgiving mode, then Shake.</p></div>`;
DESK.register('play',{title:'04 · Say hi',sub:'a footer you want to touch',size:[1160,780],fill:true,notes:NOTES,render,onClose(){cancelAnimationFrame(raf);ro&&ro.disconnect()}});
})();
