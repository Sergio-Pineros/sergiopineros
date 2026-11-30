/* 02 · Website redesign — before/after, devices, explicit notes */
(function(){
let mode='after',device='desktop',frame,stage,notesOn=false;
const sectionSelectors={
 after:{hero:'.hero',story:'.story',love:'.love',final:'.final',footer:'.foot'},
 before:{hero:'.hero',story:'.story',love:'.love',final:'.final-cta',footer:'.slap-footer'}
};
let pendingPosition=null;
function capturePosition(){
  const win=frame?.contentWindow,doc=frame?.contentDocument;
  if(!win||!doc||!doc.body)return null;
  const selectors=sectionSelectors[mode];
  const sections=Object.entries(selectors).map(([name,selector])=>({name,element:doc.querySelector(selector)})).filter(item=>item.element);
  const center=win.scrollY+win.innerHeight/2;
  const current=sections.find(({element})=>{
    const top=element.getBoundingClientRect().top+win.scrollY;
    return center>=top&&center<top+element.offsetHeight;
  })||sections[sections.length-1];
  if(!current)return null;
  const top=current.element.getBoundingClientRect().top+win.scrollY;
  const extent=Math.max(1,current.element.offsetHeight-(current.name==='story'?win.innerHeight:0));
  return {section:current.name,fraction:Math.max(0,Math.min(1,(win.scrollY-top)/extent))};
}
function restorePosition(position){
  if(!position)return;
  const win=frame.contentWindow,element=frame.contentDocument?.querySelector(sectionSelectors[mode][position.section]);
  if(!element)return;
  const top=element.getBoundingClientRect().top+win.scrollY;
  const extent=Math.max(0,element.offsetHeight-(position.section==='story'?win.innerHeight:0));
  win.scrollTo({top:top+position.fraction*extent,behavior:'instant'});
}
const N=[
 ['Headline','A friendly introduction to Tomo, right in your texts.'],
 ['Subheadline','A few words about what Tomo can help you do.'],
 ['Main button','One clear invitation to text Tomo, with a little personality.'],
 ['Feature story','Explore each way Tomo helps, with a conversation alongside it.'],
 ['Phone demo','A conversation you can picture in your own life.'],
 ['Testimonials','Messages from people who have spent time with Tomo.'],
 ['Brand details','Little moments of character throughout the experience.']
];
const NOTES=`<p class="kicker">Idea 02 · Website</p><h3>A little more Tomo.</h3>
 <div class="note"><p>A playful place to meet Tomo and see what it can do. Tap <b>Show me</b> to explore.</p></div>
 ${N.map(([title,description],i)=>`<div class="note"><b>${title}</b><p>${description}</p><p><button class="chip" data-goto="${i}" style="height:30px">Show me →</button></p></div>`).join('')}`;

function load(){
  const src=mode==='after'?'landing.html':'experience.html?view=original';
  frame.src=src;
  frame.onload=()=>{
    if(mode==='before')frame.contentWindow.postMessage({type:'tomo-notes',value:false},location.origin);
    else frame.contentWindow.postMessage({type:'notes',value:notesOn},location.origin);
    const position=pendingPosition;pendingPosition=null;
    requestAnimationFrame(()=>restorePosition(position));
  };
  stage.dataset.mode=mode;
  stage.querySelector('.ba-label').textContent=mode==='after'?'After · my redesign':'Before · current site (recreated)';
}
function setDevice(d){device=d;stage.className='web-stage dv-'+d;document.querySelectorAll('.dev').forEach(b=>b.setAttribute('aria-pressed',b.dataset.dev===d))}
function setMode(m){if(m===mode)return;pendingPosition=capturePosition()||pendingPosition;mode=m;document.querySelectorAll('.ba button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));load()}

addEventListener('message',e=>{if(e.origin!==location.origin)return;if(e.data?.type==='tomo-open-redesign-about'){setMode('after')}});

DESK.register('web',{title:'02 · Website',sub:'a little more Tomo',size:[1260,820],fill:true,notes:NOTES,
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
