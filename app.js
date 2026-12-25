{
  const $=i=>document.getElementById(i),TRUONG=['title','to','msg','from','wish'],KHOA='thiep-tet-2027';
  const MAU={title:'Chúc Mừng Năm Mới',to:'ông bà ngoại',msg:'Năm mới Đinh Mùi, con kính chúc ông bà mạnh khỏe, an vui, sống lâu trăm tuổi bên con cháu.',from:'Gia đình Bống',wish:'Sống lâu trăm tuổi'};
  const LOI=[['Ông bà','Năm mới Đinh Mùi, con kính chúc ông bà mạnh khỏe, an vui, sống lâu trăm tuổi bên con cháu.'],['Bố mẹ','Con chúc bố mẹ năm mới nhiều sức khỏe, ít lo toan, ngày nào cũng có tiếng cười. Con thương bố mẹ.'],['Bạn bè','Chúc bạn năm mới việc trôi, tiền tới, ngủ đủ giấc, và mình gặp nhau nhiều hơn năm cũ.'],['Đồng nghiệp','Cảm ơn bạn đã đồng hành suốt năm qua. Chúc bạn và gia đình một năm Đinh Mùi bình an và nhiều thành công.'],['Khách hàng','Trân trọng cảm ơn quý khách đã tin tưởng. Kính chúc quý khách năm mới an khang, thịnh vượng, vạn sự như ý.'],['Trẻ nhỏ','Chúc con năm mới cao thêm vài phân, ăn ngoan, ngủ khỏe, chạy nhảy vui như dê con.']];
  const BAO=['Hay ăn chóng lớn','Học hành tấn tới','Sống lâu trăm tuổi','Vạn sự như ý','Phát tài phát lộc'];
  const D=TET.designs,I=TET.in,trongClaude=!!window.claude?.use;
  let s={mau:D[0].id,xem:'thiep',kin:'gap',...MAU};
  try{const c=JSON.parse(localStorage.getItem(KHOA));if(c)for(const k in s)if(typeof c[k]==='string')s[k]=c[k]}catch{}

  const chu=()=>Object.fromEntries(TRUONG.map(k=>[k,s[k].trim()]));
  const mau=()=>D.find(d=>d.id===s.mau)||D[0];
  const veIn=()=>I[{gap:'thiepGap',bon:'bonThiep',bao:'baoIn'}[s.kin]](mau(),chu());

  $('mau').innerHTML=D.map(d=>`<button type="button" data-m="${d.id}" style="--g:${d.ground};--i:${d.ink}"><div class="cap"></div><b>${d.name}</b><span>${d.note}</span><i></i></button>`).join('');
  $('goiMsg').innerHTML=LOI.map((l,i)=>`<button type="button" data-l="${i}">${l[0]}</button>`).join('');
  $('goiWish').innerHTML=BAO.map((l,i)=>`<button type="button" data-b="${i}">${l}</button>`).join('');

  function veMau(){const t=chu();for(const b of $('mau').children){const d=D.find(x=>x.id===b.dataset.m);b.firstChild.innerHTML=I.thiep(d,t)+I.mat(d,t)}}
  function veBan(){const d=mau(),t=chu(),x=s.xem,T=$('tranh');T.className=x;
    T.innerHTML=x==='thiep'?I.thiep(d,t):x==='bao'?I.mat(d,t)+I.lungBao(d,t):veIn();
    $('chuthich').textContent={thiep:'Ảnh này để gửi qua tin nhắn. Bản in gấp đôi có bìa riêng, lời chúc nằm bên trong.',bao:'Mặt trước và mặt sau, khi đã gấp và dán.',in:{gap:'In một mặt, gấp hai lần thành thiệp 10 × 14 cm.',bon:'Bốn tấm giống nhau, mỗi tấm 10 × 14 cm.',bao:'Tờ bao trải phẳng, có nét cắt và nét gấp.'}[s.kin]}[x]}
  function veKhung(){const d=mau(),L=$('lam');L.style.setProperty('--g',d.ground);L.style.setProperty('--i',d.ink);$('tenmau').textContent=d.name;
    for(const b of $('mau').children){const on=b.dataset.m===d.id;b.setAttribute('aria-pressed',on);b.lastChild.textContent=on?'Đang chọn':'Chọn mẫu này'}
    for(const b of $('xem').children)b.setAttribute('aria-pressed',b.dataset.x===s.xem);
    $('taiAnh').textContent=s.xem==='bao'?'Tải ảnh mặt bao':'Tải ảnh thiệp';
    for(const r of document.getElementsByName('kin'))r.checked=r.value===s.kin;
    const la=[...new Set(TRUONG.flatMap(k=>[...s[k].normalize('NFC')]).filter(c=>c.trim()&&!TET.canDraw(c,'sach')&&!/[\u200d\ufe0f]/.test(c)))];
    $('la').hidden=!la.length;$('la').textContent=la.length?`Bộ chữ này không có ${la.slice(0,6).join(' ')}, nên hình vẽ bỏ qua.`:''}
  const luu=()=>{try{localStorage.setItem(KHOA,JSON.stringify(s))}catch{}window.claude?.hot?.snapshot?.(()=>s)};
  let h1,h2;const doi=(ngay)=>{luu();veKhung();clearTimeout(h1);clearTimeout(h2);h1=setTimeout(veBan,ngay?0:60);h2=setTimeout(veMau,ngay?30:350)};
  const dienForm=()=>TRUONG.forEach(k=>$(k).value=s[k]);

  $('don').addEventListener('input',e=>{const k=e.target.id;if(TRUONG.includes(k)){s[k]=e.target.value;if(k==='wish'&&s.xem==='thiep')s.xem='bao';else if((k==='msg'||k==='title')&&s.xem!=='thiep')s.xem='thiep';doi()}});
  $('don').addEventListener('change',e=>{if(e.target.name==='kin'){s.kin=e.target.value;s.xem='in';doi(1)}});
  $('don').addEventListener('submit',e=>e.preventDefault());
  $('goiMsg').addEventListener('click',e=>{const b=e.target.closest('button');if(b){s.msg=LOI[b.dataset.l][1];s.xem='thiep';dienForm();doi(1)}});
  $('goiWish').addEventListener('click',e=>{const b=e.target.closest('button');if(b){s.wish=BAO[b.dataset.b];s.xem='bao';dienForm();doi(1)}});
  $('xem').addEventListener('click',e=>{const b=e.target.closest('button');if(b){s.xem=b.dataset.x;doi(1)}});
  $('mau').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;s.mau=b.dataset.m;luu();veKhung();veBan();$('lam').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});

  const bao=t=>$('bao').textContent=t;
  const tenTep=(p,duoi)=>`${p}-${s.mau}.${duoi}`;
  async function luuTep(blob,ten){
    if(trongClaude){const d=await window.claude.use('downloads');if(!d)throw new Error('khong-tai');await d.save({filename:ten,data:blob});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=ten;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
  const anhGui=()=>s.xem==='bao'?I.anh(I.mat(mau(),chu()),1200,2475):I.anh(I.thiep(mau(),chu()),1500,2100);
  const viec=(nut,cho,lam)=>nut.addEventListener('click',async()=>{nut.disabled=true;bao(cho);try{bao(await lam()||'')}catch(e){bao(e?.name==='AbortError'?'':e?.message==='khong-tai'?'Chỗ đang mở trang này không cho tải tệp.':'Chưa tải được. Bạn thử lại nhé.')}nut.disabled=false});
  viec($('taiAnh'),'Đang vẽ ảnh…',async()=>{await luuTep(await anhGui(),tenTep(s.xem==='bao'?'bao-li-xi':'thiep-tet','png'));return'Đã xong ảnh.'});
  viec($('taiPdf'),'Đang dựng tờ in…',async()=>{await luuTep(await I.pdf(veIn()),tenTep({gap:'thiep-gap',bon:'bon-thiep',bao:'bao-li-xi-in'}[s.kin],'pdf'));return'Đã xong tệp PDF. Nhớ in ở tỷ lệ 100%.'});

  // Sharing straight to a chat app works on phones; printing works only when the page stands by itself.
  try{if(!trongClaude&&navigator.canShare?.({files:[new File([''],'a.png',{type:'image/png'})]})){$('gui').hidden=false;
    viec($('gui'),'Đang vẽ ảnh…',async()=>{const f=new File([await anhGui()],tenTep('thiep-tet','png'),{type:'image/png'});await navigator.share({files:[f]});return''})}}catch{}
  if(!trongClaude&&window.top===window){$('in').hidden=false;$('in').addEventListener('click',()=>{$('giay').innerHTML=veIn();window.print()})}
  addEventListener('beforeprint',()=>{$('giay').innerHTML=veIn()});

  const con=Math.ceil((new Date(2027,1,6)-new Date().setHours(0,0,0,0))/864e5);
  if(con>0)$('ngay').textContent=`Tết Đinh Mùi: thứ Bảy 6/2/2027, còn ${con} ngày`;
  const mo=d=>{if(d&&typeof d.mau==='string')s={...s,...d};dienForm();veKhung();veBan();veMau()};
  mo();window.claude?.hot?.ready?.(d=>mo(d));
}
