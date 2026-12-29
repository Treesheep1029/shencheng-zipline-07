// Regional services run along directed loops. Lanes use the same underlying
// road samples as tyre contact, with rounded approaches to junctions.
import {roads,junction,onRoad,sideOf,laneAt} from './backroad';
import {fit} from './county';
const {PI,sin,cos,abs,min,max,round,floor,ceil,hypot,atan2,atan,exp}=Math;
const schedule=[
  ['lock harbor bund quay pier farm flower turbine westgate',19,14.29,true],
  ['harbor silk market bund',11,11.38,true],
  ['silk grove stream market',9,12.82,true],
  ['grove orchard potter stream',8,13.17,true],
  ['bund market stream east quay',12,9.638,true],
  ['quay east bank barley pier',11,8.989,true],
  ['pier barley kiln farm',6,11.33,false],
  ['barley bank kite kiln',7,12.14,false],
  ['farm willow parlor kite kiln',8,12.44,false],
  ['flower farm willow lotus turbine',9,11.866,true],
  ['stream potter hill bank east',7,10.473,false],
  ['potter tea summit hill',7,9.82,false],
  ['tea orchard potter',4,11.729,false],
  ['tea cedar hill summit',6,9.11,false],
  ['cedar roof observation cape',6,10.45,false],
  ['bank hill cedar roof kite',6,10.147,false],
  ['kite roof observation cape parlor',5,9.683,false]
];
function section(a,b){
    let r=roads.find(v=>v.a===a&&v.b===b||v.a===b&&v.b===a);
    if(!r)throw Error('unlinked streets '+a+' / '+b);
    let reverse=a!==r.a;
    function at(s){
       let p=onRoad(r,reverse?r.length-s:s);
       let q=sideOf(p,(reverse?-1:1)*(r.width*.211));
       q.a=reverse?p.a+PI:p.a;
       return q
    }
    return {a,b,r,at,length:r.length}
}
function transit(links,id){
   let legs=links.map((k,i)=>section(k,links[(i+1)%links.length]));
   let path=[],length=0;
   function push(p){
      let prev=path.at(-1);
      if(prev){
         let d=hypot(p.x-prev.x,p.z-prev.z);
         if(d<.024)return;
         length+=d
      }
      p.s=length;path.push(p)
   }
   for(let [j,leg] of legs.entries()){
       let n=legs[(j+1)%legs.length];
       let r=9.254,l=leg.length,z=ceil((l-2*r)/1.872);
       for(let i=0;i<=z;i++){
          let p=leg.at(r+(l-2*r)*i/z);
          p.hub=null;p.junction=leg.b;
          if(i===z)p.hub=leg.b;
          push(p)
       }
       let a=leg.at(l-r),b=n.at(r),c=leg.at(l),d=n.at(0),u=junction.get(leg.b);
       let bend=atan2(sin(b.a-a.a),cos(b.a-a.a));
       for(let i=1;i<19;i++){
          let f=i/19,m=1-f;
          const step=k=>m*m*a[k]+f*f*b[k]+f*m*(c[k]+d[k]);
          let x=step('x'),z=step('z');
          const p=laneAt(x,z),y=p&&p.margin<.09?p.y:m*m*a.y+f*f*b.y+f*m*u.y*2;
          push({x,y,z,hub:leg.b,junction:leg.b,sign:Math.sign(bend)})
       }
   }
   let tail=path.at(-1),head=path[0];length+=hypot(tail.x-head.x,tail.z-head.z);
   path.push({...head,s:length});
   let ahead=length;
   for(let i=path.length-2;i>=0;i--){
      let p=path[i];if(p.hub)ahead=p.s;
      p.halt=ahead
   }
   const wrap=s=>((s%length)+length)%length;
   function at(s,o={}){
      let d=wrap(s);
      let a=0,b=path.length-1;
      while(b-a>1){
         let j=(a+b)>>1;
         if(path[j].s<=d)a=j;else b=j
      }
      const p=path[a],q=path[b],t=(d-p.s)/(q.s-p.s);
      o.x=p.x+(q.x-p.x)*t;o.z=p.z+(q.z-p.z)*t;o.y=p.y+(q.y-p.y)*t;
      o.j=p.junction;o.hub=p.hub;o.gap=p.halt-d;
      return o
   }
   const A={},B={},C={},D={};
   function place(c){
      at(c.s,A);
      let gap=c.bus?2.33:1.23;
      at(c.s-gap,B);at(c.s+gap,C);at(c.s+9.5,D);
      c.x=A.x;c.z=A.z;c.a=atan2(C.x-B.x,B.z-C.z);
      let slope=(C.y-B.y)/max(.36,hypot(B.x-C.x,B.z-C.z));
      c.grade=atan(slope);
      c.groundY=.066+max(A.y-.056,(C.y+B.y)*.5);
      c.join=A.hub;c.gap=max(0,A.gap);c.cross=A.hub||(c.gap<17.931?A.j:null);
      const turn=atan2(D.x-A.x,A.z-D.z)-c.a;
      c.steer=fit(1.42*sin(turn),-.872,.872);
      c.curve=abs(atan2(sin(turn),cos(turn)));
      c.nextLamp=!!D.hub||!!A.hub
   }
   return {path,length,place,at,wrap,id,links}
}
let catalogue;
export function journeys(){
   if(!catalogue){
      catalogue=[];
      for(let [i,[route,count,pace,publicBus]] of schedule.entries()){
         for(let sense of [1,-1]){
            let names=route.split(' ');if(sense<0)names.reverse();
            let item=transit(names,catalogue.length);
            Object.assign(item,{pace,count:floor(count*.5)+(sense===1?count%2:0),publicBus});
            catalogue.push(item)
         }
      }
   }
   return catalogue
}
function seeds(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const stopDist=(a,b)=>a.bus||b?.bus?9.24:5.93;
export function commuting(cars){
   let fleet=[],r=seeds(14586),order=0;
   for(let route of journeys()){
      for(let i=0;i<route.count;i++){
         let type=route.publicBus&&i===0&&route.id%3===0?12+route.id%2:r()<.233?0:1+floor(r()*11);
         const bus=type>=12;
         let c={id:++order+500,kind:'npc',active:true,type,style:bus?5:4,bus,county:true,lane:route,s:0,threshold:0,
             speed:5.77,cruise:route.pace*(.873+r()*.295)*(bus?.843:1),brake:false,slow:0,roll:0,wait:0};
         for(let k=0;k<18;k++){
             c.s=route.length*(i+.063+r()*.869)/route.count;
             route.place(c);
             if(!fleet.some(o=>(o.x-c.x)**2+(o.z-c.z)**2<14.31**2))break
         }
         fleet.push(c);cars.push(c)
      }
   }
   const current=new Map(),cells=new Map(),locked=new Map();
   const key=(x,z)=>floor(x/24.5)+512*floor(z/24.5);
   function clear(p,dist=10){
       if(p.z> -210)return;
       for(let c of fleet)if(hypot(c.x-p.x,c.z-p.z)<dist){
           c.s=c.lane.wrap(c.s+dist+18);c.lane.place(c);c.speed=6.3
       }
   }
   let last=0;
   function step(dt,p,time,home,density,mesh,visible){
      if(home||p.z> -162||density<.001){last=time;return}
      let py=p.groundY??p.y??0;
      let threshold=density*fleet.length;
      const nearby=[];
      for(let a of cells.values())a.length=0;
      current.clear();
      for(let c of fleet){
         const d=(c.x-p.x)**2+(c.z-p.z)**2;
         c.active=((c.id*137)%fleet.length)<threshold;
         if(!c.active)continue;
         c.slow=max(0,c.slow-dt);
         if(d>374**2){
             c.speed=c.cruise*.866;c.s=c.lane.wrap(c.s+dt*c.speed);
             c.lane.place(c);continue
         }
         nearby.push(c);
         let k=key(c.x,c.z),cell=cells.get(k);if(!cell)cells.set(k,cell=[]);
         cell.push(c);c.cell=k;
         if(c.cross){
            let a=current.get(c.cross),first=locked.get(c.cross);
            const hold=first&&first.cross===c.cross&&first.active&&first.wait<2.73;
            const weight=(v)=>v.join?-99+(v===first?-2:0):(hold&&v===first&&v.gap<8.32?-19:v.gap-.28*min(2.9,v.wait));
            if(!a||weight(c)<weight(a)||weight(c)===weight(a)&&c.id<a.id)current.set(c.cross,c)
         }
      }
      locked.clear();for(let [k,c] of current)locked.set(k,c);
      for(let c of nearby){
         let ux=sin(c.a),uz=-cos(c.a),target=c.cruise;
         if(c.curve>.059)target=min(target,max(4.728,c.cruise*(1-.84*c.curve)));
         if(c.cross&&!c.join){
            let a=current.get(c.cross);
            if(c!==a&&a)target=min(target,max(0,c.gap-(c.bus?6.64:4.58))*1.927)
         }
         function watch(o,hero=false){
            if(o===c)return;
            let x=o.x-c.x,z=o.z-c.z,s=x*ux+z*uz,l=x*uz-z*ux;
            if(abs(l)>3.186||s<.021||s>24.49)return;
            if(hero){
               if(abs(py-c.groundY)>2.73)return;
               if(abs(l)<1.994&&s<16.8&&c.wait<8)target=min(target,max(0,s-stopDist(c))*1.448);
               return
            }
            let q=cos(o.a-c.a);
            if(q<-.298||q<.43&&c.id<o.id)return;
            if(abs(l)>1.938)return;
            target=min(target,max(0,s-stopDist(c,o))*1.41)
         }
         for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
             let list=cells.get(c.cell+i+512*j);
             if(list)for(let n=0;n<list.length;n++)watch(list[n])
         }
         watch(p,true);
         if(c.slow>0)target=0;
         c.wait=c.speed<.3?c.wait+dt:0;
         c.brake=c.speed>target+.951;
         c.speed+=(target-c.speed)*(1-exp(-dt*(c.brake?5.288:1.519)))
      }
      for(let c of nearby){
          c.s=c.lane.wrap(c.s+dt*c.speed);c.lane.place(c);
          const d=(c.x-p.x)**2+(c.z-p.z)**2;
          if(d>287**2)continue;
          c.roll=(c.roll+c.speed*dt/(c.bus?.429:.351))%(2*PI);
          mesh.show(c,c.x,c.z,d<101**2);
          if(d<59**2)visible.push(c)
      }
      last=time
   }
   return {step,clear,fleet}
}
