/* 03 · Brand Lab — keep the character, give it room to play */
(function(){
const T=window.TOMO;
const FONTS=[
 ['Tomo original','Tomo,Inter,sans-serif',false],
 ['Fredoka',"'Fredoka',sans-serif",true],
 ['Baloo 2',"'Baloo 2',sans-serif",true],
 ['Bagel Fat One',"'Bagel Fat One',sans-serif",false],
 ['Modak',"'Modak',sans-serif",false],
 ['Chewy',"'Chewy',sans-serif",false],
 ['Shrikhand',"'Shrikhand',serif",false],
 ['Rubik Bubbles',"'Rubik Bubbles',sans-serif",false],
 ['DM Serif',"'DM Serif Display',serif",false],
 ['Space Grotesk',"'Space Grotesk',sans-serif",true]
];
const COLORS=[['Lemon','#fff2b0','#242a4b'],['Blush','#f9deeb','#242a4b'],['Mint','#ddf0da','#242a4b'],['Periwinkle','#deddfb','#242a4b'],['Daybreak','#d9eefc','#242a4b'],['Twilight','#242a4b','#fcfaf0']];
const WORDS=['Tomo','hi!','you got this','proud of you','thank you'];
const MOTION=[['still','Still'],['bounce','Bounce'],['wiggle','Wiggle'],['float','Float']];
const def={face:'classic',word:'Tomo',font:0,color:0,puff:0,motion:'bounce'};
const BEST_KEY='tomo-brand-lab-pump-best';
const MAX_STREAK=50,LIGHTS=12,STREAK_GAP=600,PUFF_PER_HIT=8,LEAK_PER_SECOND=22;
let s={...def},root,streak=0,lastHit=0,best=0,decayRaf=0,lastFrame=0,exploding=false,explodeTimer=0;
try{best=Math.min(MAX_STREAK,Math.max(0,+localStorage.getItem(BEST_KEY)||0))}catch(e){}
function loadFonts(){if(document.getElementById('labFonts'))return;const l=document.createElement('link');l.id='labFonts';l.rel='stylesheet';
  l.href='https://fonts.googleapis.com/css2?family=Fredoka:wght@400..700&family=Baloo+2:wght@500..800&family=Bagel+Fat+One&family=Modak&family=Chewy&family=Shrikhand&family=Rubik+Bubbles&family=DM+Serif+Display&family=Space+Grotesk:wght@400..700&display=swap';document.head.appendChild(l)}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const letters=w=>[...w].map((ch,i)=>ch===' '?'<span class="lt sp">&nbsp;</span>':`<span class="lt" data-char="${esc(ch)}" style="--i:${i}">${esc(ch)}</span>`).join('');

function vars(){const [,bg,ink]=COLORS[s.color];const f=FONTS[s.font];const p=s.puff/100;
  return `--bg:${bg};--ink2:${ink};--ff:${f[1]};--puff:${p.toFixed(3)};--wght:${f[2]?Math.round(460+p*340):400};--stroke:${(p*.13).toFixed(3)}em;--word-scale:${(1+p*.1).toFixed(3)};--word-scale-y:${(1+p*.14).toFixed(3)};--word-rise:${(-p*.055).toFixed(3)}em;--mascot-scale:${(1+p*.11).toFixed(3)};--depth:${(p*.035).toFixed(3)}em;--shadow-y:${(p*.085).toFixed(3)}em;--shadow-blur:${(p*.085).toFixed(3)}em;--sh:${(.06+p*.13).toFixed(3)}em`}
function wordSize(w){const n=Math.max(4,w.length);return Math.max(.38,Math.min(1,5.5/n))}
function meter(extra=''){
  const lit=Math.min(LIGHTS,Math.ceil(streak/(MAX_STREAK/LIGHTS))),bestLevel=Math.min(100,best/MAX_STREAK*100);
  return `<div class="striker ${extra}" data-meter aria-label="${streak} rapid pumps. Best ${best}.">
    <div class="striker-bell" aria-hidden="true"><i></i></div>
    <div class="striker-track">${Array.from({length:LIGHTS},(_,i)=>`<i class="${i<lit?'lit':''}" style="--i:${i}"></i>`).join('')}</div>
    <span class="best-mark ${best?'':'empty'}" style="bottom:${12+bestLevel*.62}%"><b>BEST</b><em data-best>${best}</em></span>
    <strong data-streak>${streak}</strong>
  </div>`}
function stage(){return `<div class="lab-stage m-${s.motion}" style="${vars()}">
   <div class="pump-arena">
    ${meter()}
    <div class="stage-core">
     <div class="lockup">
       <span class="lab-mascot">${T.svg({face:s.face})}</span>
       <span class="word puffy" style="font-size:${wordSize(s.word)}em" aria-label="${esc(s.word)}. Tap to pump." role="button" tabindex="0" data-word-pump>${letters(s.word)}</span>
     </div>
     <div class="stage-actions"><button class="pump" data-pump>Pump it</button><span class="pump-count" data-pump-count>${streak}</span></div>
   </div>
   </div>
 </div>`}
function mocks(){const [,bg,ink]=COLORS[s.color];const alt=COLORS[(s.color+2)%COLORS.length],alt2=COLORS[(s.color+4)%COLORS.length];
  const w=s.word.length>12?s.word.slice(0,12)+'…':s.word;
  return `<div class="mocks" style="${vars()}">
   <figure><div class="m-icon">${T.svg({face:s.face})}</div><figcaption>App icon</figcaption></figure>
   <figure><div class="m-chat"><div class="b-in">just finished my run 🏃</div><div class="m-sticker">${T.svg({face:s.face})}</div><div class="b-out">${esc(w)}</div></div><figcaption>Sticker in iMessage</figcaption></figure>
   <figure><div class="m-poster"><span class="pw puffy" style="font-size:${wordSize(w)*26}px">${letters(w)}</span><span class="pm">${T.svg({face:s.face})}</span><small>Text Tomo</small></div><figcaption>Poster</figcaption></figure>
   <figure><div class="m-sheet">${[[bg,ink,s.face],[alt[1],alt[2],'happy'],[alt2[1],alt2[2],'love']].map(([b,i,fc],k)=>`<span style="background:${b};color:${i};rotate:${[-10,8,-4][k]}deg">${T.svg({face:fc})}</span>`).join('')}</div><figcaption>Sticker sheet</figcaption></figure>
 </div>`}
function controls(){return `<div class="lab-ctl">
  <div class="lab-top"><button class="chip" data-shuffle>🎲 Shuffle</button><button class="chip ghost" data-resetlab>Reset to original</button></div>
  <section><h4><span>1</span>Pick a face</h4><p class="sub">The shape never changes. Only the expression does.</p>
   <div class="faces-grid">${T.faces.map(f=>`<button class="face-b ${s.face===f?'on':''}" data-face="${f}" title="${T.faceNames[f]}" aria-label="${T.faceNames[f]} face">${T.svg({face:f})}</button>`).join('')}</div></section>
  <section><h4><span>2</span>Write something</h4>
   <input class="lab-input" maxlength="16" value="${esc(s.word)}" aria-label="Your word">
   <div class="chips">${WORDS.map(w=>`<button class="chip sm ${s.word===w?'on':''}" data-word="${esc(w)}">${w}</button>`).join('')}</div></section>
  <section><h4><span>3</span>Pick a font</h4>
   <div class="font-grid">${FONTS.map((f,i)=>`<button class="font-b ${s.font===i?'on':''}" data-font="${i}"><b style="font-family:${f[1]}">Aa</b><small>${f[0]}</small></button>`).join('')}</div></section>
  <section><h4><span>4</span>Pick colors</h4>
   <div class="pal">${COLORS.map(([n,b,i],k)=>`<button class="pal-b ${s.color===k?'on':''}" data-color="${k}" title="${n}" aria-label="${n}" style="--b:${b};--i:${i}"><i></i></button>`).join('')}</div></section>
  <section class="pump-step"><h4><span>5</span>Pump it <em>BEST <b data-best>${best}</b></em></h4>
   <div class="pump-step-row">${meter('striker-mini')}<button class="pump pump-wide" data-pump><span>Pump it</span><strong data-pump-count>${streak}</strong></button></div></section>
  <section><h4><span>6</span>Make it move</h4>
   <div class="chips">${MOTION.map(([k,n])=>`<button class="chip sm ${s.motion===k?'on':''}" data-motion="${k}">${n}</button>`).join('')}</div></section>
 </div>`}
function filterAttrs(){const p=s.puff/100;return{
  blur:(1.2+p*5.2).toFixed(2),
  scale:(1+p*11).toFixed(2),
  spec:(.18+p*.82).toFixed(2),
  shine:(p*.92).toFixed(2),
  shade:(p*.2).toFixed(2)
}}
function render(){const a=filterAttrs();
  root.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="labPuff" x="-30%" y="-30%" width="160%" height="175%" color-interpolation-filters="sRGB">
     <feGaussianBlur in="SourceAlpha" stdDeviation="${a.blur}" result="b"/>
     <feOffset in="b" dx="-2" dy="-3" result="bo"/>
     <feComposite in="SourceAlpha" in2="bo" operator="out" result="innerEdge"/>
     <feFlood flood-color="#242a4b" flood-opacity="${a.shade}" result="shadeColor"/>
     <feComposite in="shadeColor" in2="innerEdge" operator="in" result="innerShade"/>
     <feBlend in="SourceGraphic" in2="innerShade" mode="multiply" result="shaded"/>
     <feSpecularLighting in="b" surfaceScale="${a.scale}" specularConstant="${a.spec}" specularExponent="22" lighting-color="#ffffff" result="sp"><feDistantLight azimuth="225" elevation="55"/></feSpecularLighting>
     <feComposite in="sp" in2="SourceAlpha" operator="in" result="spi"/>
     <feComposite in="shaded" in2="spi" operator="arithmetic" k1="0" k2="1" k3="${a.shine}" k4="0"/></filter></svg>
   <div class="lab"><div class="lab-main">${stage()}${mocks()}</div>${controls()}</div>`;
  bind();
  startLeak();
}
function refresh(){root.querySelector('.lab-main').innerHTML=stage()+mocks();const a=filterAttrs(),f=root.querySelector('#labPuff');
  f.querySelector('feGaussianBlur').setAttribute('stdDeviation',a.blur);f.querySelector('feSpecularLighting').setAttribute('surfaceScale',a.scale);
  f.querySelector('feSpecularLighting').setAttribute('specularConstant',a.spec);f.querySelector('feFlood').setAttribute('flood-opacity',a.shade);
  f.querySelectorAll('feComposite')[3].setAttribute('k3',a.shine);bindStage();updatePuff()}
const SPRING='cubic-bezier(.22,1,.36,1)';
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
function setVars(el){if(!el)return;const [,bg,ink]=COLORS[s.color],f=FONTS[s.font],p=s.puff/100;
  el.style.setProperty('--bg',bg);el.style.setProperty('--ink2',ink);el.style.setProperty('--ff',f[1]);
  el.style.setProperty('--puff',p.toFixed(3));el.style.setProperty('--wght',f[2]?Math.round(460+p*340):400);
  el.style.setProperty('--stroke',(p*.13).toFixed(3)+'em');el.style.setProperty('--word-scale',(1+p*.1).toFixed(3));
  el.style.setProperty('--word-scale-y',(1+p*.14).toFixed(3));el.style.setProperty('--word-rise',(-p*.055).toFixed(3)+'em');
  el.style.setProperty('--mascot-scale',(1+p*.11).toFixed(3));el.style.setProperty('--depth',(p*.035).toFixed(3)+'em');
  el.style.setProperty('--shadow-y',(p*.085).toFixed(3)+'em');el.style.setProperty('--shadow-blur',(p*.085).toFixed(3)+'em');
  el.style.setProperty('--sh',(.06+p*.13).toFixed(3)+'em')}
function updatePuff(){
  if(!root?.isConnected)return;
  const stageEl=root.querySelector('.lab-stage');
  setVars(stageEl);setVars(root.querySelector('.mocks'));
  stageEl?.classList.toggle('deflating',!REDUCE&&!exploding&&s.puff>0&&(!lastHit||performance.now()-lastHit>110));
  const a=filterAttrs(),f=root.querySelector('#labPuff');
  if(f){f.querySelector('feGaussianBlur').setAttribute('stdDeviation',a.blur);f.querySelector('feSpecularLighting').setAttribute('surfaceScale',a.scale);
    f.querySelector('feSpecularLighting').setAttribute('specularConstant',a.spec);f.querySelector('feFlood').setAttribute('flood-opacity',a.shade);
    f.querySelectorAll('feComposite')[3].setAttribute('k3',a.shine)}
  root.querySelectorAll('[data-pump-count]').forEach(n=>n.textContent=streak);
  root.querySelectorAll('[data-streak]').forEach(n=>n.textContent=streak);
  root.querySelectorAll('[data-best]').forEach(n=>n.textContent=best);
  root.querySelectorAll('.best-mark').forEach(mark=>{mark.style.bottom=(12+Math.min(100,best/MAX_STREAK*100)*.62)+'%';mark.classList.toggle('empty',!best)});
  const lit=Math.min(LIGHTS,Math.ceil(streak/(MAX_STREAK/LIGHTS)));
  root.querySelectorAll('.striker-track').forEach(track=>track.querySelectorAll('i').forEach((n,i)=>n.classList.toggle('lit',i<lit)));
  root.querySelector('[data-meter]')?.setAttribute('aria-label',`${streak} rapid pumps. Best ${best}.`);
}
function hitBounce(){
  if(REDUCE)return;
  root.querySelector('.lab-stage .word')?.animate([{transform:'scale(1)'},{transform:'scale(1.08,1.14) translateY(-4%)'},{transform:'scale(.98,1.02)'},{transform:'scale(1)'}],{duration:300,easing:SPRING});
}
function saveBest(){try{localStorage.setItem(BEST_KEY,String(best))}catch(e){}}
function hit(e){
  e?.preventDefault();if(exploding)return;
  const now=performance.now();streak=lastHit&&now-lastHit<=STREAK_GAP?streak+1:1;lastHit=now;
  s.puff=Math.min(100,s.puff+PUFF_PER_HIT);
  if(streak>best){best=Math.min(MAX_STREAK,streak);saveBest()}
  updatePuff();hitBounce();
  if(streak>=MAX_STREAK)explode();
}
function explode(){
  exploding=true;s.puff=100;best=MAX_STREAK;saveBest();updatePuff();
  const stageEl=root.querySelector('.lab-stage');if(!stageEl)return;
  stageEl.querySelectorAll('.lockup .lt').forEach((el,i)=>{const a=(i/Math.max(1,stageEl.querySelectorAll('.lockup .lt').length-1)-.5)*Math.PI*.9;
    el.style.setProperty('--burst-x',(Math.sin(a)*260+(i%2?45:-45)).toFixed(0)+'px');el.style.setProperty('--burst-y',(-150-Math.cos(a)*90).toFixed(0)+'px');el.style.setProperty('--burst-r',((i%2?1:-1)*(90+i*28))+'deg')});
  stageEl.classList.add('exploding');
  const palette=['#efc72f','#ce7fa3','#75b87c','#777bc4','#6ba9d7','#fcfaf0'];
  const burst=document.createElement('div');burst.className='pump-burst';burst.setAttribute('aria-hidden','true');
  burst.innerHTML=Array.from({length:REDUCE?8:32},(_,i)=>{const a=i/(REDUCE?8:32)*Math.PI*2,r=100+(i%5)*22;
    return `<i style="--x:${(Math.cos(a)*r).toFixed(0)}px;--y:${(Math.sin(a)*r).toFixed(0)}px;--r:${i*47}deg;--d:${i%7*18}ms;--c:${palette[i%palette.length]}"></i>`}).join('');
  stageEl.appendChild(burst);
  clearTimeout(explodeTimer);explodeTimer=setTimeout(()=>{exploding=false;s.puff=0;streak=0;lastHit=0;
    root?.querySelector('.lab-stage')?.classList.remove('exploding');root?.querySelector('.pump-burst')?.remove();updatePuff()},REDUCE?550:1250);
}
function leak(t){
  const dt=Math.min(.08,(t-(lastFrame||t))/1000);lastFrame=t;
  if(!exploding){
    let dirty=false;
    if(lastHit&&t-lastHit>STREAK_GAP&&streak){streak=0;lastHit=0;dirty=true}
    if(s.puff>0){s.puff=Math.max(0,s.puff-LEAK_PER_SECOND*dt);dirty=true}
    if(dirty)updatePuff();
  }
  decayRaf=requestAnimationFrame(leak);
}
function startLeak(){cancelAnimationFrame(decayRaf);lastFrame=performance.now();decayRaf=requestAnimationFrame(leak)}
function bindStage(){
  root.querySelectorAll('[data-pump],[data-word-pump]').forEach(el=>{if(el.dataset.pumpBound)return;el.dataset.pumpBound='true';
    el.addEventListener('pointerdown',hit,{passive:false});
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hit(e)}})});
}
function setOn(sel,attr,val){root.querySelectorAll(sel).forEach(b=>b.classList.toggle('on',b.dataset[attr]===String(val)))}
function bind(){
  const c=root.querySelector('.lab-ctl');
  c.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.face){s.face=d.face;setOn('.face-b','face',s.face)}
    else if(d.word!==undefined){s.word=d.word;c.querySelector('.lab-input').value=s.word;setOn('[data-word]','word',s.word)}
    else if(d.font){s.font=+d.font;setOn('.font-b','font',s.font)}
    else if(d.color){s.color=+d.color;setOn('.pal-b','color',s.color)}
    else if(d.motion){s.motion=d.motion;setOn('[data-motion]','motion',s.motion)}
    else if('shuffle' in d){const r=a=>a[Math.floor(Math.random()*a.length)];streak=0;lastHit=0;s={face:r(T.faces),font:Math.floor(Math.random()*FONTS.length),color:Math.floor(Math.random()*COLORS.length),puff:35+Math.floor(Math.random()*55),motion:r(MOTION)[0],word:r(WORDS)};render();setTimeout(hitBounce,120);return}
    else if('resetlab' in d){clearTimeout(explodeTimer);exploding=false;streak=0;lastHit=0;s={...def};render();return}
    else return;
    refresh();setTimeout(hitBounce,40)});
  c.querySelector('.lab-input').addEventListener('input',e=>{s.word=e.target.value||' ';setOn('[data-word]','word',s.word);refresh()});
  bindStage();
}
const NOTES=`<p class="kicker">Idea 03 · The brand rules, made playable</p><h3>Keep the character. Let everything else play.</h3>
 <div class="note"><span class="tag tag-before">Before</span><p>The old lab had a lot of controls at once and it wasn’t clear what each one did, or why.</p></div>
 <div class="note"><span class="tag tag-now">Now</span><p>Six numbered steps, one idea each: face, words, font, color, puff, motion. Every change shows up right away on the big preview and on four real uses: app icon, iMessage sticker, poster, sticker sheet.</p></div>
 <div class="note"><span class="tag tag-why">Why</span><p>Tomo generates a different interface for each person. The brand has to flex the same way without breaking. This lab is those rules, turned into something you can play with.</p></div>
 <div class="note"><b>What never changes</b><p>The flower silhouette and the round eyes. That’s what makes Tomo recognizable from far away, even at 16px.</p></div>
 <div class="note"><b>How the puff works</b><p>Rapid taps add air while it constantly leaks. At 50, the letters pop and start again.</p></div>
 <div class="note"><b>What I’d do next</b><p>Pick 2–3 fonts that stay readable at small sizes, lock the palette, and turn motion into presets (blink, bounce, celebrate) that Tomo can use in the views it generates.</p></div>
 <div class="note"><b>Try this</b><p>Press 🎲 Shuffle, then tap the letters.</p></div>`;
DESK.register('lab',{title:'03 · Brand Lab',sub:'faces, type, color, puff',size:[1260,820],fill:true,notes:NOTES,render(b){root=b;loadFonts();render()},onClose(){cancelAnimationFrame(decayRaf);clearTimeout(explodeTimer)}});
})();
