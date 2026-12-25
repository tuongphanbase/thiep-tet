// Sơn mài: lacquer strata, gold leaf, and a goat laid in crushed eggshell.
{
  const {rng,r2,text,block,fit,measure}=TET;
  const C={den:'#1c100d',nau:'#3a1710',son:'#a92a1b',sonDam:'#7c1d13',do2:'#5a1810',vang:'#d8a03c',vangSang:'#efc569',vangDam:'#a8722a',trung:'#f3e8cf',trung2:'#e5d4b0',trung3:'#fbf5e6',trung4:'#d3bd92',bong:'#b89c6e'};
  // ---- goat, drawn on a 120 x 120 grid, facing right, hind feet at y=98, front feet on a step at y=88.5
  const than='M17 46C15 42 15 37 18 34C18.500 38 20 41 24 43C32 39 42 42 50 41C57 40 61 35 64 29C66 24 69 20 74 18.500C79 17.500 83 20 86 24C89 27.500 93 31 96.500 34C98.500 36 98 38.800 95.500 39.600C92 40.600 88 39.700 84.500 39.500C81.500 40.500 80 43 79 47C78 53 75.500 57.500 71.500 61C71 65 69.800 69 67.300 73C65.800 77 66 81 66.500 85L69.500 88.500L62.500 88.500L61.300 83C60.800 79 61.200 75.500 60.700 71.500C59.500 68 56 66 52 66C46 67 40 66 36 64.500C34.500 69 30.500 71 27.600 74.500C25.800 77.500 26.500 82 27.200 87L28 94L31 98L24 98L22.400 93C21.300 87 20.500 81.500 19 76.500C17.800 74.500 18 73 18.600 71C18.800 67 18 64 17 60C15.700 55 16 50 17 46Z';
  const xa='M66 60C70 66 72.500 70 74.500 75C75.800 79 76 82 75.800 85L78.800 88.500L72 88.500L71.400 84C71.200 80 69.500 76.500 66 73L58 66ZM36 62C38 69 37 73.500 34.600 78C33.400 82 34.500 88 35.500 94L38.500 98L31.500 98L30.300 92C29.300 86.500 29 82 28.500 77L26 66Z';
  const rau='M88.500 39.500C89 45 86.500 50 82 55C82.500 49.500 80.500 45 81 40Z';
  const tai='M69 25C63 22 57 22.500 52.500 26.500C57 30.500 64 32 70 29.500Z';
  const sung='M76.500 19.500C74 7.500 63 1.500 51.500 4C42 6.500 36.500 13 35 22C40 15 46 12 53 12.500C61 13 66 17 69 22.500Z';
  const sungXa='M80 20C79 7 69 -2 57 -1.500C51 -1 46 1.500 42.500 5.500C50 3.500 58 4 64 8.500C70 13 73 17 74 21Z';

  // Crushed eggshell: a jittered Voronoi net with dark gaps, clipped to a shape.
  function vo(id,clip,[x0,y0,x1,y1],s,seed,tints,bg,tone){
    const R=rng(seed),nx=Math.ceil((x1-x0)/s)+4,ny=Math.ceil((y1-y0)/s)+4,P=[];
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)P.push([x0+(i-2+(j%2)/2+.5+(R()-.5)*.95)*s,y0+(j-2+.5+(R()-.5)*.95)*s,R()]);
    const D=tints.map(()=>'');
    for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
      const p=P[j*nx+i];if(p[2]<.012)continue;
      let g=[[p[0]-2*s,p[1]-2*s],[p[0]+2*s,p[1]-2*s],[p[0]+2*s,p[1]+2*s],[p[0]-2*s,p[1]+2*s]];
      for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){if(!u&&!v)continue;const q=P[(j+v)*nx+i+u];if(!q||i+u<0||i+u>=nx||j+v<0)continue;
        const a=q[0]-p[0],b=q[1]-p[1],l=Math.hypot(a,b),c=(a*(p[0]+q[0])+b*(p[1]+q[1]))/2-l*s*.055,o=[];
        for(let k=0;k<g.length;k++){const A=g[k],B=g[(k+1)%g.length],da=a*A[0]+b*A[1]-c,db=a*B[0]+b*B[1]-c;if(da<=0)o.push(A);if(da*db<0){const t=da/(da-db);o.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t])}}
        g=o;if(!g.length)break}
      if(g.length<3)continue;
      const k=tone?tone(p[0],p[1],p[2]):Math.floor(p[2]*tints.length);
      D[Math.max(0,Math.min(tints.length-1,k))]+='M'+g.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z';
    }
    return`<clipPath id="${id}"><path d="${clip}"/></clipPath><path d="${clip}" fill="${bg}"/><g clip-path="url(#${id})">`+D.map((d,i)=>`<path d="${d}" fill="${tints[i]}"/>`).join('')+'</g>'}

  // Gold leaf: overlapping squares of slightly different gold inside a shape.
  function vang(id,clip,[x0,y0,x1,y1],s,seed){const R=rng(seed);let o='';
    for(let y=y0;y<y1;y+=s)for(let x=x0;x<x1;x+=s){const q=R();if(q<.55)o+=`<path d="M${r2(x+R())} ${r2(y)}l${r2(s*(.7+R()*.5))} ${r2(R()*.5)}l${r2(-R()*.6)} ${r2(s*(.8+R()*.3))}l${r2(-s*.8)} ${r2(R()*.6)}z" fill="${q<.3?C.vangSang:'#c98f31'}" fill-opacity=".75"/>`}
    return`<clipPath id="${id}"><path d="${clip}"/></clipPath><path d="${clip}" fill="${C.vang}"/><g clip-path="url(#${id})">${o}</g>`}

  const khia=(()=>{// ridges across the near horn, following its arc
    let o='';for(let i=0;i<11;i++){const a=(-22-i*13.5)*Math.PI/180,w=1-i/13;o+=`<path d="M${r2(54+(15+w*1)*Math.cos(a))} ${r2(24+13.500*Math.sin(a)*1.02)}L${r2(54+23.500*Math.cos(a))} ${r2(25+22.500*Math.sin(a))}" stroke="${C.nau}" stroke-width="${r2(.55+w*.7)}"/>`}return o})();

  // u: unique id prefix, s: scale, vien: the colour of the thin seam around the shell
  function de(u,x,y,s,vien=C.den,lat=false){
    const t=(px,py,q)=>{const d=(px-20)/80*.8-(py-30)/60*1.9+q*1.7;return d>1.05?2:d>.35?0:d>-.5?1:3};
    return`<g transform="translate(${r2(x)} ${r2(y)}) scale(${lat?-s:s} ${s})">`
      +vo(u+'xa',xa,[26,58,80,100],2.6,5,[C.bong,'#a5885a','#c7ad80'],C.den)
      +vang(u+'sx',sungXa,[40,-4,82,24],7,3)
      +`<path d="${than}" fill="none" stroke="${vien}" stroke-width="2.4" stroke-linejoin="round"/>`
      +vo(u+'th',than,[14,16,99,99],2.7,11,[C.trung,C.trung2,C.trung3,C.trung4],C.den,t)
      +vo(u+'ra',rau,[79,38,90,56],2.1,4,[C.trung3,C.trung2],C.den)
      +`<path d="${sung}" fill="none" stroke="${vien}" stroke-width="2"/>`+vang(u+'su',sung,[34,2,78,24],7,8)+`<g clip-path="url(#${u}su)">${khia}</g>`
      +`<path d="${tai}" fill="none" stroke="${vien}" stroke-width="2"/>`+vo(u+'ta',tai,[52,20,71,32],2.1,9,[C.trung3,C.trung],C.den)
      +`<path d="M56.500 26.600C60 25.500 64 25.800 68 27.300C64 29 60 28.700 56.500 26.600Z" fill="${C.son}"/>`
      +`<path d="M79.500 26.200C81.500 24.300 84.500 24.600 86.300 27C84 28.700 81.300 28.500 79.500 26.200Z" fill="${C.den}"/><path d="M81.300 26.500h3.400" stroke="${C.vang}" stroke-width="1.1"/>`
      +`<path d="M94.300 34.600l1.900 .9M89.500 38.100C92 38.300 94 38 96 37" stroke="${C.den}" stroke-width=".8" fill="none" stroke-linecap="round"/>`
      +`<path d="M62.200 86L62.800 89L70 89L66.400 85ZM71.600 86L72 89L79.300 89L75.800 85ZM22.900 95L24 98.500L31.500 98.500L28 94ZM30.900 95L31.500 98.500L39 98.500L35.600 94Z" fill="${C.den}" stroke="${C.vangDam}" stroke-width=".35"/>`
      +'</g>'}

  // hoa mai in gold leaf
  function hoa(x,y,r,a,seed=1,nen=C.den){const R=rng(seed);let o='';
    for(let i=0;i<5;i++)o+=`<path transform="rotate(${r2(a+i*72+R()*8)})" d="M0 0C${r2(-r*.75)} ${r2(-r*.25)} ${r2(-r*.68)} ${r2(-r*1.02)} ${r2(-r*.12)} ${r2(-r)}C${r2(r*.1)} ${r2(-r*1.08)} ${r2(r*.75)} ${r2(-r*.95)} ${r2(r*.62)} ${r2(-r*.42)}Z" fill="${[C.vang,C.vangSang,C.vang,'#c98f31',C.vangSang][i]}" stroke="${nen}" stroke-width="${r2(r*.09)}"/>`;
    for(let i=0;i<9;i++){const t=(a+i*40+R()*14)*Math.PI/180,l=r*(.36+R()*.2);o+=`<path d="M0 0L${r2(l*Math.cos(t))} ${r2(l*Math.sin(t))}" stroke="${C.sonDam}" stroke-width="${r2(r*.055)}"/><circle cx="${r2(l*Math.cos(t))}" cy="${r2(l*Math.sin(t))}" r="${r2(r*.075)}" fill="${C.sonDam}"/>`}
    return`<g transform="translate(${x} ${y})">${o}<circle r="${r2(r*.12)}" fill="${C.son}"/></g>`}
  const nu=(x,y,r,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0C${-r} ${-r*.5} ${-r*.8} ${-r*2} 0 ${-r*2.2}C${r*.8} ${-r*2} ${r} ${-r*.5} 0 0Z" fill="${C.vangSang}"/><path d="M0 ${r*.35}C${-r*.9} 0 ${-r*.8} ${-r*.9} ${-r*.35} ${-r}L0 ${-r*.5}L${r*.4} ${-r}C${r*.8} ${-r*.9} ${r*.9} 0 0 ${r*.35}Z" fill="${C.vangDam}"/></g>`;

  // Polished strata: wavy bands that cut through layers of lacquer.
  function via(w,h,top,seed,cols,amp=5,step=6){const R=rng(seed);let o='',y=top;const p1=R()*6,p2=R()*6;
    cols.forEach((c,i)=>{let d=`M-3 ${h+3}L-3 ${r2(y)}`;for(let x=-3;x<=w+3;x+=1.500)d+=`L${r2(x)} ${r2(y+amp*Math.sin(x*.055+p1+i*.32)*(1-i*.07)+amp*.45*Math.sin(x*.13+p2+i*.55)+amp*.12*Math.sin(x*.41+i*2))}`;
      o+=`<path d="${d}L${w+3} ${h+3}Z" fill="${c}"/>`;y+=Array.isArray(step)?step[i%step.length]:step*(.55+R()*.9)});return o}
  // fine gold dust
  function bui(x0,y0,x1,y1,n,seed,c=C.vangDam){const R=rng(seed);let d='';for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0),s=.12+R()*R()*.55;d+=`M${r2(x)} ${r2(y)}l${r2(s)} ${r2(s*.3)}l${r2(-s*.4)} ${r2(s*.8)}z`}return`<path d="${d}" fill="${c}"/>`}
  const canh=(d,c)=>d.map(([p,w])=>`<path d="${p}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`).join('');

  function tranh(u,cy,r,s,chan){// the picture shared by the card and the cover; cy, r: the sun; s: goat scale; chan: where the hind feet stand
    const gx=51-58*s,gy=chan-98*s;
    return`<rect x="-1" y="-1" width="102" height="142" fill="${C.den}"/>`+bui(0,0,100,chan,170,21)
      +`<circle cx="54" cy="${cy}" r="${r}" fill="${C.son}"/><path d="M${54-r} ${cy}a${r} ${r} 0 0 0 ${2*r} 0a${r*1.08} ${r*.9} 0 0 1 ${-2*r} 0z" fill="${C.sonDam}"/>`
      +canh([['M-4 9L10 13L19 8.500L33 13.500L41 10L55 16L63 14',1.9],['M19 8.500L25 1L31 -3',1.2],[s>.7?'M33 13.500L38 21L46 23.500':'M33 13.500L37 20',1],['M10 13L12 23L8 31',1.2],['M12 23L18 28',.8],['M55 16L60 22',.7]],C.vangDam)
      +hoa(12,12,6.4,10,2)+hoa(31,13,5.2,40,3)+hoa(9,31,4.6,0,4)+(s>.7?hoa(46,24,4.3,20,5):'')+hoa(64,14,4,55,6)+nu(25,1.500,1.3,20)+nu(18.500,28,1.2,120)+nu(60,22,1.1,150)+nu(41,10,1.1,20)+nu(s>.7?38:37,s>.7?21:20,1,s>.7?200:150)
      +via(100,140,chan-12*s,7,[C.do2],4)+nui(gx,gy,s)+de(u+'d',gx,gy,s)}
  function nui(gx,gy,s){// a ledge with one step, cut through the lacquer layers
    const X=v=>r2(gx+v*s),Y=v=>r2(gy+v*s);let o='';
    [[0,C.vang],[1.200,C.den],[5,C.sonDam],[10,C.den],[11.500,C.son],[16.500,C.vangDam],[17.700,C.den]].forEach(([k,c],i)=>{const j=i*1.700,w=i*.8;
      o+=`<path d="M-2 142L-2 ${Y(107+k+w)}C${r2(gx*.4)} ${Y(104+k+w)} ${X(-2)} ${Y(98+k)} ${X(16)} ${Y(98+k)}L${X(42+j*.3)} ${Y(98.300+k)}C${X(49+j*.4)} ${Y(98+k)} ${X(51+j*.4)} ${Y(88.800+k)} ${X(58+j*.4)} ${Y(88.500+k)}L${X(82-j*.2)} ${Y(88.500+k)}C${X(92+j*.3)} ${Y(89+k)} ${X(94+j*.3)} ${Y(100+k)} ${X(108+j*.3)} ${Y(102+k)}C${X(120)} ${Y(103.500+k)} ${X(130)} ${Y(101+k+w)} 102 ${Y(103+k+w)}L102 142Z" fill="${c}"/>`});return o}

  function loi(ctx,o){// to, greeting, from in one column
    const {x,w,y,h,size,mau,phu}=o;let s='',top=y,bot=y+h;
    if(ctx.to){const z=o.nho||size*1.05;s+=block('Gửi '+ctx.to,{font:'thanh',size:z,min:z*.62,x,y:top,w,h:z*1.45,lh:1.2,align:o.align||'start',fill:phu});top+=z*1.75}
    if(ctx.from){const z=o.nho||size*1.05;s+=block(ctx.from,{font:'thanh',size:z,min:z*.62,x,y:bot-z*1.45,w,h:z*1.45,lh:1.2,align:o.ky||'end',valign:'bottom',fill:phu});bot-=z*1.75}
    if(ctx.msg)s+=block(ctx.msg,{font:'sach',size,min:2.3,x,y:top,w,h:bot-top,lh:1.42,align:o.align||'start',valign:o.valign||'top',fill:mau});
    return s}

  TET.designs.push({
    id:'son-mai',name:'Sơn mài vỏ trứng',note:'Dê cẩn bằng vỏ trứng, sừng và hoa mai dát vàng trên nền sơn son.',
    ground:'#7c1d13',ink:'#fbf0da',giay:'#fbf4e4',edge:{front:C.son,back:C.sonDam,flap:C.trung2},
    card(ctx){const u=ctx.uid;
      if(!ctx.message)return tranh(u,55,38,.79,ctx.title?102:112)+bui(0,120,100,140,30,31)+(ctx.title?block(ctx.title,{font:'co',size:10.4,min:4.8,x:7,y:117.500,w:86,h:19,lh:1.3,deu:true,align:'middle',valign:'middle',fill:C.vangSang}):'');
      const co=ctx.title;
      return tranh(u,44,31,.55,77.500)+bui(0,92,100,140,50,31)
        +(co?block(ctx.title,{font:'co',size:8.6,min:4.6,x:8,y:88.500,w:84,h:13,lh:1.3,deu:true,align:'middle',valign:'middle',fill:C.vangSang}):'')
        +loi(ctx,{x:11,w:78,y:co?102.500:93,h:co?32:41.500,size:4.5,mau:C.trung,phu:C.vangSang})},
    inside(ctx){const u=ctx.uid;
      return`<rect x="-1" y="-1" width="102" height="142" fill="#fbf4e4"/>`+canh([['M104 8L90 12L81 8L68 13L58 11',1.700],['M81 8L76 1L70 -3',1.1],['M90 12L88 23L92 31',1.1]],C.vangDam)
        +hoa(88,12,6.2,10,2,'#fbf4e4')+hoa(68,13,4.8,40,3,'#fbf4e4')+hoa(91.500,31,4.2,0,4,'#fbf4e4')+nu(76,1.500,1.2,-20)+nu(58,11,1.1,-80)
        +via(100,140,127,7,[C.vang,C.sonDam,C.den],2.2,[1.1,5])
        +loi(ctx,{x:12,w:76,y:40,h:78,size:5.2,mau:C.nau,phu:C.son})},
    front(ctx){const u=ctx.uid,s=.66,gx=80-9,gy=20;
      const X=v=>r2(gx-v*s),Y=v=>r2(gy+v*s);let da='';
      [[0,C.vangSang],[1.3,C.den],[6,C.do2],[12,C.vangDam],[13.200,C.den]].forEach(([k,c],i)=>{const j=i*1.400;
        da+=`<path d="M${X(-30)} 170L${X(-30)} ${Y(166+k)}C${X(-10-j)} ${Y(158+k)} ${X(2-j)} ${Y(140+k)} ${X(4-j*.5)} ${Y(116+k)}C${X(4)} ${Y(104+k)} ${X(10)} ${Y(98+k)} ${X(20)} ${Y(98+k)}L${X(44)} ${Y(98.500+k)}C${X(50+j*.3)} ${Y(98+k)} ${X(52+j*.3)} ${Y(89+k)} ${X(58+j*.3)} ${Y(88.500+k)}L${X(80)} ${Y(88.500+k)}C${X(90)} ${Y(89+k)} ${X(88+j*.3)} ${Y(112+k)} ${X(92+j*.4)} ${Y(128+k)}C${X(95+j)} ${Y(146+k)} ${X(106)} ${Y(158+k)} ${X(122)} ${Y(164+k)}L${X(122)} 170Z" fill="${c}"/>`});
      return`<rect x="-1" y="-1" width="82" height="167" fill="${C.son}"/>`+bui(0,0,80,120,120,41,C.vang)
        +`<circle cx="40" cy="36" r="27" fill="${C.den}"/><path d="M13 36a27 27 0 0 0 54 0a30 24 0 0 1 -54 0z" fill="${C.nau}"/>`
        +canh([['M84 6L70 10L62 6L51 10.500L43 8',1.700],['M62 6L58 -3',1.1],['M70 10L69 20L73 28L71 36',1.1],['M69 20L64 24',.8]],C.den)
        +hoa(69,10,5.6,10,2,C.son)+hoa(51,10.500,4.3,40,3)+hoa(71.500,36.500,4,0,4,C.son)+nu(58.500,-.500,1.2,-20)+nu(43,8,1.1,-70)+nu(64,24,1.1,-130)
        +da+de(u+'d',gx,gy,s,C.den,true)
        +(ctx.wish?block(ctx.wish,{font:'co',size:9.600,min:4.5,x:7,y:126,w:66,h:25,lh:1.3,deu:true,align:'middle',valign:'middle',fill:C.vangSang}):'')
        +(ctx.to?block('Gửi '+ctx.to,{font:'thanh',size:4.7,min:2.9,x:8,y:151.500,w:64,h:8,lh:1.25,align:'middle',valign:'middle',fill:C.trung}):text('Đinh Mùi 2027',{font:'thanh',size:4.7,x:40,y:157,anchor:'middle',fill:C.trung}))},
    back(ctx){const u=ctx.uid;
      return`<rect x="-1" y="-1" width="82" height="167" fill="${C.sonDam}"/>`+bui(0,0,80,110,120,51,C.vangDam)
        +vo(u+'tr','M40 58a17 17 0 1 0 0.010 0ZM40 58',[22,57,58,93],2.1,17,[C.trung,C.trung2,C.trung3,C.trung4],C.den)
        +canh([['M-3 100L12 94L20 97L33 88L41 89L52 80',1.500],['M20 97L27 101L36 100',1],['M33 88L34 80',.8]],C.den)
        +hoa(33,87,4.6,10,2)+hoa(52,80,4,30,3)+hoa(12,94,3.8,0,4,C.sonDam)+nu(37,100,1.1,95)+nu(34,79.500,1,5)
        +via(80,165,121,9,[C.vang,C.den,C.do2,C.son,C.vangDam,C.den],4.5,[1,6,5,7,1,9])
        +(ctx.from?block(ctx.from,{font:'thanh',size:6,min:3.2,x:9,y:147,w:62,h:12,lh:1.2,align:'middle',valign:'middle',fill:C.vangSang}):text('Đinh Mùi 2027',{font:'thanh',size:5,x:40,y:156,anchor:'middle',fill:C.vangSang}))},
    flap(ctx){const u=ctx.uid;
      return vo(u+'fl','M-2 -2H82V30H-2Z',[-2,-2,82,30],2.5,23,[C.trung,C.trung2,C.trung3,C.trung4],C.den,(x,y,q)=>{const d=14+3*Math.sin(x*.09)+1.5*Math.sin(x*.21);return y<d-7?(q<.6?0:2):q<.5?1:q<.8?0:3})
        +via(80,28,20,3,[C.vang,C.son],1.6,[1.1])}
  });
}
