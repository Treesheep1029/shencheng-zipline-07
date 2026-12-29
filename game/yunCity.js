import * as T from 'three';
import {skyBlocks,skySteps,skyDistance} from './yunLayout';
import {skyTram} from './yunTram';
import {yunService} from './yunRail';
import {yunMist} from './yunMist';
import {localKit,pier} from './yunPier';
import {yunTrees,contact} from './yunGarden';
import {station} from './yunStop';
import {rows} from './yunHouse';
import {yunPrint} from './yunPrint';
import {skyLandmarks} from './yunOddments';
import {clockGate} from './yunClock';
import {windBell} from './yunWind';
import {fleet,highMooring} from './shoalArt';
export function yunCity(g){
   const root=new T.Group(),solids=[],movers=[],close=[],spins=[],perches=[];
   const yard=yunTrees(root);let clock;
   root.name='云海里';
   for(let b of [...skyBlocks,...skySteps]){
      const small=b.w<26;
      let k=localKit(b,8350+b.i+(small?738:0),solids),hi=localKit(b,5750+b.i+(small?873:0),solids);
      pier(k,small);
      if(b===skyBlocks[0]){clock=clockGate(k);highMooring(k)}
      const pr=yunPrint();
      rows(k,hi,pr);
      station(k,hi,pr);
      if(!small)skyLandmarks(k,hi,pr,spins);
      else perches.push(windBell(k));
      yard.grove(k,hi);
      contact(k);
      k.g.add(pr.mesh());
      k.finish(root);hi.finish(root);
      close.push([b,hi.g])
   }
   let {rain,choose}=yunMist(root),grow=yard.bake();
   let line=yunService(root,movers,solids,skyTram());
   g.scene.add(root);
   let shoal=null;
   function makeShoal(){
      if(!shoal){
         shoal=fleet(root);shoal.group.visible=false;
         const river=g.world.solids.filter(o=>Math.abs(o.x+86)<195+o.w/2&&Math.abs(o.z-457)<222+o.d/2);
         shoal.basin={solids:[...solids,...river],movers:[...movers,...shoal.fish.map(q=>q.board)],ceiling:418};
         g.reflectors()
      }
      return shoal
   }
   function frame(p,t=g.time,decisions=[]){
      for(let f of spins)f(t,decisions);
      for(let [b,m] of close)m.visible=skyDistance(b,p)<161;
      choose(g.cam,shoal?.group.visible);grow(g.visual.quality);
      rain.geometry.setDrawRange(0,g.visual.quality<2?1420:3200)
   }
   return {root,line,makeShoal,solids,movers,perches,blocks:skyBlocks,steps:skySteps,ceiling:418,frame,clock}
}
