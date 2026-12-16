// Build the two public languages and administrative baseline from a single snapshot.
const fs=require('node:fs'),crypto=require('node:crypto');
const raw=fs.readFileSync('catalogo/produtos.json','utf8');
const revision=crypto.createHash('sha1').update('blob '+Buffer.byteLength(raw)+'\0'+raw).digest('hex');
const snapshot=JSON.parse(raw),data=snapshot.items||snapshot,arts=snapshot.arts||[{src:'/catalogo-hd/24.webp',title:'',description:'',brand:'',category:'',pdf:true}],ids=new Set(),codes=new Set();
if(!Array.isArray(data)||!data.length||Buffer.byteLength(raw)>4500000)throw Error('Catálogo vazio ou acima do limite');
for(const x of data){
 for(const k of ['id','code','brand','cat','group','name','pack'])if(typeof x[k]!=='string'||!x[k].trim()||x[k].length>160)throw Error('Campo inválido: '+k);
 if(ids.has(x.id)||codes.has(x.code.toUpperCase())||x.hidden||x.archived)throw Error('Código repetido ou item não publicado');
 ids.add(x.id);codes.add(x.code.toUpperCase());
 if(x.photo&&!/^data:image\/(webp|jpeg|png);base64,[a-zA-Z0-9+/]+=*$/.test(x.photo))throw Error('Foto inválida');
 if(x.img!=null&&!/^([3-9]|[12]\d|3[0-3])$/.test(String(x.img)))throw Error('Imagem inválida');
}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const dict=new Map(Object.entries({"Folhados":"Puff pastries","Para assar":"Ready to bake","Pão de Queijo":"Cheese bread","Mini Folhados":"Mini puff pastries","Mini Salgados":"Mini snacks","Para fritar":"Ready to fry","Mini Croissants":"Mini Croissants","Pastéis de Forno Cru":"Unbaked turnovers","Tortas":"Cakes and pies","Doces para esfriar":"Chilled desserts","Croissants":"Croissants","Trancinhas":"Pastry twists","Salgados fritos":"Fried snacks","Fritos para aquecer":"Fried · Heat and serve","Tradicionais":"Classic snacks","Empadinhas Folhadas":"Mini puff pastry pies","Pastéis para Fritar":"Turnovers for frying","Bolos e Doces":"Cakes and desserts","Mini Pizza":"Mini pizzas","Assados para aquecer":"Baked · Heat and serve","Empadas":"Savory pies","Tortinhas Salgadas":"Savory tartlets","Bauru Assados":"Baked Bauru rolls","Outros Assados":"Other baked snacks","Pão de Batata Assados":"Baked potato rolls","Pastéis Assados":"Baked turnovers","Espetos":"Skewers","Tranças":"Braided pastries","Massas Folhadas":"Puff pastry dough","Esfihas Assadas":"Baked esfihas"}));
const risoleIcons=new Map(Object.entries({"3501":"<svg viewBox=\"0 0 24 14\" width=\"22\" height=\"13\" class=\"risoleShape\" role=\"img\"><title>Formato do risoles</title><polygon points=\"2,12 7,3 17,3 22,12\" fill=\"#FFE3CE\" stroke=\"#1C5158\" stroke-width=\"1.4\" stroke-linejoin=\"round\"></polygon></svg>","3502":"<svg viewBox=\"0 0 24 14\" width=\"22\" height=\"13\" class=\"risoleShape\" role=\"img\"><title>Formato do risoles</title><path d=\"M3 12 L3 9 Q3 1.5 12 1.5 Q21 1.5 21 9 L21 12 Z\" fill=\"#FFE3CE\" stroke=\"#1C5158\" stroke-width=\"1.4\" stroke-linejoin=\"round\"></path></svg>","3503":"<svg viewBox=\"0 0 24 14\" width=\"22\" height=\"13\" class=\"risoleShape\" role=\"img\"><title>Formato do risoles</title><path d=\"M2 12 A10 9 0 0 1 22 12 Z\" fill=\"#FFE3CE\" stroke=\"#1C5158\" stroke-width=\"1.4\" stroke-linejoin=\"round\"></path></svg>","3504":"<svg viewBox=\"0 0 24 14\" width=\"22\" height=\"13\" class=\"risoleShape\" role=\"img\"><title>Formato do risoles</title><polygon points=\"2,3 16,3 22,8 22,12 2,12\" fill=\"#FFE3CE\" stroke=\"#1C5158\" stroke-width=\"1.4\" stroke-linejoin=\"round\"></polygon></svg>","3506":"<svg viewBox=\"0 0 24 14\" width=\"22\" height=\"13\" class=\"risoleShape\" role=\"img\"><title>Formato do risoles</title><rect x=\"2.5\" y=\"3.5\" width=\"19\" height=\"8.5\" fill=\"#FFE3CE\" stroke=\"#1C5158\" stroke-width=\"1.4\" stroke-linejoin=\"round\"></rect></svg>"}));
function makeGallery(arts,brands,english,anchor){
 let first=true;
 return name=>{
 const group=arts.filter(a=>!a.hidden&&(brands.has(a.brand)?a.brand:'')===name);
 if(!group.length)return '';
 const id=first?' id="'+anchor+'"':'';first=false;
 return '<div class="artGroup"'+id+'><h2>'+(english?'A closer look at our products':'Conheça nossos produtos de perto')+'</h2><p>'+(english?'Explore textures, fillings and presentation after preparation.':'Veja a textura, os recheios e a apresentação dos produtos após o preparo.')+'</p><div class="artGrid">'+group.map(a=>'<figure class="presentation" data-pdf="'+Number(a.pdf)+'"><img loading="lazy" src="'+esc(a.src)+'" alt="'+esc(a.title||(english?'Prepared products':'Produtos após o preparo'))+'"><figcaption><strong>'+esc(english&&a.enTitle||a.title)+'</strong><span>'+esc(english&&a.enDescription||a.description)+'</span></figcaption></figure>').join('')+'</div></div>'
 }
}
function render(english){
const lang=english?'en':'pt',translate=v=>esc(english?dict.get(v)||v:v);
const risoleShape=x=>(risoleIcons.get(x.id)||'').replace('Formato do risoles',english?'Risole shape':'Formato do risoles');
const pic=x=>!x.photo&&!x.img?'<i aria-hidden="true"></i>':'<img class="pic '+(!x.photo&&Number(x.img)<10?'white':'')+'" alt="" loading="lazy" src="'+esc(x.photo||'/catalogo-hd/'+String(x.img).padStart(2,'0')+'.webp')+'">';
const brands=new Map, logos=new Map(Object.entries({'Sabor do Alemão':10,Delicks:3,'Serra da Canastra':4,'Mein Haus':5,DaNiza:6,'Disk Salgadinhos':7,Italiana:8,Jerke:9}));
for(const x of data){
 if(x.hidden||x.archived)continue;
 if(!brands.has(x.brand))brands.set(x.brand,new Map);
 const groups=brands.get(x.brand),key=JSON.stringify([x.cat,x.group]);
 if(!groups.has(key))groups.set(key,[]);
 groups.get(key).push(x);
}
const names=[...brands.keys()].sort((a,b)=>Number(b==='Sabor do Alemão')-Number(a==='Sabor do Alemão')||a.localeCompare(b,'pt-BR'));
const index=names.map((name,i)=>'<a href="#'+lang+'-marca-'+i+'">'+esc(name)+'</a>').join('');
const gallery=makeGallery(arts,brands,english,'fotos-'+lang);const blocks=names.map((name,i)=>{
 const cols=['',''],weight=[0,0],logo=logos.get(name);let total=0;
 for(const items of brands.get(name).values()){
  const side=weight[0]<=weight[1]?0:1,first=items[0];
  weight[side]+=items.length+1;total+=items.length;
  cols[side]+='<section><h3>'+translate(first.group)+'<small>'+translate(first.cat)+'</small></h3>'+items.map(x=>'<div class=line><code>'+esc(x.code)+'</code>'+pic(x)+'<b>'+esc(english?x.en||x.name:x.name)+risoleShape(x)+'</b><span>'+esc(english?x.pack.replace(/\bun\b/g,'pcs'):x.pack)+(x.order?(english?' · On request':' · Sob encomenda'):'')+(x.launch?(english?' · New':' · Lançamento'):'')+'</span></div>').join('')+'</section>';
 }
 return '<div class=maker id='+lang+'-marca-'+i+'><div class=makerHead>'+(logo?pic({img:logo}):'')+'<h2>'+esc(name)+'<small>'+total+(english?(total===1?' product':' products'):(total===1?' produto':' produtos'))+'</small></h2><a href="#products-'+lang+'">'+(english?'Brands':'Marcas')+' ↑</a></div><div class=pair>'+cols.filter(Boolean).map(col=>'<div>'+col+'</div>').join('')+'</div>'+gallery(name)+'</div>';
}).join('');

return '<div class=brandIndex>'+index+'</div>'+blocks+gallery('')+(arts.length?'':'<span id="fotos-'+lang+'"></span>')+'</div>';
}
const file='dist/catalogo-interativo.html',admin='dist/painel-catalogo.html';
let html=fs.readFileSync(file,'utf8');
for(const l of ['pt','en']){
 const start=html.indexOf('<div class=brandIndex>',html.indexOf('id="products-'+l+'"'));
 const end=html.indexOf('<div class="opening closing"',start);
 if(start<0||end<0)throw Error('Modelo de catálogo inválido');
 html=html.slice(0,start)+render(l==='en')+html.slice(end);
}
fs.writeFileSync(file,html);
const literal=JSON.stringify(data).replaceAll('data:image/','data:image\\/').replaceAll('<','\\u003c');
const panel=fs.readFileSync(admin,'utf8').replace('/*PUBLIC_SNAPSHOT*/[]',()=>literal).replace('/*ARTS*/[]',()=>JSON.stringify(arts).replaceAll('data:image/','data:image\\/').replaceAll('<','\\u003c')).replace('__CAT_REVISION__',revision);
if(!panel.includes(revision)||!panel.includes(literal))throw Error('Dados ausentes no painel');
fs.writeFileSync(admin,panel);
fs.writeFileSync('dist/catalogo-revisao.json',JSON.stringify({revision,total:data.length}));
