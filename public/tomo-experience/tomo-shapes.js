/* Shared Tomo shapes. Body + eyes are the original mascot paths. */
window.TOMO={
body:"M133.2 30.2C143.9 4.7 173.5 -7 199.6 3.6C212.7 9 222.3 19.3 227.3 31.5C244.9 72 268.8 82.7 308.6 67.3C320.8 62.3 335.1 62.2 348.5 67.8C374.9 79.7 386.8 110.4 375.8 136.5C374 141.1 371.6 145.3 368.8 148.9C343.4 181.6 346.8 206.8 380.6 233.6C399.6 247 407.4 272 399 293.7C390.2 315 366.9 327.2 344 323.9C300.5 319 279.7 334.9 274.2 377.8C273.7 382.6 272.5 387.3 270.6 392C258.8 418.7 228.3 431.9 201.8 421.4C188.7 416.1 179.2 405.8 174.4 393.4L173.6 391.4C156.6 351.8 133.1 342.1 93 358C80.6 363.1 66.3 363.3 52.8 357.7C26 345.8 13.3 314.6 24.3 287.9C26.2 283.5 28.7 279.5 31.6 275.9C57.8 241.3 54.3 215.3 19.8 188.2C1.3 174.7 -5.2 149 4.7 126.5C14.1 104.3 37 91.5 59.5 95.1C102.7 101.2 123.2 85.7 129.7 43.1C130.3 38.7 131.5 34.4 133.2 30.2M186.5 101.3C126.2 108.2 83.2 163.6 91.2 224.3C98.8 286 154.2 329.8 215 321.6C275.6 313.3 318.2 258.4 309.9 198.9C301.8 138.5 246.5 94.6 186.5 101.3Z",
eyeL:"M153.1 186.1C159 185.3 164.8 186.8 169.3 190.3C173.8 193.8 176.5 198.9 177.1 204.6C177.1 205 177.2 205.5 177.2 205.9C178 214 178.8 222.1 179.7 230.2C179.7 230.7 179.7 231.1 179.8 231.6C180.3 236.7 178.7 241.9 175.5 246.1C172.3 250.3 167.8 253 162.7 253.8C157.7 254.5 152.5 253.2 148.2 250.1C144 247.1 141 242.5 140 237.5C139.9 237 139.8 236.6 139.7 236.1C138.2 228 136.7 219.9 135.2 211.8C135.1 211.3 135 210.9 135 210.4C133.9 204.8 135.1 199.1 138.5 194.5C141.9 189.9 147.2 186.9 153.1 186.1Z",
eyeR:"M241.4 175.6C247.3 175 253.2 176.7 257.6 180.4C262 184 264.6 189.2 264.9 194.8C265 195.3 265 195.7 265 196.2C265.5 204.4 266 212.5 266.5 220.7C266.5 221.1 266.5 221.6 266.5 222C266.9 227.2 265.1 232.3 261.8 236.3C258.5 240.3 253.9 242.8 248.8 243.3C243.8 243.8 238.8 242.3 234.7 239C230.6 235.7 227.8 231 227 225.9C226.9 225.5 226.9 225 226.8 224.6C225.5 216.5 224.2 208.4 222.9 200.3C222.8 199.9 222.7 199.4 222.7 199C221.7 193.4 223.1 187.7 226.6 183.3C230.1 178.9 235.5 176.1 241.4 175.6Z"
};
/* Face builder: same silhouette, many expressions.
   Face hole centre ≈ (200,211) r≈110. Eye centres ≈ L(157,220) R(244,210). */
(function(){
const T=window.TOMO;
const VB='-14 -14 429 451';
const L={x:157,y:220},R={x:244,y:210};
const stroke=(d,w=20)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const heart=(c,s=1)=>`<path transform="translate(${c.x} ${c.y}) scale(${s})" d="M0 22C-30 2-34-22-18-30C-8-35 0-28 0-20C0-28 8-35 18-30C34-22 30 2 0 22Z" fill="currentColor"/>`;
const star=(c,r=26)=>{let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;p+=(i?'L':'M')+(c.x+Math.cos(a)*rr).toFixed(1)+' '+(c.y+Math.sin(a)*rr).toFixed(1)}return `<path d="${p}Z" fill="currentColor"/>`};
const eyes={
  classic:()=>`<g class="tm-eyes"><path class="tm-eye" d="${T.eyeL}"/><path class="tm-eye" d="${T.eyeR}"/></g>`,
  happy:()=>stroke(`M134 230Q157 196 180 230`)+stroke(`M221 220Q244 186 267 220`),
  wink:()=>`<path class="tm-eye" d="${T.eyeL}"/>`+stroke(`M221 214Q244 198 267 214`),
  sleepy:()=>stroke(`M136 222Q157 238 178 222`)+stroke(`M223 212Q244 228 265 212`)+`<text x="282" y="150" font-size="54" font-weight="800" font-family="Inter,sans-serif" fill="currentColor">z</text>`,
  wow:()=>`<ellipse cx="${L.x}" cy="${L.y-10}" rx="22" ry="27"/><ellipse cx="${R.x}" cy="${R.y-10}" rx="22" ry="27"/><ellipse cx="203" cy="276" rx="15" ry="19"/>`,
  love:()=>heart(L,1.05)+heart(R,1.05),
  smile:()=>`<path class="tm-eye" d="${T.eyeL}"/><path class="tm-eye" d="${T.eyeR}"/>`+stroke(`M170 272Q205 300 240 266`,17),
  cool:()=>`<path d="M118 196H284L278 238Q270 262 244 260Q218 258 214 232L210 214H192L188 232Q184 258 158 260Q132 262 124 238Z" fill="currentColor"/>`+stroke(`M178 280Q206 294 232 276`,14),
  star:()=>star(L)+star({x:R.x,y:R.y}),
  cheeky:()=>`<path class="tm-eye" d="${T.eyeL}"/><path class="tm-eye" d="${T.eyeR}"/><path d="M182 268Q205 290 228 266Q222 300 205 300Q190 300 182 268Z" fill="#ff7d93"/>`
};
T.faces=Object.keys(eyes);
T.faceNames={classic:'Classic',happy:'Happy',wink:'Wink',sleepy:'Sleepy',wow:'Wow',love:'In love',smile:'Smile',cool:'Cool',star:'Starstruck',cheeky:'Cheeky'};
/* svg({face,faceFill,cls,title}) */
T.svg=(o={})=>{const face=o.face||'classic';const fill=o.faceFill||'none';
  return `<svg class="tm ${o.cls||''}" viewBox="${VB}" fill="currentColor" aria-hidden="true">`+
  (fill!=='none'?`<circle cx="200" cy="211" r="116" fill="${fill}"/>`:'')+
  `<path fill-rule="evenodd" d="${T.body}"/><g class="tm-face">${eyes[face]()}</g></svg>`};
/* Little extra characters for the playground */
T.blob={
  heart:`M200 380C80 300 20 220 40 140C60 60 160 40 200 120C240 40 340 60 360 140C380 220 320 300 200 380Z`,
  star:(()=>{let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?95:185;p+=(i?'L':'M')+(200+Math.cos(a)*r).toFixed(1)+' '+(215+Math.sin(a)*r).toFixed(1)}return p+'Z'})(),
  cloud:`M110 330C50 330 20 290 30 245C40 200 85 185 115 195C120 130 175 95 230 110C275 122 300 160 300 190C350 185 385 220 380 265C375 305 345 330 300 330Z`,
  pie:`M200 60L370 330Q200 380 30 330Z`,
  sun:(()=>{let p='';for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?150:190;p+=(i?'L':'M')+(200+Math.cos(a)*r).toFixed(1)+' '+(210+Math.sin(a)*r).toFixed(1)}return p+'Z'})(),
  drop:`M200 30C260 130 330 200 330 270C330 345 270 395 200 395C130 395 70 345 70 270C70 200 140 130 200 30Z`
};
})();
