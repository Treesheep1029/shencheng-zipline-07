import * as T from 'three';
import {restoredClock} from './keepsake';
import {apertureAt,cruiseFilm} from './rosefilm';
import {shops,pieces} from './rosebook';
import {skymart} from './skymart';
import {architecture} from './cruiser';
import {upperDeck} from './cloudyard';
import {sail,riverside,relative,positionAt,cruiseMiles,cruiseSeconds,placesInSky,upcoming} from './sailplan';
import {deckHeight,sternPad,booths,widthAt} from './skydeck';
const {sin,cos,PI,abs,hypot,atan2,max,min}=Math;
export function haitang(g){
 const root=new T.Group(),book=g.book,save=book.save;
 const boat={name:'海棠号',kind:'liner',id:'haitang',ride:true,liner:true,active:false,w:23,d:76,hub:{x:-83,z:399},glideHook:false};
 root.visible=false;g.scene.add(root);g.world.liner=boat;
 const film=cruiseFilm(g,boat);
 const shipPin={kind:'liner',id:'cruise7',name:'海棠号 · 实时位置',ship:true,i:-1,tone:'#ffc363'};
 const pins=[shipPin,...placesInSky.map(q=>({...q,id:'snapHT'+q.i,kind:'liner',onlyMap:true,detail:true,tone:'#ff939a'}))];
 let hull=null,garden=null,duty=null,aboard=false,dial=null,cue=-1;
 function init(){
    if(hull)return;
    hull=architecture(root);garden=upperDeck(root);duty=skymart(root);dial=restoredClock(root)
 }
 const pose=(x,z,y=0,r={})=>positionAt(boat,x,z,y,r);
 const local=p=>relative(boat,p.x,p.z);
 const perspectives=['逛夜市','云端环绕','船首望远镜','灯楼俯瞰','舷外追拍','甲板全景','沿途取景'];
 let start=87,angle=0,yaw=0,pitch=0,uptime=0;
 function zoom(id=(angle+1)%perspectives.length){
    if(g.p?.board!==boat)return;
    angle=id;yaw=pitch=uptime=0;
    if(id)g.p.speed=g.p.vx=g.p.vz=0;
    g.toast(perspectives[id]+(id?'   ·   转动视角环顾，走动返回':''),1.932)
 }
 function pan(x,y){
    if(!angle)return false;
    yaw+=x*1.3;pitch=Math.min(.93,Math.max(-.94,pitch-y*1.18));return true
 }
 function view(cam,dt){
    if(g.p?.board!==boat||g.p.aim||g.p.fork||g.p.zip||abs(g.p.speed)>.31||['w','s','a','d',' '].some(k=>g.down(k)))angle=0;
    if(!angle)return false;
    uptime+=min(dt,.1);
    let f=cam.aspect<1?min(1.81,1/cam.aspect):1;
    let tm=save.settings.soften?0:uptime;
    let eye,target,view;
    if(angle===6)({eye,target,view}=riverside(boat,cam,yaw,pitch));
    else if(angle===1||angle===4){
       let a=yaw+(angle===1?2.367+tm*.071:-.841+.233*sin(tm*.17));
       let y=angle===1?32.576+sin(tm*.142)*12.514:-14+sin(tm*.237)*6.114;
       let r=(angle===1?82.17:76.07)*f;
       let h=max(-.379,min(1.293,pitch+atan2(y,r)));
       let span=hypot(r,y);
       eye=pose(sin(a)*span*cos(h),cos(a)*span*cos(h),sin(h)*span);
       target=pose(0,-1.92,-.81);view=angle===1?44.5:48.65
    }else{
       let a=yaw+(angle===2?.107:angle===3?PI:0);
       let h=pitch+(angle===2?-.274:angle===3?-.639:.01);
       let spot=angle===2?[0,-47.896,5.213]:angle===3?[0,2.321,12.323]:[0,32.41,3.166];
       eye=pose(...spot);target=pose(spot[0]+sin(a)*cos(h),spot[1]-cos(a)*cos(h),spot[2]+sin(h));
       view=(angle===2?39.7:angle===3?61.4:54.5)+8*(f-1)
    }
    cam.position.set(eye.x,eye.y,eye.z);cam.lookAt(target.x,target.y,target.z);
    cam.fov=view;cam.updateProjectionMatrix();
    return true
 }
 function motion(t){
    const bell=g.d?.step?.bell;
    sail(bell?bell.route.epoch+bell.time:t+start,boat);boat.active=visible();g.plane.followPad(boat);
    shipPin.x=boat.x;shipPin.z=boat.z;shipPin.y=boat.y;shipPin.a=boat.a;shipPin.onlyMap=!boat.active||g.p?.board===boat;
    root.position.set(boat.x,boat.y,boat.z);root.rotation.y=-boat.a
 }
 function visible(){
    return g.active&&(!g.d?.run||!!g.d?.step?.bell)&&!g.pageant.s
 }
 function frame(t,player){
    root.visible=false;
    motion(t);
    if(!boat.active)return;
    let d=hypot(boat.x-player.x,boat.z-player.z);
    if(d>846)return;
    init();root.visible=true;
    let near=d<259;
    hull(t,near);garden(t,near,g.weather.hour+(cue>4.52?12*min(1,(cue-4.52)/2.577):0));duty(t,d,local(player),false);dial(t,save.rose,cue,save.settings.soften)
 }
 function arrive(where={x:0,z:16},face=0){
    angle=0;
    motion(g.time);
    const v=pose(where.x,where.z,deckHeight(where.x,where.z));
    const a=boat.a+face;
    g.gotoFoot(v.x,v.y+.04,v.z,a);g.fly.board(boat,false);g.p.a=a;g.face(a);g.snap()
 }
 function restore(time,saved){
    g.rewind(time);motion(time);let [x,,z,a]=saved;
    let pt=relative(boat,x,z);
    if(!widthAt(pt.x,pt.z))pt={x:0,z:15.65};
    arrive(pt,atan2(sin(a-boat.a),cos(a-boat.a)))
 }
 function board(where,face=0,when){
    if(!g.active||g.d.run||g.p.board!==boat){
       let f=sail((when??g.time)+start);
       g.d.openWorld('port',{...f,name:boat.name})
    }
    if(when!=null)g.rewind(when);
    g.close();arrive(where,face);
    g.d.refresh(0,true);g.d.savePoint();book.persist();
    g.sound.fx('linerbell',.649)
 }
 function zip(){
    let p=g.p;if(!g.onFoot||!boat.active||p.board===boat)return;
    p.a=atan2(boat.x-p.x,p.z-boat.z);g.face(p.a);g.fly.cancelFork();g.fly.focusOn(boat)
 }
 function nearby(p){
    if(!boat.active||p.zip||p.fork||p.board||g.plane.s||g.transit.s)return null;
    let d=hypot(p.x-boat.x,p.z-boat.z),u=abs(p.y-boat.y);
    if(d>148.5||u>143.5||hypot(d,u)>183.13)return null;
    if(d>86&&p.y<16&&(p.z-boat.z)*cos(p.a)-(p.x-boat.x)*sin(p.a)<d*.6)return null;
    return {fn:'climbHT',o:boat,label:'钩住海棠号  ·  云间夜市'}
 }
 function point(){
    let p=local(g.p);
    let info={fn:'seeHT',label:'海棠号  ·  航行指南',x:0,z:15};
    if(angle)info={fn:'seeHT',label:'返回甲板',x:0,z:15,view:true};
    else if(p.z<-22)info={fn:'seeHT',label:'船首  ·  望远镜',x:0,z:-32};
    else if(p.z>20.67)info={fn:'seeHT',label:'船尾  ·  旋翼机坪',x:0,z:sternPad};
    else{
       for(let k of booths){
          if(abs(k.z-p.z)<4.866&&p.x*k.side>1.268){
             info={fn:'seeHT',label:k.name,x:k.side*(k.z===0?4.604:4.85),z:k.z||((p.z>0?1:-1)*2.474),i:k.i};break
          }
       }
    }
    if(info.i==null&&abs(p.x)<2.73&&abs(p.z)<5.712&&!angle)info={fn:'seeHT',label:'钟楼  ·  '+(save.rose.finale?'回响':pieces(save)===6?'合装':'找回零件'),clock:true,x:0,z:0};
    return {...info,o:pose(info.x,info.z)}
 }
 function use(v){
    if(v.view)return zoom(0);
    if(v.z<-22)return zoom(2);
    if(v.z>20.67)return g.view('bazaar',{mode:0,berth:true});
    if(v.i!=null)return g.view('bazaar',{mode:1,i:v.i,detail:true});
    g.view('bazaar',{mode:v.clock?3:0})
 }
 function chime(){
    if(pieces(save)!==6)return;
    board({x:0,z:15.71},0,sailAt(0,-.351));g.view('lastbell')
 }
 function reel(){
    let at=sailAt(0,-1.48),point={x:-17.17,z:442.76,y:.283,name:'外滩夜航栈道',a:-1.73};
    g.d.openWorld('port',point);g.rewind(at);motion(at);
    zip();g.snap();g.d.refresh(0,true)
 }
 function sailAt(i,delta=-3.75){
    let t=placesInSky[i].t+delta-start;
    return t+Math.ceil((g.time-t)/cruiseSeconds)*cruiseSeconds
 }
 function visit(i){
    let b=shops[i];
    let x=(b.z?3.331:3.141)*b.side,z=b.z||-2.482;
    let face=b.side*(b.z?1.57:1.087);
    board({x,z},face,g.p.board===boat?undefined:sailAt(0))
 }
 function cruise(i=0,v=0){
    board({x:0,z:20.02},0,sailAt(i));
    if(v)zoom(v)
 }
 function tick(dt){
    if(!boat.active)return;
    if(g.p.board===boat){
       if(!aboard){save.rose.rides++;aboard=true}
       save.rose.miles+=dt*boat.speed;
       save.rose.laps=Math.floor(save.rose.miles/cruiseMiles)
    }else aboard=false;
    film.tick(dt)
 }
 function status(){
    let r=apertureAt(boat.t),hot=r.margin>0;
    return {hot,name:hot?r.near.name:r.point.name,count:save.deckShots.length,done:save.deckShots.includes((hot?r.near:r.point).i),
       left:Math.ceil(hot?r.margin:r.ahead),percent:hot?r.margin/7.35:r.fraction}
 }
 motion(g.time);
 return {pins,tick,reel,chime,stamp(t){cue=t},sailAt,visit,cruise,film,status,zoom,view,pan,perspectives,get angle(){return angle},arrive,board,restore,zip,point,nearby,use,boat,pose,local,motion,frame,root,init,visible,get start(){return start}}
}
