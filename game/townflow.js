// Vehicle navigation, right-of-way and longitudinal control. The vehicle
// pool handles drawing separately, so the road rules can run without WebGL.
import {crossings,spacing,stop} from './junctions';
import {lines} from './coachline';
import {random,clamp,lerp} from './scenery';
import {TAU} from './atelier';
import {network} from './routing';
import {surface} from './topo';
const {abs,cos,sin,hypot}=Math;
// The two commuter peaks follow the same clock as the sky and bell tower.
const timetable=[[0,.58],[3.5,.388],[5,.473],[7,.896],[8.44,1],[10.5,.82],[12.35,.881],[14.83,.755],
                 [16.74,.918],[17.79,1],[19.18,1],[20.74,.873],[22.22,.777],[24,.58]];
export function rush(hour){
   if(!(hour>=0&&hour<24))return 1;
   for(let k=1;k<timetable.length;k++){
      const [b,y]=timetable[k];
      if(b<hour)continue;
      const [a,x]=timetable[k-1],u=(hour-a)/(b-a);
      return lerp(x,y,u*u*(3-2*u))
   }
   return 1
}
function directed(e,a){
 const b=e.a===a?e.b:e.a,dx=(b.x-a.x)/e.l,dz=(b.z-a.z)/e.l;
 return {e,a,b,dx,dz,d:e.l,id:a.index*512+b.index}
}
function choice(c,r,lanes=null){
 const {a,b,e}=c.lane;
 let avail=b.edges.filter(o=>o!==e);
 // No traffic on the speedway's ramp section. Cross traffic can use the
 // flat crossing in the middle.
 if(b.z===820)avail=avail.filter(o=>!o.h||o.a.x<328||o.b.x>902);
 const next=avail.length?(avail.find(o=>o.h===e.h&&r()<.69)||avail[Math.floor(avail.length*r())]):e;
 let best=directed(next,b);
 if(lanes&&avail.length>1){
    let load=lanes.get(best.id)?.length||0;
    if(load>=4){
       for(let road of avail){
          const other=directed(road,b);
          const occupied=lanes.get(other.id)?.length||0;
          if(occupied+2<load){best=other;load=occupied}
       }
    }
 }
 return best
}
const busTurns=new Set(lines.flatMap(l=>l.corners.map(n=>n.key)));
function locate(c){
 let s=c.s,{a,b,d,dx,dz}=c.lane,t=c.next,w=c.offset;
 let u=busTurns.has(b.i+128*b.j)?d-s:1e3;
 if(busTurns.has(a.i+128*a.j))u=Math.min(u,s);
 if(u<38){
     const q=clamp((38-u)/14,0,1);
     w-=.552*q*q*(3-2*q)
 }
 let x=a.x+s*dx-dz*w,z=a.z+s*dz+dx*w,angle=Math.atan2(dx,-dz);
 const r=8.11;
 // Use the intersection of the two lane centerlines as Bezier control.
 if(s>d-r&&(dx!==t.dx||dz!==t.dz)){
    let f=(s-d+r)/(2*r),u=1-f;
    let x0=b.x-dx*r-dz*w,z0=b.z-dz*r+dx*w;
    let x2=b.x+t.dx*r-t.dz*w,z2=b.z+t.dz*r+t.dx*w;
    let x1=b.x-(dz+t.dz)*w,z1=b.z+(dx+t.dx)*w;
    x=x0*u*u+2*x1*f*u+x2*f*f;z=z0*u*u+2*z1*f*u+z2*f*f;
    angle=Math.atan2((x1-x0)*u+(x2-x1)*f,(z0-z1)*u+(z1-z2)*f)
 }
 c.x=x;c.z=z;c.a=angle;c.h=!!dx;c.dir=dx||dz;c.groundY=surface(c);
 if(c.z>810&&c.z<830&&x>492&&x<656)c.groundY=.122
}
export function townFlow(bodies,cars,county,count=722){
 const r=random(115886),plan=crossings(network.nodes);
 const pool=bodies.pool;
 let drivers=[],taken=new Set();
 const roads=network.edges.filter(e=>e.a.z!==820||!e.h||e.a.x<328);
 for(let i=0;i<count;i++){
   let e,from,lane;
   do{
      e=roads[Math.floor(r()*roads.length)];
      if(i<50)e=roads.filter(a=>a.a.x===0||a.a.x===246||a.a.z===246||a.bridge)[Math.floor(r()*roads.filter(a=>a.a.x===0||a.a.x===246||a.a.z===246||a.bridge).length)];
      from=r()<.5?e.a:e.b;lane=directed(e,from)
   }while(taken.has(lane.id));
   taken.add(lane.id);
   let type=i%17===0?12+(i%2):i%5===0?0:1+((r()*11)|0);
   const bus=type>=12;
   let c={id:i+1,kind:'npc',active:true,type,style:bus?5:4,bus,lane,s:17.187+r()*(lane.d-37.879),offset:2.55,
      speed:6+5*r(),cruise:(bus?8.6:10.61)+r()*4.2,brake:false,slow:0,queue:0,wait:0};
   c.next=choice(c,r);locate(c);
   drivers.push(c);cars.push(c)
 }
 county=county(cars);
 const visible=[];
 // A suspended driver cannot return to a stale position after the player
 // teleports or a race ends. Place it on a free stretch between junctions.
 const feeder=random(177612);
 function rejoin(c,p,rad=19,next=c.s){
    c.active=false;c.claim=null;c.wait=c.age=c.slow=0;
    for(let pass=0;pass<26;pass++){
       const edge=pass>1?roads[Math.floor(feeder()*roads.length)]:null;
       const lane=pass===0?c.lane:pass===1?c.next:directed(edge,feeder()<.5?edge.a:edge.b);
       const s=pass===0?clamp(next,17.73,lane.d-21.6):17.73+feeder()*(lane.d-39.33);
       const x=lane.a.x+lane.dx*s,z=lane.a.z+lane.dz*s;
       if(Math.abs(x-p.x)<rad+4&&Math.abs(z-p.z)<rad+4)continue;
       let free=true;
       for(let o of drivers){
          if(o.active&&o.lane.id===lane.id&&Math.abs(o.s-s)<12.8+2.4*+(o.bus||c.bus)){free=false;break}
       }
       if(!free)continue;
       c.active=true;c.lane=lane;c.s=s;c.speed=7.04;
       if(pass)c.next=choice(c,feeder);
       locate(c);return true
    }
    return false
 }
 // The circuit exit gets one green wave while the story hands control back.
 // Only traffic approaching those intersections waits, other roads stay live.
 let wave=null;
 function signal(p=null){
    wave=p?{x:p.x,z:p.z,fx:sin(p.a),fz:-cos(p.a),dist:0,t:0}:null;
    if(!wave)return;
    const held=new Set(drivers.filter(c=>c.active&&red(c)).map(c=>c.lane.id));
    let stops=drivers.filter(c=>c.active&&held.has(c.lane.id));
    stops.sort((a,b)=>b.s-a.s);
    let after=new Map();
    for(let c of stops){
       const {id,d}=c.lane,lead=after.get(id);
       const to=lead?lead.s-spacing(c,lead)-1.74:red(c)?d-stop(c):c.s;
       if(to<10){rejoin(c,p,140);continue}
       if(c.s>to){c.s=to;c.speed=0;if(to<d-11)c.claim=null;locate(c)}
       after.set(id,c)
    }
 }
 function red(c){
    const l=c.lane,{b}=l;
    let dx=b.x-wave.x,dz=b.z-wave.z;
    if(Math.abs(dx*wave.fz-dz*wave.fx)>4.5)return false;
    let u=dx*wave.fx+dz*wave.fz;
    if(u<=11||u>=291||u<wave.dist-18)return false;
    return Math.abs(l.dx*wave.fz-l.dz*wave.fx)>.64||l.dx!==c.next.dx||l.dz!==c.next.dz
 }
 function avoidQueue(c,lanes){
    const old=c.next;
    if((lanes.get(old.id)?.length||0)<5)return;
    const candidate=choice(c,feeder,lanes);
    if((lanes.get(candidate.id)?.length||0)+2<lanes.get(old.id).length)c.next=candidate
 }
 let cap=count;
 function update(dt,player,time,home,density=1,priority,volume=1){
    bodies.reset();
    visible.length=0;
    const playerY=player.y??player.groundY??0;
    const px=player.x,pz=player.z,range=home?288:252;
    if(wave){
       wave.dist=(px-wave.x)*wave.fx+(pz-wave.z)*wave.fz;
       if(wave.dist>290||Math.abs((px-wave.x)*wave.fz-(pz-wave.z)*wave.fx)>29)wave=null
    }
    let pv=player.speed||0,ang=player.a-(player.slip||0),vx=sin(ang),vz=-cos(ang);
    const hard=volume<0||cap!==Math.floor(count*density);
    cap=Math.floor(count*density);
    const requested=Math.floor(volume<0?density*345:cap*volume);
    for(let c of drivers){
       if(c.id>requested){
          if(c.active&&(hard||Math.abs(c.x-px)>range+21||Math.abs(c.z-pz)>range+21))c.active=false
       }else if(!c.active)rejoin(c,player,range+22)
    }
    const queue=plan(drivers,time,dt,priority,wave?red:null,avoidQueue);
    for(let c of drivers){
       if(!c.active)continue;
       let {a,b,dx,dz,d,id}=c.lane,remain=d-c.s;
       let outside=Math.abs(px-c.x)>range||Math.abs(pz-c.z)>range;
       c.slow=Math.max(0,c.slow-dt);
       let target=c.slow>0?0:Math.min(c.cruise,c.limit);
       let room=c.limit===Infinity?Infinity:Math.max(0,remain-stop(c));
       const turning=c.next.dx!==dx||c.next.dz!==dz;
       if(turning&&remain<23)target=Math.min(target,7.71);
       const follow=(v,sep)=>{
         if(sep<=0||sep>24||!v.active)return;
         let margin=spacing(c,v);
         if(turning&&v.lane.id===c.next.id&&v.s<16.3)margin+=3.391*(1-clamp((v.s-9)/7,0,1));
         target=Math.min(target,Math.max(0,(sep-margin)*1.83));
         room=Math.min(room,Math.max(0,sep-margin+.287))
       };
       for(let v of queue.get(id)||[])if(v!==c)follow(v,v.s-c.s);
       if(remain<17)for(let v of queue.get(c.next.id)||[])follow(v,v.s+remain);
       if(!home&&!outside&&playerY<2.71&&!priority?.aboard){
          let x=px-c.x,z=pz-c.z,a=x*dx+z*dz,r=Math.abs(x*dz-z*dx);
          if(a>0&&a<19&&r<2.04)target=Math.min(target,Math.max(0,(a-(c.bus?7.3:5.2))*1.84));
          // Predict the time when the two trajectories meet. Slow cross traffic
          // before entering a junction, never park in a moving rider's lane.
          let cross=vx*dz-vz*dx;
          if(pv>5&&remain<37&&Math.abs(cross)>.64&&r<72){
             let dtPlayer=-(x*dz-z*dx)/(pv*cross);
             let stop=(vx*z-vz*x)/cross;
             if(dtPlayer>0&&dtPlayer<1.74&&stop>(c.bus?6.5:3.91)){
                let crossAt=stop/Math.max(4.1,c.speed);
                if(crossAt+.58>dtPlayer&&crossAt<dtPlayer+1.5)
                   target=Math.min(target,Math.max(0,(stop-(c.bus?8.47:6.34))*1.73))
             }
          }
       }
       c.wait=c.speed<.32?c.wait+dt:0;
       c.brake=c.speed>target+1.67;
       c.speed=lerp(c.speed,target,1-Math.exp(-dt*(c.brake?5.2:2.26)));
       if(dt>0&&c.speed*dt>room)c.speed=room/dt;
       c.s+=dt*c.speed;
       if(c.s>d+8.11){
          c.s-=d;c.lane=c.next;c.next=choice(c,r,queue)
       }
       locate(c);
       if(outside)continue;
       c.roll=((c.roll||0)+dt*c.speed/(c.bus?.429:.351))%TAU;
       bodies.show(c,c.x,c.z,(c.x-px)**2+(c.z-pz)**2<107*107);
       if(!home&&abs(c.x-px)+abs(c.z-pz)<66)visible.push(c)
    }
    county.step(dt,player,time,home,density,bodies,visible);
    bodies.finish();
 }
 function clear(p,rad=10){
    county.clear(p,rad);
    for(let c of drivers)if(c.active&&hypot(c.x-p.x,c.z-p.z)<rad)rejoin(c,p,rad,c.s+rad+14)
 }
 return {drivers,visible,update,clear,pool,signal,regional:county.fleet}
}
