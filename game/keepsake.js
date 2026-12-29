// The restored dial has six separate moving parts. Each lives on the
// same transform as its socket, even as the liner turns over the river.
import * as T from 'three';
import {Batch} from './scenery';
import {ellipse,halo,mat,TAU} from './atelier';
import {trim,flower,bodyAlloy} from './cruiser';
import {colorsS as C,booths} from './skydeck';
const {PI,sin,cos,min,max,pow}=Math;
const {ink,brass,glint,rose,red,peach,cream,bronze,light,cyan,white,sun}=C;
const jewel=[0xff5862,0x81f9f0,0x99acff,0xffc657,0xff82cf,0x55dcff];
function makePart(i,m){
   const b=new Batch(),g=new Batch();
   const q=(x,y,d=.047)=>[x,y,d];
   const col=jewel[i];
   const radial=(a,r,h=.059)=>q(r*cos(a),r*sin(a),h);
   const ray=(x,y,u,v,c,t=.023)=>trim(g,q(x,y,.072),q(u,v,.072),t,c,5);
   for(let j=0;j<16;j++){
      let a=j*PI/8;
      b.face(radial(a-.123,.298,0),radial(a-.098,.361,.021),radial(a+.098,.361,.021),radial(a+.123,.298,0),brass)
   }
   trim(b,q(0,0,-.04),q(0,0,.032),.302,ink,24);
   halo(g,0,0,.043,.277,.016,col,26,'z');
   halo(b,0,0,.005,.313,.027,glint,26,'z');
   if(i===0){
      flower(g,0,0,.061,.223,col,cream,'z');
      ellipse(b,0,0,.099,.046,.046,.049,brass,6,4)
   }else if(i===1){
      halo(b,-.029,.043,.078,.149,.036,glint,14,'z');
      ellipse(g,-.033,.043,.081,.122,.122,.039,col,11,4);
      ray(.063,-.067,.149,-.176,white,.041)
   }else if(i===2){
      for(let x of [-1,1])for(let y of [-1,1])b.box(.092*x,.092*y,.054,.162,.16,.064,x===y?red:brass);
      for(let x of [-1,1])for(let y of [-1,1])g.box(.092*x,.092*y,.094,.082,.082,.028,x===y?white:col)
   }else if(i===3){
      ray(.133,-.162,-.073,.079,sun,.024);
      ray(-.194,.034,.046,.198,cream,.06);
      trim(b,q(-.136,.055,.084),q(-.097,.08,.084),.069,red,6)
   }else if(i===4){
      const spiral=j=>radial(j*.337,.04+j*.00373,.063);
      for(let j=0;j<52;j++)trim(g,spiral(j),spiral(j+1),.014,j<34?white:col,5)
   }else{
      halo(g,-.036,0,.069,.178,.018,col,18,'z');
      halo(b,-.036,0,.063,.09,.021,peach,14,'z');
      ray(.173,.124,.075,-.138,white,.018);ray(.084,-.137,.029,-.137,sun,.033);
      ellipse(g,-.044,0,.086,.036,.036,.031,white,6,4)
   }
   const o=new T.Group();o.add(b.mesh(m),g.mesh(mat.lamp,false));return o
}
export function restoredClock(root){
   let m=bodyAlloy(),sockets=new Batch(),gears=[],crowns=[];
   for(let i=0;i<6;i++){
      const obj=makePart(i,m),parts=[];
      let a=i*PI/3+PI/6,x=sin(a)*2.848,y=10.209+cos(a)*2.848;
      for(let side of [1,-1]){
         let o=side>0?obj:obj.clone();
         o.rotation.order='YXZ';o.rotation.y=side<0?PI:0;
         root.add(o);parts.push(o);
         let at=[x,y,side*1.172];
         ellipse(sockets,...at,.382,.382,.038,ink,12,4);
         halo(sockets,x,y,side*1.19,.378,.025,brass,16,'z');
         halo(sockets,x,y,side*1.196,.218,.013,bronze,16,'z')
      }
      const b=booths[i],mark=new Batch(),v=b.x-b.side*1.911;
      flower(mark,v,5.482,b.z,.453,jewel[i],light,'x');
      halo(mark,v,5.482,b.z,.498,.029,sun,23,'x');
      const on=mark.mesh(mat.lamp,false);on.visible=false;root.add(on);
      gears.push({x,y,a,i,parts,on})
   }
   root.add(sockets.mesh(m,false));
   // A restored pair of brass blossoms unfolds behind the clock.
   for(let j=0;j<12;j++){
      let a=TAU*j/12;
      let b=new Batch(),g=new Batch(),o=new T.Group();
      const q=(f,r,z)=>[sin(f)*r,cos(f)*r,z];
      for(let s of [1,-1]){
         b.face(q(0,3.069,.04),q(.236*s,4.01,.06),q(.128*s,5.29,.02),q(0,4.988,.079),s>0?rose:red);
         b.face(q(0,3.21,.103),q(.126*s,4.227,.143),q(0,4.843,.123),null,s>0?peach:cream);
         trim(g,q(.231*s,4.031,0),q(.131*s,5.309,0),.036,light)
      }
      trim(b,q(0,3.079,.12),q(0,5.795,.164),.052,brass);
      ellipse(g,...q(0,5.801,.164),.127,.247,.115,j%2?light:cyan,8,5);
      o.add(b.mesh(m),g.mesh(mat.lamp,false));o.position.y=10.209;o.rotation.z=a;
      root.add(o);crowns.push({a,o})
   }
   return (time,log,cue=-1,calm=false)=>{
      for(let {i,parts,x,y,on} of gears){
        let obtained=!!log.scores[i*3];
        on.visible=obtained;
        for(let s of [1,-1]){
           let o=parts[s>0?0:1],progress=cue<0?1:min(1,max(0,(cue-.69-i*.649)/1.19));
           o.visible=obtained&&progress>0;if(!o.visible)continue;
           let t=progress*progress*(3-2*progress),out=1-t;
           let f=calm?0:time*1.129+i*.822;
           let X=booths[i].side*6.032,Y=3.8+i*.32,Z=7.4;
           o.rotation.z=(out*(2.326+i*.23)+sin(f)*.056)*(i%2?1:-1);
           o.position.set(t*x+out*X,t*y+out*Y+sin(PI*t)*1.618,s*(t*1.245+out*Z));
           o.scale.setScalar(1+.48*pow(out,.49)+sin(PI*t)*1.37)
        }
      }
      for(let {a,o} of crowns){
         let openness=cue<0?Number(log.finale):min(1,max(0,(cue-5.148)/1.642));
         o.visible=openness>0;
         if(!o.visible)continue;
         o.scale.setScalar(.431+.569*openness);
         o.rotation.z=a+(calm?0:time*.082)+(1-openness)*1.428
      }
   }
}
