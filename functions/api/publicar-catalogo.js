// Only this preview alias may update this single catalog file.
const origin='https://preview-catalogo-admin.bischof-v2-teste.pages.dev';
const branch='preview/catalogo-admin';
const url='https://api.github.com/repos/sabor-afk/bischof/contents/catalogo/produtos.json';
const reply=(status,message)=>Response.json({message},{status,headers:{'Cache-Control':'no-store'}});
let verifiedUntil=0;
async function checkGitHub(token){
 if(Date.now()<verifiedUntil)return 'ready';
 if(!token.startsWith('github_pat_')&&!token.startsWith('gh'))return 'token-format';
 try{
  const result=await fetch(url+'?ref='+encodeURIComponent(branch),{
   headers:{'User-Agent':'Bischof-Catalogo','Authorization':'Bearer '+token,Accept:'application/vnd.github+json'},redirect:'manual'
  });
  if(!result.ok)return 'github-'+result.status;
  const file=await result.json();
  if(file.type!=='file'||file.path!=='catalogo/produtos.json')return 'file-unavailable';
  verifiedUntil=Date.now()+120000;
  return 'ready';
 }catch(e){return e instanceof SyntaxError?'response-invalid':'connection-error'}
}
export async function onRequest({request,env}){
 const configured=new URL(request.url).origin===origin&&env.CATALOG_GITHUB_TOKEN&&env.CATALOG_PUBLISH_KEY?.length>=32;
 if(request.method==='GET'){
  if(!configured)return reply(503,'disabled');
  const state=await checkGitHub(env.CATALOG_GITHUB_TOKEN.trim());
  return reply(state==='ready'?200:503,state);
 }
 if(!configured||request.method!=='POST'||request.headers.get('Origin')!==origin||request.headers.get('Content-Type')!=='application/json')return reply(403,'Publicação indisponível.');
 const enc=new TextEncoder(),hash=s=>crypto.subtle.digest('SHA-256',enc.encode(s));
 if(!crypto.subtle.timingSafeEqual(await hash(request.headers.get('Authorization')||''),await hash('Bearer '+env.CATALOG_PUBLISH_KEY)))return reply(403,'Chave inválida.');
 if(Number(request.headers.get('Content-Length'))>4800000)return reply(413,'Arquivo grande demais.');
 try{
 const {items,revision,testOnly,arts}=await request.json();
 if(!/^[a-f0-9]{40}$/.test(revision)||!Array.isArray(items)||!items.length||items.some(x=>!x.code||!x.name||x.hidden||x.archived))return reply(400,'Confira os produtos.');
 if(!Array.isArray(arts)||arts.some(a=>!a||typeof a.pdf!=='boolean'||a.hidden||['title','description','brand','category','enTitle','enDescription'].some(k=>typeof (a[k]??'')!=='string'||(a[k]||'').length>160)||typeof a.src!=='string'||(a.src!=='/catalogo-hd/24.webp'&&!/^data:image\/webp;base64,UklGR[a-zA-Z0-9+/]+=*$/.test(a.src))))return reply(400,'Confira as artes e atualize o painel.');
 let serialized=JSON.stringify({items,arts},null,2)+'\n';
 if(testOnly===true){
  const latest=await fetch(url+'?ref='+encodeURIComponent(branch),{headers:{'User-Agent':'Bischof-Catalogo','Authorization':'Bearer '+env.CATALOG_GITHUB_TOKEN.trim(),Accept:'application/vnd.github.raw+json'},redirect:'manual'});
  if(!latest.ok)return reply(502,'Falha ao consultar a versão atual.');
  const raw=await latest.text();
  const prior=JSON.parse(raw);if(JSON.stringify(prior.items||prior)!==JSON.stringify(items)||JSON.stringify(prior.arts||[{src:'/catalogo-hd/24.webp',title:'',description:'',brand:'',category:'',pdf:true}])!==JSON.stringify(arts))return reply(409,'A lista mudou. Recarregue o painel.');
  serialized=raw.trimEnd()+(raw.endsWith('\n\n')?'\n':'\n\n');
 }
 const bytes=enc.encode(serialized);
 if(bytes.length>4500000)return reply(413,'Reduza o tamanho das fotos.');
 let binary='';for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
 const r=await fetch(url,{method:'PUT',headers:{'User-Agent':'Bischof-Catalogo','Content-Type':'application/json','Authorization':'Bearer '+env.CATALOG_GITHUB_TOKEN.trim()},body:JSON.stringify({branch,sha:revision,content:btoa(binary),message:testOnly?'Valida publicação do painel sem alterar produtos':'Atualiza catálogo de testes pelo painel'})});
 if(r.status===409||r.status===422)return reply(409,'A versão mudou. Atualize a página e revise as alterações.');
 if(!r.ok)return reply(502,'GitHub recusou a publicação. Confira as permissões da integração.');
 return Response.json({revision:(await r.json()).content.sha},{headers:{'Cache-Control':'no-store'}});
 }catch{return reply(400,'Não foi possível enviar os produtos.')}
}
