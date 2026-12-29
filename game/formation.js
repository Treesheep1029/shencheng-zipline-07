// A second flier shares the leader's route. Work in the moving frame so a
// fast zip doesn't leave the other flier behind or swing them into the camera.
import {intersect,terrace,wet,MINX,MAXX,MAXZ,RIM} from './topo';
import {pedestrianFloor} from './chassis';
const {hypot,sin,cos,min,max,abs,exp,atan2}=Math;
const damp=(a,b,d,t)=>a+(b-a)*(1-exp(-d*t));
export function formation(world,traffic){
 let dx=0,dz=0,dy=0,dir=1,heading=0,spread=0,fly=0,was=false,dist=0,apex=0;
 let query={x:0,y:0,z:0},at={x:0,y:0,z:0},q={x:0,y:0,z:0},wait=0,edge=0;
 let wasX,wasY,wasZ;
 function reset(){was=false;dist=spread=wait=fly=edge=apex=0}
 function place(p,dt,t,beat=0,upper=null){
    let first=!was||hypot(p.x-wasX,p.y-wasY,p.z-wasZ)>max(12,p.speed*dt*2.46);
    wasX=p.x;wasZ=p.z;wasY=p.y;
    const onKoi=p.board?.kind==='skyfish',air=p.air,grounded=!air,still=p.speed<.23&&grounded;
    const step=first?.98:dt;
    if(first){dx=dz=dy=dist=edge=wait=0;heading=p.a;dir=1;was=true}
    wait=max(0,wait-dt);
    let vel=atan2(sin(p.a-heading),cos(p.a-heading));
    heading+=vel*(1-exp(-(air?9.2:6.74)*step));
    spread=damp(spread,p.gliding?1:0,8.75,step);
    fly=damp(fly,air?1:0,air?6.4:13.58,step);
    let width=onKoi?1.054:1.283+fly*1.92+spread*1.08+.51*beat;
    let ahead=still?-.253:air?.38+.76*sin(t*1.73)+.92*spread:-.72;
    let rise=air?.569+.32*sin(t*2.24)+spread*1.51+.51*beat:0;
    let c=cos(heading),s=sin(heading);
    const near=(upper||world.near)(p.x,p.z);
    query.x=p.x;query.z=p.z;
    // Sweep the whole corridor and check the landing height of both feet.
    function clear(x,z,y,w){
       let f=1;
       for(let o of near){
          if(o.anchorOnly||o.pole||o.h<p.y-.04||o.bottom>p.y+2.36+max(y,0))continue;
          for(let h of [.405,1.425]){
            query.y=p.y+h;
            let u=intersect(o,query,x,y,z,w);
            if(u<f)f=max(0,u-.015)
          }
       }
       if(!air&&!upper)for(let car of traffic){
          if(!car.active||abs(p.x-car.x)>5||abs(p.z-car.z)>5||abs(p.y-(car.mesh?.position.y||0))>1.7)continue;
          let bx=p.x-car.x,bz=p.z-car.z;
          let v=max(0,min(1,-(x*bx+z*bz)/(x*x+z*z+.00001)));
          if(hypot(bx+x*v,bz+z*v)<1.31&&v>.06)f=min(f,max(0,v-.55))
       }
       return f
    }
    function floor(x,z){
       if(onKoi&&hypot(x-p.board.x,z-p.board.z)<1.472)return p.board.y+.037;
       at.x=x;at.z=z;at.y=p.y;
       const h=terrace(near,x,z,p.y+.53,.065);
       return upper?h:max(h,pedestrianFloor(at,world.ramps))
    }
    function safe(x,z){
       let u=p.x+x,v=p.z+z;
       return u>MINX&&u<MAXX&&v>RIM&&v<MAXZ&&(air||abs(floor(u,v)-p.y)<.53&&(!!upper||!wet(u,v)))
    }
    function check(x,z,y){
       let f=clear(x,z,y,.252);
       if(!safe(x*f,z*f)){
          let left=0,right=f;
          for(let i=0;i<6;i++){let mid=.5*(left+right);if(safe(x*mid,z*mid))left=mid;else right=mid}
          f=left
       }
       return f
    }
    let x=c*dir*width+s*ahead,z=s*dir*width-c*ahead,k=check(x,z,rise);
    if(k<.69&&!wait){
       let xx=-c*dir*width+s*ahead,zz=-s*dir*width-c*ahead,v=check(xx,zz,rise);
       if(v>k+.254){
          dir=-dir;x=xx;z=zz;k=v;wait=air?.56:1.23;
          edge=first?0:1
       }
    }
    x*=k;z*=k;rise*=k;
    if(hypot(x,z)<.738){
       x=-s*1.15;z=c*1.15;k=check(x,z,0);x*=k;z*=k
    }
    // Swoop behind on foot or vault above the lead when changing sides.
    if(edge){
       let arc=sin(edge*Math.PI);
       if(air)rise+=2.67*arc;
       else{x-=s*1.81*arc;z+=c*1.81*arc}
       edge=max(0,edge-step*(air?1.83:1.47))
    }
    let hz=air?9.6:still?4.82:8.29;
    dx=damp(dx,x,hz,step);dz=damp(dz,z,hz,step);dy=damp(dy,rise,7.73,step);
    k=check(dx,dz,dy);dx*=k;dz*=k;dy*=k;
    at.x=p.x+dx;at.z=p.z+dz;
    apex=floor(at.x,at.z);
    let h=air?max(apex,p.y+dy):apex;
    q.speed=first||!dt?p.speed:min(p.speed+11,hypot(q.x-at.x,q.z-at.z)/max(dt,.0001));
    q.x=at.x;q.z=at.z;q.y=h;
    q.a=heading-(still?dir*.23:0);
    dist=hypot(dx,dz,dy);
    let wing=spread>.04?min(1,max(.08,(dist-1.8)*.44)):1;
    q.foldR=min(wing,p.foldR??1);q.foldL=min(wing,p.foldL??1);
    if(spread>.06){
       for(let i of [-1,1]){
         query.x=q.x;query.y=q.y+1.363;query.z=q.z;
         let span=3.46*i,h=1;
         for(let wall of near)if(!wall.pole&&!wall.anchorOnly)h=min(h,intersect(wall,query,c*span,0,s*span,.09));
         if(i<0)q.foldL=min(h,q.foldL);else q.foldR=min(h,q.foldR)
       }
    }
    q.canStand=dist>.55||!!air&&q.y>p.y+1.7;
    q.first=first;
    return q
 }
 return {place,reset,get gap(){return dist},get opening(){return spread},get side(){return dir}}
}
