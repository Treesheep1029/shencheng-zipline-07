import {Kit,halo} from './atelier';
import {marks} from './raceprint';
import {edge,ice,deep,gilt,bronze,jade} from './yunPier';
const {PI,sin,cos,hypot}=Math;
const x=19.89,z=455.289,y=30.024;
const print=marks(512,512,({box,path,ink})=>{
    const dark='#0c3650',cream='#fff2cd',mint='#78ffe8',ochre='#f7bf62';
    box(0,0,512,192,dark);
    box(7,7,498,178,ochre,12);box(11,11,490,170,dark,9);
    ink('云 海 里',277,74,92,cream,349);
    ink('0 0 : 0 7　 ·　云 海 线',258,147,34,mint,404);
    path('M29 48L57 71L86 48L69 92L57 99L45 92Z',mint);
    box(0,192,512,256,cream);box(6,198,500,244,dark,12);box(10,202,492,236,cream,10);
    ink('第 八 站',197,304,98,dark,308);
    ink('末班车  ·  两人座',197,388,33,'#bb4633',261);
    for(let j=0;j<11;j++)box(361,211+j*20,6,10,'#a77e56');
    for(let j=0;j<10;j++)box(391,218+j*13,84,j%2?6:3,dark);
    ink('07',431,390,61,'#bb4332',110);
    box(0,448,512,64,'#d2422d');ink('天 台 乘 车 处',256,481,44,cream,401)
});
export function platformDoor(g){
   let counter,stubs=[],light;
   function build(){
      let k=new Kit(x,z,71,[]),b=k.b,m=k.gold,pl=print(),l=k.gl;
      b.rod(0,.14,0,0,2.52,0,.087,.067,deep,9);
      for(let [h,w,d,tone] of [[.114,.229,.212,deep],[.268,.173,.112,bronze],[.373,.129,.097,edge],[.747,.126,.118,edge],[1.816,.129,.092,bronze],[2.387,.093,.082,edge]]){
         m.rod(0,h-d*.5,0,0,h+d*.5,0,w,w*.907,tone,10)
      }
      b.box(0,.995,0,.58,.568,.402,jade);
      m.box(0,1.296,0,.647,.091,.471,edge);
      l.box(0,1.094,.206,.458,.057,.032,ice);
      b.box(0,1.094,.225,.38,.035,.02,deep);
      pl.at([0,448,512,64],0,.925,.203,.5,.066);
      b.box(0,2.096,0,1.237,.486,.133,deep);
      m.box(0,2.334,0,1.266,.037,.16,edge);
      for(let s of [-1,1]){
         pl.patch([0,0,512,192],[0,2.096,.068*s],[1.197*s,0,0],[0,.449,0]);
         l.box(.605*s,2.095,0,.026,.339,.154,ice)
      }
      halo(m,0,2.557,0,.176,.023,edge,18,'z');
      l.rod(0,2.417,0,0,2.648,0,.118,.081,gilt,8);
      counter=k.finish(g.scene);counter.add(pl.mesh());
      counter.position.y=y;counter.rotation.y=-.852;
      let h=new Kit(0,0,17,[]),p=print();
      h.b.box(0,0,0,.437,.227,.021,bronze);
      for(let s of [-1,1])p.patch([0,192,512,256],[0,0,.012*s],[.439*s,0,0],[0,.218,0]);
      light=h.finish(counter);light.add(p.mesh());
      let sk=new Kit(0,0,1,[]);
      sk.gl.rod(0,-.044,0,0,.003,0,.003,.017,gilt,4);
      sk.gl.rod(0,.046,0,0,.003,0,.003,.017,ice,4);
      let spark=sk.finish();
      for(let i=0;i<11;i++){
         let a=spark.clone();counter.add(a);stubs.push(a)
      }
   }
   function frame(t,s){
      let show=!s&&g.active&&g.onFoot&&!g.d.run&&g.panel!=='crew'&&hypot(g.p.x-x,g.p.y-y,g.p.z-z)<94;
      if(!counter&&show)build();
      if(!counter)return;
      counter.visible=show;
      if(!show)return;
      light.position.set(0,1.533+.061*sin(t*2.54),.18);
      light.rotation.set(.117+.031*cos(t*2.17),.387*sin(t*1.81),.161+.096*sin(t*2));
      for(let [i,a] of stubs.entries()){
         let n=(t*.236+i*.243)%1;
         a.position.set(.423*cos(t+i*2.39),1.44+n*2.17,.147+.322*sin(t+i*2.39));
         a.scale.setScalar(sin(PI*n)*(.664+.297*sin(2*t+i*4.23)))
      }
   }
   function near(p){return !p.air&&!p.zip&&hypot(p.x-x,p.z-z)<2.478&&Math.abs(p.y-y)<1.251}
   return {near,frame}
}
