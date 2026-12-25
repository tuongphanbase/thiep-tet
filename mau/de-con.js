// "Dê con nhảy Tết": a cut-paper kid that steals a peach twig and leaps over the bánh chưng.
(()=>{
  const C={pink:'#f26d7e',rose:'#e4566c',soft:'#f8a5a8',pale:'#fbd3d0',tang:'#f58a1f',amber:'#f9ab5b',sand:'#fcd6ac',
    leaf:'#2f7d4f',leafD:'#226040',leafL:'#5a9c6d',mint:'#b7d3b4',paper:'#fff6ea',shade:'#f6ddd0',plum:'#46232b',plumL:'#7a4f55'};
  const r2=TET.r2;

  // ---------- cut-paper geometry ----------
  // Smooth curve through points. A point [x,y,1] is a sharp corner. Extra columns of open curves (widths) are interpolated too.
  function curve(P,closed,step){
    const n=P.length,out=[],at=i=>closed?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))];
    for(let i=0;i<(closed?n:n-1);i++){
      const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),len=Math.hypot(c[0]-b[0],c[1]-b[1]),m=Math.max(2,Math.ceil(len/step));
      const sharpB=closed&&b[2],sharpC=closed&&c[2];
      for(let j=0;j<m;j++){const t=j/m,p=[];
        for(let k=0;k<(closed?2:3);k++){
          const m1=sharpB?(c[k]-b[k])*.6:(c[k]-a[k])/2,m2=sharpC?(c[k]-b[k])*.6:(d[k]-b[k])/2;
          p.push((2*t**3-3*t*t+1)*b[k]+(t**3-2*t*t+t)*m1+(3*t*t-2*t**3)*c[k]+(t**3-t*t)*m2)}
        out.push(p)}}
    if(!closed)out.push(at(n-1).slice());
    return out}
  const poly=p=>'M'+p.map(q=>r2(q[0])+' '+r2(q[1])).join('L')+'Z';
  // Closed shape with an edge that looks cut with scissors: long facets, each a hair off the true line.
  function cut(P,seed=1,amp=.22,step=2.6){const R=TET.rng(seed*7919);return poly(curve(P,true,step).map(q=>[q[0]+(R()-.5)*2*amp,q[1]+(R()-.5)*2*amp]))}
  // Leg, twig, tail: centre line with a width at each point [x,y,w]. from/to cut out a part of its length.
  function limb(P,seed=1,from=0,to=1,amp=.16,grow=0){
    const R=TET.rng(seed*104729),q=curve(P,false,1.7),n=q.length-1,L=[],Rr=[];
    for(let i=Math.round(from*n);i<=Math.round(to*n);i++){
      const a=q[Math.max(0,i-1)],b=q[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,w=q[i][2]/2+grow;
      L.push([q[i][0]+nx*(w+(R()-.5)*amp*2),q[i][1]+ny*(w+(R()-.5)*amp*2)]);Rr.unshift([q[i][0]-nx*(w+(R()-.5)*amp*2),q[i][1]-ny*(w+(R()-.5)*amp*2)])}
    // a round cap where the leg is set into the body
    if(!from){const o=q[0],w=o[2]/2,b=q[1],t=Math.atan2(b[1]-o[1],b[0]-o[0]);for(let k=1;k<7;k++){const u=t-Math.PI/2-k*Math.PI/7;Rr.push([o[0]+Math.cos(u)*w,o[1]+Math.sin(u)*w])}}
    return poly(L.concat(Rr))}
  const P=(d,fill,x='')=>`<path d="${d}" fill="${fill}" ${x}/>`;
  const G=(x,y,s,rot,body)=>`<g transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(rot||0)}) scale(${s})">${body}</g>`;

  // ---------- printed texture ----------
  // Specks: tiny irregular chips. Brush: broken dry strokes along an angle. Both are one path each.
  function specks(x,y,w,h,n,seed,size=.5){const R=TET.rng(seed*31337);let d='';
    for(let i=0;i<n;i++){const s=size*(.25+R()*R()*1.1),a=R()*6.3,cx=x+R()*w,cy=y+R()*h;
      d+=poly([0,1.7,3.1,4.6].map(b=>[cx+Math.cos(a+b)*s*(.6+R()*.6),cy+Math.sin(a+b)*s*(.6+R()*.6)]))}return d}
  function brush(x,y,w,h,ang,n,seed,len=9,th=.28){const R=TET.rng(seed*65537),c=Math.cos(ang),s=Math.sin(ang);let d='';
    for(let i=0;i<n;i++){const cx=x+R()*w,cy=y+R()*h,l=len*(.3+R()),t=th*(.4+R());
      d+=poly([[0,0],[l*.4,-t],[l,-t*.2],[l*.6,t]].map(([u,v])=>[cx+u*c-v*s,cy+u*s+v*c]))}return d}
  // Kit bound to one SVG: gives unique clip ids.
  const kit=ctx=>{let n=0;return{clip(d,body){const id=ctx.uid+'dc'+n++;return`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`}}};

  // ---------- goat ----------
  // Two poses. leap: long low arc for the card. climb: steep bound for the tall envelope.
  const POSE={
    leap:{
      body:[[65,20],[59,32],[51,38],[41,41],[32,45],[24.5,53],[23,64],[28,73],[38,75.5],[50,73],[61,69],[69,60],[73,49],[76,39],[80,28]],
      saddle:[[58,30],[54,49],[46,58],[37,55],[32,60],[26,67],[17,69],[17,48],[44,33]],
      box:[20,16,64,62],spine:-.25,
      tail:[25.5,54,-128],
      hindFar:[[34,62,14],[24,70,9.4],[15,69.5,5.6],[8,68,7],[-1,71,4.1],[-9,75,4.6]],
      hindNear:[[34,62,20],[28,74,13.6],[18,78.5,6.8],[11,79.5,7.8],[2,85,4.5],[-6,91,4.9]],
      foreFar:[[66,54,12],[78,52,7.6],[87,47.5,5.6],[93,46.5,7.2],[101,52,4.1],[108,58.5,4.6]],
      foreNear:[[62,60,15],[74,67,8.8],[83,69,6],[88,70.5,7.8],[83,79,4.4],[75,85,4.8]],
      head:[75,22,-7]},
    climb:{
      body:[[48,20],[45,32],[38,40],[31,50],[26,61],[25,73],[31,81],[41,81],[50,73],[57,63],[62,52],[64,41],[65,28]],
      saddle:[[42,30],[46,46],[41,57],[34,59],[33,68],[28,76],[20,77],[19,58],[30,38]],
      box:[22,16,48,68],spine:-1,
      tail:[27.5,68,-150],
      hindFar:[[40,73,14],[43,85,9.4],[38,96,5.6],[37,103,7],[33,114,4.1],[33,125,4.6]],
      hindNear:[[34,71,20],[30,85,14],[20,94,6.8],[14,98,7.8],[10,109,4.5],[2,117,4.9]],
      foreFar:[[57,46,12],[70,45,7.6],[81,44,5.8],[87,44.5,7.2],[94,53,4.2],[102,59,4.6]],
      foreNear:[[55,56,15],[66,62,8.8],[76,63,6],[82,63.5,7.8],[82,74,4.4],[77,83,4.8]],
      head:[60,20,-14]}};

  // Cloven hoof at the end of a leg, pointing along the last bit of the leg.
  function hoof(L,fill){const a=L[L.length-2],b=L[L.length-1],ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
    return G(b[0],b[1],1,ang-90,P('M-2.5 -1.4L2.5 -1.5L3.1 1.4L4 4.6L.7 5.2L.1 1.6L-.6 5.1L-3.7 4.4L-3 1.5Z',fill))}

  function head(K,twig){
    const face=[[-5,-9],[2,-13.5],[9,-12.5],[18,-7],[26,-1.5],[29.5,3],[28,8],[23,10.5],[15,9.5],[7,12],[-3,12],[-9,4]];
    const d=cut(face,21,.16,2);
    const ear=(seed)=>cut([[0,-2.6],[-8,-6.5],[-17,-5.5],[-26,1,1],[-17,5],[-7,4.5],[0,2.4]],seed,.16,2);
    const inner=cut([[-4,-.6],[-10,-3.2],[-17,-2.6],[-22.5,.7,1],[-16,2.4],[-9,2]],24,.12,2);
    const horn=(s)=>cut([[-3,1],[-3.6,-5],[-7,-9.5],[-13,-11.5,1],[-7.5,-13.5],[-1,-10.5],[3,-4],[3.2,1]],s,.12,1.6);
    return G(5,-10.5,.74,4,P(horn(26),C.plumL))+
      G(9,-9.5,.8,143,P(ear(22),C.sand)+P(inner,C.soft))+
      P(cut([[15,8],[24,9],[23,13.5],[21.5,20.5,1],[19.6,16.8,1],[17,19,1],[15.6,13.5]],25,.1,1.5),C.plum)+
      P(d,C.shade,'transform="translate(-1.3 1.4)"')+P(d,C.paper)+
      K.clip(d,P(cut([[-12,-16],[4,-18],[13,-13],[15,-4],[12,3],[3,5],[-3,0],[-12,2]],27),C.amber)+
        P(cut([[24,-6],[33,-3],[33,12],[23,12],[21.5,6],[24.5,2]],28),C.soft)+
        P(specks(-10,-14,40,28,46,5,.42),C.tang,'opacity=".5"'))+
      G(-2,-9.6,.78,-6,P(horn(29),C.plum)+P('M-2.8 -4.6L1.6 -6.4L1.9 -5.5L-2.7 -3.6ZM-4.6 -8L-1 -10.4L-.3 -9.6L-4 -7.1Z',C.plumL))+
      // sleepy eye with a goat's flat pupil
      P(cut([[4.6,-4.2],[8,-5.8],[11.8,-3.8],[11.2,-.8],[8,.6],[5,-1.2]],30,.05,1.2),C.paper)+
      P('M5.6 -3L11.4 -3L10.7 -1.1L6.2 -1Z',C.plum)+
      P('M3.4 -3.2C5.5 -6 10.5 -6.4 13 -3.4L13.2 -2.5C10.4 -3.9 6.4 -3.8 3.6 -2.3Z',C.plum)+
      P('M4.6 -2.9L1.2 -1.6L1 -2.1L4 -4ZM5.4 -4L2.4 -4.6L2.5 -5.2L6 -4.8Z',C.plum)+
      P('M26.4 1.6C27.4 .9 28.4 1.5 28.6 2.7C27.7 2.5 27 2.5 26.2 2.9Z',C.plum)+
      P('M28 6.4C25.4 6.2 22.6 6.6 19.6 7.7L19.4 7.1C22.4 5.9 25.2 5.5 28 5.7Z',C.plum)+
      G(-5,-2,1,-8,P(ear(23),C.shade,'transform="translate(.6 1.5)"')+P(ear(23),C.amber)+P(inner,C.soft))+
      (twig||'')}

  function goat(K,pose,{twig=true}={}){const p=POSE[pose];
    const leg=(L,s,skin,sock,k)=>P(limb(L,s,0,k+.06),skin)+P(limb(L,s+50,k,1,.12,.3),sock)+hoof(L,C.plum===sock?C.plumL:C.plum);
    const b=cut(p.body,3,.2),[x,y,w,h]=p.box;
    const near=(L,s,k)=>P(limb(L,s,0,k),C.shade,'transform="translate(-.9 1.1)"')+leg(L,s,C.paper,C.plum,k);
    const out=`<g transform="translate(${p.tail[0]} ${p.tail[1]}) rotate(${p.tail[2]}) scale(1 -1)">${P(cut([[-3,3.2],[4,4.4],[10,4],[15,1.4],[19,-4,1],[14.6,-4.6,1],[14.6,-8,1],[9,-5.4],[3,-4],[-3,-3]],8,.12,1.8),C.amber)}</g>`+
      leg(p.hindFar,11,C.sand,C.plumL,.56)+leg(p.foreFar,12,C.sand,C.plumL,.5)+
      P(b,C.paper)+K.clip(b,P(cut(p.saddle,4,.3),C.amber)+
        P(brush(x,y,w,h,p.spine,60,9,8,.3),C.tang,'opacity=".28"')+P(specks(x,y,w,h,90,10,.5),C.plumL,'opacity=".28"'))+
      near(p.hindNear,13,.55)+near(p.foreNear,14,.5)+
      G(p.head[0],p.head[1],1.12,p.head[2],head(K,twig?twigInMouth():''));
    return out}

  // ---------- peach blossom ----------
  function flower(r,seed,{petal='#fde6e1',deep=C.soft,heart=C.pink,rot=0}={}){
    const R=TET.rng(seed*977);let a='',b='',s='';
    for(let i=0;i<5;i++){const q=rot+i*72+(R()-.5)*9,k=.93+R()*.14;
      const pt=[[0,-.08],[-.27,-.34],[-.43,-.68],[-.26,-.98],[-.03,-.9,1],[.24,-1],[.43,-.7],[.28,-.33]].map(v=>[v[0]*r*k,v[1]*r*k,v[2]]);
      a+=`<g transform="rotate(${r2(q)})">`+P(cut(pt,seed+i,r*.012,r*.16),petal)+P(poly([[-.02,-.86],[-.05,-.6],[.03,-.62],[.03,-.84]].map(v=>[v[0]*r,v[1]*r])),deep)+
        P(cut([[0,0],[-.13,-.3],[0,-.5],[.13,-.28]].map(v=>[v[0]*r,v[1]*r]),seed+i+9,r*.01,r*.15),deep)+'</g>'}
    for(let i=0;i<9;i++){const q=(i*40+R()*16)*Math.PI/180,l=r*(.3+R()*.16),x=Math.cos(q)*l,y=Math.sin(q)*l,nx=-Math.sin(q)*r*.012,ny=Math.cos(q)*r*.012;
      b+=poly([[nx,ny],[x+nx,y+ny],[x-nx,y-ny],[-nx,-ny]]);s+=G(x,y,r*.036,i*50,P('M-1 -.8L.9 -1L1 .8L-.8 1Z',C.tang))}
    return a+P(cut([[0,-.14],[.13,-.02],[.08,.13],[-.09,.12],[-.14,-.03]].map(v=>[v[0]*r,v[1]*r]),seed+3,r*.008,r*.1),heart)+P(b,C.plum)+s}
  const bud=(r,seed,c=C.pale)=>P(cut([[0,0],[-.5,-.5],[-.42,-1.1],[.02,-1.45],[.44,-1.1],[.5,-.5]].map(v=>[v[0]*r,v[1]*r]),seed,r*.03,r*.3),c)+P(poly([[-.42,-.35],[0,.2],[.42,-.35],[.16,-.42],[0,-.7],[-.18,-.42]].map(v=>[v[0]*r,v[1]*r])),C.leafD);
  const leafShape=(l,seed,c=C.leaf)=>P(cut([[0,0,1],[l*.3,-l*.15],[l*.7,-l*.12],[l,0,1],[l*.65,l*.1],[l*.3,l*.1]],seed,l*.01,l*.12),c)+P(`M${r2(l*.1)} 0L${r2(l*.85)} ${r2(-l*.015)}L${r2(l*.1)} ${r2(l*.02)}Z`,C.leafL);

  const twigInMouth=()=>P(limb([[15,10,1.3],[24,7.8,1.7],[31,5,1.6],[35.5,-2,1.2]],40,0,1,.08),C.plum)+P(limb([[30.5,5.4,1.1],[36,7.5,.8]],41,0,1,.05),C.plum)+
    G(33,1.6,1,-10,leafShape(8.5,42))+G(36.4,7.6,1,100,bud(2.5,43))+G(35.6,-5.5,1,10,flower(7.6,44))+G(16.5,9.8,1,158,leafShape(6.5,45));

  // ---------- bánh chưng ----------
  // Square cake s mm wide, standing on its bottom edge (0,0 is the middle of that edge).
  function banh(K,s,seed,rot=0,x=0,y=0,tone=0){
    const h=s/2,o=s*.035,sq=cut([[-h,-s+o,1],[-h+o,-s,1],[0,-s-o*.3],[h-o,-s,1],[h,-s+o,1],[h+o*.2,-h],[h,-o,1],[h-o,0,1],[0,o*.2],[-h+o,0,1],[-h,-o,1],[-h-o*.2,-h]],seed,s*.005,s*.09);
    const base=[C.leaf,'#388a59','#29704a'][tone],dark=[C.leafD,C.leaf,C.leafD][tone];
    // two dong leaves folded over each other, with their long parallel veins
    const fold=cut([[-h-2,-s-2,1],[h+2,-s-2,1],[h+2,-s*.62,1],[0,-s*.56],[-h-2,-s*.66,1]],seed+1,s*.006,s*.09),flap=cut([[h+2,-s*.62,1],[h*.42,-s*.6,1],[h*.3,-s*.3],[h*.44,2,1],[h+2,2,1]],seed+2,s*.006,s*.09);
    const cord=(a,b)=>{const L=[[...a,s*.04],[(a[0]+b[0])/2+s*.004,(a[1]+b[1])/2-s*.004,s*.032],[...b,s*.04]];return P(limb(L,seed+a[0],0,1,s*.0015),dark,`transform="translate(${r2(-s*.014)} ${r2(s*.022)})"`)+P(limb(L,seed+a[0],0,1,s*.0015),C.sand)};
    const q=s/6,e=s*.012;
    return G(x,y,1,rot,P(sq,base)+K.clip(sq,P(brush(-h*1.2,-s*.6,s,s*.6,0,30,seed,s*.5,s*.007),dark)+P(flap,C.leafL)+P(brush(h*.3,-s*.6,h*.8,s*.6,1.55,14,seed+5,s*.35,s*.007),base)+
        P(fold,dark)+P(brush(-h*1.2,-s,s*1.1,s*.4,.03,22,seed+6,s*.5,s*.007),C.leafL,'opacity=".6"')+P(specks(-h,-s,s,s,40,seed,s*.018),C.mint,'opacity=".55"'))+
      cord([-q,e],[-q,-s-e])+cord([q,e],[q,-s-e])+cord([-h-e,-h-q],[h+e,-h-q])+cord([-h-e,-h+q],[h+e,-h+q])+
      // the tie is tucked with a twist, not a bow
      P(limb([[q-s*.05,-h-q+s*.05,s*.05],[q+s*.02,-h-q-s*.01,s*.06],[q+s*.1,-h-q-s*.07,s*.03]],seed+8,0,1,s*.002),C.sand))}

  // One wedge of cut cake: green-tinged rice, mung bean, pork, bean, rice.
  function slice(K,x,y,s){
    const side=cut([[-17,0,1],[17,-2,1],[16.4,12,1],[-16.4,14.5,1]],130,.12,2),topF=cut([[-17,.2,1],[17,-1.8,1],[5,-14,1]],131,.12,2);
    const band=(pts,seed,c)=>P(cut(pts,seed,.18,1.8),c);
    return G(x,y,s,-5,P(side,C.plum,'opacity=".18" transform="translate(-1.6 2)"')+P(side,C.paper)+K.clip(side,
        band([[-20,4.2],[-6,3.4],[6,3.8],[20,1.6],[20,8.6],[4,10],[-8,10.4],[-20,10.8]],132,C.amber)+
        band([[-12,6],[-5,5.2],[-1,6.4],[-3,8.6],[-11,8.8]],133,C.soft)+band([[2,5.4],[8,4.4],[13,5],[12,7.2],[4,8.2]],134,C.rose)+
        P(specks(-17,-2,34,17,80,135,.5),C.mint)+P(specks(-17,3,34,7,40,136,.4),C.tang))+
      K.clip(side,P(limb([[-18,14,1.5],[0,13,1.2],[18,11.6,1.5]],139,0,1,.1),C.leafL)+P(limb([[-18,.7,1.1],[0,-.6,.9],[18,-1.5,1.1]],151,0,1,.1),C.leafL))+
      P(topF,C.leafL)+K.clip(topF,P(brush(-17,-14,34,15,-.1,40,137,8,.3),C.mint,'opacity=".6"')+P(specks(-17,-14,34,15,60,138,.45),C.paper))+
      // somebody has had a bite
      P(cut([[21,-6],[12.6,-5.4,1],[10.4,-1.6],[12.4,1.4,1],[9,4],[11.6,7.6,1],[9.8,11],[12.4,15,1],[21,16]],152,.1,1.4),C.tang)+
      P(specks(12,-3,9,18,16,153,1.1),C.paper)+P(specks(12,4,8,10,7,154,1),C.amber))}

  // ---------- lettering ----------
  // Bouncing lines inside a box: every letter sits a little off the line and off the vertical. Shrinks and rewraps to fit.
  function bounce(str,{x,y,w,h,size,min=3,lh=1.22,fill,shadow,align='start',valign='top',lines=3,tight=h,seed=5}){
    if(!str.trim())return'';
    const font='keo';let s=size,L;
    for(;;){L=TET.wrap(str,font,s,w*.97,8);const broke=str.split(/\s+/).some(q=>TET.measure(q,font,s,8)>w);if((L.length<=lines&&L.length*s*lh<=(L.length>2?tight:h)&&!broke)||s<=min)break;s*=.96}
    const R=TET.rng(seed),tall=L.length*s*lh,top=valign==='bottom'?y+h-tall:valign==='middle'?y+(h-tall)/2:y;let sh='',out='';
    L.forEach((l,i)=>{const lw=TET.measure(l,font,s,8),x0=align==='middle'?x+(w-lw)/2:align==='end'?x+w-lw:x,by=top+s*lh*i+s*1.02;
      [...l.normalize('NFC')].forEach((c,j,all)=>{if(c===' ')return;const cw=TET.measure(c,font,s),cx=x0+TET.measure(all.slice(0,j+1).join(''),font,s,8)-cw/2,dy=(j%2?-1:1)*s*(.012+R()*.03),a=(R()-.5)*9;
        const one=(f,ox,oy)=>`<g transform="translate(${r2(cx+ox)} ${r2(by+dy+oy)}) rotate(${r2(a)})">${TET.text(c,{font,size:s,anchor:'middle',fill:f})}</g>`;
        if(shadow)sh+=one(shadow,-s*.035,s*.05);out+=one(fill,0,0)})});
    return sh+out}

  // to, greeting and from set as one group in a box. Blank parts leave no gap; long greetings shrink the group.
  function letter(ctx,{x,y,w,h,size=5,valign='middle',rows=1,ink=C.plum,accent=C.leafD}){
    const to=ctx.to.trim(),msg=ctx.msg.trim(),from=ctx.from.trim(),lh=1.38;
    // a name line may take a second row when rows=2, otherwise it only shrinks
    const nameH=(t,w)=>{if(!t)return 0;return(rows>1&&TET.measure(t,'keo',name*1.06)>w*1.15?1.35:0)+1};
    let s=size,n=0,name,tall,a,b;
    for(;;){name=Math.max(s,3.3);n=msg?TET.wrap(msg,'tay',s,w).length:0;a=nameH(to&&'Gửi '+to,w);b=nameH(from,w*.9);
      tall=(a?(a+.75)*name:0)+n*s*lh+(b?(b+.75)*name:0);if(tall<=h||s<=2.6)break;s=Math.max(2.6,s*.97)}
    const y0=y+(valign==='middle'?Math.max(0,h-tall)/2:0),y1=y0+(a?(a+.75)*name:0),y2=y1+n*s*lh;
    const line=(t,k,yy,ww,right)=>!t?'':k>1?TET.block(t,{font:'keo',size:name*1.06,min:2.6,x:right?x+w-ww:x,y:yy-name*.2,w:ww,h:name*2.9,lh:1.3,align:right?'end':'start',fill:accent}):
      TET.fit(t,{font:'keo',size:name*1.06,x:right?x+w:x,y:yy+name,w:ww,anchor:right?'end':'start',fill:accent});
    return line(to&&'Gửi '+to,a,y0,w,false)+
      (msg?TET.block(msg,{font:'tay',size:s,min:s*.9,x,y:y1,w,h:n*s*lh+.1,lh,fill:ink}):'')+
      line(from,b,y2+name*.5,w*.9,true)}

  const rect=(w,h,fill)=>`<rect x="-1" y="-1" width="${w+2}" height="${h+2}" fill="${fill}"/>`;
  const land=(pts,w,h,seed)=>cut([...pts,[w+4,h+4,1],[-4,h+4,1]].map((p,i)=>i===0||i===pts.length-1?[p[0],p[1],1]:p),seed,.18,3);

  // loose petals drifting behind the jump
  const petal=(x,y,r,rot,seed,c=C.pale)=>G(x,y,1,rot,P(cut([[0,0],[-.45,-.5],[-.3,-1.05],[0,-.92,1],[.32,-1.02],[.42,-.45]].map(v=>[v[0]*r,v[1]*r]),seed,r*.02,r*.25),c));
  const petals=(L,c)=>L.map((p,i)=>petal(p[0],p[1],p[2],p[3],80+i,c)).join('');

  // Branch reaching in from the top left corner, used where the lettering is left blank.
  const branch=k=>G(0,0,k,0,P(limb([[-4,9,4.4],[12,13,3.4],[21,9,2.8],[36,15,2],[52,11,1]],140,0,1,.14),C.plum)+P(limb([[12,13,2.6],[20,22,1.8],[31,24,.9]],141,0,1,.1),C.plum)+P(limb([[36,15,1.6],[43,21,.8]],142,0,1,.08),C.plum)+
    G(31,24.5,1,95,bud(3,143))+G(43.5,21.5,1,140,bud(2.8,144))+G(52.5,10.8,1,75,bud(3.2,145))+G(27,11,1,-50,leafShape(9,146))+G(19,21,1,120,leafShape(8,147))+
    G(8,11,1,0,flower(12.5,148,{rot:20}))+G(38,12,1,0,flower(8,149,{rot:-14})));

  TET.designs.push({
    id:'de-con',name:'Dê con nhảy Tết',note:'Dê con ngậm trộm cành đào, nhảy phóc qua hàng bánh chưng.',
    ground:C.pale,ink:C.plum,giay:C.paper,edge:{front:C.pink,back:C.tang,flap:C.leaf},

    card(ctx){const K=kit(ctx),m=ctx.message&&(ctx.to+ctx.msg+ctx.from).trim(); // nothing to say: use the cover art
     
      const back=land(m?[[-4,80],[20,72],[48,76],[78,66],[104,62]]:[[-4,100],[24,90],[52,96],[80,82],[104,77]],100,140,60);
      const mid=land(m?[[-4,93],[26,88],[60,92],[104,84]]:[[-4,120],[26,113],[62,118],[104,108]],100,140,61);
      const top=land(m?[[-4,104],[22,102],[50,104.5],[78,102.5],[104,104]]:[[-4,133],[24,131],[60,134],[104,131]],100,140,62);
      const cakes=m?banh(K,15.5,71,-4,29,105.5,1)+banh(K,17,72,2,46.5,106.5)+banh(K,15,73,-3,63.5,105.5,2)
        :banh(K,20.5,71,-4,28,135,1)+banh(K,22.5,72,2,50.5,137)+banh(K,19.5,73,-4,72.5,135.5,2);
      return rect(100,140,C.pink)+
        P(back,C.soft)+K.clip(back,P(brush(0,55,100,70,-.15,60,64,14,.3),C.pale,'opacity=".7"'))+
        P(mid,C.tang)+K.clip(mid,P(brush(0,80,100,60,.05,60,65,12,.3),C.amber,'opacity=".8"'))+
        petals(m?[[7,52,4,-50],[13,64,3,20],[4,74,3.4,100]]:[[8,66,5,-50],[14,82,3.6,20],[5,94,4.2,100]])+
        (m?G(92,94,1,0,flower(15,66,{rot:10})):G(93,122,1,0,flower(20,66,{rot:10})))+
        cakes+P(top,C.paper)+(ctx.title.trim()?'':branch(m?.8:1.1))+
        (m?G(13,29.6,.67,0,goat(K,'leap')):G(11.4,43.3,.765,0,goat(K,'leap')))+
        bounce(ctx.title,m?{x:7,y:4,w:84,h:26.6,size:10.9,lines:2,fill:C.paper}:{x:8,y:6,w:85,h:46,tight:39,size:18.6,fill:C.paper})+
        (m?letter(ctx,{x:9,y:106,w:82,h:31,size:4.9}):'')},

    inside(ctx){const K=kit(ctx);
      const sky=cut([[-4,-4,1],[104,-4,1],[104,44,1],[76,50],[44,45],[18,50],[-4,46,1]],100,.18,3);
      return rect(100,140,C.paper)+P(sky,C.pale)+K.clip(sky,P(brush(0,0,100,50,-.15,40,101,12,.28),C.paper,'opacity=".7"'))+G(68,-2,.56,0,goat(K,'leap'))+petals([[54,40,4,-60],[43,37,3.4,10],[31,42,4,80],[19,39,3,-20],[8,34,3.6,40]],C.pink)+
        G(96,137,1,0,flower(17,67,{petal:C.pale,rot:14}))+
        letter(ctx,{x:12,y:56,w:76,h:64,size:5.2,rows:2})},

    front(ctx){const K=kit(ctx);
      const back=land([[-4,104],[20,96],[48,102],[84,86]],80,165,90),mid=land([[-4,132],[30,124],[84,130]],80,165,91),top=land([[-4,147],[30,145],[56,148],[84,145]],80,165,92);
      return rect(80,165,C.pink)+P(back,C.soft)+K.clip(back,P(brush(0,80,80,60,-.2,50,93,12,.3),C.pale,'opacity=".7"'))+
        P(mid,C.tang)+K.clip(mid,P(brush(0,120,80,40,.05,40,94,12,.3),C.amber,'opacity=".8"'))+
        G(4,128,1,0,flower(15,95,{rot:30}))+
        banh(K,22,96,-3,37,149,1)+banh(K,23,97,3,61,149.5)+banh(K,21,98,-6,50,127,2)+P(top,C.paper)+
        (ctx.wish.trim()?'':branch(.85))+petals([[8,62,4,-30],[15,72,3,40],[6,90,3.4,110]])+
        G(7,42.5,.62,0,goat(K,'climb'))+
        bounce(ctx.wish,{x:7,y:5.5,w:66,h:31,size:12.8,tight:29.5,fill:C.paper})+
        (ctx.to.trim()?TET.block('Gửi '+ctx.to.trim(),{font:'keo',size:4.8,min:2.6,x:7,y:148.8,w:49,h:14,lh:1.32,valign:'middle',fill:C.leafD}):'')+
        TET.text('2027',{font:'keo',size:4.8,x:73,y:157.4,anchor:'end',fill:C.plum})},
    back(ctx){const K=kit(ctx);
      // hoof prints run up the back and vanish under the flap; a slice of the cake is all that is left
      const print=(x,y,r)=>G(x,y,1.05,r,P(cut([[-.5,3],[-.7,-3.4,1],[-2.8,-.6],[-3,2.8]],110,.08,1.2)+cut([[.5,3],[.7,-3.4,1],[2.8,-.6],[3,2.8]],111,.08,1.2),C.amber));
      const path=[[13,155,38],[24,147,46],[30,135,20],[43,128,40],[47,115,8],[58,106,28],[56,92,-14],[63,81,2],[55,70,-26],[57,57,-6],[47,48,-30],[47,34,-8],[38,24,-26],[38,10,-4]];
      return rect(80,165,C.tang)+P(brush(0,0,80,165,1.2,90,112,12,.25),C.amber,'opacity=".35"')+path.map(p=>print(...p)).join('')+
        slice(K,26,94,1.1)+
        (ctx.from.trim()?TET.block(ctx.from.trim(),{font:'keo',size:5.6,min:3,x:36,y:139,w:37,h:19,lh:1.32,align:'end',valign:'bottom',fill:C.plum}):'')},

    // the flap is a dong leaf tied with bamboo string, like the cakes
    flap(ctx){const K=kit(ctx),cord=(L,s)=>P(limb(L,s,0,1,.05),C.leafD,'transform="translate(-.4 .6)"')+P(limb(L,s,0,1,.05),C.sand);
      return rect(80,28,C.leaf)+P(brush(-6,0,80,28,.02,110,120,26,.3),C.leafD,'opacity=".8"')+P(brush(-6,0,80,28,.02,50,121,18,.22),C.leafL,'opacity=".8"')+
        P(cut([[-4,-4,1],[50,-4,1],[42,12],[46,32,1],[-4,32,1]],122,.15,3),C.leafD,'opacity=".45"')+
        cord([[-2,14,1.1],[40,13.6,.9],[82,14.2,1.1]],123)+cord([[26,-2,1.1],[26.3,14,.9],[26,30,1.1]],124)+cord([[54,-2,1.1],[53.7,14,.9],[54,30,1.1]],125)},
  });

})();
