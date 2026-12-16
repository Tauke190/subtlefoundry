import {D} from './dimensions';
const {width:W,depth:L,deck:H,eave:E,ridge:R,front:F,rear:B,walk:A}=D;
const X=W/2, Z=L-B, S=X-A, rise=H/(D.lowerRises+D.upperRises), tread=D.tread;
// Depth increases away from the street. The short flight goes into the lot,
// and the upper flight returns along the gallery side of the same opening.
const top=F+D.topLanding, turnDepth=top+(D.upperRises-1)*tread;
const right=S-.10, divider=right-D.upperWidth, left=divider-.06-D.lowerWidth;
const stair={
  left,right,divider,top,turn:turnDepth,back:turnDepth+D.landingDepth,
  foot:turnDepth-(D.lowerRises-1)*tread, level:D.lowerRises*rise,
  lowerX:left+D.lowerWidth/2, upperX:right-D.upperWidth/2
};
const palette={
  oxide:0x86372b, red:0xa34936, dark:0x463635, seam:0x655e52, wire:0x665747,
  tin:0xbabbb6, zinc:0xe0ded5, milk:0xc3d1ce, glass:0x637479,
  stone:0xae9783, slab:0xb8aea0, lime:0xd5cfc1, brick:0xad644a, 
  wood:0x906044, ply:0xc39364, gravel:0xa99e8d, bulb:0xfff2d2, context:0xe5dfd3
};
const layers=['Frame','Masonry','Decks','Stairs','Facade','Roof','Interior','Site','Neighbours'];
const parts=[], lamps=[];
// Construction runs from 0 to 60. Temporary work disappears at its end step.
let group=0,seed=23,from=0,until=Infinity;
function stage(start,end=Infinity){from=start;until=end}
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]),
 mul=(a,k)=>a.map(v=>v*k), cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],
 unit=a=>mul(a,1/(Math.hypot(...a)||1)), dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function face(m,p,t=1){
  const n=unit(cross(sub(p[1],p[0]),sub(p[2],p[0])));
  parts.push({g:group,m,p,n,t,from,until});
}
// Counterclockwise faces viewed from outside.
function solid(m,p,v,t=1){
  const q=p.map(a=>add(a,v));
  face(m,p.slice().reverse(),t);face(m,q,t);
  p.forEach((a,i)=>{let j=(i+1)%p.length;face(m,[a,p[j],q[j],q[i]],t)});
}
function box(m,x,y,z,w,h,d,t=1){
  const l=x-w/2,r=x+w/2,b=y-h/2,u=y+h/2,k=z-d/2;
  solid(m,[[l,b,k],[r,b,k],[r,u,k],[l,u,k]],[0,0,d],t);
}
function beam(m,a,b,w,h=w){
  const v=sub(b,a),s=mul(unit(cross(v,Math.abs(v[1])>.98*Math.hypot(...v)?[0,0,1]:[0,1,0])),w/2);
  const u=mul(unit(cross(v,s)),h/2);
  solid(m,[sub(sub(a,s),u),sub(add(a,s),u),add(add(a,s),u),add(sub(a,s),u)],v);
}
function deck(x,a,b,w){
  stage(b===L?38:a===0?39:40);
  box('slab',x,H-.07,-(a+b)/2,w,.14,b-a);
  for(let i=0;i<=Math.ceil((b-a)/.5);i++){
    const z=-a-.05-(b-a-.1)*i/Math.ceil((b-a)/.5);
    stage(30+Math.floor(6*(-z)/L));
    box('oxide',x,H-.207,z,w,.134,.056);
    box('red',x,H-.271,z,w,.014,.09);
  }
}
function stone(x,y,z,w,h,d){
  const t=.68+random()*.54, ring=[];
  for(let j=0;j<6;j++){
    let a=(j+random()*.7)*Math.PI/3;
    ring.push([x+Math.cos(a)*w*(.4+random()*.2),y+Math.sin(a)*h*(.45+random()*.17),z+random()*.04]);
  }
  for(let j=0;j<6;j++){
    let a=ring[j],b=ring[(j+1)%6];
    face('stone',[a,b,[x+w*.11,y+h*.08,z+d/2]],t);
    face('stone',[b,a,[x-w*.1,y,z-d/2]],t*.84);
  }
}
function lamp(x,y,z){
  lamps.push([x,y,z]);box('dark',x,y+.12,z,.05,.16,.05);
  box('bulb',x,y,z,.115,.125,.115);
}
// Exposed primary frame and purlins. Increasing depth runs away from the street.
const stations=[0,F,(F+Z)/2,Z,L];
for(const side of [-1,1]){
  const x=side*(X-.07);
  for(const a of stations){
    stage(1+stations.indexOf(a));
    box('oxide',x,E/2,-a,.115,E,.115);
    box('dark',x,.04,-a,.235,.08,.23);
  }
  stage(10);
  for(const y of [H-.15,E-.07])box('oxide',x,y,-L/2,.115,.17,L);
  for(let i=side===1?0:1;i<4;i++){
    stage(20);
    const f=i/4;
    box('oxide',side*X*f,R-(R-E)*f-.035,-L/2,.06,.085,L+.68);
  }
  for(let i=0;i<=D.bays;i++){
    stage(11+Math.round(8*i/D.bays));
    const z=-L*i/D.bays;
    beam('oxide',[0,R-.11,z],[side*(X+.13),E-.16,z],.068,.105);
  }
}
for(const a of [0,F,Z,L]){
  stage(6+[0,F,Z,L].indexOf(a));
  box('oxide',0,H-.16,-a,W,.21,.12);
  box('red',0,H-.26,-a,W,.022,.155);
  box('oxide',0,(H-.2)/2,-a,.102,H-.2,.102);
}
stage(11);
for(const a of [0,L]){
  box('oxide',0,(R+H)/2,-a,.074,R-H,.075);
  for(const y of [H+.055,H+.83,E-.05])box('oxide',0,y,-a,W,.06,.065);
}
stage(10);
box('oxide',S,H-.14,-(F+Z)/2,.085,.18,Z-F);
for(const a of [F,stair.back,Z])box('oxide',S,H/2,-a,.084,H,.084);
group=1;
for(const s of [-1,1]){
  // Staggered brick courses in the unfinished bays, replaced by the full wall.
  for(let bay=0;bay<stations.length-1;bay++){
    const a=stations[bay],b=stations[bay+1];
    const courses=(s>0?[7,10,13,15]:[12,16,18,20])[bay];
    for(let row=0;row<courses;row++){
      stage(21+Math.floor(row/2),36);
      box('brick',s*(X-.045),.09*(row+.5),-(a+b)/2,.115,.09,b-a);
    }
    const top=H-.29;
    for(let j=0;j<5;j++){
      const height=(top-.09*courses)/5;
      stage(31+j,36);
      box('brick',s*(X-.045),.09*courses+(j+.5)*height,-(a+b)/2,.115,height,b-a);
    }
  }
  stage(36);
  box('brick',s*(X-.045),(H-.29)/2,-L/2,.115,H-.29,L);
  stage(41);
  box('lime',s*(X-.01),(H-.29+E)/2,-L/2,.09,E-H+.29,L);
  stage(0);
  box('slab',s*(X-.11),.1,-L/2,.16,.2,L);
}
// The short brick return under the gallery backs the upper stringer.
stage(36);
box('brick',S+.066,(H-.29)/2,-(F+turnDepth)/2,.11,H-.29,turnDepth-F);
box('brick',(S+X)/2,(H-.29)/2,-turnDepth,A,H-.29,.11);
stage(28);
box('brick',0,(H-.26)/2,-L,W,H-.26,.14);
stage(41);
box('lime',0,(E+H)/2,-L,W,E-H,.1);
group=2;
deck(0,0,F,W);deck(0,Z,L,W);deck((S+X)/2,F,Z,A);
// Rail across the end of the void and along the side gallery.
function rail(x,z,u,v){
  const bays=Math.ceil(Math.hypot(u-x,v-z)/1.25);
  for(let j=0;j<=bays;j++)box('oxide',x+(u-x)*j/bays,H+.48,z+(v-z)*j/bays,.034,.96,.034);
  for(let dy of [.48,.96])beam('oxide',[x,H+dy,z],[u,H+dy,v],.034);
}
stage(48);
rail(-X,-F,divider,-F);rail(S,-F,S,-Z);rail(-X,-Z,S,-Z);

group=3;
// Stairs.jpg shows the open steel frame. The September 13 overhead view
// shows the full landing deck and the two flights side by side.
function stairAssembly(){
  const {turn,back,foot,level,lowerX,upperX}=stair;
  const span=right-left,mid=(left+right)/2;
  const post=(x,d,y0,y1)=>box('red',x,(y0+y1)/2,-d,.042,y1-y0,.042);
  const tube=(x,d,y,u,e,v)=>beam('red',[x,y,-d],[u,v,-e],.04);
  function frame(x0,x1,d0,d1,y){
    const depth=d1-d0,width=x1-x0;
    for(const d of [d0+.023,d1-.023])box('oxide',(x0+x1)/2,y-.07,-d,width,.066,.046);
    const bays=Math.ceil(width/.42);
    for(let i=0;i<=bays;i++){
      box('oxide',x0+.023+(width-.046)*i/bays,y-.07,-(d0+d1)/2,.046,.066,depth-.046);
    }
  }
  stage(45);
  frame(left,right,turn,back,level);
  frame(divider,right,F,top,H);
  for(const x of [left+.021,right-.021]){
    for(const d of [turn+.021,back-.021])post(x,d,0,level);
    tube(x,turn,.025,x,back,.025);
  }
  for(const d of [turn,back])tube(left,d,.025,right,d,.025);
  for(const x of [divider,right])post(x,top,0,H);
  // Each open tread is housed between two deep timber side boards.
  function flight(x,width,d0,d1,base,count){
    const end=base+rise*count;
    // A horizontal seat rests on the floor or the steel landing rim.
    const dir=Math.sign(d1-d0);
    const seat=base===0?0:.075;
    const profile=[[base,d0-dir*seat],[base,d0+dir*.09],
      [end-.235,d1],[end+.035,d1],[base+.25,d0-dir*seat]];
    for(const side of [-1,1]){
      const edge=x+side*(width/2-.025);
      const outline=profile.map(([y,d])=>[edge-.025,y,-d]);
      if(d1<d0)outline.reverse();
      solid('wood',outline,[.05,0,0],1.08);
    }
    for(let j=1;j<count;j++){
      const d=d0+(d1-d0)*(j-.5)/(count-1);
      box('ply',x,base+rise*j-.016,-d,width-.094,.032,tread+.012,.94);
    }
  }
  stage(46);
  flight(lowerX,D.lowerWidth,foot,turn,0,D.lowerRises);
  // Timber bears directly on the front crossbar until the floor is laid.
  stage(47,48);
  box('wood',upperX,level-.019,-turn,D.upperWidth,.038,.105);
  stage(47);
  flight(upperX,D.upperWidth,turn,top,level,D.upperRises);
  stage(48);
  box('ply',mid,level-.019,-(turn+back)/2,span,.038,back-turn);
  box('ply',upperX,H-.019,-(F+top)/2,D.upperWidth,.038,top-F);
  // Three sides of the landing are guarded. Leave the front edge clear
  // for the turn between flights, with a single sloping rail at the divider.
  stage(49);
  const guard=level+.94;
  for(const x of [left+.021,right-.021]){
    for(const d of [turn+.021,back-.021])post(x,d,level,guard);
    tube(x,turn,guard,x,back,guard);
  }
  tube(left,back-.021,guard,right,back-.021,guard);
  stage(50);
  const spine=divider-.03;
  post(spine,turn+.02,level-.09,guard);
  post(divider,top,H,H+.96);
  tube(spine,turn,guard,divider,top,H+.96);
  tube(divider,top,H+.96,divider,F,H+.96);
  tube(divider,top,H+.48,divider,F,H+.48);
}
stairAssembly();
// Corrugated upper gables and sheets. Each strip follows the roof slope.
group=4;stage(42);
function panel(m,x0,x1,y0,y1,z,peak=0){
  const count=Math.ceil((x1-x0)/.08)*2;
  function edge(i){
    let f=i/count,x=x0+(x1-x0)*f;
    return [x,y1+peak*(1-Math.abs(2*f-1)),z+(i%2)*.014];
  }
  for(let i=0;i<count;i++){
    const a=edge(i),b=edge(i+1);
    face(m,[[a[0],y0,a[2]],[b[0],y0,b[2]],b,a]);
  }
}
for(let s of [-1,1])box('oxide',s*(X-.42),(H+E+.12)/2,.018,.073,E-H+.12,.076);
for(let z of [.078,-L-.07])panel('milk',-X,X,H,E,z,R-E-.05);
// Street gate and inset pedestrian leaf, hinged inward.
stage(56);
const door=.82;
function gate(a,b){
  panel('tin',a,b,.08,H-.24,.235);
  for(let x of [a,b])box('oxide',x,(H-.17)/2,.25,.068,H-.15,.078);
  for(let y of [.065,.78,H-.215])box('oxide',(a+b)/2,y,.25,b-a,.066,.078);
}
gate(.04,door);gate(door+D.gate,X);
box('oxide',X/2,H-.21,.25,X,.085,.084);
const leaf=[door,.255], end=[door+D.gate*.29,.255-D.gate*.95];
for(let [x,z] of [leaf,end])box('oxide',x,(H-.2)/2,z,.057,H-.28,.057);
for(let y of [.085,.8,H-.25])beam('oxide',[door,y,.255],[end[0],y,end[1]],.065);
for(let j=0;j<28;j++){
  let k=j/28;
  box('tin',door+(end[0]-door)*k+.012*(j%2),(H-.2)/2,.255+(end[1]-.255)*k,.016,H-.32,D.gate/26,j%2?.86:1);
}
box('dark',end[0]+.036,1,end[1]+.08,.05,.15,.046);
// Gabion baskets with a porous upper edge
for(let i=0;i<5;i++){
  stage(56+i);
  let x=-X+(i+.5)*X/5;
  for(let j=0;j<9;j++)for(let k=0;k<3;k++){
    if(j>7&&random()<.56)continue;
    stone(x+(k-1)*.208+.05*(random()-.5),.13+j*.239+random()*.07,.248,.285,.31,.425);
  }
  for(let z of [.018,.49]){
    for(let j=0;j<=8;j++)box('wire',x-X/10+j*X/40,(H-.28)/2,z,.006,H-.28,.006);
    for(let j=0;j<=24;j++)box('wire',x,j*(H-.28)/24,z,X/5,.005,.005);
  }
  for(let j=0;j<=12;j++)box('wire',x-X/10,j*(H-.3)/12,.25,.007,.007,.48);
}
group=5;
for(const side of [-1,1]){
  const slope=(R-E)/X;
  for(let i=0;i<3;i++){
    const a=[-.42,F,Z][i], b=[F,Z,L+.26][i], m=i===1?'milk':'tin';
    const count=Math.ceil((b-a)/.105)*2;
    function line(j){
      let z=-a-(b-a)*j/count,y=R+.025+.023*(j%2);
      return [[0,y,z],[side*(X+.17),y-(X+.17)*slope,z]];
    }
    for(let j=0;j<count;j++){
      stage(43+i);
      let [a1,a2]=line(j),[b1,b2]=line(j+1);
      face(m,side===1?[a1,a2,b2,b1]:[a2,a1,b1,b2]);
    }
  }
  stage(45);
  beam('seam',[0,R+.03,.42],[side*(X+.17),E-.045,.42],.035,.052);
}
box('zinc',0,R+.069,-L/2,.17,.052,L+.86);
group=6;stage(51);
// Rear joinery. Dark recesses indicate openings whose outer faces are unseen.
for(const x of [-2.28,-.99,.99,2.28]){
  for(let y of [1.41,H+.86]){
    box('glass',x,y,-L+.087,.91,1.04,.055);
    for(let dx of [-.465,0,.465])box('wood',x+dx,y,-L+.15,.045,1.12,.07);
    for(let dy of [-.54,.16,.54])box('ply',x,y+dy,-L+.15,.96,.048,.075);
  }
}
stage(53);
for(let j=0;j<=6;j++)box('wood',-X+.14,1.22,-Z+.55*j,.07,2.44,.07);
box('wood',0,1.045,-L+.105,.95,2.09,.085);
for(let j=-4;j<=4;j++)box('ply',j*.098,1.05,-L+.16,.066,1.96,.03);
for(let j=0;j<=4;j++)box('wood',-X+.23,1.16,-Z+.86*j,.09,2.32,.102);
for(let j=0;j<5;j++)box('ply',-X+.265,.19+j*.49,-Z+1.72,.46,.044,3.55);
stage(55);
for(let a of [1.5,L-1.52]){
  lamp(.19,H-.54,-a);lamp(0,R-.59,-a);box('dark',0,R-.32,-a,.014,.52,.014);
}
group=7;stage(0);
box('gravel',0,-.083,-L/2,W,.166,L+.08);
box('slab',0,-.15,.81,W+.34,.22,1.58);
for(let j=0;j<17;j++)box('slab',-X+W*(j+.5)/17,-.19,1.67,W/17-.011,.29,.29,.75+random()*.3);
// Temporary site elements have their own lifetimes and share the Site layer.
stage(0,21);
for(const side of [-1,1])for(const a of stations){
  const x=side*(X-.15);
  box('slab',x,.055,-a,.46,.11,.46);
  for(const offset of [-.12,.12])box('dark',x+offset,.27,-a,.018,.23,.018);
}
stage(0,38);
for(let i=0;i<8;i++){
  const x=.15+(i%4)*.14;
  box('oxide',x,.06+Math.floor(i/4)*.125,-Z+.38,.12,.115,4.6);
}
stage(12,46);
// Cross-braced work platform on the left, with a sloping access ladder.
const inner=-X+.98,outer=-X+.23,platform=H-.68;
for(const x of [inner,outer]){
  for(let i=0;i<=4;i++){
    const z=-F-i*(Z-F)/4;
    box('seam',x,1.62,z,.052,3.24,.052);
    if(i===4)break;
    const end=z-(Z-F)/4;
    for(const y of [.24,platform,platform+.86])beam('seam',[x,y,z],[x,y,end],.044);
    beam('zinc',[x,.24,z],[x,platform,end],.032);
    beam('zinc',[x,.24,end],[x,platform,z],.032);
  }
}
for(let i=0;i<=4;i++)box('seam',(inner+outer)/2,platform,-F-i*(Z-F)/4,1,.065,.07);
for(let i=0;i<4;i++)box('ply',outer+.08+.2*i,platform+.06,-(F+Z)/2,.192,.055,Z-F+.28,.82+.05*i);
for(const dx of [-.24,.24])beam('wood',[outer+.4+dx,0,-F+1.21],[outer+.4+dx,platform+.68,-F-.14],.065);
for(let j=1;j<=9;j++)box('ply',outer+.4,j*(platform+.68)/10,-F+1.21-j*.135,.5,.055,.064);
// Stacked reclaimed boards and loose brick deliveries.
stage(5,54);
for(let j=0;j<12;j++)box('wood',-1.34+.2*(j%3),.033+.065*Math.floor(j/3),-F+.45+(j%4)*.085,.18,.06,3.65,.6+(j%5)*.12);
stage(16,38);
for(const z of [-1.42,-3.2]){
  for(let i=0;i<5;i++)box('wood',1.84+i*.21,.07,z,.15,.14,.83);
  for(let j=0;j<8;j++)for(let i=0;i<4;i++)for(let k=0;k<6;k++){
    if(j===7&&i+k>5)continue;
    box('brick',1.8+i*.244,.19+j*.093,z+(k-2.5)*.13,.235,.087,.118,.8+((j+i+k)%5)*.07);
  }
}
group=8;stage(0);
for(const s of [-1,1])box('context',s*(X+1.57),3.65,-L/2,3,7.3,L+.38);

export {D,W,L,H,E,R,F,B,A,X,Z,S,rise,tread,stair,palette,layers,parts,lamps,random,add,sub,mul,cross,unit,dot,stations,door};
