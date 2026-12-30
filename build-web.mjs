import {build} from 'esbuild';
import {copyFileSync,existsSync,mkdirSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {effects,packVoices} from './game/audioPack.mjs';

const root=dirname(fileURLToPath(import.meta.url));
const gameDir=join(root,'game');
const outDir=join(root,'dist-web');
const assetsOut=join(outDir,'assets');
const sfxOut=join(outDir,'sfx');
const voicesOut=join(outDir,'voices');

console.log('正在构建网页拆包版 (dist-web) …');
rmSync(outDir,{recursive:true,force:true});
mkdirSync(assetsOut,{recursive:true});
mkdirSync(sfxOut,{recursive:true});
mkdirSync(voicesOut,{recursive:true});

// 1. Copy all media assets from game/assets/
const assetFiles=readdirSync(join(gameDir,'assets')).filter(f=>/\.(webp|m4a|wav)$/i.test(f));
for(const f of assetFiles){
  copyFileSync(join(gameDir,'assets',f),join(assetsOut,f));
}
const assetUrl=name=>'./assets/'+name;

// 2. Build image URL banks matching build.mjs
const scenes07=Array.from({length:17},(_,i)=>assetUrl('trackday'+i+'.webp'));
const opening07=Array.from({length:6},(_,i)=>assetUrl('opener'+i+'.webp'));
const pier07=Array.from({length:10},(_,i)=>assetUrl('pier'+i+'.webp'));
const street07=Array.from({length:9},(_,i)=>assetUrl('corner'+i+'.webp'));
const prints=['fauna','lanestamp','nightstamp','brushsilk'].map(n=>assetUrl(n+'.webp'));
const lane=['neighbours','face18','wutong','swiftcover','tailors','postcard','shopinside','foyers','cinemacat','lastprojection','magnolias','trolley','listenroom','terminal','minute','littlechair','earlyfair','basketwind','skyli','yunday','yunrise','shoal','wakegull'].map(n=>assetUrl(n+'.webp'));
const duet=['duocast'].map(n=>assetUrl(n+'.webp'));
const marsh=assetUrl('marsh.webp');
const solar=Array.from({length:24},(_,i)=>assetUrl('solar'+i+'.webp'));
const lanternpost=Array.from({length:6},(_,i)=>assetUrl('skymail'+i+'.webp'));
const airmail=Array.from({length:10},(_,i)=>assetUrl('postbird'+i+'.webp'));
const stages=Array.from({length:11},(_,i)=>assetUrl('veil'+i+'.webp'));
const classart=Array.from({length:10},(_,i)=>assetUrl('class'+i+'.webp'));
const wave=Array.from({length:14},(_,i)=>assetUrl('wave'+i+'.webp'));
const liner=Array.from({length:23},(_,i)=>assetUrl('mart'+i+'.webp'));
const aircraft=Array.from({length:11},(_,i)=>assetUrl('ibis'+i+'.webp'));
const coaches=Array.from({length:7},(_,i)=>assetUrl('bus'+i+'.webp'));
const crowns=Array.from({length:16},(_,i)=>assetUrl('orbit'+i+'.webp'));
const grid=Array.from({length:4},(_,i)=>assetUrl('grid'+i+'.webp'));
const trips=Array.from({length:16},(_,i)=>assetUrl('trip'+i+'.webp'));
const portraits=assetUrl('portraits.webp');
const scenes=Array.from({length:24},(_,i)=>assetUrl('bg'+i+'.webp'));

// 3. Build sound URL map (music + spoken reels + 9 CC0 SFX)
const sound={};
for(const f of assetFiles.filter(x=>x.endsWith('.m4a')||x.endsWith('.wav'))){
  const k=f==='engine-loop.wav'?'motor':f.split('.')[0];
  sound[k]=assetUrl(f);
}
for(const [id,file] of Object.entries(effects)){
  const srcPath=join(root,file);
  if(existsSync(srcPath)){
    copyFileSync(srcPath,join(sfxOut,file));
    sound[id]='./sfx/'+file;
  }
}

// 4. Pack voices into external M4A/WAV files while keeping duration & jaw lip-sync
process.chdir(gameDir);
const packed=packVoices('..');
const takes={};
let voiceCount=0;
for(const [id,clip] of Object.entries(packed)){
  const comma=clip.src.indexOf(',');
  const header=clip.src.slice(0,comma);
  const ext=header.includes('audio/mp4')?'m4a':'wav';
  const fname=`${clip.who}_${id}_t01.${ext}`;
  writeFileSync(join(voicesOut,fname),Buffer.from(clip.src.slice(comma+1),'base64'));
  takes[id]={id:clip.id,who:clip.who,name:clip.name,text:clip.text,duration:clip.duration,jaw:clip.jaw,src:'./voices/'+fname};
  voiceCount++;
}
console.log('已拆分外部语音文件',voiceCount);

// 5. Bundle JS & CSS as separate static files
const code=(await build({
  absWorkingDir:gameDir,
  entryPoints:['game.js'],
  bundle:true,
  write:false,
  target:'es2020',
  minify:true,
  legalComments:'none',
  define:{
    DEBUG:'false',
    SOLAR:'window.SOLAR',
    PORTRAITS:'window.ART',
    MARSH:JSON.stringify(marsh),
    VOICE_TAKES:JSON.stringify(takes),
    AUDIO:JSON.stringify(sound)
  }
})).outputFiles[0].text;

const cssNames=['style','hud','radio','desk','journal','workshop','tuning','panel','ending','mobile','storm','night','loft','lines','bench','reel','lineshop','winddesk','kitchen','parade','darkroom','atrium','starlight','brochure','racehud','rallycup','orbit','ringdesk','mailhud','kitemail','coachhud','depot','shadowhud','opera','aviahud','hangar','workbench','haitang','lastbell','bellview','program','school','crew','stereo','muralalbum','folks','cab','silk','flightclub','closet','retail','cine','petal','petalclub','serial','listenroom','dinghud','dingdesk','minute','minutedesk','towhud','mornwear','basket','basketdesk','streetalbum','v08post','rollmeter','evmeter','yun','yunhud','shoal','wakeLine','silver','wharf','editor07'];
const style=cssNames.filter(p=>existsSync(join(gameDir,p+'.css'))).map(p=>readFileSync(join(gameDir,p+'.css'),'utf8')).join('\n');

const banks='window.OPEN07='+JSON.stringify(opening07)+';window.PIER07='+JSON.stringify(pier07)+';window.STREET07='+JSON.stringify(street07)+';window.LANEART='+JSON.stringify(lane)+';window.CAMERA07='+JSON.stringify(scenes07)+';window.PRINTS='+JSON.stringify(prints)+';window.DUOART='+JSON.stringify(duet)+';window.CLASSART='+JSON.stringify(classart)+';window.WAVE='+JSON.stringify(wave)+';window.MART='+JSON.stringify(liner)+';window.IBIS='+JSON.stringify(aircraft)+';window.STAGES='+JSON.stringify(stages)+';window.COACHES='+JSON.stringify(coaches)+';window.POSTAL='+JSON.stringify(airmail)+';window.CROWNS='+JSON.stringify(crowns)+';window.GRIDS='+JSON.stringify(grid)+';window.TRIPS='+JSON.stringify(trips)+';window.SKYMAIL='+JSON.stringify(lanternpost)+';window.ART='+JSON.stringify(portraits)+';window.SCENES='+JSON.stringify(scenes)+';window.SOLAR='+JSON.stringify(solar)+';\n';

writeFileSync(join(outDir,'style.css'),style);
writeFileSync(join(outDir,'app.js'),banks+code);
writeFileSync(join(outDir,'.nojekyll'),'');

const layout=readFileSync(join(gameDir,'index.html'),'utf8');
const headEnd=layout.indexOf('</head>');
const bodyEnd=layout.lastIndexOf('</body>');
const html=layout.slice(0,headEnd)+'<link rel="stylesheet" href="./style.css">\n'+layout.slice(headEnd,bodyEnd)+'<script type="application/json" id="edition07">{}</script>\n<script src="./app.js" defer></script>\n'+layout.slice(bodyEnd);
writeFileSync(join(outDir,'index.html'),html);

console.log('网页拆包版已生成：',outDir);
console.log('index.html:',(Buffer.byteLength(html)/1024).toFixed(1)+' KB | style.css:',(Buffer.byteLength(style)/1024).toFixed(1)+' KB | app.js:',(Buffer.byteLength(banks+code)/1e6).toFixed(2)+' MB');
