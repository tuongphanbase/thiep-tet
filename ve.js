// Drawing helpers. Every size is in millimetres; every function returns a string of SVG.
window.TET=(()=>{
  const FONTS=window.TET_CHU, designs=[];
  for(const f of Object.values(FONTS)){const m=new Map();for(const[d,o]of Object.entries(f.k))for(const[a,bs]of Object.entries(o))for(const b of bs)m.set(a+b,+d);f.km=m}
  const r2=v=>Math.round(v*100)/100;
  const clean=s=>String(s??'').normalize('NFC').replace(/[\t\r]/g,' ').replace(/—/g,'–').replace(/"/g,'”');
  const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  // [{c,x}] in 1/1000 em, and the total width
  function lay(str,font,track=0){const f=FONTS[font],out=[];let x=0,p='';for(const c of clean(str)){const g=f.g[c];if(!g)continue;if(p)x+=f.km.get(p+c)||0;out.push([c,x]);x+=g[0]+track;p=c}return{out,w:Math.max(0,x-(out.length?track:0))}}
  const measure=(str,font,size,track=0)=>lay(str,font,track).w*size/1000;
  const canDraw=(str,font)=>[...clean(str)].every(c=>c==='\n'||FONTS[font].g[c]);
  // One line. y is the baseline. track is letter spacing in 1/1000 em. attrs: extra SVG attributes such as stroke.
  function text(str,{font,size,x=0,y=0,anchor='start',fill='#000',track=0,attrs=''}){
    const{out,w}=lay(str,font,track),k=size/1000,f=FONTS[font];
    const x0=anchor==='middle'?x-w*k/2:anchor==='end'?x-w*k:x;
    return`<g transform="translate(${r2(x0)} ${r2(y)}) scale(${+k.toFixed(5)})" fill="${fill}" ${attrs}>`+out.filter(([c])=>f.g[c][1]).map(([c,gx])=>`<path transform="translate(${Math.round(gx)} 0)" d="${f.g[c][1]}"/>`).join('')+'</g>'}
  // Text on a circle. mid: angle of the middle in degrees, -90 is the top. flip: reads along the bottom of the circle.
  function arc(str,{font,size,cx,cy,r,mid=-90,fill='#000',track=0,flip=false,attrs=''}){
    const{out,w}=lay(str,font,track),k=size/1000,f=FONTS[font],s=flip?-1:1;
    return`<g fill="${fill}" ${attrs}>`+out.filter(([c])=>f.g[c][1]).map(([c,gx])=>{const h=f.g[c][0]/2,a=mid+s*((gx+h-w/2)*k/r)*180/Math.PI,q=a*Math.PI/180;
      return`<path transform="translate(${r2(cx+r*Math.cos(q))} ${r2(cy+r*Math.sin(q))}) rotate(${r2(a+(flip?-90:90))}) scale(${+k.toFixed(5)}) translate(${-h} 0)" d="${f.g[c][1]}"/>`}).join('')+'</g>'}
  const wrap=(str,font,size,w,track)=>clean(str).split('\n').flatMap(par=>{const L=[];let cur='';
    for(let word of par.trim().split(/\s+/)){
      while(measure(word,font,size,track)>w&&word.length>1){let n=word.length-1;while(n>1&&measure(word.slice(0,n),font,size,track)>w)n--;if(cur){L.push(cur);cur=''}L.push(word.slice(0,n));word=word.slice(n)}
      const t=cur?cur+' '+word:word;if(cur&&measure(t,font,size,track)>w){L.push(cur);cur=word}else cur=t}
    L.push(cur);return L});
  // Wrapped text that shrinks from size to min until it fits the box x,y,w,h. valign top|middle|bottom, align start|middle|end.
  function block(str,{font,size,min=size*.45,x,y,w,h,lh=1.35,align='start',valign='top',fill='#000',track=0,attrs='',deu=false}){
    let s=size,L;const f=FONTS[font];
    for(;;){L=wrap(str,font,s,w,track);const tall=L.length*s*lh,broke=clean(str).split(/\s+/).some(q=>measure(q,font,s,track)>w);if((tall<=h&&!broke)||s<=min)break;s=Math.max(min,s*.96)}
    if(deu&&L.length>1&&L.length<4){const n=L.length;for(let q=w*.96;q>w*.4;q*=.96){const M=wrap(str,font,s,q,track);if(M.length>n)break;L=M}} // deu: lines of even length
    const tall=L.length*s*lh,top=valign==='middle'?y+(h-tall)/2:valign==='bottom'?y+h-tall:y,ax=align==='middle'?x+w/2:align==='end'?x+w:x;
    return L.map((l,i)=>text(l,{font,size:s,x:ax,y:top+s*lh*i+s*(lh/2+f.cap/2000),anchor:align,fill,track,attrs})).join('')}
  // One line that shrinks to fit w.
  function fit(str,o){const w=measure(str,o.font,o.size,o.track);return text(str,{...o,size:w>o.w?o.size*o.w/w:o.size})}
  function rng(seed=1){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  const svg=(w,h,body,attrs='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${attrs}>${body}</svg>`;
  return{designs,text,arc,block,fit,measure,canDraw,wrap,rng,svg,esc,r2,FONTS};
})();
