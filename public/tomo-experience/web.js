/* 02 · Website redesign — before/after, devices, explicit notes */
(function(){
let mode='after',device='desktop',frame,stage,notesOn=false;
const N=[
 ['Headline','“Meet your personal agent.” “Agent” is tech jargon, and it doesn’t say where Tomo lives.','“Your personal AI. In your texts.”','In two seconds you know what Tomo is and where to find it. The yellow underline points at the part that makes Tomo different: it lives in your texts.'],
 ['Subheadline','There was no subheadline, so the headline had to do all the work.','One sentence with three concrete jobs: remembers, keeps you on track, celebrates.','The headline gets your attention and the subheadline convinces you. It’s set at 18–22px so it reads well on a phone.'],
 ['Main button',null,'One yellow button with the same words everywhere: “Text Tomo”. The mascot peeks over it and pops up on hover.','With one action, nobody wonders what to click. The peek adds personality right where people decide.'],
 ['Feature story','The copy and the demo were far apart. You read a claim, then scrolled to find the proof.','Each feature gets its own screen: a title, one sentence, and tabs to jump between features.','The promise and the proof sit side by side. Tabs let people who skim jump straight to what they care about.'],
 ['Phone demo','Small text in the bubbles was hard to read on mobile.','Real iMessage bubbles, 16.5px text, max 76% width. Messages pop in like they’re arriving.','It looks like your own phone, so you can picture Tomo in your life. Readability on mobile was the #1 thing I wanted to fix.'],
 ['Testimonials',null,'Real messages at full size in a loose grid, with a headline that says what they prove.','Real messages from real people are the strongest proof on the page, so they shouldn’t be shrunk into a carousel.'],
 ['Brand details',null,'The character shows up in small moments: peeking over the button, blinking, and as stickers with different faces.','Personality in the details makes an AI feel warm instead of corporate. You can play with this in 03 Brand Lab.']
];
const NOTES=`<p class="kicker">Idea 02 · What changed and why</p><h3>Same site, easier to read.</h3>
 <div class="note"><p>I kept what already works: the sky, the character and the iMessage demo. Then I fixed hierarchy, readability and consistency. The numbers match the pins on the page. Tap <b>Show me</b> to jump there.</p></div>
 ${N.map(([t,b,n,w],i)=>`<div class="note"><b>${i+1} · ${t}</b>${b?`<p><span class="tag tag-before">Before</span>${b}</p>`:''}<p><span class="tag tag-now">Now</span>${n}</p><p><span class="tag tag-why">Why</span>${w}</p><p><button class="chip" data-goto="${i}" style="height:30px">Show me →</button></p></div>`).join('')}`;

function load(){
  const src=mode==='after'?'landing.html':'experience.html';
  frame.src=src;
  frame.onload=()=>{
    if(mode==='before'){frame.contentWindow.postMessage({type:'tomo-mode',value:false},location.origin);frame.contentWindow.postMessage({type:'tomo-notes',value:false},location.origin)}
    else frame.contentWindow.postMessage({type:'notes',value:notesOn},location.origin);
  };
  stage.dataset.mode=mode;
  stage.querySelector('.ba-label').textContent=mode==='after'?'After · my redesign':'Before · current site (recreated)';
}
function setDevice(d){device=d;stage.className='web-stage dv-'+d;document.querySelectorAll('.dev').forEach(b=>b.setAttribute('aria-pressed',b.dataset.dev===d))}
function setMode(m){if(m===mode)return;mode=m;document.querySelectorAll('.ba button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));load()}

addEventListener('message',e=>{if(e.origin!==location.origin)return;if(e.data?.type==='tomo-open-redesign-about'){setMode('after')}});

DESK.register('web',{title:'02 · Website redesign',sub:'same site, easier to read',size:[1260,820],fill:true,notes:NOTES,
 render(b,{extra}){
  extra.innerHTML=`<div class="ba" role="group" aria-label="Before or after"><button data-m="before" aria-pressed="${mode==='before'}">Before</button><button data-m="after" aria-pressed="${mode==='after'}">After</button></div>
   <div class="devs" role="group" aria-label="Device size">
    <button class="dev" data-dev="desktop" aria-pressed="true" title="Desktop"><svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg></button>
    <button class="dev" data-dev="tablet" aria-pressed="false" title="Tablet"><svg viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2.5"/></svg></button>
    <button class="dev" data-dev="phone" aria-pressed="false" title="Phone"><svg viewBox="0 0 24 24"><rect x="7" y="2" width="10" height="20" rx="2.5"/></svg></button></div>`;
  b.innerHTML=`<div class="web-stage dv-${device}"><span class="ba-label"></span><div class="web-frame"><iframe title="Tomo website" loading="eager"></iframe></div></div>`;
  stage=b.querySelector('.web-stage');frame=b.querySelector('iframe');
  extra.querySelectorAll('.ba button').forEach(x=>x.onclick=()=>setMode(x.dataset.m));
  extra.querySelectorAll('.dev').forEach(x=>x.onclick=()=>setDevice(x.dataset.dev));
  setDevice(device);load();
  b.parentElement.addEventListener('click',e=>{const g=e.target.closest('[data-goto]');if(!g)return;
    const go=()=>frame.contentWindow.postMessage({type:'goto',i:+g.dataset.goto},location.origin);
    if(mode!=='after'){setMode('after');setTimeout(go,900)}else go();
    if(innerWidth<900)DESK.toggleNotes(false)});
 },
 onNotes(on){notesOn=on;if(mode==='after')frame?.contentWindow?.postMessage({type:'notes',value:on},location.origin);
   else if(on){setMode('after')}},
 onClose(){notesOn=false}
});
})();
