import {build} from 'esbuild';
import {printParts} from './game/print07.mjs';
import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs';
import {mkdirSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve,join} from 'node:path';
import {loadLetters} from './build-letters.mjs';
import {baseEdition,newSlot,readEdition} from './game/edition.js';
const root=dirname(fileURLToPath(import.meta.url));
const custom=process.argv[2]==='letters';
const folder=custom?resolve(process.argv[3]||join(root,'来信样例')):null;
const settings=process.argv[custom?4:3];
const configPath=settings?resolve(settings):null;
const plugins=custom?[await loadLetters(root,folder)]:[];
const output=join(root,'dist');
const release=custom||process.argv[2]==='release';
process.chdir(join(root,'game'));
const read=file=>readFileSync(file,'utf8');
let project={},title='申城飞索07·午夜电台';
if(configPath){
  if(statSync(configPath).size>36600000)throw Error('工程文件太大，请使用创作台导出的 JSON。');
  const config=readEdition(JSON.parse(read(configPath).replace(/^\uFEFF/,'')));
  project={config,slot:newSlot(),trial:false};
  title=(config.title+'07·'+config.subtitle+'·创作版').replace(/[\\/:*?"<>|]/g,'・').replace(/^\.+/,'');
}
if(custom){
  if(!configPath)project={config:baseEdition(),slot:newSlot(),trial:false};
  title+='·自选风线';
}
console.log('正在打包 '+title+' …');

const scenes07=Array.from({length:17},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/trackday'+i+'.webp').toString('base64'));
const opening07=Array.from({length:6},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/opener'+i+'.webp').toString('base64'));
const pier07=Array.from({length:10},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/pier'+i+'.webp').toString('base64'));
const street07=Array.from({length:9},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/corner'+i+'.webp').toString('base64'));
const prints=['fauna','lanestamp','nightstamp','brushsilk'].map(name=>'data:image/webp;base64,'+readFileSync('assets/'+name+'.webp').toString('base64'));
const lane=['neighbours','face18','wutong','swiftcover','tailors','postcard','shopinside','foyers','cinemacat','lastprojection','magnolias','trolley','listenroom','terminal','minute','littlechair','earlyfair','basketwind','skyli','yunday','yunrise','shoal','wakegull'].map(name=>'data:image/webp;base64,'+readFileSync('assets/'+name+'.webp').toString('base64'));
const duet=['duocast'].map(name=>'data:image/webp;base64,'+readFileSync('assets/'+name+'.webp').toString('base64'));
const marsh='data:image/webp;base64,'+readFileSync('assets/marsh.webp').toString('base64');
const solar=Array.from({length:24},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/solar'+i+'.webp').toString('base64'));
const lanternpost=Array.from({length:6},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/skymail'+i+'.webp').toString('base64'));
const airmail=Array.from({length:10},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/postbird'+i+'.webp').toString('base64'));
const stages=Array.from({length:11},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/veil'+i+'.webp').toString('base64'));
const classart=Array.from({length:10},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/class'+i+'.webp').toString('base64'));
const wave=Array.from({length:14},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/wave'+i+'.webp').toString('base64'));
const liner=Array.from({length:23},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/mart'+i+'.webp').toString('base64'));
const aircraft=Array.from({length:11},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/ibis'+i+'.webp').toString('base64'));
const coaches=Array.from({length:7},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/bus'+i+'.webp').toString('base64'));
const crowns=Array.from({length:16},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/orbit'+i+'.webp').toString('base64'));
const grid=Array.from({length:4},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/grid'+i+'.webp').toString('base64'));
const trips=Array.from({length:16},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/trip'+i+'.webp').toString('base64'));
const portraits='data:image/webp;base64,'+readFileSync('assets/portraits.webp').toString('base64');
const scenes=Array.from({length:24},(_,i)=>'data:image/webp;base64,'+readFileSync('assets/bg'+i+'.webp').toString('base64'));
import {addEffects,packVoices} from './game/audioPack.mjs';
const sound={};
for(let path of readdirSync('assets').filter(x=>x.endsWith('.m4a')||x.endsWith('.wav'))){
let k=path==='engine-loop.wav'?'motor':path.split('.')[0];
if(existsSync('assets/'+path))sound[k]='data:audio/'+(path.endsWith('wav')?'wav':'mp4')+';base64,'+readFileSync('assets/'+path).toString('base64');
}
addEffects(sound,'..');
const takes=packVoices('..');
const code=(await build({plugins,absWorkingDir:process.cwd(),entryPoints:['game.js'],bundle:true,write:false,target:'es2020',minify:release,legalComments:'none',define:{DEBUG:release?'false':'true',SOLAR:"window.SOLAR",PORTRAITS:"window.ART",MARSH:JSON.stringify(marsh),VOICE_TAKES:JSON.stringify(takes),AUDIO:JSON.stringify(sound)}})).outputFiles[0].text;
const style=['style','hud','radio','desk','journal','workshop','tuning','panel','ending','mobile','storm','night','loft','lines','bench','reel','lineshop','winddesk','kitchen','parade','darkroom','atrium','starlight','brochure','racehud','rallycup','orbit','ringdesk','mailhud','kitemail','coachhud','depot','shadowhud','opera','aviahud','hangar','workbench','haitang','lastbell','bellview','program','school','crew','stereo','muralalbum','folks','cab','silk','flightclub','closet','retail','cine','petal','petalclub','serial','listenroom','dinghud','dingdesk','minute','minutedesk','towhud','mornwear','basket','basketdesk','streetalbum','v08post','rollmeter','evmeter','yun','yunhud','shoal','wakeLine','silver','wharf','editor07'].filter(p=>existsSync(p+'.css')).map(p=>read(p+'.css')).join('\n');
const core='window.OPEN07='+JSON.stringify(opening07)+';window.PIER07='+JSON.stringify(pier07)+';window.STREET07='+JSON.stringify(street07)+';window.LANEART='+JSON.stringify(lane)+';window.CAMERA07='+JSON.stringify(scenes07)+';window.PRINTS='+JSON.stringify(prints)+';window.DUOART='+JSON.stringify(duet)+';window.CLASSART='+JSON.stringify(classart)+';window.WAVE='+JSON.stringify(wave)+';window.MART='+JSON.stringify(liner)+';window.IBIS='+JSON.stringify(aircraft)+';window.STAGES='+JSON.stringify(stages)+';window.COACHES='+JSON.stringify(coaches)+';window.POSTAL='+JSON.stringify(airmail)+';window.CROWNS='+JSON.stringify(crowns)+';window.GRIDS='+JSON.stringify(grid)+';window.TRIPS='+JSON.stringify(trips)+';window.SKYMAIL='+JSON.stringify(lanternpost)+';window.ART='+JSON.stringify(portraits)+';window.SCENES='+JSON.stringify(scenes)+';window.SOLAR='+JSON.stringify(solar)+';'+code.replace(/<\/script/gi,'<\\/script');
const html=printParts(read('index.html'),style,core,project).join('');
mkdirSync(output,{recursive:true});
const target=join(output,title+(release?'':'·调试')+'.html');
writeFileSync(target,html);
console.log('已生成 '+target+'  '+(Buffer.byteLength(html)/1e6).toFixed(2)+' MB');
