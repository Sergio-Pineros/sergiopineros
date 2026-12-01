/* 01 · My Tomo World — your progress as a place */
(function(){
const T=window.TOMO;
const BIOMES={
  meadow:{name:'Meadow',top:'#a9d796',top2:'#c6e7b7',lip:'#dfc6a3',under:'#c59f78',under2:'#a77f5d',deco:'flowers'},
  tropical:{name:'Beach',top:'#9dddb9',top2:'#c2ecd2',lip:'#f1dfb6',under:'#d8ba86',under2:'#b89464',deco:'palms'},
  desert:{name:'Desert',top:'#f1d99e',top2:'#f9e9bd',lip:'#e9bf82',under:'#c89059',under2:'#9f6d43',deco:'cactus'},
  autumn:{name:'Autumn',top:'#e9b58a',top2:'#f4cfad',lip:'#d19b74',under:'#a9785c',under2:'#815943',deco:'bushes'},
  snow:{name:'Snow',top:'#eef4f8',top2:'#ffffff',lip:'#ccd8e5',under:'#9eafc2',under2:'#788ba2',deco:'pines'},
  moon:{name:'Moon',top:'#c8c4e8',top2:'#e0def5',lip:'#a8a1d2',under:'#8179ad',under2:'#655d91',deco:'crystals'}
};
const WALLS={sky:'#d9eefc',paper:'#fcfaf0',lemon:'#fff2b0',peach:'#f9deeb',mint:'#ddf0da',lilac:'#deddfb',night:'#242a4b'};
const AREAS={health:{name:'Health',color:'#71a980'},money:{name:'Money',color:'#6ba9d7'},people:{name:'People',color:'#c77b9f'},growth:{name:'Growth',color:'#777bc4'}};
const KEY='tomo-world-v1';
const fresh=()=>({layout:'areas',wall:'sky',money:'lakes',hideAmounts:false,selected:'health',
  biomes:{health:'meadow',money:'tropical',people:'autumn',growth:'snow',one:'meadow'},
  d:{streak:12,miles:48,water:24,plants:0,income:4200,savings:800,invest:400,books:7,calls:4,birthdays:6,plans:5}});
let st;try{st=Object.assign(fresh(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){st=fresh()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
let root,popped=null,chatLog=[];
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hiddenAmount='•••';
const money=n=>st.hideAmounts?hiddenAmount:'$'+n.toLocaleString('en-US');

/* ---------- helpers ---------- */
function rng(seed){let a=0;for(const c of seed)a=(a*31+c.charCodeAt(0))>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function cubic(p0,p1,p2,p3,t){const u=1-t;return[u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]}
function along(segs,n){const pts=[];segs.forEach(s=>{for(let i=0;i<=40;i++)pts.push(cubic(...s,i/40))});
  const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const L=len[len.length-1],out=[];for(let k=0;k<n;k++){const target=(k+.5)/n*L;let j=len.findIndex(v=>v>=target);out.push(pts[Math.max(0,j)])}return out}
const segD=segs=>'M'+segs[0][0]+' '+segs.map(s=>'C'+s[1]+' '+s[2]+' '+s[3]).join(' ');

/* ---------- decorations ---------- */
const DECO={
  flowers:(x,y,r)=>{const c=['#fff','#ffd1dc','#fff08a'][Math.floor(r*3)];return `<g transform="translate(${x} ${y})"><path d="M0 0v-8" stroke="#3f8a33" stroke-width="1.6"/>${[0,72,144,216,288].map(a=>`<circle cx="${Math.cos(a*Math.PI/180)*3}" cy="${-9+Math.sin(a*Math.PI/180)*3}" r="2.6" fill="${c}"/>`).join('')}<circle cy="-9" r="1.8" fill="#f2b632"/></g>`},
  cactus:(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-4" y="-22" width="8" height="22" rx="4" fill="#4c9b4a"/><path d="M-4-10h-5v-7" stroke="#4c9b4a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M4-14h5v-6" stroke="#4c9b4a" stroke-width="5" fill="none" stroke-linecap="round"/></g>`,
  pines:(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-1.5" y="-4" width="3" height="5" fill="#6b4a33"/><path d="M0-30L11-4H-11Z" fill="#2f6f4f"/><path d="M0-30L5-18H-5Z" fill="#fff"/></g>`,
  bushes:(x,y,r)=>`<g transform="translate(${x} ${y})"><circle cx="-5" cy="-5" r="6" fill="${r>.5?'#d9622b':'#c9452f'}"/><circle cx="4" cy="-7" r="7" fill="${r>.5?'#f08a3c':'#e46a2e'}"/><circle cx="0" cy="-2" r="5" fill="#b8502a"/></g>`,
  palms:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0Q-2-16 4-30" stroke="#9a6b3e" stroke-width="3.5" fill="none" stroke-linecap="round"/>${[-150,-110,-60,-20,20].map(a=>`<path d="M4-30q${Math.cos(a*Math.PI/180)*10} ${Math.sin(a*Math.PI/180)*6-4} ${Math.cos(a*Math.PI/180)*18} ${Math.sin(a*Math.PI/180)*10+4}" stroke="#2f9a5a" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}</g>`,
  crystals:(x,y,r)=>`<g transform="translate(${x} ${y})"><path d="M-6 0l2-14 4-4 3 5 1 13z" fill="${r>.5?'#9ad7ff':'#e2b8ff'}" opacity=".9"/><path d="M2 0l3-9 4 2-1 7z" fill="#fff" opacity=".7"/></g>`
};
const rock=(x,y,s=1)=>`<ellipse cx="${x}" cy="${y}" rx="${7*s}" ry="${4*s}" fill="#9a9aa6"/><ellipse cx="${x-1.5*s}" cy="${y-1.4*s}" rx="${4*s}" ry="${2*s}" fill="#c4c4cf"/>`;

/* ---------- island ---------- */
function island(id,cx,cy,rx,ry,biomeKey,label,inner){
  const b=BIOMES[biomeKey],t=ry*.34,dep=rx*.5,r=rng(id+biomeKey);
  let deco='';const n=Math.round(rx/22);
  for(let i=0;i<n;i++){const a=r()*Math.PI*2,k=.72+r()*.2;const x=cx+Math.cos(a)*rx*k,y=cy+Math.sin(a)*ry*k*.92;if(Math.sin(a)<-.3)continue;deco+=DECO[b.deco](x.toFixed(1),y.toFixed(1),r())}
  for(let i=0;i<3;i++){const a=r()*Math.PI*2;deco+=rock((cx+Math.cos(a)*rx*.86).toFixed(1),(cy+Math.sin(a)*ry*.8).toFixed(1),.6+r()*.5)}
  const sel=st.layout==='areas'&&st.selected===id;
  return `<g class="isle" data-isle="${id}" style="animation-delay:${-r()*5}s" filter="url(#clayShadow)">
   <defs>
     <linearGradient id="island-side-${id}" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${b.lip}"/><stop offset=".55" stop-color="${b.under}"/><stop offset="1" stop-color="${b.under2}"/></linearGradient>
     <radialGradient id="island-top-${id}" cx=".35" cy=".2" r=".85"><stop stop-color="${b.top2}"/><stop offset=".72" stop-color="${b.top}"/><stop offset="1" stop-color="${b.lip}"/></radialGradient>
   </defs>
   <ellipse cx="${cx}" cy="${cy+ry+dep+38}" rx="${rx*.55}" ry="${ry*.18}" fill="#0b1a3a" opacity=".08"/>
   <path class="ground" data-isle="${id}" d="M${cx-rx} ${cy+t*.5}C${cx-rx*.86} ${cy+ry+dep*.5} ${cx-rx*.35} ${cy+ry+dep} ${cx+rx*.04} ${cy+ry+dep*1.04}C${cx+rx*.42} ${cy+ry+dep*.94} ${cx+rx*.9} ${cy+ry+dep*.42} ${cx+rx} ${cy+t*.5}Z" fill="url(#island-side-${id})"/>
   <path d="M${cx-rx*.55} ${cy+ry*.9}C${cx-rx*.4} ${cy+ry+dep*.6} ${cx-rx*.1} ${cy+ry+dep*.85} ${cx+rx*.05} ${cy+ry+dep*.95}C${cx+rx*.2} ${cy+ry+dep*.6} ${cx+rx*.45} ${cy+ry+dep*.35} ${cx+rx*.6} ${cy+ry*.85}Z" fill="${b.under2}" opacity=".7"/>
   <path d="M${cx-rx*.2} ${cy+ry+dep*.7}l-4 22M${cx+rx*.25} ${cy+ry+dep*.5}l3 18" stroke="${b.under2}" stroke-width="3" stroke-linecap="round"/>
   <path class="ground" data-isle="${id}" d="M${cx-rx} ${cy}A${rx} ${ry} 0 0 0 ${cx+rx} ${cy}L${cx+rx} ${cy+t}A${rx} ${ry} 0 0 1 ${cx-rx} ${cy+t}Z" fill="${b.lip}"/>
   <ellipse class="ground" data-isle="${id}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#island-top-${id})"/>
   <ellipse cx="${cx-rx*.08}" cy="${cy-ry*.12}" rx="${rx*.78}" ry="${ry*.66}" fill="${b.top2}" opacity=".55" pointer-events="none"/>
   <ellipse cx="${cx-rx*.22}" cy="${cy-ry*.32}" rx="${rx*.48}" ry="${ry*.22}" fill="#fff" opacity=".18" pointer-events="none"/>
   ${sel?`<ellipse cx="${cx}" cy="${cy}" rx="${rx+8}" ry="${ry+6}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 7" class="sel-ring"/>`:''}
   <g pointer-events="none">${deco}</g>
   ${inner}
   ${label?`<g class="isle-label" transform="translate(${cx} ${cy+ry+t+22})"><rect x="${-label.length*4.6-16}" y="-14" width="${label.length*9.2+32}" height="28" rx="14" fill="#fff" opacity=".95"/><circle cx="${-label.length*4.6-4}" cy="0" r="5" fill="${AREAS[id]?.color||'#999'}"/><text x="6" y="5" text-anchor="middle" font-size="14" font-weight="700" fill="#1d1a1f">${label}</text></g>`:''}
  </g>`;
}

/* ---------- objects (local coords around 0,0) ---------- */
const obj=(id,inner,extra='')=>`<g class="obj${popped===id?' pop':''}" data-item="${id}" tabindex="0" role="button" aria-label="${ITEMS()[id]?.title||id}" ${extra}>${inner}</g>`;
function plant(x,y,size){const n=Math.min(10,3+Math.floor(size/4));let leaves='';
  for(let i=0;i<n;i++){const a=-160+i*(140/(n-1||1)),rad=a*Math.PI/180,len=16+(i%3)*5+size*.25;const lx=x+Math.cos(rad)*len*.8,ly=y-30+Math.sin(rad)*len*.7;
    leaves+=`<path d="M${x} ${y-24}Q${(x+lx)/2} ${ly-6} ${lx} ${ly}" stroke="#2f7d33" stroke-width="2" fill="none"/><ellipse cx="${lx}" cy="${ly}" rx="${9+size*.12}" ry="${5.5+size*.06}" transform="rotate(${a+90} ${lx} ${ly})" fill="${i%2?'#3fa64a':'#2e8c3c'}"/><path d="M${lx} ${ly}l${Math.cos(rad)*4} ${Math.sin(rad)*3}" stroke="#bfe8a8" stroke-width="1.2"/>`}
  return `<ellipse cx="${x}" cy="${y+4}" rx="18" ry="5" fill="#000" opacity=".12"/>${leaves}<path d="M${x-15} ${y-20}H${x+15}L${x+11} ${y+3}H${x-11}Z" fill="#d9774b"/><rect x="${x-17}" y="${y-24}" width="34" height="7" rx="3" fill="#e88d5e"/>`}
function smallPot(x,y,i){const c=['#5cbf6a','#7fd06a','#3da36a'][i%3];return `<ellipse cx="${x}" cy="${y+2}" rx="9" ry="3" fill="#000" opacity=".12"/><path d="M${x} ${y-10}q-10-8-6-16q6 4 6 16q0-12 8-15q3 9-8 15" fill="${c}"/><path d="M${x-7} ${y-10}H${x+7}L${x+5} ${y+2}H${x-5}Z" fill="#c9653c"/>`}
const RUN=[[[-55,44],[-15,12],[25,56],[68,26]],[[68,26],[100,4],[140,24],[150,-16]]];
function runPath(){const n=Math.min(st.d.streak,28),pts=along(RUN,n),d=segD(RUN);
  const stones=pts.map((p,i)=>`<ellipse class="${popped==='run'&&i===n-1?'stone-new':''}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="5.4" ry="3" fill="#f1e6cf" stroke="#d2c2a0" stroke-width="1"/>`).join('');
  const end=RUN[1][3];
  return `<path d="${d}" stroke="#000" stroke-opacity=".07" stroke-width="16" fill="none" stroke-linecap="round"/>${stones}
   <g><circle r="4.5" fill="#ff6b4a"/><circle cy="-8" r="3.4" fill="#4a2c1d"/><animateMotion dur="7s" repeatCount="indefinite" path="${d}"/></g>
   <path d="M${end[0]} ${end[1]}v-30" stroke="#444" stroke-width="2"/><path d="M${end[0]} ${end[1]-30}l18 5-18 6z" fill="#ff6b6b"/>
   <rect x="${end[0]-12}" y="${end[1]+2}" width="24" height="15" rx="5" fill="#fff"/><text x="${end[0]}" y="${end[1]+13}" text-anchor="middle" font-size="10" font-weight="800" fill="#1d1a1f">${st.d.streak}</text>`}
function lakes(){const d=st.d,sr=Math.min(1,d.savings/1600),ir=Math.min(1,d.invest/1000);
  const pond=(x,y,rx,ry,fill,label,amt)=>`<ellipse cx="${x}" cy="${y+3}" rx="${rx+5}" ry="${ry+4}" fill="#d8c79a"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2f86d6"/><ellipse cx="${x}" cy="${y-ry*(1-fill)*.25}" rx="${rx*(.45+.55*fill)}" ry="${ry*(.45+.55*fill)}" fill="#5cb6ff"/><ellipse cx="${x-rx*.3}" cy="${y-ry*.3}" rx="${rx*.25}" ry="${ry*.18}" fill="#bfe4ff" opacity=".8" class="shine"/>
    <g transform="translate(${x} ${y-ry-14})"><rect x="-38" y="-10" width="76" height="20" rx="10" fill="#fff" opacity=".95"/><text y="4" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1d1a1f">${label} ${amt}</text></g>`;
  return `<ellipse cx="-80" cy="-22" rx="66" ry="23" fill="#000" opacity=".05"/><ellipse cx="-80" cy="-28" rx="64" ry="22" fill="#ffffff" opacity=".22"/>
   ${pond(-80,-30,46,15,1,'Income',money(d.income))}
   <path class="flow" d="M-38-24Q-14-14-6 4" stroke="#5cb6ff" stroke-width="6" fill="none" stroke-linecap="round"/>
   ${pond(26,10,38,12,sr,'Savings',money(d.savings))}
   <path class="flow" d="M60 14Q78 20 84 30" stroke="#5cb6ff" stroke-width="5" fill="none" stroke-linecap="round"/>
   ${pond(116,34,38,12,ir,'Investing',money(d.invest))}`}
function charts(){const d=st.d,max=d.income;const bars=[['Income',d.income,'#5cb6ff'],['Savings',d.savings,'#6fcf6f'],['Investing',d.invest,'#b28cff']];
  return bars.map(([l,v,c],i)=>{const x=-80+i*85,h=18+92*(v/max),w=34,dp=12;return `<g><ellipse cx="${x+6}" cy="${34}" rx="28" ry="7" fill="#000" opacity=".1"/><rect x="${x-w/2}" y="${30-h}" width="${w}" height="${h}" fill="${c}"/><path d="M${x+w/2} ${30-h}l${dp} -${dp*.6}v${h}l-${dp} ${dp*.6}z" fill="${c}" style="filter:brightness(.8)"/><path d="M${x-w/2} ${30-h}l${dp} -${dp*.6}h${w}l-${dp} ${dp*.6}z" fill="${c}" style="filter:brightness(1.15)"/><g transform="translate(${x+4} ${30-h-20})"><rect x="-30" y="-10" width="60" height="20" rx="10" fill="#fff"/><text y="4" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1d1a1f">${money(v)}</text></g><text x="${x+4}" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#1d1a1f" opacity=".75">${l}</text></g>`}).join('')}
function jars(){const d=st.d;const js=[['Income',1,'#5cb6ff',d.income],['Savings',Math.min(1,d.savings/1600),'#6fcf6f',d.savings],['Investing',Math.min(1,d.invest/1000),'#b28cff',d.invest]];
  return js.map(([l,f,c,v],i)=>{const x=-80+i*85,h=58,w=44,y=28;return `<g><ellipse cx="${x}" cy="${y+2}" rx="26" ry="6" fill="#000" opacity=".1"/><rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" rx="12" fill="#ffffff" opacity=".55" stroke="#fff" stroke-width="2"/><rect x="${x-w/2+4}" y="${y-4-(h-10)*f}" width="${w-8}" height="${(h-10)*f+0}" rx="8" fill="${c}"/>${[0,1,2].map(k=>`<circle cx="${x-8+k*8}" cy="${y-10-k*9*f}" r="4" fill="#ffd84d" stroke="#d6a91d" stroke-width="1"/>`).join('')}<rect x="${x-w/2+3}" y="${y-h-8}" width="${w-6}" height="9" rx="4" fill="#8a6242"/><g transform="translate(${x} ${y-h-22})"><rect x="-30" y="-10" width="60" height="20" rx="10" fill="#fff"/><text y="4" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1d1a1f">${money(v)}</text></g><text x="${x}" y="${y+20}" text-anchor="middle" font-size="11" font-weight="700" fill="#1d1a1f" opacity=".75">${l}</text></g>`}).join('')}
function house(x,y){const hearts=Array.from({length:Math.min(st.d.calls,4)},(_,i)=>`<path class="heart-up" style="animation-delay:${i*.9}s" transform="translate(${x+17} ${y-52})" d="M0 5C-7 0-8-5-4-7C-2-8 0-6 0-5C0-6 2-8 4-7C8-5 7 0 0 5Z" fill="#ff6b8a"/>`).join('');
  return `<ellipse cx="${x}" cy="${y+6}" rx="34" ry="8" fill="#000" opacity=".12"/><rect x="${x+12}" y="${y-48}" width="9" height="16" fill="#a0523a"/>${hearts}<rect x="${x-26}" y="${y-28}" width="52" height="32" fill="#fff4e0"/><path d="M${x+26} ${y-28}l12-8v32l-12 8z" fill="#ead7b5"/><path d="M${x-32} ${y-26}L${x} ${y-54}L${x+32} ${y-26}Z" fill="#e2604a"/><path d="M${x+32} ${y-26}L${x} ${y-54}l12-8L${x+44} ${y-34}Z" fill="#b8473a"/><rect x="${x-7}" y="${y-14}" width="14" height="18" rx="3" fill="#8a5a3a"/><rect x="${x-21}" y="${y-20}" width="10" height="9" rx="2" fill="#ffe27a"/><rect x="${x+11}" y="${y-20}" width="10" height="9" rx="2" fill="#ffe27a"/>`}
function picnic(x,y){return `<defs><pattern id="check" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="10" height="10" fill="#fff"/><rect width="5" height="5" fill="#f07b8e"/><rect x="5" y="5" width="5" height="5" fill="#f07b8e"/></pattern></defs><path d="M${x-46} ${y}L${x} ${y-17}L${x+46} ${y}L${x} ${y+17}Z" fill="url(#check)"/>${[[-24,-12,'#4a7bd6'],[22,-12,'#f2a23c'],[-4,14,'#7b5cd6']].map(([dx,dy,c])=>`<ellipse cx="${x+dx}" cy="${y+dy}" rx="6" ry="8" fill="${c}"/><circle cx="${x+dx}" cy="${y+dy-11}" r="5" fill="#f2c9a0"/>`).join('')}<rect x="${x+6}" y="${y-6}" width="14" height="9" rx="2" fill="#b07a3c"/><path d="M${x+8} ${y-6}q5-7 10 0" stroke="#8a5a2a" stroke-width="2" fill="none"/>`}
function mailbox(x,y){return `<rect x="${x-2}" y="${y-22}" width="4" height="24" fill="#8a6242"/><rect x="${x-12}" y="${y-36}" width="24" height="16" rx="8" fill="#5b8cff"/><rect x="${x-12}" y="${y-28}" width="24" height="8" fill="#5b8cff"/><path d="M${x+12} ${y-34}v-12h8v5h-8" fill="#ff5a5a" stroke="#ff5a5a" stroke-width="2"/><text x="${x}" y="${y-24}" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">${st.d.birthdays}</text>`}
function hill(x,y){return `<ellipse cx="${x}" cy="${y+14}" rx="58" ry="10" fill="#000" opacity=".1"/><path d="M${x-56} ${y+14}L${x-14} ${y-34}Q${x} ${y-44} ${x+12} ${y-32}L${x+56} ${y+14}Z" fill="#9aa0b4"/><path d="M${x+12} ${y-32}L${x+56} ${y+14}H${x+8}Z" fill="#7d8398"/><path d="M${x-25} ${y-21}L${x-14} ${y-34}Q${x} ${y-44} ${x+12} ${y-32}L${x+22} ${y-21}L${x+10} ${y-25}L${x} ${y-18}L${x-10} ${y-26}Z" fill="#fff"/><path d="M${x} ${y-36}v-38" stroke="#4a3a2a" stroke-width="2.5"/><path d="M${x} ${y-74}l34 9-34 10z" fill="#ffd84d"/><text x="${x+13}" y="${y-62}" text-anchor="middle" font-size="7.5" font-weight="900" fill="#1d1a1f">JOB!</text>${[[-22,-50,'#ff6b8a'],[18,-44,'#5cb6ff'],[-30,-30,'#6fcf6f'],[32,-28,'#b28cff'],[-10,-70,'#ff9f43']].map(([dx,dy,c])=>`<rect class="confetto" x="${x+dx}" y="${y+dy}" width="4" height="7" rx="1" fill="${c}"/>`).join('')}`}
function books(x,y){const n=Math.min(st.d.books,12),cs=['#e2604a','#5b8cff','#f2c14e','#6fcf6f','#b28cff','#ff8fa3'];let s=`<ellipse cx="${x}" cy="${y+4}" rx="28" ry="6" fill="#000" opacity=".12"/>`;
  for(let i=0;i<n;i++){const off=((i*7)%9)-4;s+=`<rect class="${popped==='books'&&i===n-1?'book-new':''}" x="${x-22+off}" y="${y-8-i*8}" width="44" height="8" rx="2" fill="${cs[i%6]}"/><rect x="${x-22+off}" y="${y-6-i*8}" width="44" height="1.5" fill="#fff" opacity=".5"/>`}return s}
function easel(x,y){return `<path d="M${x-14} ${y}L${x} ${y-44}L${x+14} ${y}M${x} ${y-44}V${y+2}" stroke="#8a6242" stroke-width="3" fill="none"/><rect x="${x-20}" y="${y-46}" width="40" height="30" rx="2" fill="#fff" stroke="#e2d3bb" stroke-width="2"/><circle cx="${x-6}" cy="${y-33}" r="6" fill="#ffd84d"/><path d="M${x-17} ${y-19}l10-9 8 6 6-4 10 7z" fill="#6fcf6f"/>`}

function group(area){const d=st.d;
  if(area==='health')return obj('plant',plant(-95,-2,d.water))+(d.plants?obj('pots',Array.from({length:Math.min(d.plants,4)},(_,i)=>smallPot(-140+i*22,30-(i%2)*6,i)).join('')):'')+obj('run',runPath());
  if(area==='money')return obj('money',st.money==='lakes'?lakes():st.money==='charts'?charts():jars());
  if(area==='people')return obj('house',house(-70,-6))+obj('picnic',picnic(38,22))+obj('mail',mailbox(118,-2));
  if(area==='growth')return obj('job',hill(-55,6))+obj('books',books(62,22))+obj('sketch',easel(128,-6));
}

/* ---------- item copy (what Tomo knows) ---------- */
function ITEMS(){const d=st.d;return{
  plant:{area:'health',title:'Monty the monstera',stat:`${d.water} waterings`,text:'You told Tomo you got Monty in October. Every time you text that you watered it, Monty grows a new leaf.',quote:'watered monty 💦'},
  pots:{area:'health',title:'New plant babies',stat:`${d.plants} new ${d.plants===1?'plant':'plants'}`,text:'You mentioned a new plant, so Tomo set a watering reminder and it showed up here.',quote:'just bought a pothos!!'},
  run:{area:'health',title:'Your running path',stat:`${d.streak}-day streak · ${d.miles} mi`,text:'Each stone is one run. The flag moves as your streak grows. If you miss a day, the path just waits for you.',quote:'done ✅'},
  money:{area:'money',title:{lakes:'Money lakes',charts:'Money towers',jars:'Money jars'}[st.money],stat:`${money(d.income)} in → ${money(d.savings)} saved → ${money(d.invest)} invested`,text:'Your paycheck fills the top. What you set aside flows down into savings, then investing. You can see where your money goes without opening a spreadsheet.',quote:'got paid!!'},
  house:{area:'people',title:'Sunday calls with mom',stat:`${d.calls} Sundays in a row`,text:'Tomo reminds you every Sunday at 11. Each call sends a little heart out of the chimney.',quote:'remind me to call mom on sunday'},
  picnic:{area:'people',title:'Game night crew',stat:`${d.plans} plans made together`,text:'Every plan Tomo helps your group chat make adds to this spot. Friday is souvla.',quote:'souvla it is!!'},
  mail:{area:'people',title:'Birthdays remembered',stat:`${d.birthdays} this year`,text:'Tomo nudges you a day before. The flag goes up when one is coming.',quote:'what should i get sam?'},
  job:{area:'growth',title:'Got the job!',stat:'A landmark',text:'Big wins become landmarks that stay on your island. This flag went up the day you texted Tomo the news.',quote:'I GOT THE JOB'},
  books:{area:'growth',title:'Book tower',stat:`${d.books} books this year`,text:'Finish a book, tell Tomo, and it lands on the tower.',quote:'finished piranesi 📚'},
  sketch:{area:'growth',title:'Daily sketch',stat:'5 of 7 days',text:'You said you wanted to draw more. The canvas fills in a little each day you do.',quote:'sketched for 10 min today'}
}}

/* ---------- medal wall ---------- */
const ICON={
  plant:'<path d="M0 10V-2M0-2C-10-2-13-10-12-16C-4-16 0-10 0-2C0-12 6-18 13-17C14-9 8-3 0-2" fill="#3fa64a" stroke="#2e7d33" stroke-width="2"/>',
  pots:'<path d="M-9 0H9L6 12H-6Z" fill="#d9774b"/><path d="M0 0C-8-6-6-14 0-16C6-14 8-6 0 0" fill="#3fa64a"/>',
  run:'<path d="M-12 6H8Q14 6 14 10H-12Z" fill="#ff6b4a"/><path d="M-12 6V-4Q-6-4-2 2L8 6" fill="#ff8a6a"/>',
  money:'<path d="M0-14C7-4 11 1 11 6A11 11 0 0 1-11 6C-11 1-7-4 0-14Z" fill="#5cb6ff"/>',
  house:'<path d="M-12 0L0-11L12 0V12H-12Z" fill="#e2604a"/><rect x="-3" y="4" width="6" height="8" fill="#fff"/>',
  picnic:'<circle cx="-7" cy="-4" r="5" fill="#4a7bd6"/><circle cx="7" cy="-4" r="5" fill="#f2a23c"/><path d="M-14 12Q-7 2 0 12Q7 2 14 12Z" fill="#7b5cd6"/>',
  mail:'<rect x="-13" y="-8" width="26" height="18" rx="3" fill="#5b8cff"/><path d="M-13-6L0 3L13-6" stroke="#fff" stroke-width="2" fill="none"/>',
  job:'<path d="M-6 12V-14" stroke="#4a3a2a" stroke-width="3"/><path d="M-6-14L12-9L-6-4Z" fill="#ffd84d"/>',
  books:'<rect x="-12" y="2" width="24" height="7" rx="2" fill="#e2604a"/><rect x="-10" y="-5" width="22" height="7" rx="2" fill="#5b8cff"/><rect x="-12" y="-12" width="22" height="7" rx="2" fill="#f2c14e"/>',
  sketch:'<rect x="-12" y="-11" width="24" height="18" rx="2" fill="#fff" stroke="#c9b8a0"/><circle cx="-4" cy="-4" r="4" fill="#ffd84d"/><path d="M-10 5l7-6 5 4 4-3 6 5z" fill="#6fcf6f"/>'
};
function wall(){const it=ITEMS();const ids=Object.keys(it).filter(k=>k!=='pots'||st.d.plants);const cols=ids.length>8?5:4;const night=st.wall==='night';
  const medalFor={plant:'sprout',pots:'sprout',run:'shoe',money:'star',house:'palette',picnic:'palette',mail:'palette',job:'star',books:'palette',sketch:'palette'};
  const W=1000,H=640,gx=W/(cols+1);
  let s=`<g opacity="${night?.12:.35}">${Array.from({length:26},(_,i)=>`<path d="M${i*40} 0V${H}" stroke="${night?'#fff':'#fff'}" stroke-width="14"/>`).join('')}</g>
   <rect x="0" y="${H-70}" width="${W}" height="70" fill="#000" opacity=".06"/><rect x="40" y="${H-78}" width="${W-80}" height="12" rx="4" fill="#b98a5e"/><rect x="40" y="${H-66}" width="${W-80}" height="6" fill="#8d6544"/>
   <g transform="translate(110 ${H-86}) scale(.17)" fill="${night?'#fff':'#1d1a1f'}" style="color:${night?'#fff':'#1d1a1f'}">${T.svg({face:'happy'}).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>
   <text x="${W/2}" y="70" text-anchor="middle" font-family="Tomo,Inter" font-size="34" font-weight="800" fill="${night?'#fff':'#1d1a1f'}" letter-spacing="-1">Your wall of wins</text>`;
  ids.forEach((id,i)=>{const r=Math.floor(i/cols),c=i%cols;const rowCount=Math.min(cols,ids.length-r*cols);const x=W/2+(c-(rowCount-1)/2)*gx*.98,y=175+r*210;const a=AREAS[it[id].area].color;
    s+=`<g class="obj medal${popped===id?' pop':''}" data-item="${id}" tabindex="0" role="button" aria-label="${it[id].title}" style="transform-origin:${x}px ${y-60}px">
      <circle cx="${x}" cy="${y-60}" r="4" fill="#7a7a86"/>
      <path d="M${x-4} ${y-58}L${x-26} ${y-14}H${x-10}L${x} ${y-40}Z" fill="${a}"/><path d="M${x+4} ${y-58}L${x+26} ${y-14}H${x+10}L${x} ${y-40}Z" fill="${a}" style="filter:brightness(.85)"/>
      <image href="/tomo-studio/medal-${medalFor[id]}.webp" x="${x-48}" y="${y-32}" width="96" height="96" preserveAspectRatio="xMidYMid meet"/>
      <text x="${x}" y="${y+78}" text-anchor="middle" font-size="13.5" font-weight="700" fill="${night?'#fff':'#1d1a1f'}">${it[id].title}</text>
      <text x="${x}" y="${y+96}" text-anchor="middle" font-size="12" fill="${night?'#c9cbe0':'#5f5a66'}">${it[id].stat.length>30?it[id].stat.slice(0,28)+'…':it[id].stat}</text></g>`});
  return s}

/* ---------- scene ---------- */
function clouds(){const night=st.wall==='night';if(night)return Array.from({length:40},(_,i)=>{const r=rng('s'+i);return `<circle cx="${(r()*1000).toFixed(0)}" cy="${(r()*600).toFixed(0)}" r="${(r()*1.6+.4).toFixed(1)}" fill="#fff" opacity="${(r()*.6+.3).toFixed(2)}"/>`}).join('');
  return [[120,80,1],[820,60,.8],[520,560,1.2],[60,600,.9],[940,520,.7]].map(([x,y,s],i)=>`<g class="cloud" style="animation-delay:${-i*7}s" opacity=".7"><ellipse cx="${x}" cy="${y}" rx="${46*s}" ry="${14*s}" fill="#fff"/><ellipse cx="${x-16*s}" cy="${y-9*s}" rx="${22*s}" ry="${15*s}" fill="#fff"/><ellipse cx="${x+14*s}" cy="${y-12*s}" rx="${26*s}" ry="${18*s}" fill="#fff"/></g>`).join('')}
function scene(){
  let body='';
  if(st.layout==='wall')body=wall();
  else if(st.layout==='one'){
    const inner=`<g transform="translate(300 262) scale(1.12)">${group('health')}</g><g transform="translate(700 255) scale(1.12)">${group('money')}</g><g transform="translate(320 410) scale(1.12)">${group('people')}</g><g transform="translate(690 412) scale(1.12)">${group('growth')}</g>`;
    body=island('one',500,320,450,165,st.biomes.one,'My life',inner);
  } else {
    const P={health:[262,182],money:[738,172],people:[270,446],growth:[730,440]};
    body=Object.entries(P).map(([k,[x,y]])=>island(k,x,y,192,68,st.biomes[k],AREAS[k].name,`<g transform="translate(${x} ${y+4}) scale(1.22)">${group(k)}</g>`)).join('');
  }
  return `<svg class="world-svg" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Your Tomo world">
    <defs>
      <filter id="clayShadow" x="-25%" y="-30%" width="150%" height="170%"><feDropShadow dx="0" dy="13" stdDeviation="10" flood-color="#304365" flood-opacity=".16"/></filter>
      <filter id="clayObject" x="-35%" y="-40%" width="170%" height="190%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="soft"/>
        <feSpecularLighting in="soft" surfaceScale="2.2" specularConstant=".48" specularExponent="18" lighting-color="#ffffff" result="shine"><feDistantLight azimuth="225" elevation="52"/></feSpecularLighting>
        <feComposite in="shine" in2="SourceAlpha" operator="in" result="lit"/>
        <feComposite in="SourceGraphic" in2="lit" operator="arithmetic" k2="1" k3=".55" result="clay"/>
        <feDropShadow in="clay" dx="0" dy="6" stdDeviation="4" flood-color="#304365" flood-opacity=".15"/>
      </filter>
    </defs>
    <rect width="1000" height="640" fill="${WALLS[st.wall]}"/>
    ${st.wall==='sky'&&st.layout!=='wall'?'<image href="assets/cloudscape.webp" width="1000" height="640" preserveAspectRatio="xMidYMid slice" opacity=".2"/>':''}
    ${st.layout==='wall'?'':clouds()}${body}</svg>`}

/* ---------- UI ---------- */
const chip=(group,val,label,on,extra='')=>`<button class="chip ${on?'on':''}" data-${group}="${val}" ${group==='hide-amounts'?'':`aria-pressed="${Boolean(on)}"`} ${extra}>${label}</button>`;
function controls(){const tgt=st.layout==='one'?'one':st.selected;
  return `<div class="ctl">
    <div class="ctl-row"><h4><span>1</span>How do you want to see your life?</h4>
      <div class="seg">${chip('layout','one','<b>🏝️</b> One island',st.layout==='one')}${chip('layout','areas','<b>🏝️🏝️</b> One per area',st.layout==='areas')}${chip('layout','wall','<b>🏅</b> Medal wall',st.layout==='wall')}</div></div>
    <div class="ctl-row"><h4><span>2</span>Background</h4>
      <div class="swatches">${Object.entries(WALLS).map(([k,c])=>`<button class="sw ${st.wall===k?'on':''}" data-wall="${k}" style="--c:${c}" aria-pressed="${st.wall===k}" aria-label="${k} background" title="${k}"></button>`).join('')}</div></div>
    <div class="ctl-row ${st.layout==='wall'?'off':''}"><h4><span>3</span>Biome </h4>
      <div class="chips">${Object.entries(BIOMES).map(([k,b])=>chip('biome',k,`<i class="bdot" style="--a:${b.top};--b:${b.lip}"></i>${b.name}`,st.biomes[tgt]===k,st.layout==='wall'?'disabled':'')).join('')}</div></div>
    <div class="ctl-row"><h4><span>4</span>Show money as</h4>
      <div class="chips">${chip('money','lakes','💧 Lakes',st.money==='lakes')}${chip('money','charts','📊 Towers',st.money==='charts')}${chip('money','jars','🫙 Jars',st.money==='jars')}${chip('hide-amounts','true','Hide amounts',st.hideAmounts,`aria-pressed="${st.hideAmounts}"`)}</div></div>
  </div>`}
const EVENTS=[
  {id:'run',me:'just ran 3 miles 🏃',tomo:d=>`${d.streak} days in a row!! i added a stone to your path 🪨`,apply:d=>{d.streak++;d.miles+=3}},
  {id:'money',me:'got paid!! 💸',tomo:()=>'payday 🎉 your plan sets aside $420 for savings and $200 for investing. watch the water flow 💧',apply:d=>{d.savings+=420;d.invest+=200}},
  {id:'pots',me:'bought a pothos 🪴',tomo:()=>'a new plant baby!! i’ll remind you to water it on fridays 🌱',apply:d=>{d.plants=Math.min(4,d.plants+1)}},
  {id:'books',me:'finished piranesi 📚',tomo:d=>`book #${d.books} this year!! it’s on your tower now`,apply:d=>{d.books++}},
  {id:'house',me:'called mom ☎️',tomo:d=>`${d.calls} sundays in a row 🥹 sending a heart up the chimney`,apply:d=>{d.calls++}},
  {id:'plant',me:'watered monty 💦',tomo:()=>'monty says thank you 🌿 new leaf incoming',apply:d=>{d.water+=4}}
];
function chat(){return `<div class="wchat">
   <div class="wchat-head"><span class="wchat-av">${T.svg({face:'happy'})}</span><div><b>Text Tomo</b></div></div>
   <div class="wchat-log" aria-live="polite">${chatLog.length?chatLog.map(([type,message])=>{
     const copy=st.hideAmounts?message.replace(/\$[\d,]+(?:\.\d+)?/g,hiddenAmount):message;
     return `<div class="wb ${type}">${copy}</div>`;
   }).join(''):`<div class="wb tomo">hey! tell me when you water monty 🌱</div>`}</div>
   <div class="wchat-chips">${EVENTS.map((e,i)=>({e,i})).sort((a,b)=>(b.e.id==='plant')-(a.e.id==='plant')).map(({e,i})=>`<button class="ev" data-ev="${i}">${e.me}</button>`).join('')}</div>
   <button class="wreset" data-reset>Reset world</button></div>`}

function render(){
  root.innerHTML=`<div class="world">
    <div class="world-stage" style="background:${WALLS[st.wall]}"><div class="world-scene">${scene()}</div><div class="pop-card" hidden></div>
      <div class="world-hint">Tap anything on the ${st.layout==='wall'?'wall':'islands'} to see what Tomo knows</div></div>
    <div class="world-side">${chat()}${controls()}</div></div>`;
  const log=root.querySelector('.wchat-log');log.scrollTop=log.scrollHeight;
  bind();
}
function rerender(){const scroll=root.querySelector('.world-side')?.scrollTop||0;render();root.querySelector('.world-side').scrollTop=scroll}

function showCard(id,anchor){const it=ITEMS()[id];if(!it)return;const card=root.querySelector('.pop-card');const stage=root.querySelector('.world-stage');
  card.innerHTML=`<button class="pc-x" aria-label="Close">×</button><span class="pc-area" style="--a:${AREAS[it.area].color}">${AREAS[it.area].name}</span><h5>${it.title}</h5><p class="pc-stat">${it.stat}</p><p>${it.text}</p><div class="pc-quote"><span>from your texts</span><div class="wb me">${it.quote}</div></div><button class="pc-cheer">Celebrate 🎉</button>`;
  card.hidden=false;const s=stage.getBoundingClientRect(),a=anchor.getBoundingClientRect();
  const cw=Math.min(290,s.width-24);card.style.width=cw+'px';
  let x=a.left-s.left+a.width/2-cw/2;x=Math.max(12,Math.min(s.width-cw-12,x));
  let y=a.top-s.top-card.offsetHeight-12;if(y<12)y=Math.min(s.height-card.offsetHeight-12,a.bottom-s.top+12);
  card.style.left=x+'px';card.style.top=Math.max(12,y)+'px';
  if(!REDUCE)card.animate([{opacity:0,transform:'scale(.82)'},{opacity:1,transform:'scale(1)'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});
  card.querySelector('.pc-x').onclick=()=>card.hidden=true;
  card.querySelector('.pc-cheer').onclick=()=>confetti(a.left-s.left+a.width/2,a.top-s.top+a.height/2);
}
function confetti(x,y){if(REDUCE)return;const stage=root.querySelector('.world-stage');const cs=['#f9deeb','#fff2b0','#d9eefc','#ddf0da','#deddfb'];
  for(let i=0;i<36;i++){const p=document.createElement('i');p.className='cf';p.style.cssText=`left:${x}px;top:${y}px;background:${cs[i%6]}`;stage.appendChild(p);
    const a=Math.random()*Math.PI*2,v=80+Math.random()*140;p.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${Math.cos(a)*v}px,${Math.sin(a)*v+120}px) rotate(${Math.random()*720}deg)`,opacity:0}],{duration:1100+Math.random()*500,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>p.remove()}}

function bind(){
  root.querySelectorAll('[data-layout]').forEach(b=>b.onclick=()=>{st.layout=b.dataset.layout;save();rerender()});
  root.querySelectorAll('[data-wall]').forEach(b=>b.onclick=()=>{st.wall=b.dataset.wall;save();rerender()});
  root.querySelectorAll('[data-biome]').forEach(b=>b.onclick=()=>{const k=st.layout==='one'?'one':st.selected;st.biomes[k]=b.dataset.biome;save();rerender()});
  root.querySelectorAll('[data-money]').forEach(b=>b.onclick=()=>{st.money=b.dataset.money;save();rerender()});
  root.querySelector('[data-hide-amounts]').onclick=()=>{
    st.hideAmounts=!st.hideAmounts;
    save();
    rerender();
    root.querySelector('[data-hide-amounts]').focus({preventScroll:true});
  };
  root.querySelector('[data-reset]').onclick=()=>{st=fresh();chatLog=[];save();rerender()};
  const svg=root.querySelector('.world-svg');
  svg.addEventListener('click',e=>{const o=e.target.closest('.obj');if(o){showCard(o.dataset.item,o);return}
    const g=e.target.closest('.ground');root.querySelector('.pop-card').hidden=true;
    if(g&&st.layout==='areas'&&st.selected!==g.dataset.isle){st.selected=g.dataset.isle;save();rerender()}});
  svg.addEventListener('keydown',e=>{const o=e.target.closest('.obj');if(o&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showCard(o.dataset.item,o)}});
  root.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>{
    const ev=EVENTS[+b.dataset.ev];chatLog.push(['me',ev.me]);chatLog.push(['typing','<i></i><i></i><i></i>']);rerender();
    setTimeout(()=>{chatLog.pop();ev.apply(st.d);chatLog.push(['tomo',ev.tomo(st.d)]);if(chatLog.length>12)chatLog=chatLog.slice(-12);
      popped=ev.id;if(st.layout==='areas')st.selected=ITEMS()[ev.id].area;save();rerender();
      const o=root.querySelector(`.obj[data-item="${ev.id}"]`);if(o){const s=root.querySelector('.world-stage').getBoundingClientRect(),a=o.getBoundingClientRect();confetti(a.left-s.left+a.width/2,a.top-s.top+a.height/3)}
      setTimeout(()=>{popped=null},1200)},700)});
}

const NOTES=`<p class="kicker">Idea 01</p><h3>Your progress, as a place.</h3>
 <p>If you miss a day, the path just waits for you.</p>
 <div class="note"><p><span class="tag tag-now">Now</span>Everything you tell Tomo becomes an object on your island. Plants grow when you water them. Each run adds a stone. Lakes fill up when you get paid.</p></div>
 <div class="note"><p><span class="tag tag-why">Why</span>Tomo already knows what you care about from your texts. A place you built is something you want to come back to, and no two look the same. Texting stays the main way in; in this prototype, each sample text updates the world as you send it.</p></div>
 <div class="note"><b>You choose</b><p>One island for your whole life, one per area, or a wall of medals · background and biome · how money looks (lakes, towers or jars).</p></div>
 <div class="note"><b>What would scale</b><p>Each object is a trigger (what you text), a state (grows, waits, completes) and a visual rule. That's what Tomo could generate for any life.</p></div>
 <div class="note"><b>Real vs. imagined</b><p>Tomo already sends reminders, checks in, connects to calendars and joins group chats. The island is my design concept. Its numbers and money lakes are fictional.</p></div>`;

// Use the same Health island and Monty illustration as the interactive world.
window.renderMontyIntro=()=>`<svg class="intro-island-svg" viewBox="0 0 600 400" role="img" aria-label="Monty's island">
  <defs><filter id="clayShadow" x="-25%" y="-30%" width="150%" height="170%"><feDropShadow dx="0" dy="13" stdDeviation="10" flood-color="#304365" flood-opacity=".18"/></filter></defs>
  ${island('intro',300,210,235,85,'meadow','',`<g transform="translate(300 215) scale(1.55)">${plant(-95,-2,24)}</g>`)}
</svg>`;

DESK.register('world',{title:'01 · My Tomo World',sub:'your progress, as a place',size:[1260,800],fill:true,notes:NOTES,render(b){root=b;render()}});
})();
