// Long cable, in metres. A is the harness, B the current point of contact.
// The player may swing back under the same hook indefinitely. An unweighted
// cable has zero force. Its motor can spool in slack without pushing the rider.
import {intersect,surface,wet} from './topo';
import {aroundDrum} from './columnskin';
import {guardSwing} from './swingGap';
const {sin,cos,abs,max,min,exp,hypot,sqrt,atan2}=Math;
const grip=1.286;
const clamp=(v,a,b)=>max(a,min(b,v));
const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const toBody=p=>({x:p.x,y:p.y+grip,z:p.z});
const axis=['x','y','z'];
const inside=(v,lo,hi)=>v>lo&&v<hi;
const skips=(o,a,b,pad)=>o.h+pad<min(a.y,b.y)||(o.bottom||0)-pad>max(a.y,b.y)||
   abs(o.x-(a.x+b.x)*.5)>(o.roundWall?o.w/1.68:o.w*.5)+abs(a.x-b.x)*.5+pad||
   abs(o.z-(a.z+b.z)*.5)>(o.roundWall?o.w/1.68:o.d*.5)+abs(a.z-b.z)*.5+pad;
function hit(o,a,b,r){
   if(skips(o,a,b,r))return Infinity;
   return intersect(o,a,b.x-a.x,b.y-a.y,b.z-a.z,r)
}
function obstruction(scan,a,b,r,cast=false){
   let first=.99993,best;
   for(let box of scan((a.x+b.x)*.5,(a.z+b.z)*.5)){
      let v=hit(box,a,b,r);
      if(v<first){
         if(v>.0001){best=box;first=v}
         else if(cast&&(1-hit(box,b,a,r))*gap(a,b)>.77)return box
      }
   }
   return best
}
export const clearCast=(scan,a,b)=>!obstruction(scan,a,b,-.047,true);
// Overlapping ledges can leave no room for another wrap. Let the
// grapnel bite at the first visible contact on the taut span instead
// of breaking the swing, clipping through the roof, or teleporting.
export function catchLedge(h,p,scan){
   const a={x:p.x,y:p.y+1.43,z:p.z},end=h.target;
   const box=obstruction(scan,a,end,-.012);
   let point=end;
   if(box){
      const d=gap(a,end);
      const f=max(0,hit(box,a,end,-.012)-.068/max(.01,d));
      point={x:a.x+f*(end.x-a.x),y:a.y+f*(end.y-a.y),z:a.z+f*(end.z-a.z),block:box};
      h.target=point
   }
   h.chain=[point];h.paid=0;h.wrapped++;h.corner=.28;
   h.x=point.x;h.y=point.y;h.z=point.z;
   h.len=h.spool=max(2.43,gap(a,point))
}
const clamp01=x=>min(1,max(0,x));

// Solve a grazing path over a box edge by unfolding the two sloped spans
// onto the plane of the edge. The line may slide to either endpoint.
function edgeOf(o,a,b,scan){
   function buried(q){
      for(let other of scan(q.x,q.z))if(other!==o&&hit(other,q,q,-.024)<1)return true;
      return false
   }
   if(o.roundWall)return aroundDrum(o,a,b);
   let bottom=o.bottom||0,pad=.081;
   const low=[o.x-o.w*.5-pad,bottom-pad,o.z-o.d*.5-pad],high=[o.x+o.w*.5+pad,o.h+pad,o.z+o.d*.5+pad];
   let cost=Infinity,found;
   for(let k=0;k<3;k++){
      const j=(k+1)%3,l=(k+2)%3,x=axis[j],z=axis[l],along=axis[k];
      for(let u of [low[j],high[j]])for(let v of [low[l],high[l]]){
         if(j===1&&u<0||l===1&&v<0)continue;
         const da=hypot(a[x]-u,a[z]-v),db=hypot(b[x]-u,b[z]-v);
         const n=(a[along]*db+b[along]*da)/max(.0001,da+db);
         const p={[x]:u,[z]:v,[along]:clamp(n,low[k],high[k]),box:o};
         const d=gap(a,p)+gap(b,p);
         if(p.y<.16||d>=cost||hit(o,a,p,-.017)<1||hit(o,b,p,-.017)<1||buried(p))continue;
         cost=d;found=p
      }
   }
   if(found)return [found];
   // A fast diagonal can cross an entire thin structure in one simulation
   // step. In that case a pair of consecutive edges is necessary.
   for(let i=0;i<3;i++){
      let x=axis[i],j=(i+1)%3,l=(i+2)%3;
      for(let u of [low[i],high[i]])for(let one of [j,l]){
         let v=axis[one],w=axis[one===j?l:j],other=one===j?l:j;
         let way=a[v]<b[v]?1:-1;
         let p={[x]:u,[v]:way>0?low[one]:high[one],[w]:clamp(a[w],low[other],high[other]),box:o};
         let q={[x]:u,[v]:way>0?high[one]:low[one],[w]:clamp(b[w],low[other],high[other]),box:o};
         let d=gap(a,p)+gap(p,q)+gap(q,b);
         if(p.y<.16||q.y<.16||d>=cost||hit(o,a,p,-.016)<1||hit(o,b,q,-.016)<1||buried(p)||buried(q))continue;
         cost=d;found=[p,q]
      }
   }
   return found
}
export function guideCable(h,p,scan,force=false){
   if(!scan)return;
   const short=h.quick||h.zip;
   const a=short?{x:p.x,y:p.y+1.43,z:p.z}:toBody(p),list=h.chain;
   if(!force&&h.sample&&gap(a,h.sample)<(short?.098:.178))return;
   h.sample=a;
   const orig=h.paid+gap(a,h);
   let moved=false;
   // Releasing a corner needs a little more space than contacting it.
   for(;list.length>1;){
      const prev=list.at(-2),joint=list.at(-1);
      if(hit(joint.box,a,prev,.033)<1||obstruction(scan,a,prev,.013))break;
      list.pop();moved=true
   }
   for(let n=0;n<3&&list.length<8;n++){
      const b=list.at(-1);
      const o=obstruction(scan,a,b,-.041);
      if(!o)break;
      const extras=edgeOf(o,a,b,scan);
      if(!extras||list.length+extras.length>8||gap(extras.at(-1),b)<.036){
         if(short)return false;
         break
      }
      for(let q of extras.reverse())list.push(q);
      moved=true
   }
   const mobile=!!h.target?.glideHook||h.zip&&!h.target.block;
   if(!moved&&!mobile)return;
   // When the line wraps one lintel, the *back* span can graze the
   // adjacent ledge. Repair it as well, starting from the original anchor.
   for(let i=1;i<list.length&&list.length<8;i++){
      const from=list[i-1],to=list[i],o=obstruction(scan,from,to,-.041);
      if(!o)continue;
      const extras=edgeOf(o,from,to,scan);
      if(!extras||extras.length+list.length>8||gap(from,extras[0])<.035||gap(to,extras.at(-1))<.035){
         if(short)return false;
         continue
      }
      list.splice(i,0,...extras);moved=true;i--
   }
   if(!moved&&list.length===1)return;
   if(short){
      if(obstruction(scan,a,list.at(-1),-.047))return false;
      if(list.length===8)for(let i=1;i<list.length;i++)if(obstruction(scan,list[i-1],list[i],-.047))return false
   }
   const b=list.at(-1);
   h.x=b.x;h.y=b.y;h.z=b.z;
   h.paid=0;
   for(let i=1;i<list.length;i++)h.paid+=gap(list[i-1],list[i]);
   // Get fresh line from the spool if the far side of a pillar suddenly
   // consumes slack. This precludes teleports even around thin ledges.
   const diff=h.paid+gap(a,h)-orig;
   h.spool=max(h.paid+2.43,h.spool+max(0,diff-.028));
   h.len=h.spool-h.paid;
   h.wrapped=max(h.wrapped,list.length-1);if(moved)h.corner=.28;
}

// Rank actual building corners before testing line of sight. Side bias and
// screening the approach path keep the sling from pulling into a facade.
export function longSocket(p,find,scan,last,steer=0,range=158,priority=null,pitch=null){
   const a=toBody(p),ux=sin(p.a),uz=-cos(p.a);
   const options=[],speed=hypot(p.vx,p.vz);
   const forward=clamp(18+speed*.537,19,43),side=clamp(7.33+speed*.188,9.1,18);
   const aim=clamp(19+speed*.364,24,38);
   const clear0={...a,y:a.y+.053};
   if(priority&&gap(a,priority)<range&&clearCast(scan,clear0,priority))return priority;
   for(let o of find(a.x,a.z)){
      const dx=o.x-a.x,dz=o.z-a.z,dy=o.y-a.y;
      if(!inside(dx,-range,range)||!inside(dz,-range,range)||!inside(dy,p.air&&a.y>18?-13:4.64,118))continue;
      const d2=dx*dx+dz*dz;
      if(d2>range*range||d2<10.51)continue;
      const along=dx*ux+dz*uz,lat=dz*ux-dx*uz,d=sqrt(d2);
      if(pitch==null?along<-(max(0,dy)*.371+2.83):along<=0)continue;
      let c=.431*abs(forward-along)+.275*abs(aim-dy)+.44*abs(abs(lat)-side);
      if(pitch!=null)c+=(1-along/d)*161+abs(atan2(dy,d)-pitch)*56;
      c+=max(0,9.61-dy)*1.26+max(0,9.4-along)*1.41+max(0,d-61)*.423;
      c+=max(0,d-dy*.936-9.61)*.222+max(0,8.33-o.y)*2.52;
      if(o===last)c+=32.4;
      const bias=steer?Math.sign(steer):last?Math.sign((last.x-p.x)*uz-(last.z-p.z)*ux):0;
      if(bias&&bias*lat<0)c+=steer?12.36:4.32;
      if(o.block?.rail)c+=11.61;
      const b=o.block;
      if(b&&abs(lat)<max(3.7,3+d*.081))c+=5.33;
      if(b&&dy<39&&!b.anchorOnly){
          const bound=max(8,along+13);
          if(intersect(b,a,ux*bound,-min(9,p.y*.52),uz*bound,.92)<1)c+=22.3
      }
      if(!Number.isFinite(c)||options.length===24&&options.at(-1).c<=c)continue;
      let i=options.length;
      while(i&&options[i-1].c>c)i--;
      options.splice(i,0,{c,o});if(options.length>24)options.pop()
   }
   for(let {o} of options)if(clearCast(scan,clear0,o))return o;
   return null
}

export function castLong(p,o,reach=158){
   const ground=!p.air;
   let ux=sin(p.a),uz=-cos(p.a),enter=p.vx*ux+p.vz*uz;
   if(ground){
      p.y+=.135;
      p.vy=clamp(10.271+.211*(o.y-p.y),11.26,21.61);
      p.vx=ux*max(15.35,enter);p.vz=uz*max(15.35,enter)
   }else if(enter<11.24&&p.vy>-24){
      let push=clamp(11.24-enter,0,11.24);
      p.vx+=ux*push;p.vz+=uz*push
   }
   const a=toBody(p),side=(o.x-p.x)*cos(p.a)+(o.z-p.z)*sin(p.a)<0?-1:1;
   const len=gap(a,o);
   const h={x:o.x,y:o.y,z:o.z,len,cap:max(len,reach),target:o,chain:[o],spool:len,paid:0,wrapped:0,corner:0,
      long:true,duration:0,travel:0,low:false,start:p.y,drop:0,lowest:p.y,high:p.y,
      side,ground,roll:0,pump:0,force:0,tone:0,passes:0,swept:false,reel:0,
      lastSpeed:p.vy,lastLift:0,water:0,flash:0,drive:0,clearance:Infinity,sample:null};
   if(o.goldBird&&o.offset!=null&&abs(sin(p.a-o.yaw))<.647)h.vane=true;
   p.gliding=p.aim=p.dive=p.climbing=false;p.hooked=p.air=true;p.landing=0;p.handTarget=h;p.sweet=false;
   p.trick=null;p.speed=hypot(p.vx,p.vz);
   return h
}

// A ceiling or a bridge pier can hold the harness away from the anchor.
// Let the clutch slip rather than banking a hidden positional correction
// for the first frame in open air.
export function slipClutch(p,h){
   const actual=gap(toBody(p),h);
   if(actual>h.len+.018){
      h.len=actual;h.spool=h.len+h.paid
   }
}
export const slingTilt=(p,h)=>atan2(h.y-p.y-grip,hypot(h.x-p.x,h.z-p.z));
// Advance in small steps. Gravity and the steering motor act first. Project a
// too-long cable back to its arc, then remove only outward radial speed. The
// velocity of the reel is part of the constraint, including on a moving bob.
export function advanceLong(p,h,dt,input,fl=surface){
   const n=max(1,Math.ceil(dt*120-.0001)),t=dt/n;
   const {steer=0,reel=0,thrust=0,view}=input;
   h.flash=max(0,h.flash-dt);h.corner=max(0,h.corner-dt);
   const old=h.tone;
   if(steer||h.paid>1.1)h.vane=false;
   const ux=sin(p.a),uz=-cos(p.a);
   let press=0;
   for(let step=0;step<n;step++){
      h.duration+=t;h.drive+=(reel-h.drive)*(1-exp(-t*9.712));
      const water=wet(p.x,p.z);
      let floorY=max(0,fl(p));
      let dx=p.x-h.x,dy=p.y+grip-h.y,dz=p.z-h.z;
      let l=max(.2,hypot(dx,dy,dz));
      let nx=dx/l,ny=dy/l,nz=dz/l;
      let v=hypot(p.vx,p.vz),aerial=hypot(v,p.vy);
      const height=max(.76,h.y-grip-floorY),radial=(p.vx*nx+p.vy*ny+p.vz*nz);
      const speedCap=65;
      // The ratchet takes up unused slack only on approach. A very low
      // launch reels to ground clearance as the character crosses the nadir.
      const r=min(7.61,max(2.34,height*.677));
      const calm=clamp(1.219-h.duration*.724,0,1);
      const slack=max(0,h.len-l-.542);
      const reserve=max(0,h.len-max(r,height-(water?.88:1.461)));
      const urge=clamp(1-max(0,p.y-floorY-3.15)/11.5,0,1);
      const free=max(0,1-max(0,h.drive));
      let ratchet=free*min(35.161,max(0,slack*11.84)*max(calm*.94,urge,.19*clamp01(1.32-h.duration)));
      let lift=free*min(26.8,reserve*2.627)*urge*clamp01(1.11-ny-.153*max(radial,0));
      let speed=clamp(h.drive*14.6-max(ratchet,lift),-37,15.4);
      if(h.len<r+2.65)speed=max(speed,min(0,r-h.len)*4);
      let next=clamp(h.len+speed*t,min(r,h.len),max(h.len,h.cap-h.paid));
      let motor=(next-h.len)/t;
      h.reel+=(motor-h.reel)*(1-exp(-t*14));
      h.len=next;h.spool=h.len+h.paid;
      const pumping=clamp01(v/8);
      const boost=(thrust?25.45:0)+4.91*max(0,1-aerial/45)*clamp01(1.7-h.duration);
      const forward=p.vx*ux+p.vz*uz;
      const drift=p.vz*ux-p.vx*uz;
      const motorForce=clamp(8+.436*v,11,29);
      let correction=(view?0:steer)*motorForce-drift*.096;
      // The stabilisers of a warden shed a crosswind back towards the
      // avenue. This is a bounded force, with no direct position corrections.
      // Any steering cancels it for this swing, even when the cable is slack.
      if(h.vane){
         const b=h.target,ex=cos(b.yaw),ez=sin(b.yaw);
         const lateral=(p.x-b.x)*ex+(p.z-b.z)*ez+b.offset;
         const loss=p.vx*ex+p.vz*ez;
         const balance=clamp(-lateral*3.36-loss*4.328,-17.931,17.931);
         const flow=clamp01(1.51-h.duration*.273);
         p.vx+=ex*balance*flow*t;p.vz+=ez*balance*flow*t
      }
      let accel=boost+(forward<0?-1:1)*pumping*min(4.68,abs(h.drive)*3.21);
      p.vx+=(ux*accel-uz*correction-p.vx*.046)*t;
      p.vz+=(uz*accel+ux*correction-p.vz*.046)*t;
      // Free camera steering is world-space acceleration, before projecting
      // the cable constraint. Keep reel controls and course assistance intact.
      if(view?.moving){
         p.vx+=view.x*motorForce*t;p.vz+=view.z*motorForce*t
      }
      p.vy-=(22.981+p.vy*.019)*t;
      if(!water&&!p.underBridge&&!input.course)guardSwing(p,h,floorY,grip,t);
      // Ease the clutch in rather than snapping the camera when a falling
      // rider meets a taut line at high speed.
      const constraint=p.vx*nx+p.vy*ny+p.vz*nz-motor;
      const limit=1.77+max(0,constraint)*.054;
      if(constraint>0&&l>h.len-limit){
         let k=clamp01(1-(h.len-l)/limit);
         let impulse=min(constraint,k*k*t*(32+constraint*13.712));
         p.vx-=nx*impulse;p.vy-=ny*impulse;p.vz-=nz*impulse;
         press+=impulse
      }
      let top=hypot(p.vx,p.vy,p.vz);
      if(top>speedCap){
         let f=speedCap/top;
         p.vx*=f;p.vy*=f;p.vz*=f
      }
      dx+=p.vx*t;dy+=p.vy*t;dz+=p.vz*t;
      l=max(.1,hypot(dx,dy,dz));
      if(l>h.len){
         nx=dx/l;ny=dy/l;nz=dz/l;
         const delta=min(l-h.len,t*65);
         dx-=nx*delta;dy-=ny*delta;dz-=nz*delta;
         const impulse=max(0,p.vx*nx+p.vy*ny+p.vz*nz-motor);
         p.vx-=nx*impulse;p.vy-=ny*impulse;p.vz-=nz*impulse;
         press+=impulse
      }
      p.x=h.x+dx;p.z=h.z+dz;p.y=h.y+dy-grip;
      // A low flyby can skim but cannot sink. Only the winch can bring
      // the rider back up. A rooftop or an elevated deck still stops them.
      if(p.y<floorY+.38&&p.vy<0&&h.y>floorY+3.26){
         p.y=floorY+.38;p.vy=0;
         h.len=hypot(dx,p.y+grip-h.y,dz);h.spool=h.len+h.paid
      }
      const agl=p.y-floorY;
      if(water&&agl<2.85&&v>11)h.water+=t*v;
      if(h.duration>.31&&agl<3.66&&v>14)h.low=true;
      if(h.duration>.286)h.clearance=min(h.clearance,agl);
      const projection=-(dx*ux+dz*uz);
      if(p.vy<-.732&&p.y<h.high-.087)h.swept=true;
      // On a shallow takeoff the rider can pass directly beneath the socket
      // while still rising. Crossing the socket plane counts as that swing.
      if(h.previousAlong>0&&projection<=0&&h.duration>.266)h.crossAge=h.duration;
      let crossed=!h.passes&&projection<=0&&p.vy>1.28&&ny<-.21&&
         (h.ground?h.duration>.46&&h.force>.148:h.crossAge&&h.duration-h.crossAge<.357);
      h.previousAlong=projection;
      if((crossed||h.swept&&h.lastSpeed<=1.28&&p.vy>1.28)&&v>8.5&&h.duration-h.lastLift>.532){
          h.swept=false;h.passes++;h.lastLift=h.duration;h.flash=.391
      }
      h.lastSpeed=p.vy;
      h.high=max(h.high,p.y);
      h.lowest=min(h.lowest,p.y);
      h.drop=max(h.drop,h.high-p.y);
      h.travel+=t*hypot(p.vx,p.vy,p.vz)
   }
   p.speed=hypot(p.vx,p.vz);
   h.force+=(clamp01(press/dt/91)-h.force)*(1-exp(-dt*16.6));
   const swing=h.duration-h.lastLift;
   const angle=atan2(p.vy,max(.1,p.speed));
   const underside=h.y-p.y-grip;
   h.angle=angle;
   const low=underside>=1.1&&h.lastLift>0&&swing<1.426;
   const upper=clamp(.456+h.len*.00112,.466,.611);
   h.tone=low&&p.speed>11.413&&angle>.074&&angle<upper&&h.travel>11.95&&
      (swing<.85||p.vy>4.733)?1:0;
   if(!h.tone&&low&&old&&swing<.29&&angle>0&&angle<upper+.192)h.tone=1;
   p.sweet=!!h.tone;
   h.roll+=(clamp(((h.x-p.x)*(-uz)+(h.z-p.z)*ux)/max(4,h.len),-1,1)-h.roll)*(1-exp(-dt*9.6));
}
export function releaseLong(p,h,boost=0){
   let peak=!!p.sweet&&h.passes>0;
   let ratio=min(1,h.duration*1.222);
   const speed=max(.001,p.speed),scale=peak?7.77+boost*1.181:1.11*ratio;
   if(h.travel>.91){
      p.vx+=scale*p.vx/speed;p.vz+=scale*p.vz/speed;
      p.vy=min(48,p.vy+(peak?5.81:1.11*ratio))
   }
   if(peak){p.snapBurst=.71;p.burst=.458;p.energy=min(1,p.energy+.217)}
   p.speed=hypot(p.vx,p.vz);
   const dir=atan2(p.vx,-p.vz);
   if(p.speed>6.49){
      const delta=atan2(sin(dir-p.a),cos(dir-p.a));
      p.a+=delta*(abs(delta)>1.31?.94:.732)
   }
   return {peak,low:h.low,water:h.water,m:h.travel,wrap:h.wrapped,drop:h.drop,passes:h.passes,
       velocity:hypot(p.speed,p.vy),swing:h.duration}
}
