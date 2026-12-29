// The sixteen letters make a promise. These actors and this camera do not
// replace the live player, whose pose, weather and heading survive the shoot.
import * as T from 'three';
import {person} from './people';
import {themes} from './flightwear';
import {borrowCity} from './tracking';
import {printCut} from './shopprint';
import {pic,closeX,signs} from './lettercase';
import {$,set} from './design';
const {sin,cos,min,max,PI,atan}=Math;
const smooth=T.MathUtils.smoothstep;
const casting=new WeakMap();
function ensemble(g){
   if(casting.has(g))return casting.get(g);
   const root=new T.Group(),leaves=[],pair=[person(0),person(0,1)];
   const paper=new T.PlaneGeometry(.146,.186,8,3),p=paper.attributes.position;
   for(let i=0;i<p.count;i++)p.setZ(i,.008*cos(p.getX(i)*32)+.003*sin(p.getY(i)*22));
   const img=new Image();
   img.onload=()=>{
      for(let [j,o] of leaves.entries()){
         const cv=document.createElement('canvas');cv.width=288;cv.height=360;
         const pen=cv.getContext('2d');pen.fillStyle='#fff6de';pen.fillRect(0,0,288,360);
         pen.drawImage(img,...printCut(j,img),10,10,268,336);
         o.material.map=new T.CanvasTexture(cv);o.material.map.colorSpace=T.SRGBColorSpace;
         o.material.needsUpdate=true
      }
   };
   img.src=window.LANEART[5];
   for(let i=0;i<16;i++){
      const letter=new T.Mesh(paper,new T.MeshBasicMaterial({color:0xfff2d3,side:T.DoubleSide}));
      root.add(letter);leaves.push(letter)
   }
   root.add(...pair);g.scene.add(root);
   const record={root,leaves,pair};casting.set(g,record);return record
}
const dialogue=[
 [0,'清晨五点二十分','江边的第一班渡轮，离开了码头。'],
 [4.3,'阿七','十六封信。最后一个字，还是你亲手盖的。'],
 [8.53,'白露','他们说你总是送信，自己却连信箱也没有。'],
 [13.3,'阿七','所以你们拿整座城市，给我做了一个？'],
 [17.61,'白露','嘘，你听。'],
 [20.92,'外滩　·　五点三十分','潮水翻过石阶。另一边，有人拉起了卷帘门。'],
 [26.68,'阿七','给他们回一张合影吧。'],
 [30.28,'白露','好。把江风也拍进去。'],
 [34.327,'十六封信','约定已赴　　·　　橱窗来信']
];
const anchor=new T.Vector3(-20.293,.121,388.802);
export function dawnShow(g,api,refresh){
 const restore=borrowCity(g),{root,pair,leaves}=ensemble(g),cam=g.cam,save=g.book.save;
 const blink=g.U.fBlink.value,clock=g.time,soft=save.settings.soften,ap=save.shops;
 root.visible=true;root.position.copy(anchor);
 let age=0,t=clock,frame=-1,hidden=false;
 for(let [j,o] of pair.entries()){o.userData.become(j,save.wardrobe.worn[j]);o.userData.paint(themes[save.theme])}
 const from=new T.Vector3(),to=from.clone();
 function take(x,y,z,a,b,c,fov){
    from.set(x,y,z).add(anchor);to.set(a,b,c).add(anchor);cam.position.copy(from);cam.lookAt(to);
    const ar=innerWidth/innerHeight;
    cam.fov=max(fov,2*atan(.951/from.distanceTo(to)/ar)*180/PI);
    cam.aspect=ar;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 function listen(dt){
    t+=dt;age+=dt;
    const n=age,a=soft?0:1,part=dialogue.filter(row=>n>=row[0]).length-1;
    if(part!==frame){
       frame=part;
       if(!hidden&&((part===6||part===8)||part===0))refresh();
       if(!hidden){set('soWho',dialogue[part][1]);set('soSaid',dialogue[part][2])}
       if(part===2||part===6)g.sound.fx('paper',.56);
       if(part===4)g.sound.fx('linerbell',.61);
       if(part===8)g.sound.fx('dingring',.43)
    }
    const daylight=smooth(n,0,32);
    g.weather.quick(5.179+daylight*.772,0);g.weather.live=false;
    g.U.fBlink.value=n>29?0:-1;
    const photo=n>=26.68;
    for(let [j,o] of pair.entries()){
       const side=j?1:-1;
       const inward=smooth(n,3.45,5.53)-smooth(n,15.86,18.14);
       const span=.56-.003*smooth(n,25,26.68);
       o.position.set(j?.052:0,0,side*span);
       o.rotation.y=PI*.5-side*(.168+inward*.823)-PI*smooth(n,23.44,26.67);
       if(n>23.55&&n<26.56)o.userData.walk(0,.996,t+j);
       else if(photo)o.userData.pose(j?'signal':'salute',t+.41*j,j?1:-1);
       else if(n>4.3&&n<17.61)o.userData.pose(j?(n>8.53?'call':'fold'):(n>13.3?'fold':'stand'),t+.613*j);
       else o.userData.pose(j?'fold':'stand',t+.613*j)
    }
    for(let [j,o] of leaves.entries()){
       const u=t*.347+2*PI*j/16,wind=(.326+sin(t*.91+.17*j)*.187)*a;
       const radius=1.346+.138*sin(j*4.713)+.411*sin(t*.331+j*4.37);
       o.position.set(.604+.66*cos(u),1.294+.849*sin(u*2.74+j)+wind,cos(u)*radius*1.356);
       o.position.x-=1.375*smooth(n,24.2,26.67);
       o.rotation.set(.627*sin(u*4+j),PI*.5+u+j,.302*sin(j+u*4)+.279*sin(t*1.73+j));
       o.visible=photo||n<5||n>17.61
    }
    if(part===0){
       const v=soft?.77:smooth(n,0,6);
       take(3.4,3.097-v*.69,7.332-v*3,-4.85,1.34,-4.88,51.8)
    }else if(part===1||part===3){
       take(-1.216,1.594,.818+.142*a*sin(n*.61),0,1.414,-.424,31.4)
    }else if(part===2||part===4){
       take(-1.12,1.473,-.806+.114*a*sin(n*.752),0,1.398,.48,32.9)
    }else if(part===5){
       take(1.78,1.557,4.161,-1.832,1.51,-.991,46.9)
    }else{
       const w=soft?0:1-smooth(n,26.68,36.5);
       take(3.566+w*1.41,1.292-.14*w,.269+.391*w,0,1.04,0,36.183+.43*sin(t*.341)*a)
    }
    g.playback(t,anchor)
 }
 function html(){
    if(hidden)return '<button class="soUnhide" data-act="counter:hide">显示操作</button>';
    const line=dialogue[max(0,frame)];
    return '<div class="soHead"><div class="soAwake">清早　/　外滩</div><div class="soTools">'+pic('photo','camera','拍合影','','P')+pic('hide','eye','净屏','','H')+closeX('漫游')+'</div></div><div class="soLetterbox"><b id="soWho">'+line[1]+'</b><p id="soSaid">'+line[2]+'</p><div>'+signs(ap)+'</div></div><div class="soDock">'+(frame>=8?pic('again','undo','回放','','R'):pic('skip','right','下一句','','↵'))+pic('album','book','画片册','','I')+pic('photo','camera',!ap.replied&&frame>=6?'寄回合影':'存照片','soRed','P')+'</div>'
 }
 return {draw:listen,html,again(){age=0;frame=-1},skip(){age=frame>=8?0:dialogue[frame+1][0]},
   toggle(){hidden=!hidden;refresh()},taken(){if(!ap.replied&&age>=26.68){ap.replied=true;g.book.reward(166,75);g.d.unlock();g.book.persist();refresh();return true}},
   dispose(){root.visible=false;g.U.fBlink.value=blink;restore()},get age(){return age}}
}
dawnShow.arrival={x:anchor.x,y:anchor.y,z:anchor.z,a:-1.61,name:'清晨的约定'};
