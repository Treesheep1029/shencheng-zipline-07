import {plazaWalk,commuters} from './scramble';
import {stationAt} from './coachline';
import {countryLane} from './promenade';
import {commuting} from './commute';
import {streetCars} from './streetcars';
import {random,clamp,lerp} from './scenery';
import {TAU} from './atelier';
import {attend,addProps,shadows} from './gestures';
import {townFlow,rush} from './townflow';
import {person} from './people';
import {S,QUAY,BANK,wet,gridX,gridZ,tileDist,MINX,MAXX,MINZ,MAXZ} from './topo';
import {weather} from './sky';
import {parade} from './parade';
import {visual} from './ink';
const {abs,cos,sin,PI,hypot}=Math;

function crowd(scene,near,trees,extra){
 const county=countryLane(near,trees,extra,random(909684));
 const r=random(23906),people=[];
 const residents=78,count=residents+commuters,shade=shadows(scene,count),plaza=plazaWalk(near);
 for(let i=0;i<count;i++){
    let mesh=person(1+i%18);
    mesh.visible=false;
    let props=addProps(mesh,i);
    scene.add(mesh);
    people.push({id:i,x:1e4,z:1e4,vel:(.686+r()*.91)*(r()<.5?-1:1),mesh,parasol:props.parasol,props,ease:r(),state:0,rest:0})
 }
 function spawn(o,p,init=false){
   o.track=null;
   if(county.start(o,p,init))return;
   if(p.z<MINZ-129){o.x=1e4;o.z=1e4;return}
   for(let attempt=0;attempt<9;attempt++){
     let a=r()*TAU,range=init?9+r()*117:72+r()*63;
     let x=p.x+range*cos(a),z=p.z+range*sin(a),along=r()<.47;
     if(x<MINX+10||x>MAXX-12||z<MINZ+8||z>MAXZ-8)continue;
     if(x<BANK-4||x>QUAY+4){
        const dx=gridX(x),dz=gridZ(z);
        if(along)x=dx+(x>dx?1:-1)*(12.13+1.49*r());
        else z=dz+(z>dz?1:-1)*(12.6+1.34*r());
     }else{
        x=x<-82?-151+5*r():-19.91+5.82*r();along=true
     }
     let coord=along?z:x,tile=Math.floor(coord/S)*S;
     if(tileDist(coord)<12)continue;
     if(wet(x,z)||near(x,z).some(n=>!n.pole&&!(n.bottom>2)&&abs(x-n.x)<n.w*.5+.51&&abs(z-n.z)<n.d*.5+.51))continue;
     Object.assign(o,{x,z,along,home:along?x:z,lo:tile+12,hi:tile+70,y:.12,rest:0,instant:true});return
   }
 }
 const distant=parade(scene,people);
 let previous={x:-1e4,z:1e4};
 function step(dt,p,t,home,density=1){
    county.frame(p);
    let relocate=hypot(p.x-previous.x,p.z-previous.z)>135;
    previous.x=p.x;previous.z=p.z;shade.clear();distant.clear();
    const range=[13,18,25,33][visual.quality];
    const group=plaza.update(p,t,density);
    for(let o of people){
       const me=o.mesh;
       const visitor=group[o.id-residents];
       if(visitor?!visitor.visible:o.id>=residents*density){me.visible=false;continue}
       if(visitor){
          o.x=visitor.x;o.z=visitor.z;o.y=visitor.y;
          o.instant=!me.visible;o.yaw=visitor.yaw;o.crossing=visitor.crossing
       }
       let d=hypot(o.x-p.x,o.z-p.z);
       if(!visitor&&(d>132||relocate)){
           if(!relocate&&d>1000&&(o.retry=(o.retry||0)-dt)>0){me.visible=false;continue}
           o.retry=.32+.713*o.ease;spawn(o,p,relocate||d>1000);d=hypot(o.x-p.x,o.z-p.z);if(d>139){me.visible=false;continue}}
       let v=o.vel;
       if(visitor){
          if(!(me.visible=d<114))continue;
          v=visitor.speed
       }else if(o.track){
          v=county.walk(o,dt,p,people);
          if(!(me.visible=d<107))continue
       }else{
       let field=o.along?'z':'x',side=o.along?'x':'z';
       if((o.rest-=dt)>0)v=0;
       if(o[field]+v*dt<o.lo||o[field]+v*dt>o.hi){
          o.vel*=-1;o[field]=clamp(o[field],o.lo+.22,o.hi-.22);o.rest=.34+r()*1.22
       }
       o[field]+=v*dt;
       if(!(me.visible=hypot(o.x-p.x,o.z-p.z)<(home?127:107)))continue;
       let desired=o.home;
       if(d<29){
          for(let j=0;j<people.length;j++){
            let other=people[j];
            if(other===o||!other.mesh.visible||other.along!==o.along)continue;
            let gap=abs(other[field]-o[field]),wide=abs(other[side]-o.home);
            if(gap>2.47||wide>.83)continue;
            let s=other.home===o.home?(o.id<other.id?-1:1):Math.sign(o.home-other.home);
            desired+=s*(.84-wide)*(.91-.3*gap)
          }
       }
       if(d<5.52&&abs(p[side]-o.home)<1.39&&(p.y||p.groundY||0)<2.05){
          desired+=Math.sign(o.home-p[side]||1)*(1.48-(o.id%3)*.093)
       }
       for(let s of near(o.x,o.z)){
          if(s.bottom>2.1)continue;
          const r1=(o.along?s.d:s.w)*.5,r2=(o.along?s.w:s.d)*.5;
          if(abs(s[field]-o[field])>r1+1.34||abs(s[side]-o.home)>r2+.31)continue;
          if(r2<1.48)desired=s[side]+Math.sign(o.home-s[side]||1)*(r2+.49)
       }
       let shelter=stationAt(o.x,o.z,1.371);
       if(shelter&&o.along===(shelter.side%2===1)){
           desired=shelter[side]+Math.sign(o.home-shelter[side]||1)*1.974
       }
       o[side]=lerp(o[side],desired,1-Math.exp(-dt*5.91));
       }
       let y=o.track||visitor?o.y:.134;
       me.position.set(o.x,y,o.z);
       let facing=o.track||visitor?o.yaw:o.along?(o.vel<0?0:PI):o.vel>0?-PI/2:PI/2;
       let turn=facing-me.rotation.y;
       me.rotation.y+=Math.atan2(sin(turn),cos(turn))*(o.instant?1:1-Math.exp(-dt*9.79));
       o.instant=false;
       const rain=weather.rain>.22+.46*o.ease;
       o.far=hypot(d,(p.y||0)-y)>range;
       me.userData.level(!o.far);
       me.userData.walk(abs(v)*dt/me.userData.style.scale,abs(v),t+o.ease*8);
       if(!o.far||rain)attend(me,t,dt,p,o.props,rain,o.id,d);
       else{o.parasol.visible=false;o.props.phone.visible=false}
       shade.draw(o.x,y,o.z,me.rotation.y,me.userData.style.scale)
    }
    for(let o of people)distant.render(o,o.far);
    distant.finish();shade.flush()
 }
 return {people,step,plaza,extras:[shade.mesh,...distant.extras]}
}
export function traffic(scene,cars,near,trees=[],extra=[]){
 const fleet=townFlow(streetCars(scene),cars,commuting),pedestrians=crowd(scene,near,trees,extra);
 const run=(dt,player,time,menu,level=1,priority,scored=false)=>{
    fleet.update(dt,player,time,menu,level,priority,scored?-1:rush(weather.hour));pedestrians.step(dt,player,time,menu,level)
 };
 return {...fleet,step:run,plaza:pedestrians.plaza,walkers:pedestrians.people,streetExtras:pedestrians.extras}
}
