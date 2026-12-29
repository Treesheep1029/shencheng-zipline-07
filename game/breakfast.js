// One table in the shop has movable food. Right arm follows the chopsticks
// using a shoulder/elbow solve in the character's coordinate system.
import * as T from 'three';
import {jig} from './griddle';
import {oak,metal} from './setwork';
import {btn,action,icon,key,html,one} from './design';
import {flavors} from './pantry';
const {sin,cos,PI,max,min,exp}=Math,{smoothstep}=T.MathUtils;
export const treats=[
  ['一口热汤','飞索能量恢复快 60%','鲜肉馅还烫，一咬开，白胡椒香就冒出来了。',0xffb957],
  ['江风拂面','单车冲刺消耗减半','虾仁微微弹牙，柜台边那杯热豆浆正好能解腻。',0xff8461],
  ['春天的味道','回响扫描范围翻倍','一抹青绿掉在碟边。小满说，这一批荠菜是清晨送来的。',0xb1e56a]
];
const title=i=>flavors[i]+'生煎';
const v=(...args)=>new T.Vector3(...args);
const forward=v(0,0,-1),down=v(0,-1,0);
function reach(actor,wrist){
   const {bones,arms}=actor.root.userData.joints;
   let shoulder=bones[arms[1][0]],elbow=bones[arms[1][1]];
   let from=shoulder.getWorldPosition(v()),line=wrist.clone().sub(from);
   const l=min(.627,max(.104,line.length())),a=.299,b=.33;
   const h=(a*a+l*l-b*b)/(2*l),r=Math.sqrt(max(0,a*a-h*h));
   line.normalize();
   let plane=v(.65,-.77,.426);plane.addScaledVector(line,-line.dot(plane)).normalize();
   let bend=from.clone().addScaledVector(line,h).addScaledVector(plane,r);
   function orient(joint,a,b){
      let to=b.clone().sub(a).normalize().applyQuaternion(joint.parent.getWorldQuaternion(new T.Quaternion()).invert());
      joint.quaternion.setFromUnitVectors(down,to)
   }
   orient(shoulder,from,bend);
   orient(elbow,bend,wrist)
}
export function teaTable(k){
   let staples=[];
   const X=3.487,Y=.772,Z=2.124;

   let bread=[0,1,2].map(f=>jig(k,(q,d)=>d.bao(0,-.029,0,.057,f,32+f,2,true))());
   let sticks=jig(k,({rod})=>{
      for(let d of [-1,1]){
         rod([d*.032,0,0],[d*.009,0,.313],.0034,.0071,0x6c281b,oak,9);
         rod([d*.012,0,.249],[d*.011,0,.267],.007,.0074,0xdfad5b,metal,9)
      }
   })();
   // Sticks extend from their tips (local origin) back along Z to the hand.
   k.addMesh(sticks,0,0,0);
   for(let a of [-1,1])for(let b of [-1,1]){
      const mesh=bread[0].clone(),at=v(X-.049+.064*a,Y+.072,Z-.022+.065*b);
      k.addMesh(mesh,...at.toArray());
      staples.push({mesh,at})
   }
   const picked=staples.at(-1);
   const home=v(X-.181,Y+.031,Z+.161);
   function reset(style=0){
      for(let o of staples){
         o.mesh.visible=true;o.mesh.geometry=bread[style].geometry;o.mesh.position.copy(o.at);
         o.mesh.rotation.set(0,0,0);o.mesh.scale.setScalar(1)
      }
      sticks.position.copy(home);sticks.rotation.set(0,1.53,0)
   }
   reset();
   function pose(actor,time,done){
      let lift=smoothstep(time,.46,1.132),dip=sin(PI*smoothstep(time,1.07,1.73));
      const put=smoothstep(time,2.91,3.72),toward=smoothstep(time,1.49,2.276);
      const up=lift*(1-put),t=smoothstep(time,0,.47)*(1-put);
      const {bones,head,spine,arms}=actor.root.userData.joints;
      let nibble=sin(PI*smoothstep(time,1.958,2.804)),chew=sin(PI*smoothstep(time,2.31,3.59));
      const mouth=bones[head];
      bones[spine].rotation.set(-.186-.172*t+.207*up,.048,.015+.062*t);
      mouth.rotation.set(-.145+.163*up-.145*nibble-.044*chew*sin(time*16),-.065+.27*put,.023);
      const a=bones[arms[0][0]],b=bones[arms[0][1]];
      a.rotation.set(.505,0,-.25);b.rotation.set(1.321,0,.215);
      let bite=mouth.localToWorld(v(.021,.024,-.163));
      let tip=home.clone().lerp(picked.at,t);
      const bowl=v(X+.186,Y+.119,Z+.062);
      tip.lerp(bowl,lift*dip*.62);
      tip.lerp(bite,up*toward);
      tip.y+=.137*sin(PI*t)+.124*sin(PI*lift)+.13*sin(PI*toward)*up;
      let w=up*toward;
      let back=v(.189-.039*t,.051+.074*t-.147*w,.015+.131*t-.267*w).normalize();
      let wrist=tip.clone().addScaledVector(back,.228);
      reach(actor,wrist);
      sticks.position.copy(tip);
      sticks.quaternion.setFromUnitVectors(forward,back.clone().negate());
      sticks.rotateZ(-.821-.412*t);
      if(time>.46&&!done){
         let f=smoothstep(time,2.115,2.487);
         picked.mesh.position.copy(tip);picked.mesh.scale.setScalar(1-.997*f);picked.mesh.rotation.z=-.33*lift;
         picked.mesh.visible=f<.99
      }else picked.mesh.visible=!done
   }
   function camera(aspect,t,style){
      let close=t>.179&&t<1.59,dist=max(1,1.156/aspect);
      let take=close?[ [4.09,1.406,1.764],[3.582,.938,2.262],43,.316 ]:
        [ [4.573,1.394,1.694],[3.48,1.114,2.551],39,.24 ];
      const [eye,look,fov,blur]=take;
      let portrait=aspect<1.1;
      if(portrait){
          look[1]-=.135;
          eye[0]+=.063;eye[2]-=.177;eye[1]+=.112;
      }else if(style!=='taste'){
          look[0]+=.206;look[1]-=.058;look[2]+=.255;
      }
      if(style==='taste'&&!close){
         eye[0]=2.347;eye[1]=1.359;eye[2]=1.646;look[0]=3.43;look[1]=1.113;look[2]=2.492
      }
      return [eye,look,fov+min(27,(dist-1)*21),blur]
   }
   return {reset,pose,camera}
}
export function orderBreakfast(g,box,table,hooks){
   let o=g.book.save,index=o.tea||0,style='choose',age=0,toast=false,plate=false;
   table.reset(index);
   function draw(){
     let name=style==='done'?treats[index][0]:style==='choose'?'来一两生煎':'趁热吃';
     if(style==='taste'){
        html(box,'<div class="tasteLabel">'+icon('bowl')+'　'+title(index)+'</div>');return
     }
     let tag=style==='done'?'堂吃　 /　 七分钟':'康乐里　 /　 堂吃';
     let info=style==='done'?treats[index][2]:'选一份小满的招牌，免费堂吃。每次在城里闲逛时能生效七分钟，换口味会替换上次的效果。';
     let cards=style==='done'?'<div class="mealBenefit">'+icon('time')+'　'+treats[index][1]+'</div>':treats.map(([keyName,desc,n,tone],i)=>action('room:order:'+i,key(''+(i+1))+'<div><b>'+title(i)+'</b><span>'+desc+'</span></div>'+icon('arrow'),'eatItem'+(i===index?' on':''),'style="--flavor:#'+tone.toString(16)+'"')).join('');
     html(box,'<div class="tableTicket"><small>'+icon('bowl')+tag+'</small><h2>'+name+'</h2><p>'+info+'</p><div class="tastePick">'+cards+'</div><footer>'+btn('room:cancel',style==='done'?'吃好啦':'起身','main')+(style==='done'?action('room:exit','回到街上','cookQuiet'):'')+'</footer></div>')
   }
   function act(k,m){
      if(k==='order'&&style==='choose'&&treats[+m]){
         style='taste';age=0;index=+m;table.reset(index);g.sound.fx('clink',.43);draw()
      }
   }
   function input(k,r){
      if(r)return true;
      if(k==='esc'||k==='back'){hooks.close();return true}
      if(style==='choose'){
         if(k==='a'||k==='d'||k==='w'||k==='s'){
            index=(index+(['a','w'].includes(k)?2:1))%3;table.reset(index);draw()
         }
         if(['1','2','3'].includes(k))act('order',+k-1)
      }
      if(['enter','f',' '].includes(k)){if(style==='done')hooks.close();else if(style==='choose')act('order',index)}
      return true
   }
   function tick(dt){
      if(style!=='taste')return;
      age+=dt;
      if(age>1.19&&!plate){plate=true;g.sound.fx('clink',.22)}
      if(age>2.45&&!toast){
         toast=true;o.tea=index;o.breakfast=420;o.stats.meals++;
         g.sound.fx('pass',.29);hooks.progress()
      }
      if(age>3.78){style='done';draw()}
   }
   box.className='atTable';draw();
   return {tick,key:input,act,get style(){return style},get index(){return index},
     pose:actor=>table.pose(actor,age,style==='done'),camera:aspect=>table.camera(aspect,age,style),
     hide:()=>table.reset(0),release(){}}
}
