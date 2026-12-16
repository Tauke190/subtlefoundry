import {D,W,L,H,E,R,F,B,A,X,Z,S,rise,tread,stair,palette,layers,parts,lamps,random,add,sub,mul,cross,unit,dot,stations,door} from './model.js';
export function createRenderers(state){

// Each triangle retains its layer, surface and local orientation.
const rgb=m=>[palette[m]>>16,palette[m]>>8&255,palette[m]&255];
function texture(T,name){
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#eeeeea';ctx.fillRect(0,0,512,512);
  if(name==='brick'){
    ctx.fillStyle='#dbd3c6';ctx.fillRect(0,0,512,512);
    for(let j=0;j<16;j++)for(let i=-1;i<6;i++){
      const k=.78+random()*.22;
      ctx.fillStyle='rgb('+[255*k,130*k,88*k].join(',')+')';
      ctx.fillRect((i+(j%2)*.5)*512/6,j*32,82,28);
    }
  }
  for(let j=0;j<36000;j++){
    const wood=name==='wood'||name==='ply';
    ctx.fillStyle=random()<.5?'rgba(255,247,217,.105)':'rgba(33,22,17,.095)';
    ctx.fillRect(random()*512,random()*512,wood?random()*36:2,wood?1:2);
  }
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}
function visible({g,from,until},step){
  return state.show[g]&&step>=from&&step<until;
}
function webgl(T){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(),sun=new T.DirectionalLight(0xfff3db,2.15);
  const sky=new T.HemisphereLight(0xfffdfa,0xc2b8ad,2.04);
  sun.position.set(-6,14,1);sun.target.position.set(0,0,-L/2);
  Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-12,top:12,near:.5,far:40});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);
  sun.castShadow=true;sun.shadow.normalBias=.014;sun.shadow.bias=-.00025;
  scene.add(sun,sun.target,sky);
  const mats={}, batches=new Map();
  for(const {g,m,p,n,t,from,until} of parts){
    const key=[g,m,from,until].join('/');
    if(!batches.has(key))batches.set(key,{g,m,from,until,pos:[],norm:[],uv:[],colors:[]});
    const b=batches.get(key);
    for(let i=2;i<p.length;i++)for(const v of [p[0],p[i-1],p[i]]){
      b.pos.push(...v);b.norm.push(...n);
      const [x,y,z]=v;
      b.uv.push((Math.abs(n[0])>.7?z:x)/1.44,(Math.abs(n[1])>.7?z:y)/1.44);
      const shade=t*(y<.06&&m!=='gravel'?.8:1);b.colors.push(shade,shade,shade);
    }
  }
  const meshes=[];
  for(const b of batches.values()){
    const {m,g}=b, geometry=new T.BufferGeometry();
    for(let [key,val,k] of [['position',b.pos,3],['normal',b.norm,3],['uv',b.uv,2],['color',b.colors,3]])
      geometry.setAttribute(key,new T.Float32BufferAttribute(val,k));
    const metal=['oxide','red','tin','zinc','seam','dark','wire'].includes(m);
    const mapped=['brick','slab','gravel','wood','ply','lime','stone'].includes(m);
    if(!mats[m])mats[m]=new T.MeshStandardMaterial({color:m==='brick'?0xffffff:palette[m],
      vertexColors:true,side:T.DoubleSide,map:mapped?texture(T,m):null,
      metalness:metal?.23:0,roughness:metal?.46:.89,transparent:m==='milk',opacity:m==='milk'?.59:1,depthWrite:m!=='milk'});
    const mesh=new T.Mesh(geometry,mats[m]);mesh.castShadow=m!=='milk'&&m!=='wire';
    mesh.receiveShadow=true;mesh.userData={g,from:b.from,until:b.until};scene.add(mesh);meshes.push(mesh);
  }
  const lights=lamps.map(a=>{const l=new T.PointLight(0xffac4a,0,7,1.6);l.position.set(...a);scene.add(l);return l});
  const plane=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShadowMaterial({opacity:.135}));
  plane.rotation.x=-Math.PI/2;plane.position.y=-.34;plane.receiveShadow=true;scene.add(plane);
  function draw({eye,target,fov,w,h,step=60}){
    renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=fov;cam.near=.033;cam.far=140;
    cam.position.set(...eye);cam.lookAt(...target);cam.updateProjectionMatrix();
    for(const o of meshes)o.visible=visible(o.userData,step);
    sky.intensity=state.night?.49:2.04;sun.intensity=state.night?.42:2.15;
    for(const l of lights)l.intensity=step>=55&&state.night&&state.show[6]?22:0;
    mats.bulb.emissive.setHex(state.night?0xffbd63:0x382317);
    mats.milk.emissive.setHex(step>=55&&state.night&&state.show[6]?0x89521e:0x000000);
    renderer.render(scene,cam);
  }
  return {canvas:renderer.domElement,draw};
}
// Software preview for environments without WebGL or network access.
function software(){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const ordered=parts.slice().sort((a,b)=>Number(a.m==='milk')-Number(b.m==='milk'));
  function draw({eye,target,fov,w,h,step=60}){
    const scale=Math.min(1,1150/w,920/h);
    w=canvas.width=Math.round(w*scale);h=canvas.height=Math.round(h*scale);
    const frame=ctx.createImageData(w,h),data=frame.data,zbuf=new Float32Array(w*h);
    const f=unit(sub(target,eye)),right=unit(cross(f,[0,1,0])),up=cross(right,f),k=h/2/Math.tan(fov*Math.PI/360);
    function project(v){
      const a=sub(v,eye);return [dot(a,right),dot(a,up),dot(a,f)];
    }
    for(const part of ordered){
      if(!visible(part,step))continue;
      const {m,n,p,t}=part;
      let q=p.map(project),r=[];
      for(let i=0;i<q.length;i++){
        let a=q[i],b=q[(i+1)%q.length];
        if(a[2]>=.04)r.push(a);
        if((a[2]<.04)!==(b[2]<.04))r.push(add(a,mul(sub(b,a),(.04-a[2])/(b[2]-a[2]))));
      }
      if(r.length<3)continue;
      let pts=r.map(([x,y,z])=>[w*.5+k*x/z,h*.5-k*y/z,1/z]);
      const light=t*(.74+.3*Math.max(0,dot(n,[-.56,.74,.39]))+.076*n[1]);
      const translucent=m==='milk';
      let col=mul(rgb(m),light);
      if(state.night)col=step>=55&&state.show[6]&&(translucent||m==='bulb')?mul([255,178,75],light):mul(col,.54);
      for(let j=2;j<pts.length;j++){
        const [ax,ay,az]=pts[0],[bx,by,bz]=pts[j-1],[cx,cy,cz]=pts[j];
        const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
        if(Math.abs(den)<.00001)continue;
        const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),u=Math.min(w-1,Math.max(ax,bx,cx)),
          b=Math.max(0,Math.ceil(Math.min(ay,by,cy))),v=Math.min(h-1,Math.max(ay,by,cy));
        for(let y=b;y<=v;y++)for(let x=l;x<=u;x++){
          const s=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/den;
          if(s<0||s>1)continue;
          const e=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/den;
          if(e<0||s+e>1)continue;
          const depth=az*s+bz*e+cz*(1-s-e),idx=y*w+x;
          if(depth<=zbuf[idx])continue;
          zbuf[idx]=depth;
          let a=translucent&&data[idx*4+3]?(state.night?.8:.69):1;
          if(m==='brick'||(step>=55&&state.night&&translucent&&state.show[6])){
            const py=eye[1]+(f[1]+right[1]*(x-w/2)/k+up[1]*(h/2-y)/k)/depth;
            const axis=Math.abs(n[0])>.7?2:0;
            const px=eye[axis]+(f[axis]+right[axis]*(x-w/2)/k+up[axis]*(h/2-y)/k)/depth;
            if(m==='brick'){
              const row=Math.floor(py/.09);
              const u=px/.245+row*.5;
              if(py/.09-row<.1||u-Math.floor(u)<.035)a=.52;
            }else{
              const glow=Math.exp(-Math.abs(px)*1.25-Math.abs(py-4.7)*.64);
              col=mul([255,172+66*glow,80+90*glow],light+.33*glow);
            }
          }
          for(let i=0;i<3;i++)data[idx*4+i]=col[i]*a+(m==='brick'?160:data[idx*4+i])*(1-a);
          data[idx*4+3]=255;
        }
      }
    }
    ctx.putImageData(frame,0,0);
  }
  return {canvas,draw};
}

return {webgl,software};
}
