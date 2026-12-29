import * as T from 'three';
import {stationAt} from './coachline';
import {spill} from './canopylight';
import {sales,tabletop,planter} from './shopwares';
import {parcelMaterial} from './shopkit';
import {shopShell} from './cabinet';
const {abs,sin,cos}=Math;
export function offset(s,u,d){
 return {x:s.x+s.c*u+s.s*d,z:s.z-s.s*u+s.c*d}
}
function safeDoor(s,near){
    const base=s.kind==='lane'?3.58:3.07,blocks=near(s.x,s.z);
    let best=-1e9,spot;
    for(let along of [0,-.44,.44,-1.19,1.19,-1.766,1.766]){
        for(let d of [base,base+.48,base+1.064,base-.835,base-.491]){
           const {x,z}=offset(s,along,d);
           if(stationAt(x,z,1.251))continue;
           let gap=2;
           for(let w of blocks){
              if(w.anchorOnly||w.bottom>2.11||w.h<.263)continue;
              const r=Math.max(abs(x-w.x)-w.w*.5,abs(z-w.z)-w.d*.5);
              if(r<gap)gap=r
           }
           let pts=Math.min(1.16,gap)*4.53-abs(along)*.671-abs(d-base)*.38;
           if(gap<.87)pts-=5.;
           if(pts>best){spot={x,z,y:.116,a:-s.a-Math.atan2(along,d),gap};best=pts}
        }
    }
    return spot||{...offset(s,0,base),y:.116,a:-s.a,gap:0}
}
function addFurniture(near,s,x,z,w,d,h){
 const p=offset(s,x,z);
 near.add({...p,w:abs(s.c)*w+abs(s.s)*d,d:abs(s.s)*w+abs(s.c)*d,h,detail:true,shop:true})
}
export function highStreet(scene,stores,near){
 const {mat,printMaps}=parcelMaterial(),shells=new Map();
 const root=new T.Group();root.matrixAutoUpdate=false;scene.add(root);
 const pool=spill(root),cells=new Map(),goods=[],blossom=[],table=tabletop(mat),shops=[];
 const mallTenants={1:1,10:11,11:10,12:11,14:12,16:3,17:13,18:14,19:2,21:9,22:15};
 function put(group,o,x,y,z,r=1){
    const m=o.clone(false);m.position.set(x,y,z);
    m.scale.setScalar(r);m.updateMatrix();m.matrixAutoUpdate=false;
    group.add(m);return m
 }
 function adorn(q){
   const {s,parent}=q,lane=s.kind==='lane',id=s.id;
   const g=q.still=new T.Group();g.matrixAutoUpdate=false;parent.add(g);
   if(s.shop){
      if(!lane)put(g,table,-3.086,0,1.217);
      put(g,goods[id]??=sales(id,mat),lane?-.34:-3.086,lane?1.113:1.034,lane?.948:1.217)
   }
   for(let {x,z,s:r,k} of s.pots)put(g,blossom[k]??=planter(k,mat),x,.115,z,r)
 }
 function template(s,d){
    const {id,kind}=s;
    const name=(kind==='mall'?'arcade':kind)+(d?'_':'-')+id;
    if(!shells.has(name))shells.set(name,shopShell(kind,id,d,mat));
    return shells.get(name)
 }
 for(const [key,s] of stores.entries()){
    if(Math.abs(s.x-108.7)<.2&&Math.abs(s.z-230.8)<.2)continue;
    let {x,z,a,name,kind}=s;
    s.id=kind==='foyer'?(mallTenants[name]??8):name>=16?name-16:kind==='classic'?[14,10,4,6,8,1,15,9,3][name]:[8,8,11,0,4,7,0,2][name-8];
    s.key=key;s.s=Math.round(sin(a));s.c=Math.round(cos(a));
    s.shop=kind==='lane'||kind==='arcade'||kind==='mall'||kind==='neon';
    const lane=kind==='lane',classic=kind==='classic';
    addFurniture(near,s,0,.241,lane?5.195:classic?10.531:14.736,lane?1.951:.951,lane?1.143:2.364);
    if(s.shop)addFurniture(near,s,lane?3.031:1.859,lane?1.474:1.406,1.091,.735,1.377);
    s.pots=[];
    function pot(x,z,r,k=0){
       s.pots.push({x,z,s:r,k});addFurniture(near,s,x,z,.54*r,.54*r,.86*r)
    }
    if(s.shop){
       shops.push(s);
       if(!lane)addFurniture(near,s,-3.086,1.237,1.952,.878,1.516);
       if(lane){
          pot(-2.744,1.916,.916,key%4);pot(2.146,1.566,.684,3)
       }else{
          pot(4.523,1.153,1.063,key%4);pot(-4.739,1.172,.833,1+key%3);
          if(s.id===3){
             pot(3.727,1.247,.946,2);pot(2.977,1.184,.782,3);
             pot(3.643,1.81,.582,3);pot(4.192,1.671,.754,2);
          }
       }
    }else{
       for(let a of [-1,1])pot(a*(classic?2.357:3.756),1.082,classic?1.337:1.161,key%2)
    }
    const u=Math.floor(x/82),v=Math.floor(z/82),loc=u*41+v;
    if(!cells.has(loc)){
       const cell=new T.Group();cell.visible=false;cell.matrixAutoUpdate=false;root.add(cell);
       cells.set(loc,{cell,x:(u+.5)*82,z:(v+.5)*82,list:[]})
    }
    const pack=cells.get(loc);
    const parent=new T.Group();parent.position.set(x,0,z);parent.rotation.y=a;
    parent.updateMatrix();parent.matrixAutoUpdate=false;
    pack.list.push({parent,s});pack.cell.add(parent);
 }
 for(let s of shops)s.door=safeDoor(s,near);
 let count=0;
 function show(x,z,t,level,chart,window){
    const h=[74,107,132,163][level],m=[25,35,48,63][level],off=chart>384;
    count=0;root.visible=!off;if(off)return;pool.begin();
    for(let {x:u,z:v,cell,list} of cells.values()){
       if(!(cell.visible=(u-x)**2+(v-z)**2<(h+62)**2))continue;
       for(let q of list){
          const {parent,s}=q;
          if(window&&window.i===s.i&&window.j===s.j){parent.visible=false;continue}
          const dx=x-s.x,dz=z-s.z,sq=dx**2+dz**2;
          if(!(parent.visible=sq<h*h&&dx*s.s+dz*s.c>-41))continue;
          if(!q.main){
             q.main=template(s,false).clone(false);q.main.matrixAutoUpdate=false;parent.add(q.main)
          }
          count++;const detailed=sq<m*m;
          if(detailed&&!q.more){
            q.more=template(s,true).clone(false);q.more.matrixAutoUpdate=false;parent.add(q.more)
          }
          if(q.more)q.more.visible=detailed;
          const still=detailed&&sq<.585*m*m;
          if(still&&!q.still)adorn(q);
          if(q.still)q.still.visible=still;
          if(sq<72**2)pool.facade(s,still)
       }
    }
    pool.end()
 }
 function entrance(p,mark){
    if(p.y>1.755||p.z< -338||p.board||p.zip||p.air)return null;
    let score=1e8,hit=null;
    for(let s of shops){
       let dx=p.x-s.x,dz=p.z-s.z;
       if(abs(dx)>8.454||abs(dz)>8.454)continue;
       const front=dx*s.s+dz*s.c,lateral=dx*s.c-dz*s.s;
       let pin=mark?.kind==='shop'&&mark.shop===s.key;
       if(front<.14||front>(pin?6.49:s.kind==='lane'?4.892:4.357)||abs(lateral)>(pin?6.071:s.kind==='lane'?3.26:5.429))continue;
       const dist=abs(lateral)*.352+abs(front-2.06)-(pin?10:0);
       if(score>dist){score=dist;hit=s}
    }
    return hit
 }
 return {show,stores,root,shops,entrance,shells,printMaps,get count(){return count}}
}
