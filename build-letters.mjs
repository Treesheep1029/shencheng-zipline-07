// Optional build for a player's own exhibition. Only declarative track data
// is imported. The original roads, tapes and ordinary release remain intact.
import {build} from 'esbuild';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
export async function loadLetters(root,folder){
   const entry=join(root,'game');
   const kit=join(root,'dist','check-letters.cjs');
   await build({stdin:{contents:[
     'export {postroads} from "./postroads"',
     'export {postfilms} from "./postfilms"',
     'export {inTrack,geometry,lineLength} from "./tracery"',
     'export {playFlight} from "./silver"'
   ].join(';'),resolveDir:entry,sourcefile:'letters.js'},bundle:true,platform:'node',format:'cjs',outfile:kit});
   const {postroads,postfilms,inTrack,geometry,lineLength,playFlight}=require(kit);
   const files=readdirSync(folder,{withFileTypes:true}).filter(f=>f.isFile()&&!f.name.startsWith('.')&&/\.json$/i.test(f.name));
   if(!files.length)throw Error('航线目录中没有 JSON 文件。请放入风线工坊导出的「附最佳回放」。');
   const used=new Set();
   for(const f of files){
      let name=f.name,loc=join(folder,name),hit=/^0([1-7])(?![0-9])/.exec(name);
      if(!hit)throw Error(name+'　文件名要以 01 到 07 开头，如 03·穿桥.json。');
      let index=Number(hit[1])-1;
      if(used.has(index))throw Error(name+'　同一幕只能有一份 JSON。');
      if(statSync(loc).size>330000)throw Error(name+'　航线文件过大。');
      const data=inTrack(readFileSync(loc,'utf8').replace(/^\uFEFF/,''));
      if(!data||geometry(data))throw Error(name+'　请选择有效的风线文件。');
      const {rival,...road}=data;
      if(!rival?.ghost)throw Error(name+'　没有回放。请先试飞通关，再选择「附最佳回放」导出。');
      const tape=playFlight(rival.ghost);
      if(!tape||tape.span<3.4||tape.span>210)throw Error(name+'　请选择 3.4 到 210 秒的完整飞行。');
      const path=road.points;
      const start=tape.read(0);
      if(Math.hypot(start.x-path[0][0],start.z-path[0][2])>8)throw Error(name+'　回放与起点不匹配。');
      for(let j=0;j<tape.marks.length;j++){
          let p=tape.read(tape.marks[j]),pt=path[j+1];
          if(Math.hypot(p.x-pt[0],p.z-pt[2])>46||road.fixed&&Math.abs(p.y-pt[1])>44)
             throw Error(name+'　第 '+(j+1)+' 道门与回放不匹配。')
      }
      postroads[index]=road;postfilms[index]=rival.ghost;used.add(index);
      console.log('第 '+(index+1)+' 幕　'+road.name+'　'+lineLength(path)+' 米　'+tape.span.toFixed(2)+' 秒')
   }
   const filesByName={postroads,postfilms};
   return {name:'local-letters',setup(b){
      b.onLoad({filter:/[\\/]post(roads|films)\.js$/},({path})=>{
         let key=path.endsWith('postroads.js')?'postroads':'postfilms';
         return {contents:'export const '+key+'='+JSON.stringify(filesByName[key])+';',loader:'js'}
      });
      b.onLoad({filter:/[\\/]winddesk\.js$/},({path})=>({
         contents:readFileSync(path,'utf8').replace('片场环线','自选航线').replace('21 区　·　','总长　'),loader:'js'
      }));
      b.onLoad({filter:/[\\/]programs\.js$/},({path})=>({
         contents:readFileSync(path,'utf8').replace('跑遍 21 个街区','踏上新航线'),loader:'js'
      }))
   }}
}
