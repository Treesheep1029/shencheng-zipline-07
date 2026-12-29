import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
const dir=dirname(fileURLToPath(import.meta.url));
const base=resolve(dir,'..'),dist=resolve(base,'dist');
const text=name=>readFileSync(resolve(dir,name),'utf8');
const bundle=await build({entryPoints:[resolve(dir,'desk.js')],platform:'browser',write:false,format:'iife',target:'es2021',minify:true,bundle:true,legalComments:'none'});
const license=readFileSync(resolve(base,'第三方许可/three.txt'),'utf8');
const page=text('home.html')
  .replace(/ASSET:([a-z0-9]+)/g,(_,key)=>'data:image/webp;base64,'+readFileSync(resolve(base,'game/assets/'+key+'.webp')).toString('base64'))
  .replace('/*STYLES*/',()=>text('home.css'))
  .replace('/*APP*/',()=>'/*\n'+license+'\n*/\n'+bundle.outputFiles[0].text);
if(page.includes('ASSET:')||!page.includes('七封风线来信'))throw Error('入口资源缺失');
mkdirSync(dist,{recursive:true});
const file=resolve(dist,'从这里开始.html');
writeFileSync(file,page);
console.log('已生成 '+file+'　'+(Buffer.byteLength(page)/1e6).toFixed(2)+' MB');
