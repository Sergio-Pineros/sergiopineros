"use client";

import { useEffect, useRef } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SVGRenderer } from "three/examples/jsm/renderers/SVGRenderer.js";

const seconds = 17;
const v = (x:number,y:number,z:number) => new T.Vector3(x,y,z);
const mix = T.MathUtils.lerp;
function ease(time:number, start:number, end:number) {
  const t = T.MathUtils.clamp((time-start)/(end-start),0,1);
  return t*t*(3-2*t);
}
function kitchen() {
  const scene = new T.Scene();
  scene.background = new T.Color(0xe8e7d9);
  const group = (parent:T.Object3D) => { const g=new T.Group(); parent.add(g); return g; };
  const materials = new Map<string,T.MeshStandardMaterial>();
  function mesh(parent:T.Object3D, geometry:T.BufferGeometry, color:string, x:number,y:number,z:number) {
    let material=materials.get(color);
    if(!material) { material=new T.MeshStandardMaterial({color,roughness:.65}); materials.set(color,material); }
    const object=new T.Mesh(geometry,material); object.position.set(x,y,z); parent.add(object); return object;
  }
  function box(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:string,r=.025) {
    return mesh(p,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)),c,x,y,z);
  }
  function cylinder(p:T.Object3D,x:number,y:number,z:number,top:number,bottom:number,h:number,c:string,n=32) {
    return mesh(p,new T.CylinderGeometry(top,bottom,h,n),c,x,y,z);
  }
  function ball(p:T.Object3D,x:number,y:number,z:number,sx:number,sy:number,sz:number,c:string) {
    const b=mesh(p,new T.SphereGeometry(1,16,12),c,x,y,z); b.scale.set(sx,sy,sz);return b;
  }
  const cream="#f6f3e8", graphite="#2d3332", metal="#838b87", oak="#bc946d", green="#99ad91";
  scene.add(new T.HemisphereLight(0xfff5db,0xc1c8bd,2.1));
  const sun=new T.DirectionalLight(0xffedcc,2.6);sun.position.set(-3,7,4);scene.add(sun);
  const rim=new T.DirectionalLight(0xe3edff,1);rim.position.set(4,3,-2);scene.add(rim);
  box(scene,0,-.12,0,28,.22,26,"#d9c8af");
  for(let i=-5;i<=5;i++)box(scene,i*1.28,-.007,0,.012,.008,18,"#c1ae94",0);
  box(scene,0,2.5,-3.37,22,5,.14,"#d7dfcd");
  for(let i=-10;i<=10;i++)box(scene,i*.57,1.68,-3.285,.01,.94,.006,"#b9c5b0",0);
  for(let i=0;i<4;i++)box(scene,0,1.24+i*.3,-3.28,18,.012,.006,"#b9c5b0",0);
  // Base cabinets flank the working oven. Brass pulls pick up the warm light.
  const ovenX=1.1;
  for(const x of [-3.55,-2.45,-1.35,-.25,2.45,3.55]) {
    box(scene,x,.65,-2.74,1.09,1.3,1.24,green);
    box(scene,x,.64,-2.105,.99,1.15,.043,"#a9b99e");
    box(scene,x,.99,-2.05,.31,.032,.052,"#9b7448");
  }
  box(scene,0,1.34,-2.74,8.25,.12,1.43,"#eee7d5");
  box(scene,-1.6,2.75,-3.14,2.6,1.4,.16,cream);
  box(scene,-1.6,2.76,-3.04,2.39,1.19,.06,"#a9d7d9");
  box(scene,-1.6,2.75,-2.99,.065,1.21,.07,cream);
  box(scene,-1.6,2.68,-2.99,2.44,.055,.07,cream);
  box(scene,1.55,2.45,-3.02,2.4,.09,.49,oak);
  for(let i=0;i<3;i++) {
    const x=1.3+i*.29,h=.22+i*.045;
    cylinder(scene,x,2.5+h/2,-3,.105,.105,h,["#e4ceb1","#b46f4e","#eae3ca"][i]);
    cylinder(scene,x,2.51+h,-3,.115,.115,.044,oak);
  }
  cylinder(scene,-.63,1.56,-2.7,.16,.12,.32,"#b57455");
  for(let i=0;i<9;i++){const a=i*2.4;const leaf=ball(scene,-.63+Math.cos(a)*.12,1.83+(i%3)*.05,-2.7+Math.sin(a)*.11,.07,.16,.045,i%2?green:"#5e7955");leaf.rotation.z=Math.cos(a)*.7;}
  box(scene,-2.5,1.409,-2.65,.8,.022,.54,metal);
  box(scene,-2.5,1.426,-2.65,.69,.02,.43,graphite);
  box(scene,-2.5,1.58,-2.98,.045,.34,.045,metal);
  box(scene,-2.5,1.73,-2.9,.045,.04,.18,metal);
  // A dark cavity with actual depth lets the tray slide out past the open door.
  const front=-2.02;
  box(scene,ovenX,.74,-2.97,1.54,1.35,.12,graphite);
  for(const side of [-1,1])box(scene,ovenX+side*.726,.73,-2.51,.09,1.28,.96,graphite);
  box(scene,ovenX,.3,-2.5,1.51,.15,1.03,graphite);
  box(scene,ovenX,1.22,front,1.53,.19,.16,"#474b47");
  for(let i=0;i<2;i++)ball(scene,ovenX-.51+i*.17,1.22,front+.1,.054,.054,.035,metal);
  box(scene,ovenX+.38,1.22,front+.087,.24,.046,.015,"#d8e5a4");
  box(scene,ovenX,.66,-2.51,1.28,.035,.86,metal);
  const door=group(scene);door.position.set(ovenX,.38,front);
  box(door,0,.365,0,1.46,.73,.09,graphite);
  box(door,0,.345,.052,1.19,.46,.015,"#544a3a");
  box(door,0,.659,.115,1.15,.054,.076,metal);
  const pizza=group(scene);
  cylinder(pizza,0,0,0,.383,.36,.04,"#515653");
  cylinder(pizza,0,.043,0,.353,.34,.052,"#c68643",48);
  cylinder(pizza,0,.074,0,.313,.323,.023,"#bc462d",48);
  cylinder(pizza,0,.089,0,.302,.31,.015,"#f3bd57",48);
  for(let i=0;i<17;i++){
    const a=i*2.4,d=.258*Math.sqrt((i+.5)/17),x=Math.cos(a)*d,z=Math.sin(a)*d;
    cylinder(pizza,x,.105,z,.039,.04,.013,i%4===0?"#efdab1":"#a73d28",16);
    if(i%3===0){const leaf=ball(pizza,x+.032,.119,z,.017,.006,.038,"#547841");leaf.rotation.y=a;}
  }
  const robot=group(scene);
  const shadow=ball(scene,0,.003,0,.47,.009,.35,"#afa997");
  box(robot,0,.22,0,.78,.27,.66,cream,.085);
  box(robot,0,.135,0,.75,.11,.66,graphite,.048);
  const wheels:T.Object3D[]=[];
  for(const x of [-.36,.36])for(const z of [-.21,.21]){
    const w=cylinder(robot,x,.115,z,.113,.113,.1,graphite);w.rotation.z=Math.PI/2; wheels.push(w);
    ball(robot,x*1.13,.115,z,.02,.06,.06,metal);
  }
  box(robot,0,.77,0,.29,.97,.28,graphite,.04);
  box(robot,0,1.19,0,.72,.66,.44,graphite,.08);
  box(robot,0,1.48,0,.76,.23,.49,cream,.08);
  cylinder(robot,0,1.65,0,.115,.115,.18,graphite);
  const head=group(robot);head.position.y=1.91;
  box(head,0,0,0,.63,.45,.33,cream,.075);
  box(head,0,0,.173,.535,.321,.026,"#1c2827",.042);
  box(head,0,.226,.026,.65,.05,.44,cream);
  for(const x of [-.115,.115])box(head,x,0,.197,.058,.14,.014,"#c5f58f",.022);
  for(const x of [-.325,.325])ball(head,x,0,0,.029,.1,.1,graphite);
  const arms=[-1,1].map(side=>{
    const shoulder=v(side*.395,1.43,0);
    ball(robot,shoulder.x,shoulder.y,0,.105,.105,.105,graphite);
    const elbow=ball(robot,0,0,0,.082,.082,.082,metal);
    const upper=box(robot,0,0,0,.126,1,.139,cream);
    const lower=box(robot,0,0,0,.1,1,.114,graphite);
    const claw=group(robot);
    box(claw,0,0,0,.15,.09,.12,graphite);
    for(const x of [-.056,.056])box(claw,x,0,.078,.035,.045,.13,metal);
    return {side,shoulder,elbow,upper,lower,claw};
  });
  const up=v(0,1,0);
  function link(bone:T.Object3D,a:T.Vector3,b:T.Vector3){
    const direction=b.clone().sub(a);
    bone.position.copy(a).lerp(b,.5); bone.scale.y=direction.length();
    bone.quaternion.setFromUnitVectors(up,direction.normalize());
  }
  // All tracks use the same clock, including gripper contact and the camera cut-in.
  function frame(t:number,camera:T.PerspectiveCamera,aspect:number){
    const walk=ease(t,2.4,6.3),back=ease(t,11.4,15.6),turn=ease(t,1.5,2.9),returnTurn=ease(t,10,11.7);
    robot.position.set(mix(-.55,ovenX,walk)-1.25*back,0,mix(2.42,-1.09,walk)+3.45*back);
    robot.rotation.y=(Math.PI-.37)*turn+.37*ease(t,5.2,6.3)-Math.PI*returnTurn;
    shadow.position.x=robot.position.x;shadow.position.z=robot.position.z;
    wheels.forEach(w=>w.rotation.x=(walk+back)*31);
    head.rotation.z=.055*Math.sin(t*1.8)*(1-back);
    head.rotation.x=.15*(ease(t,6,7)-ease(t,10,11));
    door.rotation.x=1.47*ease(t,6.85,8.25);
    const collect=ease(t,8.65,9.95),offer=ease(t,15,16.75);
    const carry=v(0,1.05+.17*offer,.61+.32*offer);
    robot.updateMatrixWorld(true);
    const carried=robot.localToWorld(carry.clone());
    pizza.position.copy(v(ovenX,.70,-2.48)).lerp(carried,collect);
    pizza.rotation.x=.24*offer;
    for(const arm of arms){
      const {side,shoulder,elbow,upper,lower,claw}=arm;
      const rest=v(side*.45,.88,.095);
      const reach=ease(t,6,6.85)-ease(t,8,8.6);
      if(side===-1){
        const handle=door.localToWorld(v(.31,.66,.12));
        rest.lerp(robot.worldToLocal(handle),reach);
      }
      const grip=ease(t,8.05,8.68);
      const edge=pizza.localToWorld(v(side*-.32,.015,0));
      // From the pickup onward the hands stay on the near edges of the tray.
      const local=robot.worldToLocal(edge);
      local.x=side*Math.abs(local.x);
      rest.lerp(local,grip);
      const bend=shoulder.clone().lerp(rest,.48);bend.x+=side*.095;bend.y-=.10;bend.z-=.09;
      elbow.position.copy(bend);claw.position.copy(rest);link(upper,shoulder,bend);link(lower,bend,rest);
    }
    const zoom=ease(t,0,2.45),follow=ease(t,3.1,6.5),near=ease(t,12.7,16.75);
    const pos=v(-.55,1.98,3.29).lerp(v(2.7,2.55,5.8),zoom)
      .lerp(v(3.55,2.04,.95),follow).lerp(v(-.03,1.86,4.15),near);
    const target=v(-.55,1.9,2.42).lerp(v(.05,1.18,.55),zoom)
      .lerp(v(ovenX,.99,-1.85),follow).lerp(pizza.position.clone().add(v(0,.14,0)),near);
    camera.position.copy(pos);
    if(aspect<1.1)camera.position.sub(target).multiplyScalar(1+(1.1-aspect)*.72).add(target);
    camera.lookAt(target);
  }
  return {scene,frame};
}

export default function Dinner({onComplete}:{onComplete:()=>void}) {
  const host=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=host.current;
    if(!el)return;
    const {scene,frame}=kitchen();
    let renderer:T.WebGLRenderer|SVGRenderer;
    try {
      renderer=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
    } catch {
      renderer=new SVGRenderer();
      renderer.setQuality("low");
    }
    el.appendChild(renderer.domElement);
    const camera=new T.PerspectiveCamera(38,1,.035,80);
    let elapsed=window.matchMedia("(prefers-reduced-motion: reduce)").matches?seconds:0;
    let id=0,previous=performance.now();
    function draw(){frame(elapsed,camera,camera.aspect);renderer.render(scene,camera);}
    function resize(){const w=el!.clientWidth,h=el!.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);draw();}
    function animate(now:number){
      if(!document.hidden)elapsed=Math.min(seconds,elapsed+(now-previous)/1000);
      previous=now;draw();
      if(elapsed<seconds)id=requestAnimationFrame(animate);else onComplete();
    }
    resize();const observer=new ResizeObserver(resize);observer.observe(el);id=requestAnimationFrame(animate);
    return ()=>{
      cancelAnimationFrame(id);observer.disconnect();renderer.domElement.remove();
      scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});
      const mats=new Set<T.Material>();scene.traverse(o=>{if(o instanceof T.Mesh)mats.add(o.material);});mats.forEach(m=>m.dispose());
      if(renderer instanceof T.WebGLRenderer){renderer.dispose();renderer.forceContextLoss();}
    };
  },[onComplete]);
  return <div className="nori-dinner" ref={host} role="img" aria-label="Nori rolls into the kitchen, opens the oven and brings a pizza to you."/>;
}
