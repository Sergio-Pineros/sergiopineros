(function(){
const T=window.TOMO;
document.querySelectorAll('[data-face]').forEach(el=>el.innerHTML=T.svg({face:el.dataset.face}));

const F=[
 {title:'Celebrates with you',body:'Big wins, small wins. Tomo remembers them all.',color:'#fff2b0',dot:'#9d7d19',chat:[['me','I GOT THE JOB'],['tomo','WAIT'],['tomo','the design one?? the one you prepped 3 weeks for??'],['me','yesss'],['tomo','STOP i’m so proud of you 😭 you worked so hard for this'],['tomo','we’re celebrating tonight!! what’s the plan']]},
 {title:'Keeps you on track',body:'Tell Tomo a goal. It makes the plan, checks in, and keeps your streak alive.',color:'#ddf0da',dot:'#357057',chat:[['me','i want to run a half marathon in march'],['tomo','LOVE that!! 3 runs a week, building up slow'],['tomo','i’ll text you each morning with the plan'],['time','Today 7:00 AM'],['tomo','morning!! easy 4 miles today'],['me','done ✅'],['tomo','that’s 12 days in a row!! 🔥']]},
 {title:'Gets things done',body:'Reminders, calendar, shopping lists. Just ask, the way you’d ask a friend.',color:'#deddfb',dot:'#474aa6',chat:[['me','remind me to call mom on sunday'],['tomo','done! i’ll ping you sunday at 11'],['me','what’s on tomorrow?'],['tomo','dentist at 10, lunch with sam at 1, then you’re free']]},
 {title:'Your group chat’s MVP',body:'Add Tomo to the group. It settles plans, debates and game night.',color:'#d9eefc',dot:'#3547a3',chat:[['Maya','where are we eating friday'],['Jordan','somewhere cheap pls 🙏'],['Maya','tomo help'],['tomo','on it!! 3 spots under $25 near you: souvla, nopalito, burma love'],['Sam','souvla 🙌'],['Jordan','souvla'],['tomo','souvla it is!! i’ll remind everyone friday afternoon']]}
];
const $=s=>document.querySelector(s);
const story=$('.story'),tabs=$('.tabs'),msgs=$('#msgs');
tabs.innerHTML=F.map((f,i)=>`<button class="tab" role="tab" data-i="${i}" style="--c:${f.dot}" aria-selected="false"><i></i>${f.title}</button>`).join('');
let cur=-1,manual=null;
function setChap(i){if(i===cur)return;cur=i;const f=F[i];
  $('#chapNum').textContent=String(i+1).padStart(2,'0');$('#chapTitle').textContent=f.title;$('#chapBody').textContent=f.body;
  $('#chatName').textContent=i===3?'the apartment 🏠':'Tomo';
  story.style.backgroundColor=f.color;
  tabs.querySelectorAll('.tab').forEach((t,k)=>t.setAttribute('aria-selected',k===i));
  msgs.innerHTML=f.chat.map(([w,t],k)=>w==='time'?`<div class="time" style="animation-delay:${k*90}ms">${t}</div>`:
    `<div class="msg ${w==='me'?'me':w==='tomo'?'tomo':'group'}" style="animation-delay:${k*90}ms">${w!=='me'&&w!=='tomo'?`<span class="who">${w}</span>`:''}${t}</div>`).join('');
}
tabs.addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;const i=+b.dataset.i;
  const r=story.offsetTop+(story.offsetHeight-innerHeight)*(i+.5)/4;scrollTo({top:r,behavior:'smooth'})});
function onScroll(){
  const r=story.getBoundingClientRect(),range=story.offsetHeight-innerHeight,p=Math.max(0,Math.min(.999,-r.top/range));
  setChap(Math.floor(p*4));$('#prog').style.width=(p*100)+'%';
  $('#nav').classList.toggle('solid',scrollY>40);
}
addEventListener('scroll',onScroll,{passive:true});onScroll();setChap(0);

$('#loveGrid').innerHTML=Array.from({length:8},(_,i)=>`<img src="assets/love-${i}.webp" alt="A message from someone who uses Tomo" loading="lazy">`).join('');
const S=[['happy','#fff2b0',8,22],['love','#f9deeb',84,18],['wink','#ddf0da',14,70],['star','#deddfb',80,66],['cool','#d9eefc',46,82],['smile','#fcfaf0',30,10]];
$('.stickers').innerHTML=S.map(([f,c,x,y],i)=>`<span class="stk" style="left:${x}%;top:${y}%;background:${c};rotate:${[-12,9,-6,14,-4,7][i]}deg;animation-delay:${-i*.8}s">${T.svg({face:f})}</span>`).join('');

/* explicit notes: numbered pins */
const PINS=['#n-headline','#n-sub','#n-cta','#n-story','#n-phone','#n-love','#n-brand'];
function drawPins(on,anim=true){document.body.classList.toggle('notes-on',on);const box=$('#pins');box.innerHTML='';
  PINS.forEach(s=>document.querySelector(s)?.classList.toggle('noted',on));
  if(!on)return;box.style.height=document.documentElement.scrollHeight+'px';
  PINS.forEach((s,i)=>{const el=document.querySelector(s);if(!el)return;const r=el.getBoundingClientRect();
    const p=document.createElement('span');p.className='pin';p.textContent=i+1;p.style.left=Math.max(6,r.left-18)+'px';p.style.top=(r.top+scrollY-18)+'px';p.style.animationDelay=i*60+'ms';if(!anim)p.style.animation='none';box.appendChild(p)});
  if(PINS[3]){/* story is sticky: pin positions follow the sticky block only at load */}
}
let notes=false;
addEventListener('message',e=>{if(e.origin!==location.origin)return;const d=e.data||{};
  if(d.type==='notes'){notes=!!d.value;drawPins(notes)}
  if(d.type==='goto'){const el=document.querySelector(PINS[d.i]);if(!el)return;
    let top=el.getBoundingClientRect().top+scrollY-120;if(d.i===3||d.i===4)top=story.offsetTop+10;scrollTo({top,behavior:'smooth'})}
});
addEventListener('resize',()=>notes&&drawPins(true,false));
addEventListener('scroll',()=>{if(notes){clearTimeout(window.__pt);window.__pt=setTimeout(()=>drawPins(true,false),80)}},{passive:true});
})();
