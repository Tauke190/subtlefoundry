import {D,W,L,H,E,R,F,B,A,X,Z,S,rise,tread,palette,layers,parts,lamps,random,add,sub,mul,cross,unit,dot,stations,door} from './model.js';
export function drawing(i){
  const paths=[],textSize=.29;
  const line=(x,y,u,v,c='currentColor',width=.035)=>paths.push('<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+width+'"/>');
  const rect=(x,y,w,h,c='none')=>paths.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="currentColor" stroke-width=".035"/>');
  const label=(x,y,s)=>paths.push('<text font-family="monospace" font-size="'+textSize+'" x="'+x+'" y="'+y+'" text-anchor="middle" fill="currentColor">'+s+'</text>');
  const accent='var(--accent)',fill='#bf62452b';
  if(i<2){
    rect(-X,0,W,L);
    if(i===1){
      rect(-X,0,W,B,fill);rect(-X,L-F,W,F,fill);rect(S,B,A,Z-F,fill);
      label(0,B/2,'REAR DECK');label(0,L-F/2,'FRONT DECK');label(-.6,L/2,'OPEN BELOW');
    }else{
      rect(-X,B,.46,3.55,fill);label(-.55,L/2,'GROUND');
      rect(-X,L-.18,X,.4,fill);
      line(0,L,door,L,accent,.1);line(door+D.gate,L,X,L,accent,.1);
      line(door,L,door+D.gate*.29,L-.95*D.gate,accent,.07);
    }
    rect(S-1,L-F-D.run,1,D.run);
    for(let j=1;j<D.steps;j++)line(S-1,L-F-j*tread,S,L-F-j*tread);
    for(let a of stations)for(let s of [-1,1])rect(s*(X-.07)-.07,L-a-.07,.14,.14,accent);
    for(let a of [0,F,Z,L])rect(-.065,L-a-.065,.13,.13,accent);
    label(0,-.42,W+' m');label(0,L+.75,'STREET');label(X+1,L/2,L+' m');
  }else if(i===2){
    rect(-X,0,W,E);rect(-X,0,X,H-.2,fill);rect(0,0,X,H-.2);
    for(let x of [door,door+D.gate])line(x,0,x,H-.2);
    for(let y of [H,H+.83,E-.05])line(-X,y,X,y,accent,.06);
    line(0,0,0,R,accent,.07);
    for(let s of [-1,1])line(0,R,s*(X+.17),E-.055,accent,.085);
    label(X+1,R-.1,R+' m');label(X+1,H,H+' m');label(0,-.52,W+' m');
  }else{
    rect(0,0,L,R);rect(0,H-.16,F,.16,fill);rect(Z,H-.16,B,.16,fill);
    for(let a of stations)line(a,0,a,E,accent,.08);
    line(0,E,L,E,accent,.06);line(0,H,L,H,accent);
    for(let j=0;j<D.steps;j++){
      const x=F+j*tread,y=H-j*rise;
      line(x,y,x+tread,y);line(x+tread,y,x+tread,y-rise);
    }
    label(F/2,H+.55,F+' m');label(L-B/2,H+.55,B+' m');label(L/2,-.6,L+' m');label(L+1,E,E+' m');
  }
  const bounds=i<2?[-X-1.8,-1,W+3.6,L+2.25]:i===2?[-X-1.8,-1,W+3.6,R+2]:[-1,-1,L+3,R+2];
  return '<svg viewBox="'+bounds.join(' ')+'">'+paths.join('').replace(/<text /g,i<2?'<text ':'<text transform="scale(1,-1)" ').replace(/y="([^"]+)" text-anchor/g,(_,s)=>'y="'+(i<2?s:-Number(s))+'" text-anchor').replace(/^([\s\S]*)$/,s=>i<2?s:'<g transform="translate(0,'+R+') scale(1,-1)">'+s+'</g>')+'</svg>';
}
