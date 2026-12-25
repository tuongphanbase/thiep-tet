// Print sheets (A4, millimetres) and file export. Uses TET from ve.js.
{
  const {svg,r2,text}=TET;let n=0;
  const uid=()=>'t'+(n++)+'_';
  const c=(d,chu,them={})=>({...d,...chu,...them,uid:uid()});
  const o=(x,y,w,h,vw,vh,body,extra='')=>`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${vw} ${vh}" overflow="hidden" ${extra}>${body}</svg>`;
  const net=(d,dut)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width=".5" stroke-opacity=".55"/><path d="${d}" fill="none" stroke="#222" stroke-width=".22" ${dut?'stroke-dasharray="2.2 1.6"':''}/>`;
  const chu=(s,x,y,size=3.1,anchor='start')=>text(s,{font:'tron',size,x,y,anchor,fill:'#333'});
  function thuoc(x,y){// a 5 cm ruler, to check that the printer did not scale the sheet
    let t=`<path d="M${x} ${y}h50" stroke="#222" stroke-width=".3"/>`;for(let i=0;i<=50;i+=5)t+=`<path d="M${x+i} ${y}v${i%10?-1.6:-2.8}" stroke="#222" stroke-width=".3"/>`;
    return t+chu('Đo vạch này phải đúng 5 cm',x+53,y,3)}

  // Folding card: 200 x 280 mm, printed on one side, folded twice into 100 x 140 mm.
  function thiepGap(d,t){const X=5,Y=8.5,W=100,H=140,u=uid();
    const trang={to:'',msg:'',from:'',wish:'',title:''};
    const bia=o(X+W,Y+H,W,H,100,140,d.card(c({},t,{message:false})));
    const sau=o(X,Y+H,W,H,100,140,`<g transform="translate(0 ${r2(140-165*1.25)}) scale(1.25)">${d.back(c({},t,trang))}</g>`);
    const trong=`<g transform="translate(${X+W} ${Y+H}) rotate(180)">${o(0,0,W,H,100,140,d.inside(c({},t)))}</g>`;
    const trai=`<rect x="${X+W}" y="${Y}" width="${W}" height="${H}" fill="${d.giay}"/>`;
    return svg(210,297,`<rect width="210" height="297" fill="#fff"/>`+trai+trong+sau+bia
      +net(`M${X} ${Y}h200v280h-200z`)+net(`M${X} ${Y+H}h200`,1)+net(`M${X+W} ${Y}v280`,1)
      +thuoc(X+2,294.500)+chu('Cắt nét liền, gấp nét đứt',205,294.500,3,'end'),'width="210mm" height="297mm"')}

  // Four flat cards on a sheet.
  function bonThiep(d,t){const X=5,Y=8.5;let s='';
    for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]])s+=o(X+i*100,Y+j*140,100,140,100,140,d.card(c({},t,{message:true})));
    return svg(210,297,`<rect width="210" height="297" fill="#fff"/>${s}`+net(`M${X} ${Y}h200v280h-200zM${X} ${Y+140}h200M${X+100} ${Y}v280`)+thuoc(X+2,294.500)+chu('Cắt theo nét liền',205,294.500,3,'end'),'width="210mm" height="297mm"')}

  // Envelope net: [side tab][front][back], closing flap above the front, glue flap below it. Finished size 80 x 165 mm.
  const F={x:25,y:50,w:80,h:165,tab:12,nap:28,day:14};
  function baoIn(d,t){const u=uid(),{x,y,w,h,tab,nap,day}=F,b=1.6;
    const mat=d.front(c({},t)),lung=d.back(c({},t)),napV=d.flap(c({},t));
    const guong=(id,px,ph,vh,cw,m)=>`<svg x="${cw[0]}" y="${cw[1]}" width="${cw[2]}" height="${cw[3]}" viewBox="${cw.join(' ')}" overflow="hidden"><g transform="${m}"><use href="#${id}"/></g></svg>`;
    let s=`<rect width="210" height="297" fill="#fff"/>`;
    s+=`<g id="${u}f">${o(x,y,w,h,80,165,mat)}</g><g id="${u}b">${o(x+w,y,w,h,80,165,lung)}</g>`;
    // colour runs a little past every cut, by mirroring the picture, so a slightly crooked cut shows no white
    s+=guong(u+'f',0,0,0,[x-b,y,b,h],`translate(${2*x} 0) scale(-1 1)`)+guong(u+'f',0,0,0,[x,y+h,w,b],`translate(0 ${2*(y+h)}) scale(1 -1)`)
      +guong(u+'b',0,0,0,[x+2*w,y,b,h],`translate(${2*(x+2*w)} 0) scale(-1 1)`)+guong(u+'b',0,0,0,[x+w,y+h,w,b],`translate(0 ${2*(y+h)}) scale(1 -1)`)+guong(u+'b',0,0,0,[x+w,y-b,w,b],`translate(0 ${2*y}) scale(1 -1)`);
    s+=`<clipPath id="${u}n"><path d="M${x-.4} ${y+.05}L${x+8-b} ${y-nap-b}H${x+w-8+b}L${x+w+.4} ${y+.05}Z"/></clipPath><g clip-path="url(#${u}n)"><g transform="translate(${x-2.8} ${y-nap*1.07}) scale(1.07)">${napV}</g></g>`;
    const gach=(id,p,X0,Y0,W0,H0)=>{let g='';for(let k=-H0;k<W0;k+=2.4)g+=`M${r2(X0+k)} ${r2(Y0+H0)}l${H0} ${-H0}`;return`<clipPath id="${id}"><path d="${p}"/></clipPath><path clip-path="url(#${id})" d="${g}" stroke="#bbb" stroke-width=".2"/>`};
    const pt=`M${x-b} ${y+b}V${y+h-b}L${x-tab} ${y+h-6}V${y+6}Z`,pd=`M${x+b} ${y+h+b}H${x+w-b}L${x+w-6} ${y+h+day}H${x+6}Z`;
    s+=gach(u+'g1',pt,x-tab,y,tab,h)+gach(u+'g2',pd,x,y+h,w,day);
    s+=`<rect x="${x+w/2-8}" y="${y+h+5.300}" width="16" height="5.400" fill="#fff"/>`+chu('Bôi hồ',x+w/2,y+h+9.100,3.2,'middle')
      +`<rect x="${x-tab+3.200}" y="${y+h/2-8}" width="5.400" height="16" fill="#fff"/><g transform="translate(${x-tab+7} ${y+h/2}) rotate(-90)">${chu('Bôi hồ',0,0,3.2,'middle')}</g>`;
    s+=net(`M${x} ${y}L${x+8} ${y-nap}H${x+w-8}L${x+w} ${y}H${x+2*w}V${y+h}H${x+w}L${x+w-6} ${y+h+day}H${x+6}L${x} ${y+h}L${x-tab} ${y+h-6}V${y+6}Z`)
      +net(`M${x} ${y}H${x+w}M${x} ${y+h}H${x+w}M${x} ${y}V${y+h}M${x+w} ${y}V${y+h}`,1);
    s+=thuoc(25,246)+chu('1. Cắt theo nét liền, gấp theo nét đứt.',25,256,3.6)+chu('2. Gấp hai mép gạch chéo vào trong rồi bôi hồ.',25,262.500,3.6)+chu('3. Gập mặt sau đè lên hai mép, miết cho dính.',25,269,3.6)+chu('4. Cho tiền vào, gập nắp trên xuống.',25,275.500,3.6);
    return svg(210,297,s,'width="210mm" height="297mm"')}

  // How the closed envelope looks from behind.
  function lungBao(d,t){const u=uid();
    return svg(80,165,d.back(c({},t))+`<path d="M0 0L8.600 28.800H71.400L80 0Z" fill="#000" fill-opacity=".22"/><clipPath id="${u}k"><path d="M0 0L8 28H72L80 0Z"/></clipPath><g clip-path="url(#${u}k)"><g transform="translate(80 28) rotate(180)">${d.flap(c({},t))}</g></g>`)}

  const thiep=(d,t,message=true)=>svg(100,140,d.card(c({},t,{message})));
  const mat=(d,t)=>svg(80,165,d.front(c({},t)));

  // SVG -> canvas. Everything is a path, so nothing has to load and the canvas stays clean.
  async function anh(s,w,h,type='image/png',q){
    s=s.replace(/^<svg ([^>]*?)>/,(m,a)=>`<svg ${a.replace(/\s(width|height)="[^"]*"/g,'')} width="${w}" height="${h}">`);
    const url=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));
    try{const im=new Image();im.width=w;im.height=h;await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(new Error('svg'));im.src=url});
      const k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);
      const b=await new Promise(ok=>k.toBlob(ok,type,q));k.width=k.height=0;if(!b)throw new Error('canvas');return b}
    finally{URL.revokeObjectURL(url)}}

  // One A4 page holding one 300 dpi picture.
  async function pdf(s){const W=2480,H=3508,j=new Uint8Array(await(await anh(s,W,H,'image/jpeg',.93)).arrayBuffer());
    const e=new TextEncoder(),P=[],off=[];let len=0;const add=x=>{const b=typeof x==='string'?e.encode(x):x;P.push(b);len+=b.length};
    const obj=(i,x)=>{off[i]=len;add(`${i} 0 obj\n${x}\nendobj\n`)};
    const ve='q 595.276 0 0 841.89 0 0 cm /A Do Q';
    add('%PDF-1.4\n%\u00e2\u00e3\n');obj(1,'<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');
    obj(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.276 841.89]/Resources<</XObject<</A 5 0 R>>>>/Contents 4 0 R>>');obj(4,`<</Length ${ve.length}>>\nstream\n${ve}\nendstream`);
    off[5]=len;add(`5 0 obj\n<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`);add(j);add('\nendstream\nendobj\n');
    const x=len;add(`xref\n0 6\n0000000000 65535 f \n${off.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(P,{type:'application/pdf'})}

  TET.in={thiepGap,bonThiep,baoIn,lungBao,thiep,mat,anh,pdf};
}
