const base='https://preview-catalogo-admin.bischof-v2-teste.pages.dev';
const api='https://api.github.com/repos/sabor-afk/bischof';
const branch='preview/catalogo-admin';
const cookie='__Host-bischof-panel';
const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','X-Frame-Options':'DENY'};
async function sign(secret,value){
 const k=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(await crypto.subtle.sign('HMAC',k,enc.encode('bischof:preview:'+value)));
}
async function same(a,b){
 const digest=v=>crypto.subtle.digest('SHA-256',enc.encode(v));
 return crypto.subtle.timingSafeEqual(await digest(a),await digest(b));
}
const login=bad=>new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Entrar | Bischof</title>
<style>*{box-sizing:border-box}body{margin:0;background:#062f30;font:16px system-ui;color:#063334;min-height:100dvh;display:grid;place-items:center;padding:18px}form{background:#faf9f4;width:min(100%,420px);padding:clamp(22px,5vw,38px);border-radius:18px}h1{font-size:30px;letter-spacing:-1px;margin:12px 0}small{color:#07685c;letter-spacing:1px;font-weight:700}input,button{display:block;width:100%;font:inherit;padding:14px;border-radius:8px;border:1px solid #bdcecc;margin:8px 0 16px}button{background:#20d4c2;font-weight:700;cursor:pointer}a{color:#00695e}p{line-height:1.45}label{font-weight:600}</style>
<form method="post" action="/painel-catalogo"><small>BISCHOF · AMBIENTE DE TESTES</small><h1>Gestão do catálogo</h1><p>Entre com a chave de publicação cadastrada no Cloudflare.</p>${bad?'<p role="alert">Chave inválida. Tente novamente.</p>':''}<label>Chave de publicação<input type="password" name="key" autocomplete="current-password" required></label><button>Entrar no painel</button><a href="/catalogo-interativo">Ver catálogo público ↗</a></form></html>`,{status:bad?401:200,headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'"}});
export async function onRequest(ctx){
 const {request:r,env}=ctx,u=new URL(r.url);
 const path=decodeURIComponent(u.pathname).replace(/\\/g,'/').replace(/\/+$/,'').toLowerCase();
 const panel=/\/painel-catalogo(?:\.html)?$/.test(path),history=path==='/api/versoes-catalogo';
 if(!panel&&!history)return ctx.next();
 const secret=env.CATALOG_PUBLISH_KEY;
 if(u.origin!==base||!secret||secret.length<32)return new Response('Painel indisponível neste endereço.',{status:403,headers});
 const redirect=value=>new Response(null,{status:303,headers:{...headers,Location:'/painel-catalogo','Set-Cookie':cookie+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+(value?14400:0)}});
 if(panel&&r.method==='POST'){
  if(r.headers.get('Origin')!==base)return new Response(null,{status:403});
  const form=await r.formData();
  if(form.has('logout'))return redirect('');
  if(!await same(String(form.get('key')||'').trim(),secret))return login(true);
  const expiry=String(Date.now()+14400000);
  return redirect(expiry+'.'+await sign(secret,expiry));
 }
 const token=(r.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1)||'';
 const [expiry,sig]=token.split('.');
 if(!sig||Number(expiry)<=Date.now()||!/^\d{13}$/.test(expiry)||!await same(sig,await sign(secret,expiry)))return panel?login(false):new Response(null,{status:401,headers});
 if(panel){
  const page=await ctx.next();
  const res=new Response(page.body,page);for(const [k,v] of Object.entries(headers))res.headers.set(k,v);return res
 }
 if(r.method!=='GET')return new Response(null,{status:405});
 const ref=u.searchParams.get('ref');
 const get=async(path,raw=false)=>{
 const res=await fetch(api+path,{headers:{Authorization:'Bearer '+env.CATALOG_GITHUB_TOKEN.trim(),'User-Agent':'Bischof-Catalogo',Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json'},redirect:'manual'});
 if(!res.ok)throw Error();return res.json()
 };
 try{
 const versions=await get('/commits?path=catalogo%2Fprodutos.json&sha='+encodeURIComponent(branch)+'&per_page=20');
 if(!ref)return Response.json(versions.map(v=>({id:v.sha,date:v.commit.author.date,title:v.commit.message.split('\n')[0]})),{headers});
 if(!versions.some(v=>v.sha===ref))return new Response(null,{status:404,headers});
 return Response.json(await get('/contents/catalogo/produtos.json?ref='+ref,true),{headers});
 }catch{return new Response(null,{status:502,headers})}
}