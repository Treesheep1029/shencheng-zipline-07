// The edition tools also import this module in Node, without any game assets.
const clips=typeof VOICE_TAKES==='undefined'?{}:VOICE_TAKES;
const index=new Map(),actors=['aqi','bailu','xiushu','cenyin'];
export const hasTakes=Object.keys(clips).length>0;
export const takeById=id=>clips[id];
export function storyTake(id,text){
  const clip=clips['story_'+String(id).padStart(3,'0')];
  return clip?.text===text?clip:null
}
for(const v of Object.values(clips)){
  if(!index.has(v.text))index.set(v.text,[]);
  index.get(v.text).push(v)
}
export function findTake(text,role){
  const rows=index.get(text);
  if(!rows)return;
  if(role==null||role==='')return rows.length===1?rows[0]:undefined;
  const who=typeof role==='number'?actors[role]:role;
  return rows.find(v=>v.who===who||v.name===who)
}
