// Offline sanity checks for the assembled file and common edits.
import {readFileSync,readdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {baseEdition,readEdition,studioLines} from './game/edition.js';
const root=dirname(fileURLToPath(import.meta.url));
const build=spawnSync(process.execPath,['build.mjs','release'],{cwd:root,stdio:'inherit'});
assert.equal(build.status,0,'游戏打包失败');
const html=readFileSync(join(root,'dist','申城飞索07·午夜电台.html'),'utf8');
assert(html.startsWith('<!DOCTYPE html>'),'缺少 HTML 声明');
assert(html.trim().endsWith('</html>'),'游戏文件不完整');
assert(html.includes('three.js authors'),'缺少 Three.js 的许可');
assert(!/<(?:script|link|img)\b[^>]*?(?:src|href)\s*=\s*["']https?:\/\//i.test(html),'存在需要联网的素材');
const header=html.slice(0,html.indexOf('<script id="core07">')+20);
for(let id of ['core07','type07','layout07','edition07'])assert.equal(header.split(' id="'+id+'"').length,2,id+' 的数量异常');
const load=key=>JSON.parse(html.split(' id="'+key+'">')[1].split('</script>')[0]);
assert.deepEqual(load('edition07'),{});
assert.equal(load('layout07').trim(),readFileSync(join(root,'game','index.html'),'utf8').trim());
assert.deepEqual(readEdition(baseEdition()),baseEdition());
assert.equal(studioLines.length,47,'主线配音表应有 47 句');
const samples=join(root,'编辑样例');
const list=readdirSync(samples).filter(f=>f.endsWith('.json'));
for(const sample of list){
   const source=JSON.parse(readFileSync(join(samples,sample),'utf8'));
   const roundTrip=readEdition(source);
   assert.deepEqual(source,roundTrip,sample+' 有字段超出编辑范围')
}
const letters=join(root,'来信样例');
const ids=new Set();
for(const f of readdirSync(letters).filter(f=>!f.startsWith('.')&&f.endsWith('.json'))){
   const index=f.slice(0,2);
   assert(/^0[1-7]$/.test(index)&&!ids.has(index),f+' 幕号异常');
   ids.add(index);
   const data=JSON.parse(readFileSync(join(letters,f),'utf8'));
   assert.equal(data.format,'Shencheng.Windlines/1');
   assert(data.line.points.length>1&&data.target.ghost.span>=3.4&&data.target.ghost.span<=210,f+' 缺少轨迹');
}
assert.equal(ids.size,7,'需要七封来信样例');
console.log('文件结构、离线资源、七封来信样例、47 条对白索引和 '+list.length+' 份工程样例均通过检查。');
