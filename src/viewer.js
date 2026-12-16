import {D,W,L,H,E,R,F,B,A,X,Z,S,rise,tread,stair,palette,layers,parts,lamps,random,add,sub,mul,cross,unit,dot,stations,door} from './model.js';
import {drawing} from './drawings.js';
import {createRenderers} from './renderer.js';
export function boot(loadThree){
const {webgl,software}=createRenderers({get night(){return night},get show(){return show}});

// Orbit and walk cameras share one coordinate system.
const $=id=>document.getElementById(id);
const modes=[
 ['Orbit','Exterior study',[12,11,11],[0,2.45,-6],45,[]],
 ['Street','Front elevation',[0,1.6,9],[0,2.8,0],47,[]],
 ['Frame','Steel structure',[-15,10,9],[0,2.6,-6.6],40,[1,2,3,4,5,6]],
 ['Cutaway','Mezzanines & gallery',[-11,16,6],[0,1.4,-6.6],51,[1,4,5]],
 ['Ground','Ground floor',[-1.2,1.58,-4.3],[.6,2.35,-12],76,[]],
 ['Upper','Rear mezzanine',[-1.35,H+1.5,-L+1.8],[0,2.65,-3],68,[]],
 ['Walk','Entrance walk',[door+D.gate*.7,1.6,1.5],[door+D.gate*.7,1.6,-2],71,[]]
];
const sheets=['Ground','Upper','Elevation','Section'];
let matchFront=false;
let mode=0,plan=-1,night=false,show=[],eye,target,fov,renderer,pending=false;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const surface=$('viewport');
// Time, X, depth into the lot, continuous heading and pitch in degrees.
// Keep the camera right of the gate leaf and pass the central column on the left.
const entrance=door+D.gate*.68, galleryX=S+A*.48;
const {lowerX,upperX,foot,turn,level}=stair;
// A continuous eye height follows each flight. The landing stays level as
// the camera crosses from the short flight to the gallery-side return.
function stairHeight(x,depth){
  if(depth>=turn)return level;
  if(x<stair.divider)return level*clamp((depth-foot)/(turn-foot),0,1);
  return level+(H-level)*clamp((turn-depth)/(turn-stair.top),0,1);
}
const route=[
  [0, entrance,-3.6, -9, 14],
  [2, entrance,-1.4, 0, 1],
  [4, entrance, .95, -9,-3],
  [6, .45, F-1.1, -35,-1],
  [8,-.92, F-.18, -6, 5],
  [10,-1.4,foot+.22, 28,12],
  [11.7,-1.36,foot+.32, 76,2],
  [13,-.65,F+.68, 60,-8],
  [14.4,lowerX,foot-.64, 6,-12],
  [15.2,lowerX,foot,0,-8],
  [16.7,lowerX,turn,6,-16],
  [17.4,lowerX,turn+.54,36,-19],
  [18.2,(lowerX+upperX)/2,turn+.78,90,-16],
  [19,upperX,turn+.54,146,2],
  [19.8,upperX,turn,180,13],
  [22.6,upperX,stair.top,180,-3],
  [23.4,upperX,F,180,-7],
  [24,upperX,F-.65,199,-3],
  [26,upperX,F-1.34,265,2],
  [28,galleryX,F-.95,322,-9],
  [30,galleryX,F+.55,352,-4],
  [33,galleryX,(F+Z)/2,330,-16],
  [35,galleryX,Z-1.33,351,-4],
  [37,galleryX,Z+.74,312, 1],
  [39,1.12,Z+B*.52,259,-3],
  [41,-.57,Z+B*.53,209,-12],
  [43,-1.35,Z+B*.40,171,-11],
  [45,-1.35,Z+B*.40,171, 5]
];
const stops=[[0,'Street entrance'],[3.4,'Through the gate'],[7.8,'Double-height space'],
  [12,'Lower stairs'],[16.7,'Stair landing'],[19.4,'Upper stairs'],[22.6,'Front mezzanine'],[29,'Side gallery'],[37,'Rear mezzanine']];
const duration=route.at(-1)[0], radians=Math.PI/180;
// Monotone cubic interpolation keeps corners within the clear width of the
// stairs and gallery. The heading is continuous through each camera turn.
function routeAt(time){
  const i=clamp(route.findIndex(row=>row[0]>=time)-1,0,route.length-2);
  const a=route[i],b=route[i+1],span=b[0]-a[0],u=(time-a[0])/span;
  function tangent(j,k){
    if(!j||j===route.length-1)return 0;
    const l=route[j-1],c=route[j],r=route[j+1];
    const before=(c[k]-l[k])/(c[0]-l[0]),after=(r[k]-c[k])/(r[0]-c[0]);
    return before*after<=0?0:2*before*after/(before+after);
  }
  const [x,depth,yaw,pitch]=[1,2,3,4].map(k=>
    a[k]+(b[k]-a[k])*u*u*(3-2*u)+span*u*(1-u)*((1-u)*tangent(i,k)-u*tangent(i+1,k)));
  const floor=time<14.4?0:time>=22.6?H:stairHeight(x,depth);
  return {eye:[x,1.6+floor,-depth],yaw:yaw*radians,pitch:pitch*radians};
}
const seek=$('seek'),play=$('play'),tourButton=$('tour');
let touring=false,playing=false,elapsed=0,previous=0,frame=0,returnMode=0;
let pan=0,tilt=0;
seek.max=duration;
function tourPose(){
  const pose=routeAt(elapsed),yaw=pose.yaw+pan,pitch=clamp(pose.pitch+tilt,-1.53,1.53);
  eye=pose.eye;
  target=add(eye,[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]);
  seek.value=elapsed;
  const clock=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
  $('time').textContent=clock(elapsed)+' / '+clock(duration);
  $('caption').textContent=stops.findLast(([t])=>elapsed>=t)[1];
  invalidate();
}
function tourTick(now){
  if(!playing)return;
  // A background tab or a slow first WebGL frame should not skip a room.
  const dt=clamp((now-previous)/1000,0,.2);
  previous=now;
  elapsed=Math.min(duration,elapsed+dt*Number($('speed').value));
  pan*=Math.exp(-dt*3);tilt*=Math.exp(-dt*3);
  tourPose();
  if(elapsed>=duration)setPlaying(false);
  else frame=requestAnimationFrame(tourTick);
}
function setPlaying(on){
  cancelAnimationFrame(frame);
  playing=on;
  if(on){
    if(elapsed>=duration){elapsed=pan=tilt=0;tourPose()}
    previous=performance.now();frame=requestAnimationFrame(tourTick);
  }
  play.textContent=on?'Pause':elapsed>=duration?'Replay':'Resume';
  $('tip').textContent=on?'Drag to pause and look around':'Drag to look · WASD to walk';
}
function stopTour(){
  if(!touring)return;
  setPlaying(false);touring=false;
}
function walkHere(){
  stopTour();sync();
  $('caption').textContent='Free walk';
}
function startTour(){
  returnMode=mode;
  select(6);
  if(localPhoto)$('clear').click();
  touring=true;elapsed=pan=tilt=0;
  sync();tourPose();setPlaying(true);
}
button('tour',startTour);
button('play',()=>setPlaying(!playing));
button('takeover',walkHere);
button('exitTour',()=>select(returnMode));
seek.oninput=()=>{
  elapsed=Number(seek.value);pan=tilt=0;
  setPlaying(false);tourPose();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)setPlaying(false)});

// The construction study shares the orbit controls and a fixed camera position
// across all stages, so the same detail can be compared at different times.
const buildButton=$('construction'),progress=$('progress');
const milestones=['Footings','Steel columns & beams','Roof frame','Brickwork & scaffolding',
  'Mezzanines','Roof & staircase','SubtleFoundry'];
const finalStep=60;
let building=false,buildStep=30,buildTimer=null;
function displayStep(value){
  buildStep=clamp(value,0,finalStep);
  progress.value=buildStep;
  const milestone=Math.floor(buildStep/10);
  const label=milestones[milestone];
  $('counter').textContent='Construction · 0'+(milestone+1)+' / 07';
  $('caption').textContent=label;
  progress.setAttribute('aria-valuetext',label+' · '+Math.round(buildStep/finalStep*100)+'%');
  $('backStage').disabled=buildStep===0;
  $('nextStage').disabled=buildStep===finalStep;
  $('buildPlay').textContent=buildTimer?'Pause':buildStep===finalStep?'Replay':'Play';
  invalidate();
}
function pauseBuild(){
  clearInterval(buildTimer);buildTimer=null;
  if(building)displayStep(buildStep);
}
function stopBuild(){
  pauseBuild();building=false;
}
function openBuild(){
  if(localPhoto)$('clear').click();
  select(0);
  building=true;
  eye=[10,10,12];target=[0,.88,-L*.43];fov=46;
  sync();
}
button('construction',()=>building?select(0):openBuild());
button('buildPlay',()=>{
  if(buildTimer){pauseBuild();return}
  if(buildStep===finalStep)displayStep(0);
  buildTimer=setInterval(()=>{
    displayStep(buildStep+1);
    if(buildStep===finalStep)pauseBuild();
  },350);
  displayStep(buildStep);
});
button('backStage',()=>{pauseBuild();displayStep(10*Math.floor((buildStep-1)/10))});
button('nextStage',()=>{pauseBuild();displayStep(10*Math.ceil((buildStep+1)/10))});
progress.oninput=()=>{
  const value=Number(progress.value);
  pauseBuild();displayStep(value);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&building)pauseBuild()});

function render(){
  pending=false;
  if(!renderer||plan>=0)return;
  const w=Math.max(1,surface.clientWidth),h=Math.max(1,surface.clientHeight);
  const portrait=mode<4?Math.max(1,(mode===1?1.15:1.12)*h/w):1;
  const pos=add(target,mul(sub(eye,target),portrait));
  const fit=matchFront?Math.atan(Math.tan(fov*Math.PI/360)*h/Math.min(h,w/0.5625))*360/Math.PI:fov;
  renderer.draw({eye:matchFront?eye:pos,target,fov:fit,w,h,step:building?buildStep:finalStep});
}
function invalidate(){if(!pending){pending=true;requestAnimationFrame(render)}}
function button(id,fn){$(id).onclick=fn}
function panelsOff(){$('menu').hidden=$('list').hidden=true}
function sync(){
  const sheet=plan>=0;
  $('sheet').hidden=!sheet;surface.hidden=sheet;
  $('zoom').hidden=sheet;$('pad').hidden=mode!==6||sheet||touring;
  tourButton.hidden=buildButton.hidden=touring||sheet;
  $('constructionBar').hidden=!building;
  document.body.classList.toggle('building',building);
  buildButton.setAttribute('aria-pressed',String(building));
  document.body.classList.toggle('inside',mode>=4&&!sheet);
  $('transport').hidden=!touring;
  $('nav').hidden=touring;
  $('strip').classList.toggle('inside',mode>=4&&!sheet);
  $('layers').disabled=sheet;
  $('plans').textContent=sheet?'Return to model':'Drawings';
  $('counter').textContent=(sheet?'Drawing 0'+(plan+1)+' / 04':'View 0'+(mode+1)+' / 07');
  $('caption').textContent=sheet?sheets[plan]+' · Estimated metres':modes[mode][1];
  $('tip').textContent=sheet?'Schematic geometry':mode===6?'Drag to look · WASD or arrows to move':mode>=4?'Drag to look · Scroll to zoom':'Drag to orbit · Scroll to zoom';
  if(building){
    displayStep(buildStep);
    $('tip').textContent='Drag to orbit · Slide to change stage';
  }
  if(touring)$('counter').textContent='Interior walkthrough';
  const nav=$('nav');nav.replaceChildren();
  const tabs=sheet?[...sheets,'3D']:modes.map(m=>m[0]);
  tabs.forEach((s,i)=>{
    const b=document.createElement('button');b.textContent=s;b.setAttribute('aria-pressed',String(!building&&i===(sheet?plan:mode)));
    b.onclick=()=>sheet&&i<4?openPlan(i):select(sheet?mode:i);nav.append(b);
  });
  nav.append(tourButton,buildButton);
  $('list').innerHTML='<small>Visible elements</small>';
  layers.forEach((s,i)=>{
    const row=document.createElement('label');row.className='row';row.textContent=s;
    const input=document.createElement('input');input.type='checkbox';input.checked=show[i];
    input.onchange=()=>{show[i]=input.checked;invalidate()};row.append(input);$('list').append(row);
  });
  invalidate();
}
function openPlan(i){
  stopBuild();stopTour();down.clear();panelsOff();plan=i;$('sheet').innerHTML=drawing(i);sync();
}
function select(i){
  stopBuild();stopTour();down.clear();matchFront=false;panelsOff();plan=-1;mode=i;
  const a=modes[i];eye=a[2].slice();target=a[3].slice();fov=a[4];
  show=layers.map((_,j)=>j!==8&&!a[5].includes(j));sync();
}
button('light',()=>{
  night=!night;document.body.classList.toggle('night',night);$('light').textContent=night?'Daylight':'Evening';invalidate();
});
button('plans',()=>plan<0?openPlan(0):select(mode));
button('layers',()=>{$('menu').hidden=true;$('list').hidden=!$('list').hidden});
button('tools',()=>{$('list').hidden=true;$('menu').hidden=!$('menu').hidden});
$('info').textContent='Estimated footprint '+W+' × '+L+' m. Deck '+H+' m. Ridge '+R+' m. Each view resets layer visibility.';
button('load',()=>$('file').click());
let localPhoto='';
button('clear',()=>{URL.revokeObjectURL(localPhoto);$('photo').hidden=$('blend').hidden=true;$('file').value='';localPhoto=''});
$('file').onchange=()=>{
  const f=$('file').files[0];if(!f)return;
  if(touring||plan>=0)select(mode);
  if(/^(front|20261019_172934)\.jpg$/i.test(f.name)){
    select(1);matchFront=true;eye=[0,1.6,10];target=[0,2.44,0];fov=67;
    if(!night)$('light').click();
    $('menu').hidden=false;
  }
  URL.revokeObjectURL(localPhoto);localPhoto=URL.createObjectURL(f);
  $('photo').src=localPhoto;$('photo').hidden=$('blend').hidden=false;
};
$('alpha').oninput=()=>{$('photo').style.opacity=Number($('alpha').value)/100};
function zoom(n){
  if(mode>=4)fov=clamp(fov*n,25,104);
  else{
    const d=sub(eye,target);
    eye=add(target,mul(unit(d),clamp(Math.hypot(...d)*n,.7,52)));
  }
  invalidate();
}
button('plus',()=>zoom(.84));button('minus',()=>zoom(1.19));button('reset',()=>{if(touring){pan=tilt=0;fov=modes[6][4];tourPose()}else if(building)openBuild();else select(mode)});
const pointers=new Map();
function distance(){
  const [a,b]=Array.from(pointers.values());return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
}
surface.onpointerdown=e=>{
  panelsOff();surface.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);
};
surface.onlostpointercapture=surface.onpointercancel=surface.onpointerup=e=>{pointers.delete(e.pointerId)};
surface.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  const old=pointers.get(e.pointerId),before=pointers.size===2?distance():0;
  pointers.set(e.pointerId,e);
  if(before){zoom(before/distance());return}
  const orbit=mode<4,v=orbit?sub(eye,target):sub(target,eye);
  const dx=e.x-old.x,dy=e.y-old.y;
  if(touring){
    if(playing)setPlaying(false);
    pan+=dx*.006;
    const pitch=routeAt(elapsed).pitch;
    tilt=clamp(tilt-dy*.006,-1.53-pitch,1.53-pitch);
    tourPose();return;
  }
  if(mode!==6&&(e.shiftKey||e.buttons===2)){
    const right=unit(cross(unit(sub(target,eye)),[0,1,0]));
    const shift=mul(add(mul(right,-dx),[0,dy,0]),Math.hypot(...v)*.0014);
    eye=add(eye,shift);target=add(target,shift);invalidate();return;
  }
  const a=Math.atan2(v[0],v[2])-dx*.006;
  const b=clamp(Math.asin(v[1]/Math.hypot(...v))+dy*(orbit?.006:-.006),-1.53,1.53);
  const d=mul([Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)],Math.hypot(...v));
  if(orbit)eye=add(target,d);else target=add(eye,d);
  invalidate();
};
surface.oncontextmenu=e=>e.preventDefault();
surface.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-150,150)*.0013))};
function move(key,step){
  if(mode!==6||plan>=0)return;
  let v=sub(target,eye),f=unit([v[0],0,v[2]]),r=cross(f,[0,1,0]);
  let delta=mul(({w:f,s:mul(f,-1),a:mul(r,-1),d:r})[key],step);
  const [x,,z]=add(eye,delta),a=-z;
  const upper=eye[1]>H+1.48;
  if(Math.abs(x)>X-.21||a>L-.27||a< -3.8)return;
  if(a>-.42&&a<.85&&(x<door+.4||x>door+D.gate-.1))return;
  let y=upper?H+1.6:1.6;
  if(a>F&&a<Z&&x<S){
    const onLanding=a>=turn&&a<=stair.back&&x>=stair.left&&x<=stair.right;
    const onLower=a>=foot&&a<turn&&Math.abs(x-lowerX)<D.lowerWidth/2;
    const onUpper=a<turn&&Math.abs(x-upperX)<D.upperWidth/2;
    if(onLower||onUpper||onLanding){
      if(a<turn+.10&&Math.abs(x-(stair.divider-.03))<.10)return;
      y=1.6+stairHeight(x,a);
    }else if(upper)return;
  }
  if(Math.abs(y-eye[1])>.33)return;
  eye=[x,y,z];target=add(eye,v);invalidate();
}
const down=new Set();
let stamp=0;
function tick(now){
  if(!down.size)return;
  const ds=clamp((now-stamp)*.002,0,.18);stamp=now;
  for(const key of down)move(key,ds);
  requestAnimationFrame(tick);
}
function press(k){
  if(touring)walkHere();
  if(!down.size){stamp=performance.now();requestAnimationFrame(tick)}
  if(!down.has(k))move(k,.07);down.add(k);
}
function keyOf(e){return ({ArrowUp:'w',ArrowDown:'s',ArrowRight:'d',ArrowLeft:'a'})[e.key]||e.key.toLowerCase()}
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(touring&&$('menu').hidden&&$('list').hidden)select(returnMode);
    else if(building&&$('menu').hidden&&$('list').hidden)select(0);
    else panelsOff();
    return;
  }
  if(e.target.matches('input,select')&&e.key.startsWith('Arrow'))return;
  if(touring&&e.code==='Space'&&!e.target.matches('button')){
    e.preventDefault();if(!e.repeat)setPlaying(!playing);return;
  }
  const k=keyOf(e);
  if(mode===6&&plan<0&&['w','a','s','d'].includes(k)){e.preventDefault();press(k)}
});
window.addEventListener('keyup',e=>down.delete(keyOf(e)));
window.addEventListener('blur',()=>down.clear());
document.querySelectorAll('[data-k]').forEach(b=>{
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.k)};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>down.delete(b.dataset.k);
});
window.addEventListener('resize',invalidate);
function mount(view,label){
  renderer=view;surface.replaceChildren(view.canvas);$('engine').textContent=label;render();
}
select(0);
mount(software(),'Software preview · loading Three.js');
async function start(){
  try{
    const T=await loadThree();
    const view=webgl(T);mount(view,'Three.js · WebGL 2');
    view.canvas.addEventListener('webglcontextlost',()=>mount(software(),'Software preview · context lost'));
  }catch(err){
    console.warn('Three.js unavailable',err);
    mount(software(),'Software preview · WebGL or module unavailable');
  }
}
start();
const params=new URLSearchParams(location.search);
if(params.get('construction')==='1')openBuild();
else if(params.get('tour')==='1')startTour();
else if(params.get('view')==='stairs'){
  select(4);
  eye=[-1.23,1.49,-stair.back-1.96];
  target=[stair.divider,1.34,-turn];
  fov=clamp(75*Math.max(1,surface.clientHeight/surface.clientWidth)**.55,75,104);
  $('caption').textContent='Staircase';
}

}
