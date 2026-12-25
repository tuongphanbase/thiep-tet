// Gạch bông: cement floor tiles. One tile carries one ridged horn and is laid in quarter turns;
// four of them close into a round rosette with four horns. A border tile shows the same ridges unrolled. Everything sits on the tile module.
(()=>{
  const RED='#d6402b', TEAL='#12504f', CREAM='#f6ead2', GOLD='#e6a42e', PINK='#eeb5a0';
  const PALE='#fbf5e8', SHADE='#ecd9b8';            // tints of the cream
  const M=100/6;                                    // card module: six tiles across
  const r2=v=>Math.round(v*100)/100, RAD=Math.PI/180;
  const pt=(cx,cy,r,a)=>r2(cx+r*Math.cos(a*RAD))+' '+r2(cy+r*Math.sin(a*RAD));
  const path=(d,f)=>`<path d="${d}" fill="${f}"/>`;
  const rect=(x,y,w,h,f)=>`<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" fill="${f}"/>`;
  const disc=(x,y,r,f)=>`<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="${f}"/>`;
  const at=(x,y,s,body,rot=0)=>`<g transform="translate(${r2(x)} ${r2(y)})${rot?` rotate(${rot})`:''} scale(${+s.toFixed(4)})">${body}</g>`;
  const mirror=b=>b+`<g transform="scale(-1 1)">${b}</g>`;
  // leaf made of two circular arcs, from a to b, bulge = radius / length
  const leaf=(ax,ay,bx,by,k,f)=>{const R=r2(Math.hypot(bx-ax,by-ay)*k);return path(`M${ax} ${ay}A${R} ${R} 0 0 1 ${bx} ${by}A${R} ${R} 0 0 1 ${ax} ${ay}Z`,f)};

  // Ridged horn: a tapering band wound round (cx,cy). Each ridge is one flat piece with a thin groove piece after it.
  function horn({cx,cy,from,sweep,r0,r1,w0,w1,n,main,groove,step=.06,cut=.3,rise=0}){
    const R=t=>r0*Math.pow(r1/r0,t), W=t=>w0+(w1-w0)*t; let s='';
    const piece=(t0,t1,k0,k1,f)=>{const o=[],i=[],q=Math.max(2,Math.ceil(sweep*(t1-t0)/7));
      for(let j=0;j<=q;j++){const u=j/q,t=t0+(t1-t0)*u,a=from+sweep*t,k=k0+(k1-k0)*u;o.push(pt(cx,cy,R(t)*k,a));i.unshift(pt(cx,cy,Math.max(0,R(t)-W(t)),a))}
      return path('M'+o.join('L')+'L'+i.join('L')+'Z',f)};
    if(rise){const x0=cx-r0,x1=x0+w0,k=Math.round(rise/(r0*sweep/n*RAD)),h=rise/k;
      for(let j=0;j<k;j++){const y=cy+rise-j*h;s+=path(`M${r2(x0)} ${r2(y)}L${r2(x0+step*r0)} ${r2(y-h*(1-cut))}H${r2(x1)}V${r2(y)}Z`,main)+rect(x0+step*r0,y-h,w0-step*r0,h*cut,groove)}}
    for(let j=0;j<n;j++){const a=j/n,b=(j+1-cut)/n,c=(j+1)/n;s+=piece(a,b,1,1-step,main)+(j<n-1?piece(b,c,1-step,1-step,groove):piece(b,c,1-step,1-step,main))}
    return s}

  // The big goat, front view. x=0 is the middle of the face, y=0 the brow. About 110 wide; horns end near y=-46, beard near y=80.
  function goat({rise=12,long=0,horn1=GOLD,horn2=TEAL,dark=TEAL,mark=RED,eyeOfHorn=RED,ground=RED}={}){
    const L=long, y=v=>r2(v+L);
    const horns=mirror(disc(30.5,-5-rise,18,ground)+horn({cx:30.5,cy:-5-rise,from:180,sweep:460,r0:28,r1:8.5,w0:14,w1:4.4,n:16,main:horn1,groove:horn2,rise})+disc(30.5,-5-rise,3.2,eyeOfHorn));
    const ears=mirror(leaf(12,8,51,15,.6,CREAM)+leaf(18,10.4,45,14.6,.62,PINK));
    // beard: tapering locks, light on the left and in shade on the right
    const lock=(x0,x1,xt,yt)=>`M${x0} ${y(46)}H${x1}L${xt} ${y(yt)}Z`;
    const beard=(k,f)=>path([[10,5,9.6,64],[7.6,1.6,6.2,71],[4.4,0,0,83]].map(([a,b,c,d])=>lock(k*a,k*b,k*c,d)).join(''),f);
    const half=`M0 -7H16.6L18.4 3V14L10.5 ${y(40)}V${y(46)}A10.5 10.5 0 0 1 0 ${y(56.5)}Z`;
    const face=path(half,SHADE)+`<g transform="scale(-1 1)">${path(half,CREAM)}</g>`;
    // brow: a coloured wedge with a five-petal apricot flower made of discs
    let blaze=path(`M-9.5 -7H9.5L0 ${y(33)}Z`,mark);
    for(let i=0;i<5;i++)blaze+=disc(3.3*Math.sin(i*72*RAD),1.6-3.3*Math.cos(i*72*RAD),2.35,GOLD);
    blaze+=disc(0,1.6,1.5,mark);
    // eye: dark ring, wide gold iris under a level lid, slot pupil lying flat
    const eye=mirror(disc(11.6,12,5.8,dark)+path('M8 9A4.7 4.7 0 1 0 15.2 9Z',GOLD)+rect(7.9,10.9,7.4,2.5,dark));
    const nose=path(`M-7.5 ${y(39)}H7.5L1 ${y(46.5)}V${y(51)}H-1V${y(46.5)}Z`,dark)+mirror(path(`M2 ${y(40.3)}H5.2A3.2 3.2 0 0 1 2 ${y(43.5)}Z`,PINK));
    return horns+ears+beard(-1,CREAM)+beard(1,SHADE)+face+blaze+eye+nose}

  // The floor tile, 100 x 100. The rosette centre is the corner 0,0: one great ridged horn grows out of it and curls
  // inside the quarter circle; half an ear lies on each edge. Four quarter turns make a wheel of four horns and four ears.
  function tile({star=TEAL,round=CREAM,h1=RED,h2=CREAM,ear=GOLD,eye=TEAL,hub=GOLD,hub2=RED,far=GOLD,far2=RED}={}){
    return rect(0,0,100,100,star)+path('M0 0H100A100 100 0 0 1 0 100Z',round)
      +path('M100 100V74A26 26 0 0 0 74 100Z',far)+path('M100 100V87A13 13 0 0 0 87 100Z',far2)
      +horn({cx:46,cy:46,from:214,sweep:405,r0:47,r1:20,w0:22,w1:7,n:11,main:h1,groove:h2,cut:.13,step:.08})+disc(46,46,7.6,eye)
      +path('M64 0H98A24 24 0 0 1 64 0ZM0 64V98A24 24 0 0 0 0 64Z',ear)
      +path('M0 0H26A26 26 0 0 1 0 26Z',hub)+path('M0 0H13A13 13 0 0 1 0 13Z',hub2)}
  // Lay cols x rows tiles of size m. px, py (0 or 1) say on which grid lines the rosette centres fall.
  // skip(i,j) leaves a tile out. Then the grout and a few chips along it.
  function floor(ctx,name,x,y,cols,rows,m,px,py,look={},{skip=()=>false,grout=SHADE,seed=7}={}){
    const id=ctx.uid+name, rnd=TET.rng(seed); let s=`<defs><g id="${id}">${tile(look)}</g></defs>`, over='';
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){ if(skip(i,j))continue;
      const L=(i+px)%2===0, T=(j+py)%2===0, turn=T?(L?0:90):(L?270:180);
      s+=`<use href="#${id}" transform="translate(${r2(x+(L?i:i+1)*m)} ${r2(y+(T?j:j+1)*m)}) rotate(${turn}) scale(${(m/100).toFixed(5)})"/>`;
      over+=`M${r2(x+i*m)} ${r2(y+j*m)}h${r2(m)}v${r2(m)}h${r2(-m)}Z`;
      if(rnd()<.7){const v=rnd()<.5,q=(.15+.7*rnd())*m,e=.35+.5*rnd(),d=.3+.45*rnd(),X=x+i*m,Y=y+j*m;
        s+=v?path(`M${r2(X)} ${r2(Y+q)}l${r2(d)} ${r2(e*.4)}l${r2(-d*.3)} ${r2(e*.7)}l${r2(-d*.7)} ${r2(e*.3)}Z`,grout):path(`M${r2(X+q)} ${r2(Y)}l${r2(e*.4)} ${r2(d)}l${r2(e*.8)} ${r2(-d*.3)}l${r2(e*.2)} ${r2(-d*.7)}Z`,grout)}}
    return s+`<path d="${over}" fill="none" stroke="${grout}" stroke-width=".22"/>`}
  // Border tile: the ridges of a horn unrolled into a straight band, five to a tile, with a grout line above.
  function skirt(x,y,n,m,h,bg,f){let s=rect(x,y,n*m,h,bg);const u=m/5,a=h*.24,b=h*.76;
    for(let i=0;i<n*5;i++){const X=x+i*u;s+=path(`M${r2(X+u*.12)} ${r2(y+a)}L${r2(X+u*.88)} ${r2(y+a+h*.1)}V${r2(y+b-h*.1)}L${r2(X+u*.12)} ${r2(y+b)}Z`,f)}
    return s+rect(x,y-.11,n*m,.22,SHADE)}

  // Real top and bottom of a line in 1/1000 em, so stacked accents can be set tight without touching.
  function reach(str,font){let top=0,low=0;for(const c of str){const g=TET.FONTS[font].g[c];if(!g||!g[1])continue;
      for(const m of g[1].matchAll(/([MLQV])([^A-Z]*)/g)){const n=m[2].match(/-?\d+/g).map(Number);for(let i=m[1]==='V'?0:1;i<n.length;i+=m[1]==='V'?1:2){top=Math.min(top,n[i]);low=Math.max(low,n[i])}}}
    return{top:-top/1000,low:low/1000}}
  // Shop-sign lettering: break the words into lines, set every line to the full width, take the breaking that fills the box best.
  function setSign(str,{w,h,gap=1.4,most=4}){
    const words=String(str).normalize('NFC').toLocaleUpperCase('vi').trim().split(/\s+/).filter(Boolean), n=words.length;
    let best=null;
    for(let bits=0;bits<1<<Math.min(n-1,12);bits++){const L=[[words[0]]];for(let i=1;i<n;i++)bits>>(i-1)&1?L.push([words[i]]):L[L.length-1].push(words[i]);
      if(L.length>most)continue;
      const rows=L.map(a=>{const t=a.join(' ');return{t,s:w/TET.measure(t,'bien',1),...reach(t,'bien')}}), least=Math.min(...rows.map(r=>r.s));
      rows.forEach(r=>r.s=Math.min(r.s,least*1.45));
      const tall=rows.reduce((q,r)=>q+r.s*(r.top+r.low),0), k=Math.min(1,(h-gap*(rows.length-1))/tall);
      rows.forEach(r=>r.s*=k);
      const area=rows.reduce((q,r)=>q+r.s*r.s*TET.measure(r.t,'bien',1),0), score=area*Math.pow(least*k/Math.max(...rows.map(r=>r.s)),.8)*Math.pow(.88,L.filter(a=>a.length%2).length);
      if(!best||score>best.score)best={score,rows,gap,tall:tall*k+gap*(rows.length-1),small:Math.min(...rows.map(r=>r.s))}}
    return best}
  // The sign panel gives as many tile columns back to the floor as the lettering can spare. Returns the panel and the columns kept.
  function sign(str,{x,y,w,h,m,give,pad,foot=0,bg,fill}){
    let set=null,cols=0;
    for(let c=0;c<=give;c++){const t=setSign(str,{w:w-c*m-2*pad,h:h-2*pad-foot});if(!set||t.small>=set.small*.97)set=t,cols=c}
    let cy=y+pad+(h-2*pad-foot-set.tall)/2, s=rect(x,y,w-cols*m,h,bg);
    for(const r of set.rows){cy+=r.s*r.top;s+=TET.text(r.t,{font:'bien',size:r.s,x:x+pad,y:cy,fill});cy+=r.s*r.low+set.gap}
    return{body:s,cols}}

  // The narrowest width that still breaks a text into the same number of lines, so no word is left alone at the end.
  function even(t,font,z,w){const n=TET.wrap(t,font,z,w).length;let q=w;while(q>w*.5&&TET.wrap(t,font,z,q*.97).length===n)q*=.97;return q}
  // To, greeting, from as one column in a box; type shrinks until all of it fits, missing parts leave no gap.
  function letter(ctx,{x,y,w,h,size,min=2.6,fill,name}){
    const font='tron', lh=1.4, wrap=(t,z)=>t?TET.wrap(t,font,z,w):[],
      names=(t,z)=>!t?[]:TET.measure(t,font,z)<w*1.2?[t]:TET.wrap(t,font,z,even(t,font,z,w)); let z=size, A, L, B, tall;
    for(;;z*=.97){A=names(ctx.to&&'Gửi '+ctx.to,z*1.05);L=wrap(ctx.msg,z);B=names(ctx.from,z*1.05);
      tall=(A.length+L.length+B.length)*z*lh+((A.length>0)+(B.length>0))*z*.35; if(tall<=h||z<=min)break}
    let cy=y+(h-tall)/2, s='';
    const put=(t,f,k,end)=>{s+=TET.fit(t,{font,size:z*k,w:w+.5,x:end?x+w:x,y:cy+z*1.05,anchor:end?'end':'start',fill:f});cy+=z*lh};
    A.forEach(t=>put(t,name,1.05)); if(A.length)cy+=z*.35;
    L.forEach(t=>put(t,fill,1)); if(B.length)cy+=z*.35;
    B.forEach(t=>put(t,name,1.05,true));
    return s}

  function card(ctx){
    const hasT=!!ctx.title, hasM=!!(ctx.message&&(ctx.to||ctx.msg||ctx.from));
    const top=hasT?(hasM?2*M:40):0, foot=hasM?40:0, room=140-top-foot, rows=Math.floor(room/M+.01), rest=room-rows*M;
    const ring=rows>4, hy=top+(ring?M:0), hrows=ring?rows-2:rows, hh=hrows*M;
    // the hero is one special tile, four modules wide; its two lower corners go back to the floor
    const hero=(i,j)=>{const q=j-(ring?1:0);return i>0&&i<5&&q>=0&&q<hrows&&!(q===hrows-1&&(i===1||i===4))};
    let s=rect(0,0,100,140,RED)+floor(ctx,'t',0,top,6,rows,M,1,1,{}, {skip:hero});
    if(rest>.1)s+=skirt(0,140-rest,6,M,rest,TEAL,GOLD);
    const k=ring?.62:.505, rise=ring?12+(hh-4*M)/k:10;
    s+=at(50,hy+hh/2+(rise-38)/2*k-(ring?9:0),k,goat({rise,mark:TEAL,eyeOfHorn:CREAM}));
    if(hasT){const t=sign(ctx.title,{x:0,y:0,w:100,h:top,m:M,give:2,pad:3.6,bg:TEAL,fill:CREAM});
      if(t.cols)s+=floor(ctx,'u',100-t.cols*M,top-3*M,t.cols,3,M,t.cols%2?0:1,0,{},{seed:3});
      s+=t.body}
    if(hasM)s+=rect(0,100,100,40,PALE)+letter(ctx,{x:7,y:104.5,w:86,h:31.5,size:5.3,fill:TEAL,name:RED});
    return s}

  function inside(ctx){
    return rect(0,0,100,140,PALE)+floor(ctx,'t',0,140-M,6,1,M,1,1,{star:PINK,round:PALE,far:PALE,far2:PINK})+skirt(0,140-M-5,6,M,5,PALE,PINK)
      +letter(ctx,{x:12,y:12,w:76,h:98,size:5.8,fill:TEAL,name:RED})}

  function front(ctx){
    const m=20, words=!!(ctx.wish||ctx.to);
    let s=rect(0,0,80,165,RED)+floor(ctx,'t',0,0,4,words?5:7,m,1,0,{},{skip:(i,j)=>j>0&&j<4||j===4&&(i===1||i===2)});
    s+=at(40,54.5,.565,goat({rise:30,mark:TEAL,eyeOfHorn:CREAM}));
    if(ctx.wish){const to=ctx.to&&'Gửi '+ctx.to, two=to&&TET.measure(to,'tron',4)>72;
      const t=sign(ctx.wish,{x:0,y:100,w:80,h:40,m,give:two?0:1,pad:4,foot:two?11:to?7:0,bg:TEAL,fill:CREAM});
      if(t.cols)s+=floor(ctx,'u',60,100,1,2,m,0,1,{},{seed:3});
      s+=t.body;
      if(two)s+=TET.block(to,{font:'tron',size:4.2,min:2.6,x:4,y:126,w:72,h:11,lh:1.3,valign:'bottom',fill:GOLD});
      else if(to)s+=TET.fit(to,{font:'tron',size:4.6,w:72-t.cols*m,x:4,y:135.7,fill:GOLD})}
    else if(ctx.to)s+=rect(0,100,80,40,TEAL)+TET.block('Gửi '+ctx.to,{font:'tron',size:7,x:6,y:104,w:68,h:32,valign:'middle',fill:CREAM});
    '2027'.split('').forEach((c,i)=>{s+=rect(i*m,140,m,m,i%2?CREAM:GOLD)+TET.text(c,{font:'bien',size:22,x:i*m+m/2,y:157.7,anchor:'middle',fill:i%2?RED:TEAL})});
    return s+skirt(0,160,4,m,5,TEAL,GOLD)}

  function back(ctx){
    let s=rect(0,0,80,165,TEAL)+floor(ctx,'t',0,0,4,8,20,1,0)+skirt(0,160,4,20,5,TEAL,GOLD);
    if(ctx.from){const q=even(ctx.from,'tron',5.6,50)+.1;s+=rect(10,80,60,40,PALE)+TET.block(ctx.from,{font:'tron',size:5.6,min:2.6,x:40-q/2,y:84,w:q,h:32,align:'middle',valign:'middle',fill:TEAL})}
    return s}
  const flap=ctx=>skirt(0,0,4,20,8,RED,GOLD)+floor(ctx,'t',0,8,4,1,20,1,1);

  TET.designs.push({
    id:'gach', name:'Gạch bông', note:'Nền gạch bông nhà xưa, sừng dê cuộn thành hoa gạch.',
    ground:'#e6a42e', ink:'#22302a', giay:PALE, edge:{front:RED,back:CREAM,flap:RED},
    card,inside,front,back,flap
  });
})();
