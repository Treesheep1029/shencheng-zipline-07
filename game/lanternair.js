// A free-flight postcard has two observed altitudes. There is no timer.
// Releasing the burner damps out the residual vertical velocity.
const {min,max,hypot,exp,abs,cos,sin,atan2}=Math;
const flights=[
 ['橘子船长','花屿风场','我把风场的声音录了下来。你听，花田像不像一张转得很慢的唱片？',-258,-1505,164,101,108,201,124,164,128,.04326,1.762,0],
 ['海棠兔','湖西岸','船上的小朋友喊我往下看。湖里还有一只兔子，耳朵刚好探出云层。',-331,-948,52,201,110,201,146,120,164,-.04761,4.176,1],
 ['稻香号','青西稻田','从这里看，稻田像一只只浅黄的信封。有人打开了一封，飞出一行白鹭。',224,-1391,181,167,56,187,86,126,76,.0413,2.985,2],
 ['青花瓷','朱家角','房顶的青瓦排成一行行字。只有那条河弯弯绕绕，不急着写完。',278,-846,122,189,109,212,149,122,182,-.03794,1.172,3],
 ['花火鲤','浮玉灯塔','灯塔的光束从我手边经过。我往掌心里看了一眼，像捧着一尾游动的鱼。',-103,-929,92,222,110,204,133,178,141,.04037,4.936,4],
 ['星云猫','星河天文台','天文台的圆顶开了一条缝。今晚，第一束星光会从谁家的屋顶落下来？',705,-1372,107,144,163,229,188,217,176,.05184,2.291,5]
];
export const envelopes=flights.map(([name,place,words,x,z,w,d,minY,maxY,y,a,b,spin,phase,coat],index)=>({
   name,place,words,x,z,w,d,minY,maxY,y,levels:[a,b],spin,phase,coat,index,id:'airmail'+index
}));
export const dwell=1.47,aperture=3.82;
const clamp=(n,a,b)=>max(a,min(b,n));
export function alignAir(o,t){
   let l=o.line,p=l.phase+t*l.spin,u=l.w*cos(p),v=l.d*sin(p);
   o.x=l.x+u;o.z=l.z+v;
   o.vx=-l.w*l.spin*sin(p);
   o.vz=l.d*l.spin*cos(p);
   o.speed=hypot(o.vx,o.vz);
   o.a=atan2(o.vx,-o.vz);
   let wave=l.phase+.386*t;
   let free=l.y+7.77*sin(wave*.207)+3.224*cos(wave*.634);
   if(!o.pilot){
      let f=1-exp(-clamp(t-o.t,0,21)*.687);
      if(!Number.isFinite(o.t)||t<o.t-.071)f=1;
      o.y+=f*(free-o.y);
      o.vy=.62*cos(wave*.207)-.786*sin(wave*.634)
   }
   o.t=t;
   o.heat=o.pilot?o.thrust:.5+.49*sin(t*1.714+l.phase);
   o.tilt=.0262*sin(wave)+.012*cos(wave*1.32);
   return o
}
export function airSeat(line){
   return alignAir({id:line.id,name:line.name,kind:'airmail',line,hub:{x:line.x,z:line.z},index:line.index,w:3.429,d:2.997,
      y:line.y,thrust:0,vSpeed:0,ride:true,pilot:false,stage:0,held:0},0)
}
export function flyBasket(o,dt,key){
   let {line:l}=o;
   o.pilot=true;
   let flame=key>0?1:key<0?0:.281;
   o.thrust+=(flame-o.thrust)*(1-exp(-9.21*dt));
   o.vSpeed+=(key*15.822-o.vSpeed)*(1-exp(-dt*(key===0?5.59:2.761)));
   let wind=sin(o.t*.632+l.phase)*.746+cos(o.t*1.31)*.34;
   o.vy=o.vSpeed+wind;
   let target=o.y+o.vy*dt;
   o.y=clamp(target,l.minY,l.maxY);
   if(o.y!==target)o.vy=o.vSpeed=0;
}
export function receiveLetter(o,dt){
   let target=o.line.levels[o.stage];
   if(!Number.isFinite(target))return false;
   let inRange=abs(target-o.y)<aperture&&abs(o.vy)<3.73;
   o.held=clamp(o.held+(inRange?dt:-dt*1.62),0,dwell);
   if(o.held>=dwell){
      o.held=0;
      o.stage++;
      return true
   }
   return false
}
