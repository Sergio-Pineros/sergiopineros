/* Desktop + Quick-Look style window manager */
window.DESK=(function(){
const S={};               // registered sections
const order=['world','web','lab','play'];
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let win=null,current=null;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

function register(id,def){S[id]=def}

function sizeFor(def){
  const vw=innerWidth,vh=innerHeight;
  const [w,h]=def.size||[1180,780];
  const W=Math.min(w,vw-40),H=Math.min(h,vh-48-110);
  return {W,H,L:Math.round((vw-W)/2),T:Math.round(48+(vh-48-96-H)/2)};
}

function originFrom(el){
  if(!el||!win)return;
  const r=el.getBoundingClientRect(),w=win.getBoundingClientRect();
  win.style.setProperty('--ox',(r.left+r.width/2-w.left)+'px');
  win.style.setProperty('--oy',(r.top+r.height/2-w.top)+'px');
}

function build(){
  win=document.createElement('section');
  win.className='win focused';
  win.setAttribute('role','dialog');
  win.innerHTML=`<div class="win-bar">
      <button class="win-dot" aria-label="Close window"></button>
      <div class="win-title"></div>
      <div class="win-tools">
        <div class="win-extra"></div>
        <button class="why-btn" aria-pressed="false" title="Show the reasoning behind this idea"><i>?</i><span>Why?</span></button>
        <div class="pager"><button class="prev" aria-label="Previous idea">‹</button><span class="count"></span><button class="next" aria-label="Next idea">›</button></div>
      </div></div>
    <div class="win-body"></div>`;
  $('#windows').appendChild(win);
  $('.win-dot',win).onclick=close;
  $('.prev',win).onclick=()=>step(-1);
  $('.next',win).onclick=()=>step(1);
  $('.why-btn',win).onclick=()=>toggleNotes();
  drag($('.win-bar',win));
}

function drag(bar){
  let sx,sy,ox,oy,on=false;
  bar.addEventListener('pointerdown',e=>{
    if(innerWidth<=760||e.target.closest('button,input,select,a'))return;
    on=true;sx=e.clientX;sy=e.clientY;ox=win.offsetLeft;oy=win.offsetTop;bar.setPointerCapture(e.pointerId)});
  bar.addEventListener('pointermove',e=>{if(!on)return;
    win.style.left=Math.max(-win.offsetWidth+120,Math.min(innerWidth-120,ox+e.clientX-sx))+'px';
    win.style.top=Math.max(48,Math.min(innerHeight-60,oy+e.clientY-sy))+'px'});
  bar.addEventListener('pointerup',()=>on=false);
}

function open(id,fromEl){
  const def=S[id];if(!def)return;
  if(current===id&&win){return}
  const hadWin=!!win;
  if(!win)build();
  if(current&&S[current]?.onClose)S[current].onClose();
  current=id;
  const {W,H,L,T}=sizeFor(def);
  Object.assign(win.style,{width:W+'px',height:H+'px',left:L+'px',top:T+'px'});
  win.classList.remove('notes-open','closing');
  $('.why-btn',win).setAttribute('aria-pressed','false');
  $('.why-btn',win).style.display=def.notes?'':'none';
  const num=order.indexOf(id);
  $('.pager',win).style.display=num<0?'none':'';
  if(num>=0){$('.count',win).textContent=`${num+1} / ${order.length}`;$('.prev',win).disabled=num===0;$('.next',win).disabled=num===order.length-1}
  $('.win-title',win).innerHTML=def.title+(def.sub?`<small>${def.sub}</small>`:'');
  win.setAttribute('aria-label',def.title.replace(/<[^>]+>/g,''));
  const body=$('.win-body',win);body.innerHTML='';body.scrollTop=0;
  $('.win-extra',win).innerHTML='';
  const host=document.createElement('div');host.className='win-host'+(def.fill?' fill':'');body.appendChild(host);
  def.render(host,{extra:$('.win-extra',win),win});
  if(def.notes){const n=document.createElement('aside');n.className='notes';n.setAttribute('aria-label','Design notes');n.innerHTML=def.notes;body.appendChild(n)}
  if(!hadWin){originFrom(fromEl);win.style.animation='none';win.offsetWidth;win.style.animation=''}
  else if(!reduceMotion){body.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'})}
  document.body.classList.add('has-window');
  $$('.dock-item').forEach(d=>d.classList.toggle('open',d.dataset.open===id));
  $$('.menu-links button').forEach(d=>d.classList.toggle('on',d.dataset.open===id));
  history.replaceState(null,'','#'+id);
}

function step(d){const i=order.indexOf(current)+d;if(i>=0&&i<order.length)open(order[i])}
function toggleNotes(force){if(!win)return;const on=force??!win.classList.contains('notes-open');win.classList.toggle('notes-open',on);$('.why-btn',win).setAttribute('aria-pressed',on);S[current]?.onNotes?.(on)}
function close(){
  if(!win)return;
  if(S[current]?.onClose)S[current].onClose();
  const el=$(`.icon[data-open="${current}"]`);
  originFrom(el);
  const w=win;win=null;current=null;
  w.classList.add('closing');setTimeout(()=>w.remove(),300);
  document.body.classList.remove('has-window');
  $$('.dock-item').forEach(d=>d.classList.remove('open'));
  $$('.menu-links button').forEach(d=>d.classList.remove('on'));
  history.replaceState(null,'',location.pathname+location.search);
}

function thumbs(){
  const T=window.TOMO;
  $$('.thumb-lab').forEach(t=>t.innerHTML=`<svg viewBox="0 0 120 86"><g transform="translate(8 18) scale(.11)" style="color:#1d1a1f"><circle cx="200" cy="211" r="190" fill="#fff27a"/>${T.svg({face:'happy'}).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g><g transform="translate(46 30) scale(.09)" style="color:#1d1a1f"><circle cx="200" cy="211" r="190" fill="#f9d3c3"/>${T.svg({face:'wink'}).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g><g transform="translate(78 14) scale(.09)" style="color:#1d1a1f"><circle cx="200" cy="211" r="190" fill="#d4eac9"/>${T.svg({face:'love'}).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g></svg>`);
  $$('.thumb-play').forEach(t=>t.innerHTML=`<img src="/tomo-studio/sticker-heart.webp" alt="" style="position:absolute;width:56px;height:56px;object-fit:contain;left:10px;top:20px;rotate:-8deg"><img src="/tomo-studio/sticker-sparkle.webp" alt="" style="position:absolute;width:44px;height:44px;object-fit:contain;right:8px;top:8px;rotate:8deg">`);
  $$('.thumb-world').forEach(t=>t.innerHTML=`<img src="/tomo-studio/biome-loop.webp" alt="" style="width:100%;height:100%;object-fit:contain;padding:2px;filter:drop-shadow(0 6px 6px rgba(48,67,101,.18))">`);
  $$('.mini-face').forEach(f=>f.innerHTML=T.svg({face:f.dataset.face}));
}

function clock(){const c=$('#clock');const t=()=>c.textContent=new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});t();setInterval(t,15000)}

function boot(){
  thumbs();clock();
  document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b){e.preventDefault();open(b.dataset.open,b)}});
  $('#closeAll').onclick=close;
  addEventListener('keydown',e=>{
    if(!win||e.target.closest('input,textarea,select'))return;
    if(e.key==='Escape'){if(win.classList.contains('notes-open'))toggleNotes(false);else close()}
    if(e.key==='ArrowRight'&&e.altKey)step(1);
    if(e.key==='ArrowLeft'&&e.altKey)step(-1);
  });
  addEventListener('resize',()=>{if(!win||!current)return;const {W,H,L,T}=sizeFor(S[current]);Object.assign(win.style,{width:W+'px',height:H+'px',left:L+'px',top:T+'px'})});
  const h=location.hash.slice(1);
  setTimeout(()=>open(S[h]?h:'readme',$(`.icon[data-open="${S[h]?h:'readme'}"]`)),450);
}

/* ---------- readme + about ---------- */
register('readme',{title:'Read me.txt',sub:'for the Tomo team',size:[680,700],render(b){
  b.innerHTML=`<div class="readme">
    <p class="hand">Happy Thanksgiving! 🦃</p>
    <h1>Hi Tomo team, I made you four small things.</h1>
    <p>I’m Sergio. I saw the Founding Product Designer role and couldn’t stop thinking about Tomo. Every window here is <b>one idea</b>. Each one works, so click around.</p>
    <ol>
      <li><button data-open="world"><em>01</em><span>My Tomo World<small>What if your progress was a place, not a streak counter?</small></span></button></li>
      <li><button data-open="web"><em>02</em><span>Website redesign<small>Same site, easier to read, with before/after and my notes.</small></span></button></li>
      <li><button data-open="lab"><em>03</em><span>Brand Lab<small>Play with faces, type and color. Make it puffy.</small></span></button></li>
      <li><button data-open="play"><em>04</em><span>Say hi<small>A footer you can throw around.</small></span></button></li>
    </ol>
    <p class="tiny">Tip: use ‹ › at the top right to move between ideas, and press <b>Why?</b> in any window to see my reasoning.</p>
    <div class="cta-row" style="margin-top:18px"><button class="cta" data-open="world">Start with 01 →</button><button class="cta dark" data-open="about">Who’s Sergio?</button></div>
  </div>`}});

register('about',{title:'About Sergio',sub:'the fit',size:[1000,740],render(b){
  const faq=[
   ['Why Tomo?','Because Tomo lives in the most personal interface people already have: their texts. Designing what grows out of that conversation, the views Tomo generates around your life, is the most interesting design problem I can think of right now.'],
   ['What would I design first?','The layer around the chat. Text stays the input, and Tomo generates small, glanceable views on top of it: your plan, your progress, your group’s decision. Window 01 is a first sketch of that idea.'],
   ['How do I work?','I design in code. I start with the person’s goal, build something that actually runs (like this site), put it in front of people, and fix whatever feels off. I care about type, motion and copy as much as layout.'],
   ['What experience do I bring?','At <a href="https://sergioatelier.co/" target="_blank" rel="noopener">Sergio & Co.</a> I design and build digital products directly with businesses. For SAVRON I designed booking and operations workflows and a bilingual voice concierge, so I’ve already designed AI that talks to real customers.'],
   ['Taste outside of screens?','I’m a Colombian artist, writer and maker. I write, make music and images, and that’s where most of my taste comes from. You can see it at <a href="https://sergiopineros.com" target="_blank" rel="noopener">sergiopineros.com</a>.'],
   ['Your current designs?','Honestly: the character is great and the product is clearly loved. The website undersells both. Window 02 shows how I’d close that gap without losing what’s already working.']
  ];
  b.innerHTML=`<div class="about"><div class="about-side">
     <img src="assets/sergio-icon.svg" alt="Illustration of Sergio">
     <h2>Sergio Piñeros</h2>
     <p>Product designer who builds in code. Artist, writer and maker from Colombia.</p>
     <div class="cta-row"><a class="cta" href="mailto:s.dpineros@gmail.com?subject=Hi%20Sergio%20%E2%80%94%20from%20Tomo">Let’s talk</a></div>
     <a class="tiny" href="https://sergiopineros.com" target="_blank" rel="noopener">sergiopineros.com ↗</a>
   </div><div class="about-main">
     <h1>A little about the fit.</h1>
     <div class="faq">${faq.map(([q,a],i)=>`<details ${i<2?'open':''}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
   </div></div>`}});

return {boot,register,open,close,step,toggleNotes,order,get current(){return current}};
})();
