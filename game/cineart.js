import * as T from 'three';
import {stageWork,movieRoad} from './cineprops';
import {carrier,newsDrone} from './cinemodel';
const pool=new WeakMap();
const {sin,cos}=Math;
export function cineArt(g){
    if(pool.has(g))return pool.get(g);
    const root=new T.Group(),cats=[carrier(),carrier(true)],eye=newsDrone();
    g.scene.add(root);root.add(...cats.map(x=>x.root),eye.root);root.visible=false;
    const studio=stageWork(root,g),road=movieRoad(root);
    function draw(s){
       if(!s)return;
       const t=s.t+s.guide*.07;
       for(let [i,c] of cats.entries()){
           let active=!i||s.pair,o=active&&s.mounts[i];
           c.draw(t,o,s.phase==='roof'?(s.r.x*.46):.79*sin(t),s.phase==='drive'?o.turn*.041:0)
       }
       studio.draw(s,t);road.draw(s,t);
       const c=s.target;
       eye.draw(t);
       let side=-3.198+.718*sin(t*1.42),u=-1.73;
       eye.root.position.set(c.x+side*cos(c.a)+u*sin(c.a),c.y+2.05+.463*sin(t*2.11),c.z+side*sin(c.a)-u*cos(c.a));
       eye.root.rotation.set(.206,-c.a-.346,.063*sin(t*2.14),'YXZ');
       eye.root.scale.setScalar(.373);
       eye.root.visible=s.phase==='drive'&&!s.pair
    }
    function start(s){root.visible=true;draw(s)}
    function stop(){root.visible=false}
    const api={root,start,draw,stop,rest:draw};
    pool.set(g,api);
    return api
}
