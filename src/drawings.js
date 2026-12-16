import {D,W,L,H,E,R,F,B,A,X,Z,S,rise,tread,stair,palette,layers,parts,lamps,random,add,sub,mul,cross,unit,dot,stations,door} from './model.js';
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
    const {left,right,divider,turn,foot,top,back,lowerX,upperX}=stair;
    rect(left,L-back,right-left,back-turn,fill);
    rect(divider,L-top,D.upperWidth,top-F,fill);
    function planFlight(x,start,width,count){
      rect(x,L-turn,width,turn-start);
      for(let j=1;j<count-1;j++)line(x,L-start-j*tread,x+width,L-start-j*tread);
    }
    planFlight(left,foot,D.lowerWidth,D.lowerRises);
    planFlight(divider,top,D.upperWidth,D.upperRises);
    const bend=L-(turn+back)/2, end=L-top;
    line(lowerX,L-foot,lowerX,bend,accent);
    line(lowerX,bend,upperX,bend,accent);
    line(upperX,bend,upperX,end,accent);
    for(const dx of [-.12,.12])line(upperX,end,upperX+dx,end-.18,accent);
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
    rect(stair.turn,stair.level-.09,D.landingDepth,.09,fill);
    rect(F,H-.09,D.topLanding,.09,fill);
    for(const x of [stair.turn,stair.back])line(x,0,x,stair.level+.94,accent);
    line(stair.back,stair.level+.94,stair.turn,stair.level+.94,accent);
    line(stair.turn,stair.level+.94,stair.top,H+.96,accent);
    for(let j=1;j<D.lowerRises;j++)rect(stair.foot+(j-1)*tread,j*rise-.035,tread,.035);
    for(let j=1;j<D.upperRises;j++)rect(stair.turn-j*tread,stair.level+j*rise-.035,tread,.035);
    label(F/2,H+.55,F+' m');label(L-B/2,H+.55,B+' m');label(L/2,-.6,L+' m');label(L+1,E,E+' m');
  }
  const bounds=i<2?[-X-1.8,-1,W+3.6,L+2.25]:i===2?[-X-1.8,-1,W+3.6,R+2]:[-1,-1,L+3,R+2];
  return '<svg viewBox="'+bounds.join(' ')+'">'+paths.join('').replace(/<text /g,i<2?'<text ':'<text transform="scale(1,-1)" ').replace(/y="([^"]+)" text-anchor/g,(_,s)=>'y="'+(i<2?s:-Number(s))+'" text-anchor').replace(/^([\s\S]*)$/,s=>i<2?s:'<g transform="translate(0,'+R+') scale(1,-1)">'+s+'</g>')+'</svg>';
}
