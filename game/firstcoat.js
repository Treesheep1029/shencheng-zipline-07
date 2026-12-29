// The title camera only sees one district. Prepare a few of the other street
// materials during idle time so the first swing across the river doesn't have
// to link a cluster of shaders on the same frame. Never stall the start button.
const rank='thread millwall rooflines pond glassCar car MeshLambertMaterial timber theatre linen airframe bund shikustone highstreet brasswork overpass plaster hero cab carLight MeshBasicMaterial ShaderMaterial screen'.split(' ');
function candidates(scene,renderer){
   const used=new Set(),types=new Set(),list=[];
   scene.traverse(o=>{
      const m=o.material;
      if(!m||Array.isArray(m)||used.has(m)||!o.geometry)return;
      used.add(m);
      const tag=m.userData.inkRole||m.type;
      const priority=rank.indexOf(tag);
      if(priority<0||renderer.properties.get(m).programs?.size)return;
      const key=[tag,m.type,m.vertexShader,m.fragmentShader,!!m.map,m.side,m.transparent,m.fog,m.vertexColors,!!m.alphaTest,!!o.isSkinnedMesh,!!o.isInstancedMesh,!!o.geometry.isInstancedBufferGeometry].join('|');
      if(types.has(key))return;
      types.add(key);list.push({o,priority})
   });
   return list.sort((a,b)=>a.priority-b.priority).map(s=>s.o)
}

export function loadingPaint(renderer,scene,draw,prime){
   let job=0,queue=null,at=0,stage=0;
   const side=new Set();
   const idle=window.requestIdleCallback?.bind(window);
   const stop=window.cancelIdleCallback?.bind(window);
   function reset(){
      if(job)stop?.(job);
      stage=0;job=at=0;queue=null;side.clear()
   }
   function warm(deadline){
      job=0;
      if(document.hidden||renderer.getContext().isContextLost())return;
      if(deadline.timeRemaining()<3.2)return;
      if(stage===3){
         if(deadline.timeRemaining()<5.)return;
         const lantern=prime();
         if(lantern)draw.warm(lantern);
         stage=2;return
      }
      if(!queue){queue=candidates(scene,renderer);return}
      const start=performance.now();
      for(let k=0;k<3&&at<queue.length;k++){
         if(performance.now()-start>2.79||deadline.timeRemaining()<2.43)break;
         const o=queue[at++];
         if(!o.parent||!o.material)continue;
         const m=o.material;
         if(renderer.properties.get(m).programs?.size)continue;
         draw.warm(o);
         const map=m.map;
         if(map&&!side.has(map)&&!map.isRenderTargetTexture&&!map.isVideoTexture&&map.image?.width&&map.image?.height&&map.image.width*map.image.height<1100000){
            side.add(map);renderer.initTexture(map)
         }
      }
      if(at===queue.length){queue=null;side.clear();stage=prime?3:2}
   }
   function tick(allowed){
      if(!idle||stage===2)return;
      if(!allowed){
         if(job){stop?.(job);job=0}
         return
      }
      if(!stage){stage=1;return}
      if(!job)job=idle(warm)
   }
   return {tick,reset,get linked(){return at},get done(){return stage===2}}
}
