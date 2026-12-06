export const common = `vec3 oklab2lrgb(vec3 c){
  float l_ = c.x + 0.3963377774*c.y + 0.2158037573*c.z;
  float m_ = c.x - 0.1055613458*c.y - 0.0638541728*c.z;
  float s_ = c.x - 0.0894841775*c.y - 1.2914855480*c.z;
  float l = l_*l_*l_; float m = m_*m_*m_; float s = s_*s_*s_;
  return vec3( 4.0767416621*l - 3.3077115913*m + 0.2309699292*s,
              -1.2684380046*l + 2.6097574011*m - 0.3413193965*s,
              -0.0041960863*l - 0.7034186147*m + 1.7076147010*s);
}
vec3 lrgb2srgb(vec3 c){
  c = clamp(c, 0.0, 1.0);
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(c, vec3(1.0/2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}
vec3 oklab2srgb(vec3 c){ return lrgb2srgb(oklab2lrgb(c)); }
`;

export const bgVert = `varying vec2 vUv;
void main(){
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const bgFragSrc = `precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uMotion;
uniform float uFlow;
uniform float uHover;
uniform vec2  uRes;
uniform vec2  uPointer; // 0 to 1, origin bottom left
uniform vec3  uBg;
uniform vec3  uC1;
uniform vec3  uC2;
uniform vec3  uC3;
uniform vec3  uHot;
//#include common
float hash21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  float a = hash21(i), b = hash21(i+vec2(1.0,0.0)), c = hash21(i+vec2(0.0,1.0)), d = hash21(i+vec2(1.0,1.0));
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.5;
  for(int i=0;i<5;i++){ v += a*vnoise(p); p = p*2.03 + vec2(1.7,9.2); a *= 0.5; }
  return v;
}
void main(){
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.0;
  float t = uTime * 0.05 * uFlow;
  vec2 m = (uPointer - 0.5) * vec2(aspect, 1.0) * 2.0;
  vec2 q = vec2(fbm(p*0.85 + t), fbm(p*0.85 + vec2(5.2,1.3) - t));
  float f = fbm(p*0.95 + 2.05*q + m*0.18*uHover);

  vec3 lab = uBg;
  lab = mix(lab, uC1, smoothstep(0.16, 0.78, f) * 0.82);
  lab = mix(lab, uC3, smoothstep(0.2, 0.88, q.y) * 0.58);

  // Narrow iridescent bands across the field.
  float bands = 0.5 + 0.5 * sin(f * 9.0 + q.x * 3.2);
  float contour = smoothstep(0.52, 0.88, bands);
  lab = mix(lab, uC2, contour * 0.48);

  // Light rising from the lower sides, like luminous columns.
  float leftCol = exp(-pow((uv.x - 0.08) / 0.22, 2.0)) * smoothstep(1.0, 0.06, uv.y);
  float rightCol = exp(-pow((uv.x - 0.9) / 0.28, 2.0)) * smoothstep(1.0, 0.04, uv.y);
  float columns = leftCol + rightCol;
  lab = mix(lab, uC2, columns * 0.72);
  lab = mix(lab, uHot, columns * 0.3);

  float floorGlow = pow(smoothstep(0.32, 1.0, 1.0 - uv.y), 1.15) * smoothstep(0.18, 0.72, uv.x);
  lab = mix(lab, uHot, floorGlow * 0.36);
  lab = mix(lab, uC1, floorGlow * 0.3);

  float bump = exp(-dot(p - m, p - m) * 1.6) * uHover * uMotion;
  lab.x += bump * 0.07;

  // Keep the lower left calm so the headline stays readable.
  float textShade = (1.0 - smoothstep(0.0, 0.78, uv.x)) * (1.0 - smoothstep(0.02, 0.58, uv.y));
  lab.x *= mix(1.0, 0.58, textShade);
  lab.x *= mix(0.84, 1.0, 1.0 - dot(uv - 0.5, uv - 0.5) * 1.05);

  vec3 rgb = oklab2srgb(lab);
  float g = hash21(gl_FragCoord.xy + floor(uTime * 24.0) * uMotion) - 0.5;
  rgb += g * 0.02;
  gl_FragColor = vec4(rgb, 1.0);
}
`;

export const pointsVert = `uniform float uTime;
uniform float uMotion;
uniform float uFlow;
uniform float uLink;
uniform float uHover;
uniform vec2  uPointer; // world units at z = 0
uniform vec4  uPulse[4];
uniform float uPx;
attribute float aSeed;
varying float vGlow;
varying float vSeed;
vec3 drift(vec3 p, float t, float s){
  float a = t*0.12*uFlow + s*6.2831853;
  return p + vec3(sin(a + p.y*1.7), cos(a*1.3 + p.x*1.3), sin(a*0.7 + p.x*p.y)) * 0.06;
}
void main(){
  vec3 p = drift(position, uTime, aSeed);
  vec2 toP = uPointer - p.xy;
  float pull = exp(-dot(toP,toP) * 6.0) * uMotion * uHover;
  p.xy += toP * pull * 0.18;
  p.z  += pull * 0.25;
  float ring = 0.0;
  for(int i=0;i<4;i++){
    vec4 q = uPulse[i];
    float age = uTime - q.z;
    float d = length(p.xy - q.xy);
    ring += q.w * exp(-abs(d - age*0.9) * 14.0) * exp(-age*0.8) * step(0.0, age);
  }
  vGlow = clamp((pull*0.9 + ring) * uLink, 0.0, 1.5);
  vSeed = aSeed;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * (1.15 + vGlow*2.6) * (4.0 / max(0.5, -mv.z));
}
`;

const pointsFragSrc = `precision highp float;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uHot;
//#include common
varying float vGlow;
varying float vSeed;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  float disc = smoothstep(0.5, 0.12, r);
  float core = smoothstep(0.22, 0.0, r);
  vec3 lab = mix(uC1, uC2, vSeed);
  lab = mix(lab, uHot, clamp(vGlow, 0.0, 1.0));
  lab.x += core * 0.08;
  float a = disc * (0.42 + 0.58*clamp(vGlow,0.0,1.0));
  gl_FragColor = vec4(oklab2srgb(lab) * a, a);
}
`;

export const linksVert = `uniform float uTime;
uniform float uMotion;
uniform float uFlow;
uniform float uLink;
uniform float uHover;
uniform vec2  uPointer; // world units at z = 0
uniform vec4  uPulse[4];
attribute float aSeed;
varying float vGlow;
vec3 drift(vec3 p, float t, float s){
  float a = t*0.12*uFlow + s*6.2831853;
  return p + vec3(sin(a + p.y*1.7), cos(a*1.3 + p.x*1.3), sin(a*0.7 + p.x*p.y)) * 0.06;
}
void main(){
  vec3 p = drift(position, uTime, aSeed);
  vec2 toP = uPointer - p.xy;
  float pull = exp(-dot(toP,toP) * 6.0) * uMotion * uHover;
  p.xy += toP * pull * 0.18;
  p.z  += pull * 0.25;
  float ring = 0.0;
  for(int i=0;i<4;i++){
    vec4 q = uPulse[i];
    float age = uTime - q.z;
    float d = length(p.xy - q.xy);
    ring += q.w * exp(-abs(d - age*0.9) * 14.0) * exp(-age*0.8) * step(0.0, age);
  }
  vGlow = clamp((pull*0.8 + ring) * uLink, 0.0, 1.5);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const linksFragSrc = `precision highp float;
uniform vec3 uC1;
uniform vec3 uHot;
//#include common
varying float vGlow;
void main(){
  float g = clamp(vGlow, 0.0, 1.0);
  vec3 lab = mix(uC1, uHot, g);
  float a = 0.18 + 0.72*g;
  gl_FragColor = vec4(oklab2srgb(lab) * a, a);
}
`;

function withCommon(source: string) {
  return source.replace("//#include common\n", `${common}\n`);
}

export const bgFrag = withCommon(bgFragSrc);
export const pointsFrag = withCommon(pointsFragSrc);
export const linksFrag = withCommon(linksFragSrc);
