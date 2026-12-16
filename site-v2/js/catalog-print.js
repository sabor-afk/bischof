// A4 layout shared by the public build and the local draft preview.
window.catalogPrint = async function(root, english, draft=false){
 const q=(node,sel)=>node.querySelector(sel), all=(n,s)=>Array.from(n.querySelectorAll(s));
 const out=document.createElement('div');
 out.id='printBook';
 const style=document.createElement('style');
 style.textContent=`
 @page{size:210mm 297mm;margin:0}
 #printBook{position:absolute;left:-10000px;top:0;width:794px;font:14px Arial,sans-serif;color:#103b3e}
 #printBook *{box-sizing:border-box;print-color-adjust:exact;-webkit-print-color-adjust:exact}
 #printBook .paper{width:794px;height:1121px;position:relative;overflow:hidden;background:#fff8f0;break-after:page}
 #printBook .paper:last-child{break-after:auto}
 #printBook .paper>.page{transform:none!important;margin:0!important;box-shadow:none!important;break-after:auto!important}
 #printBook .bar,#printBook .foot{position:absolute;left:29px;right:29px;display:flex;align-items:center;justify-content:space-between}
 #printBook .bar{top:22px;font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase}
 #printBook .bar strong{font-size:21px;letter-spacing:-1px}
 #printBook .foot{bottom:17px;border-top:1px solid #bdd0cc;padding-top:8px;font-size:11px}
 #printBook .cols{display:grid;grid-template-columns:1fr 1fr;align-items:start;gap:16px;position:absolute;inset:64px 29px 54px}
 #printBook .col{min-width:0}
 #printBook .bh{display:flex;align-items:center;gap:9px;margin:0 0 7px;font-weight:700;font-size:17px}
 #printBook .bh img{width:60px;height:34px;object-fit:contain;background:#104348;border-radius:5px;padding:3px}
 #printBook .part{border-radius:7px;background:white;margin:0 0 12px;overflow:hidden}
 #printBook .gh{display:flex;justify-content:space-between;align-items:center;gap:5px;padding:8px 10px;color:white;background:#104348;font-size:13px;font-weight:700}
 #printBook .gh small{font:10px Arial;color:#daf6ef;text-align:right}
 #printBook .skuRow{display:grid;grid-template-columns:max-content 41px 1fr;align-items:center;gap:8px;padding:5px 9px;border-bottom:1px solid #e2eae7;min-height:45px}
 #printBook .skuRow code{white-space:nowrap;font:600 12px monospace;color:#006759}
 #printBook .skuRow img{width:41px;height:34px;object-fit:contain;border-radius:4px;background:#f0f6f4}
 #printBook .skuRow img.light{background:#104348;padding:3px}
 #printBook .skuRow b{font:700 12px/1.2 Arial;display:block;overflow-wrap:anywhere}
 #printBook .skuRow small{display:block;font:11px Arial;margin-top:3px;color:#465c58}
 #printBook .skuRow svg{vertical-align:middle;margin-left:5px;width:26px;height:15px}
 @media print{body:has(#printBook){margin:0!important;padding:0!important;background:white!important;display:block!important}body:has(#printBook)>:not(#printBook){display:none!important}#printBook{position:static!important;display:block!important}}
 `;
 const add=(parent,cls,text)=>{let d=document.createElement('div');d.className=cls;if(text)d.textContent=text;parent.append(d);return d};
 const pages=draft?all(root,'.bookend iframe').map(f=>f.contentDocument?.querySelector('.page')):all(root,'.page');
 if(pages.length!==3||pages.some(x=>!x))throw Error('Abertura ainda não carregada');
 const copy=(p,n)=>{const c=n.cloneNode(true);c.removeAttribute('id');p.append(c);return c};
 const art=n=>{const el=copy(add(out,'paper'),n);all(el,'[data-img]').forEach(im=>im.src='/catalogo-hd/'+im.dataset.img.padStart(2,'0')+'.webp')};
 document.getElementById('printBook')?.remove();out.append(style);document.body.append(out);
 try{
 art(pages[0]);art(pages[1]);
 let col,next,brand,part;
 function advance(){
 if(!next){
 const page=add(out,'paper'),bar=add(page,'bar');
 bar.innerHTML='<strong>Bischof</strong><span>'+(english?'Product catalog':'Catálogo de produtos')+'</span>';
 const cols=add(page,'cols');col=add(cols,'col');next=add(cols,'col');
 const foot=add(page,'foot',draft?(english?'Draft':'Rascunho'):'Bischof Distribuidora');add(foot,'number');
 }else{col=next;next=null}
 brand=null;
 }
 const fits=()=>col.getBoundingClientRect().height<=1002;
 function insertArts(nodes){
 for(const n of nodes){
 if(n.dataset.pdf!=='1')continue;
 const paper=add(out,'paper'),photo=copy(paper,q(n,'img')),caption=q(n,'figcaption');
 photo.classList.add('artPrint');photo.style.cssText='display:block;width:100%;object-fit:contain;height:'+(caption.textContent?'920px':'1121px');
 if(caption.textContent){const label=add(paper,'');label.style.cssText='padding:18px 36px;text-align:center;font:17px/1.35 Arial;overflow-wrap:anywhere';add(label,'',q(caption,'strong').textContent).style.cssText='font:bold 23px Arial;margin-bottom:8px';add(label,'',q(caption,'span').textContent)}
 col=next=brand=null;
 }
 }
 for(const maker of all(root,'.maker')){
 const head=q(maker,'.makerHead');
 function start(section){
 if(brand!==maker){let h=add(col,'bh');if(q(head,'img'))copy(h,q(head,'img'));add(h,'',q(head,'h2').firstChild.textContent);brand=maker}
 part=add(col,'part');const title=q(section,'h3'),gh=add(part,'gh',title.firstChild.textContent);copy(gh,q(title,'small'));
 }
 for(const section of all(maker,'section')){
 if(!col)advance();
 const rows=all(section,'.line');
 const prev=col.childElementCount;
 start(section);
 for(let j=0;j<rows.length;j++){
 const line=rows[j],row=add(part,'skuRow');copy(row,q(line,'code'));
 const img=q(line,'img');if(img){let photo=copy(row,img);if(/\/(0[3-9])\.webp$/.test(photo.src))photo.classList.add('light')}else add(row,'');
 const info=add(row,'');copy(info,q(line,'b'));let pack=document.createElement('small');pack.textContent=q(line,'span').textContent;info.append(pack);
 if(!fits()){
 row.remove();
 if(part.childElementCount===1){while(col.childElementCount>prev)col.lastElementChild.remove()}
 else if(j===1&&prev>0){while(col.childElementCount>prev)col.lastElementChild.remove();j=-1;advance();start(section);continue}
 advance();start(section);part.append(row);if(!fits())throw Error('Produto excede a coluna');
 }
 }
 }
 insertArts(all(maker,'.presentation'));
 }
 // Distribute complete brands across the last spread when only one column is used.
 if(next){
  const headings=all(col,'.bh');
  if(headings.length>1){
   const target=col.getBoundingClientRect().height/2;
   const split=headings.slice(1).sort((a,b)=>Math.abs(a.offsetTop-target)-Math.abs(b.offsetTop-target))[0];
   while(split.nextSibling)next.append(split.nextSibling);
   next.prepend(split);
  }
 }
 insertArts(all(root,'.presentation').filter(n=>!n.closest('.maker')));art(pages[2]);
 const count=all(out,'.paper').length;
 all(out,'.number').forEach((n,i)=>n.textContent=(all(out,'.paper').indexOf(n.closest('.paper'))+1)+' / '+count);
 const imgs=all(out,'img');await Promise.all(imgs.map(im=>{im.loading='eager';return im.decode()}));
 const cache=new Map();
 for(const im of imgs){
  const key=im.src;
  const large=im.hasAttribute('data-img')||im.classList.contains('artPrint');
  if(im.hasAttribute('data-img')&&!['0','1','24','34'].includes(im.dataset.img))continue;
  if(!cache.has(key)){
   const c=document.createElement('canvas'),ratio=Math.min(1,(large?2500:320)/Math.max(im.naturalWidth,im.naturalHeight));
   c.width=Math.max(1,Math.round(im.naturalWidth*ratio));c.height=Math.max(1,Math.round(im.naturalHeight*ratio));
   const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
   if(large){ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)}
   ctx.drawImage(im,0,0,c.width,c.height);cache.set(key,c.toDataURL(large?'image/jpeg':'image/png',.94));
  }
  im.src=cache.get(key);
 }
 await Promise.all(imgs.map(im=>im.decode()));
 await document.fonts.ready;
 if(all(out,'.skuRow').length!==all(root,'.line').length||all(out,'.col').some(c=>c.getBoundingClientRect().height>1003))throw Error('Paginação inválida');
 return count;
 }catch(e){out.remove();throw e}
};
