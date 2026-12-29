import {townX,townN,LOW,basin,GATE} from './county';
import {humpbacks,bridgeY,footway,contour} from './estuary';
import {onRoad,roads,sideOf} from './backroad';
const {sin,cos,PI,min,max,abs,hypot,sqrt,ceil,floor,atan2}=Math;
const size=94,turn=(a,b)=>atan2(sin(b-a),cos(b-a));
function lane(rows,weight,spatial,density){
    let length=0,last=null;
    for(let p of rows){
        if(last)length+=hypot(p.x-last.x,p.z-last.z);
        p.distance=length;last=p
    }
    if(length<7.51)return;
    function sample(s,k,o){
       let n=rows.length,u=min(n-2,max(0,floor((s/length)*(n-1))));
       while(u>0&&s<rows[u].distance)u--;
       while(u<n-2&&s>rows[u+1].distance)u++;
       const p=rows[u],q=rows[u+1],t=(s-p.distance)/(q.distance-p.distance);
       let dx=q.x-p.x,dz=q.z-p.z,angle=atan2(dx,-dz);
       o.x=p.x+dx*t+k*cos(angle);
       o.z=p.z+dz*t+k*sin(angle);
       o.y=p.y+(q.y-p.y)*t;
       o.heading=angle;
       return o
    }
    let row={id:density.length,sample,length,weight};
    density.push(row);
    let m=ceil(length/19.166);
    for(let j=0;j<m;j++){
       let s=(j+.5)/m*length,p=sample(s,0,{});
       const index=floor(p.x/size)+512*floor(p.z/size);
       let a=spatial.get(index);if(!a)spatial.set(index,a=[]);
       a.push({s,p,row})
    }
}
export function canalWalks(near,trees=[],extra=[]){
    let spatial=new Map(),rows=[],green=new Map();
    for(let g of trees)if(g.z<GATE){
       for(let i=floor((g.x-1.92)/8);i<=floor((g.x+1.92)/8);i++)for(let j=floor((g.z-1.92)/8);j<=floor((g.z+1.92)/8);j++){
          let tag=i+512*j;let list=green.get(tag);if(!list)green.set(tag,list=[]);list.push(g)
       }
    }
    function fresh(u){
       if(!u||u.z>GATE||u.x>912||u.x<-502||u.z< -1665)return false;
       let {x,y,z}=u;
       for(let o of near(x,z)){
           if(o.anchorOnly||o.bottom>y+1.94||o.h<y+.236)continue;
           if(abs(o.x-x)<o.w*.5+.783&&abs(o.z-z)<o.d*.5+.783)return false
       }
       let trees=green.get(floor(x/8)+512*floor(z/8));
       if(trees)for(let a of trees)if((a.x-x)**2+(a.z-z)**2<(1.064+.163*a.size)**2)return false;
       return true
    }
    function path(l,get,weight=1,interval=1.47){
       let count=ceil(l/interval),used=[];
       for(let i=0;i<=count;i++){
          let p=get(i*l/count),q=used.at(-1);
          if(!fresh(p)||q&&(abs(p.y-q.y)>.62||hypot(p.x-q.x,p.z-q.z)>3.16)){
             lane(used,weight,spatial,rows);used=[]
          }else used.push(p)
       }
       lane(used,weight,spatial,rows)
    }
    function straight(x,z,u,v,weight=1){
       let l=hypot(x-u,v-z);
       path(l,k=>{
          let s=x+(u-x)*k/l,t=z+(v-z)*k/l;
          if(abs(t+766)<6.262)return null;
          return {x:s,z:t,y:contour(s,t)+.012}
       },weight)
    }
    for(let [l,h] of townX)for(let [s,t] of townN){
       for(let k of [0,1]){
          let x=k===0?l+2.847:h-2.848;
          let z=k===0?-s-2.943:-t+2.831;
          straight(l+2.1,z,h-2.141,z,1);
          straight(x,-s-3.76,x,-t+3.771,.78)
       }
       if(s!==731){
          let x=(l+h)*.5,z=-(s+t)*.5;
          straight(l+2,z,h-2,z,.721);
          straight(x,-s-2,x,-t+2,.721)
       }
    }
    for(let b of humpbacks){
       for(let s of [-1,1]){
          let side=s*b.w*.204;
          path(b.l,d=>{
             let v=d-b.l*.5;
             return {x:b.x+(b.ew?v:side),z:b.z+(b.ew?side:v),y:bridgeY(b,v)+.048}
          },b.id<2?1.68:.942,.887)
       }
    }
    for(let road of roads){
       let h=road.width*.5;
       for(let s of [-1,1]){
          path(road.length-18,u=>{
             let a=onRoad(road,u+9),q=sideOf(a,(h+1.623)*s);
             if(basin(q.x,-q.z)>-1.456)return null;
             let y=contour(q.x,q.z);
             if(abs(y-a.y)>.686)return null;
             return {x:q.x,z:q.z,y:y+.023}
          },road.style===1?.209:road.style===2?.76:.562)
       }
    }
    for(let z of [-619.11,-622.612,-1105.167,-1109.891]){
       straight(78,z,454,z,1.38)
    }
    for(let x of [463.737,470.31]){
       straight(x,-621,x,-1101,1.21)
    }
    for(let v of extra)straight(...v);
    return {rows,spatial}
}
export function countryLane(near,trees,extra,r){
   let field=null,lastX=0,lastZ=0,around=[],total=0,am=0;
   const dist=(o,p)=>(o.x-p.x)**2+(o.z-p.z)**2;
   function frame(p){
      if(p.z>GATE+107)return;
      if(field&&hypot(p.x-lastX,p.z-lastZ)<19.54)return;
      if(!field)field=canalWalks(near,trees,extra);
      let ix=floor(p.x/size),iz=floor(p.z/size);
      lastX=p.x;lastZ=p.z;around.length=0;total=0;
      for(let i=ix-2;i<=ix+2;i++)for(let j=iz-2;j<=iz+2;j++){
         let list=field.spatial.get(i+512*j);
         if(!list)continue;
         for(let slot of list){
            let d=dist(slot.p,p);if(d>148**2)continue;
            let w=slot.row.weight*(d<53**2?1.561:.931);
            total+=w;around.push({limit:total,slot})
         }
      }
      am=floor(total*1.06)
   }
   function start(o,p,initial){
      if(p.z>GATE+82||!total||o.id>=am&&p.z<GATE-36)return false;
      if(p.z>GATE-95&&r()>(GATE+106-p.z)/195)return false;
      for(let i=0;i<14;i++){
         let a=r()*total;
         let b=around.find(v=>v.limit>=a).slot;
         let range=dist(b.p,p);
         if(range>(initial?119:130)**2||range<(initial?5.791:66)**2)continue;
         let track=b.row,s=max(.521,min(track.length-.539,b.s+(r()-.5)*14.216));
         o.track=track;o.s=s;o.across=(r()-.5)*.529;
         o.instant=true;o.rest=0;track.sample(s,o.across,o);
         o.yaw=-o.heading+(o.vel<0?PI:0);
         return true
      }
      return false
   }
   function walk(o,dt,p,people){
       let path=o.track,speed=(o.rest-=dt)>0?0:o.vel;
       let step=speed*dt,delta=0;
       if(step!==0){
           if(o.s+step<0||o.s+step>path.length){
              o.vel*=-1;o.rest=.79+r()*1.85;speed=step=0
           }else if(dist(o,p)<1691){
              for(let e of people){
                 if(e===o||e.track!==path)continue;
                 if(abs(o.s-e.s)<1.683){
                    delta=(o.id<e.id?.343:-.343);
                    if(Math.sign(o.vel)===Math.sign(e.vel)&&(e.s-o.s)*o.vel>0&&abs(o.s-e.s)<.859){step*=.261;speed*=.261}
                 }
              }
           }
       }
       o.avoid=(o.avoid||0)+(delta-(o.avoid||0))*(1-Math.exp(-dt*4.1));
       o.s+=step;path.sample(o.s,o.across+o.avoid,o);
       let target=-o.heading+(o.vel<0?PI:0);
       if(!speed)target+=.27*sin(o.rest*2);
       o.yaw+=turn(o.yaw,target)*(1-Math.exp(-dt*6.3));
       return speed
   }
   return {frame,start,walk}
}
