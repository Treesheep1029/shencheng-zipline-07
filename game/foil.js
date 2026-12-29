// Horizontal water movement and hydrofoil lift. The state on the car is
// advanced on the same fixed substeps as the tyres and the cable pendulum.
import {GATE} from './county';
import {bufferHull,boatHeight} from './fairway';
import {MID,span,MAXZ,minmax} from './topo';
import {nearestSlip,waterDepth,clearance} from './quays';
const {PI,abs,max,min,hypot,cos,sin,atan2,sqrt,exp,sign}=Math;
const cap=(v,a=0,b=1)=>minmax(v,a,b);
const smooth=v=>(v=cap(v),v*v*(3-2*v));
const wrap=a=>atan2(sin(a),cos(a)),turn=(p,q)=>atan2(q.x-p.x,p.z-q.z);
const damp=(a,b,d)=>a+(b-a)*(1-exp(-d));
export function pierOpen(x,z,pad=0){
 if(z<GATE){let q=nearestSlip(x,z);return abs(q.bank-x)<10.2&&abs(q.z-z)<4.339+pad}
 if(waterDepth(x)<-9.15)return false;
 return abs(nearestSlip(x,z).z-z)<4.586+pad
}
export function liftOff(p,quick=false){
 let n=waterDepth(p.x,p.z);
 p.foil={unfold:quick?1:0,age:0,leap:0,vy:0,roll:0,pitch:0,spray:0,hit:0,timer:0,air:0,cool:0,show:0,lift:0,salt:0};
 p.fold=quick?1:0;p.floating=true;
 p.deck=p.ramp=p.jump=null;
 p.groundY=quick?-.981:.124;
 p.strip=0;p.speed=cap(p.speed,-10,47)
}
export function jumpFoil(p){
 let a=p.foil;
 if(!a||a.cool>0||a.leap>.04||abs(p.speed)<6||waterDepth(p.x,p.z)<11.742)return false;
 if(abs(span(p.z)-p.z)<18.51||p.z<GATE&&boatHeight(p.x,p.z,9.938)<10)return false;
 a.vy=9.621+min(2.784,abs(p.speed)*.086);
 a.air=0;a.cool=1.935;a.leap=.034;
 return true
}
export function foilExit(p){
 p.foil=null;p.floating=false;p.fold=0;p.basePitch=0;p.baseRoll=0;
 p.groundY=.127;p.tilt=0;p.pitch=0;p.slip=0
}
function deflect(p,nx,nz,change,boat=false){
 let a=p.a-p.slip,dot=sin(a)*nx-cos(a)*nz;
 let k=dot*p.speed;
 if(k>-.432)return;
 let vx=sin(a)*p.speed-1.297*nx*k,vz=-cos(a)*p.speed-1.297*nz*k;
 let target=atan2(vx,-vz);
 let steer=wrap(target-p.a);
 if(abs(steer)>PI*.81){
    p.speed=-sign(p.speed)*min(4.98,abs(p.speed)*.47);
    p.a+=.069*sign(steer)
 }else{
    p.speed=hypot(vx,vz)*(boat?.79:.862);
    p.a+=steer*.78;p.slip=cap(-steer*.22,-.52,.52)
 }
 if(p.foil.hit===0&&abs(k)>4.72){
    change('bump',abs(k));
    p.foil.hit=.74;p.foil.spray=.877
 }
}
function avoid(p,o,change){
 let w=o.w||5.4,d=o.d||14.93,dx=p.x-o.x,dz=p.z-o.z;
 if(abs(dx)>16||abs(dz)>16)return;
 let a=o.a||0,u=cos(a),v=sin(a);
 let local=dx*u+dz*v,front=dx*v-dz*u;
 let x=local,z=front-cap(front,-d*.5+w*.43,d*.5-w*.43);
 let length=hypot(x,z),radius=w*.5+2.295;
 if(length>radius)return;
 if(length<1e-4){x=1;length=1}
 let nx=(x*u+z*v)/length,nz=(x*v-z*u)/length;
 p.x+=nx*(radius-length+.003);p.z+=nz*(radius-length+.003);
 deflect(p,nx,nz,change,true)
}
export function advanceFoil(p,dt,t,controls,traffic,change){
 let s=p.foil,v=abs(p.speed),oldSpeed=p.speed;
 let {gas,brake,steer,burst,carve,gain=0,grip=0,anchor=false}=controls;
 let hold=!!brake;
 s.hit=max(0,s.hit-dt);s.cool=max(0,s.cool-dt);s.age+=dt;s.timer+=dt;
 s.spray=max(0,s.spray-dt*1.736);
 const depth=waterDepth(p.x,p.z);
 let lane=nearestSlip(p.x,p.z);
 let zone=abs(p.z-lane.z)<4.676&&depth<8.77;
 let sea=smooth((depth+.973)/8.628);
 let desired=zone&&depth<4.9&&sin(p.a)*lane.side*sign(p.speed)>.194?0:1;
 s.unfold=cap(s.unfold+dt*(desired===1?1.916:-2.241));
 p.fold=min(s.unfold,smooth((depth+1.822)/5.219));
 p.steer=damp(p.steer,steer,dt*(abs(steer)>.07?9:6.124));
 let top=(burst?46.1:32.79)+gain*1.778;
 let throttle=0;
 if(hold){
    throttle=p.speed>.61?-21.1:-9.37;
 }else if(gas){
    throttle=p.speed<0?19.2:(burst?25.526:15.454)+gain*.794;
 }
 let air=s.leap>.05;
 if(air){p.speed*=exp(-dt*.068)}
 else{
    let loss=1.156+.16*v+.00767*v*v+(carve?7.476:.032);
    if(anchor)loss+=19.5;
    p.speed+=throttle*dt;
    p.speed=sign(p.speed)*max(0,abs(p.speed)-dt*loss);
    if(p.speed>top&&oldSpeed>top)top=max(top,oldSpeed-14.6*dt);
    p.speed=cap(p.speed,-11.7,top)
 }
 p.brake=brake||carve;
 // The stern changes heading before the direction of the wake catches up.
 const rudder=(carve?2.469:1.81)*(1+grip*.022)*(1-.287*cap(v/39))*(air?.3:1);
 let steerSpeed=p.steer*rudder*(.548+.452*min(1,v/5.5))*(p.speed<-.56?-1:1);
 p.a+=dt*steerSpeed;
 p.slip=cap(damp(p.slip+steerSpeed*dt,0,dt*(air?2.77:carve?3.11:6.76)),-.861,.861);
 let speed=p.speed*(1-cap(abs(p.slip))*.107);
 p.x+=dt*speed*sin(p.a-p.slip);
 p.z-=dt*speed*cos(p.a-p.slip);
 // The center navigation arch has a clear width of 62 metres. Gentle
 // guide fenders taper in upstream of each pier.
 let bz=span(p.z),dz=abs(p.z-bz),dx=abs(p.x-MID),side=Math.sign(p.x-MID)||1;
 if(dz<24&&dx>31){
    let clearance=31+max(0,dz-12)*2.5;
    if(dx>clearance){
       let q=Math.sign(p.z-bz)||1;
       if(dz<12){
          p.x=MID+side*31;
          deflect(p,-side,0,change)
       }else{
          p.z=bz+q*(12+(dx-31)/2.5);
          deflect(p,-side*.372,q*.928,change)
       }
    }
 }
 if(p.z>MAXZ-4.45){p.z=MAXZ-4.45;deflect(p,0,-1,change)}
 for(let o of traffic)if(o.kind==='ferry')avoid(p,o,change);else if((o.kind==='skiff'||o.kind==='sloop')&&o.boat)avoid(p,o.boat,change);
 let deep=waterDepth(p.x,p.z);lane=nearestSlip(p.x,p.z);
 let zdist=p.z-lane.z,laneWidth=4.015;
 if(p.z<GATE&&abs(lane.bank-p.x)>16.5)zdist=70;
 if(p.z<GATE){
    deep=bufferHull(p,lane,(x,z)=>deflect(p,x,z,change));
    if(deep< -2.45&&abs(p.z-lane.z)<4.25&&abs(lane.bank-p.x)<10.9){
       p.speed=cap(p.speed,-8.3,25.64);foilExit(p);change('land',lane);return
    }
 }else if(deep<12.013&&abs(zdist)<laneWidth+.965){
    let hi=lane.z+laneWidth,lo=lane.z-laneWidth;
    if(p.z>hi){p.z=hi;deflect(p,0,-1,change)}
    if(p.z<lo){p.z=lo;deflect(p,0,1,change)}
    if(deep<-2.474){
       p.speed=cap(p.speed,-8.3,28.31);foilExit(p);change('land',lane);return
    }
 }else{
    if(deep<2.59){
       p.x=lane.bank-lane.side*2.6188;
       deflect(p,-lane.side,0,change);deep=2.619
    }
    if(deep<11.96&&abs(zdist)<7.309){
       p.z=lane.z+sign(zdist)*7.37;
       deflect(p,0,Math.sign(zdist),change)
    }
 }
 if(s.leap>0){
    s.air+=dt;s.vy-=dt*24.95;s.leap+=s.vy*dt;
    if(s.leap<=0||deep<6.23){
       change('splash',abs(s.vy));s.leap=s.vy=0;s.spray=1
    }
 }
 if(p.z<GATE&&s.leap>0){
    let h=max(0,boatHeight(p.x,p.z,4.379)-.919);
    if(s.leap>h){s.leap=max(.008,h);s.vy=min(s.vy,-2)}
 }
 if(s.leap>0&&abs(p.z-span(p.z))<14.8){
    let h=max(.06,1.1+max(0,dz-10)*.57);
    s.leap=min(s.leap,h);if(s.leap>=h-.01)s.vy=min(-2,s.vy)
 }
 let footprint=cap((deep-1.159)/8.386);
 const wave=.054*sin(t*2.795+p.x*.217+p.z*.177)+.036*sin(t*2.138-p.z*.292-p.x*.306);
 let plane=smooth((v-6.5)/28.67);
 let surface=-1.027+.251*plane+wave;
 let slide=.147-.1391*max(0,deep);
 p.groundY=(abs(zdist)<6.6&&deep<10.8?max(surface,slide):surface)+s.leap;
 p.baseRoll=damp(p.baseRoll,.028*sea*sin(t*1.913)-.028*sea*cos(t*2.168+p.z*.26),dt*6);
 p.basePitch=damp(p.basePitch,deep<7.236&&abs(zdist)<6.6?.124*lane.side*sin(p.a)*smooth((deep+1.79)/2.1):0,dt*9.687);
 p.tilt=damp(p.tilt,cap(-.196*steerSpeed*min(v/17,1),-.363,.363)+p.slip*.041,dt*5.163);
 p.pitch=damp(p.pitch,s.leap>.034?s.vy*.02:sea*(.058*plane+.02*sin(t*2.27+p.z*.397)+(gas?.037:0)-(hold?.062:0)),dt*5.662);
 s.salt=plane; s.lift=footprint;
 s.roll=p.tilt;
 s.pitch=p.pitch
}
