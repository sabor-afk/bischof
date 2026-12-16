const chromium = require('@sparticuz/chromium');
const puppeteer = require('puppeteer-core');
const fs = require('node:fs/promises');
(async()=>{
 const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:'shell'});
 try{
 for(const lang of ['pt','en']){
 const page=await browser.newPage();
 await page.setRequestInterception(true);
 page.on('request',async req=>{
 const url=new URL(req.url());
 if(url.protocol==='data:')return req.continue();
 if(url.origin!=='https://catalog.local'||!/^\/(catalogo-interativo\.html|catalogo-hd\/\d+\.webp|media-v2\/[a-f0-9]+\.webp)$/.test(url.pathname))return req.abort();
 try{await req.respond({contentType:url.pathname.endsWith('html')?'text/html; charset=utf-8':'image/webp',body:await fs.readFile('dist'+url.pathname)})}catch{await req.abort()}
 });
 await page.goto('https://catalog.local/catalogo-interativo.html');
 await page.addScriptTag({path:'dist/js/catalog-print.js'});
 const pages=await page.evaluate(async l=>{
 document.documentElement.lang=l;document.title=l==='pt'?'Bischof | Catálogo de produtos':'Bischof | Product catalog';
 const root=document.getElementById(l);if(!root.querySelector('.line'))throw Error('Empty catalog');
 const count=await window.catalogPrint(root,l==='en');
 const book=document.querySelector('#printBook');
 const codes=(el,sel)=>Array.from(el.querySelectorAll(sel),c=>c.textContent.trim()).sort();
 if(JSON.stringify(codes(root,'.line code'))!==JSON.stringify(codes(book,'.skuRow code')))throw Error('Product mismatch');
 if(book.querySelectorAll('.artPrint').length!==root.querySelectorAll('.presentation[data-pdf="1"]').length)throw Error('Art mismatch');
 if(!Array.from(book.querySelectorAll('img')).every(im=>im.complete&&im.naturalWidth>0))throw Error('Invalid print image');
 return count;
 },lang);
 const path='dist/pdf/catalogo-bischof'+(lang==='en'?'-en':'')+'.pdf';
 const bytes=await page.pdf({path,printBackground:true,preferCSSPageSize:true,timeout:60000});
 if(Buffer.from(bytes).subarray(0,5).toString()!=="%PDF-"||!Buffer.from(bytes).subarray(-100).includes("%%EOF"))throw Error("Invalid PDF");
 if(bytes.length>25000000||bytes.length<100000)throw Error('Invalid PDF size');
 console.log(lang,pages,bytes.length);await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
