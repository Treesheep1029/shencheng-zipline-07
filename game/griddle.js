import * as T from 'three';
import {interior,ink,oak,ivory,cream,oldGold,red,metal,glass,light,reed,tau,shade} from './setwork';
import {steam,eats} from './savory';
const {sin,cos,PI,exp,max,min}=Math;
const iron=0x2f3440,ringEdge=0x64717a,blue=0x4585af,copper=0xdd7e30,orange=0xffb33a;
const cap=q=>max(0,min(1,q));
const ease=q=>q*q*(3-2*q);
const mask=q=>ease(cap(q));
// All moving components share the room lighting program. Local geometry
// stays pooled, including all nine filling/finish combinations.
export function jig(k,build){
   const group=new T.Group(),j=interior(group);
   build(j,eats(j));let o=j.finish();
   k.clean(j.dispose);
   const mesh=()=>{let model=new T.Mesh(o.geometry,k.material);model.receiveShadow=model.castShadow=true;return model};
   return mesh
}
export function panStudio(k,X,Y,Z){
   let {cyl,ring,box,at,dark,pad,animate,addMesh,lamp,rod,egg,glow}=k;
   let state=null,selection=0,book=false,spin=0;
   let made=new Map(),trays=new Map(),stations=[];
   let pastry=(flavor,stage)=>{
      let key=flavor+10*stage;
      if(!made.has(key))made.set(key,jig(k,(q,f)=>f.bao(0,0,0,.089,flavor,3,stage,true)));
      return made.get(key)
   };
   const lid=jig(k,({egg,cyl,ring,rod})=>{
       egg(0,.021,0,.297,.102,.297,0xa99f96,metal);
       for(let i=0;i<3;i++){
          let r=.184+i*.051;
          ring(0,.021+.106*Math.sqrt(1-(r/.297)**2),0,r,.0041,0xbeb3a4,metal,0,PI*.5)
       }
       cyl(0,.024,0,.023,.299,.299,0x647583,metal,48);
       cyl(0,.13,0,.052,.023,.021,0x61342a,metal,15);
       cyl(0,.164,0,.029,.054,.053,0x692c22,oak,22);
       cyl(0,.18,0,.011,.053,.046,0xe9a752,metal,22);
       for(let i=-1;i<=1;i++)cyl(.161,.11,i*.022,.008,.0075,.007,ink,0,12)
   });
   const skillet=jig(k,({box,cyl,ring,pad,rod})=>{
      cyl(0,.014,0,.026,.231,.308,iron,metal,42);
      cyl(0,.028,0,.011,.296,.292,0x423338,metal,42);
      ring(0,.031,0,.254,.0029,0x724c3b,metal,0,PI*.5);
      ring(0,.036,0,.142,.0028,0x6f4537,metal,0,PI*.5);
      for(let j=0;j<5;j++)ring(0,.039+j*.014,0,.298+j*.0045,.0132,j===4?ringEdge:iron,metal,0,PI*.5);
      for(let v of [-1,1]){
        const sign=.33*v;
        rod([-.045,.069,sign*.88],[-.072,.123,sign*1.115],.015,.012,copper,metal);
        rod([.045,.069,sign*.88],[.072,.123,sign*1.115],.015,.012,copper,metal);
        rod([-.085,.123,sign*1.115],[.085,.123,sign*1.115],.017,.017,0x8a3726,oak,13)
      }
   });
   const platter=jig(k,({cyl,ring})=>{
      cyl(0,.008,0,.027,.22,.291,0xe4d5b6,13,44);
      cyl(0,.027,0,.024,.294,.315,0xfff1d8,13,48);
      for(let i=0;i<3;i++)ring(0,.041+.002*i,0,.281+i*.014,i===1?.003:.004,i===1?0xe7832a:0x256479,0,0,PI*.5)
   });
   const paddle=jig(k,({box,cyl,rod,pad,ring})=>{
      pad(0,.006,0,.192,.009,.148,.004,0xa99a79,metal);
      for(let i=-2;i<=2;i++)box(i*.024,.011,.006,.008,.002,.077,iron,metal);
      rod([0,0,.065],[0,.113,.261],.025,.014,0x8e8b8c,metal);
      rod([0,.109,.258],[0,.253,.482],.021,.027,0xa8462f,oak,12);
      rod([0,.121,.281],[0,.141,.314],.025,.026,0xf3a948,metal);
      ring(0,.26,.494,.017,.005,oldGold,metal,0,PI*.19)
   });
   const flame=jig(k,({cyl,ring,egg,rod})=>{
      ring(0,0,0,.217,.016,0xff7222,light,0,PI*.5,tau,0,3.17);
      for(let i=0;i<26;i++){
         let x=.246*sin(i*tau/26),z=.246*cos(i*tau/26);
         rod([x,-.016,z],[x*1.074,.042+.014*sin(i*17),z*1.076],.013,.003,i%3?0xffac46:0xdd5524,light,5,3.595)
      }
   });
   const garnish=[
      jig(k,({cyl,ring,rod})=>{
         for(let j=0;j<4;j++){
           let a=PI*.25+j*PI*.5;
           ring(.147*sin(a),.135,.147*cos(a),.046,.005,0xb05a26,metal,0,PI*.5,tau*.77)
         }
      }),
      jig(k,(q,f)=>{
          for(let j=0;j<32;j++){
             let a=j*2.39,r=.118+(j%5)*.028;
             f.scallion(sin(a)*r,.143+(j%4)*.002,cos(a)*r,.135,j)
          }
      }),
      jig(k,({egg})=>{
          for(let j=0;j<36;j++){
             let a=j*2.39,r=.107+(j%7)*.021;
             egg(sin(a)*r,.142,cos(a)*r,.005,.003,.009,ink,0,a)
          }
      })];
   const cached=Array.from({length:3},()=>new T.Group());
   // A tiny glint follows the oil. It is independent of the timer overlay.
   for(let i=0;i<3;i++){
       const x=X+(i-1)*.789;
       at(x,Y,Z,0,()=>{
         box(0,.043,0,.758,.084,.856,iron,metal);
         box(0,.087,0,.711,.024,.809,0x777065,metal);
         dark(0,0,.469,.462,.911,.109);
         cyl(0,.099,0,.044,.306,.312,ink,metal,32);
         for(let j=0;j<3;j++)ring(0,.127,0,.281-.079*j,.016,0x262632,metal,0,PI*.5);
         for(let j=0;j<5;j++){
            let a=tau*j/5;
            rod([sin(a)*.338,.118,cos(a)*.338],[sin(a)*.15,.173,cos(a)*.15],.017,.013,iron,metal)
         }
       });
       let root=cached[i];addMesh(root,x,Y+.17,Z);
       const part=v=>{root.add(v);return v};
       let pan=part(skillet()),cover=part(lid()),dish=part(platter()),fire=part(flame()),tool=part(paddle());
       const mix=garnish.map(m=>part(m()));
       let buns=Array.from({length:4},()=>part(pastry(i,2)()));
       let vapor=steam(k,x,Y+.28,Z,.426,.655,.94,i*2.721);
       const spritz=new T.InstancedMesh(k.own(new T.SphereGeometry(1,5,4)),k.own(new T.MeshBasicMaterial({color:0xffeda2})),46);
       part(spritz);spritz.frustumCulled=false;
       k.clean(()=>spritz.dispose());
       stations.push({root,x,buns,mix,vapor,fire,dish,cover,pan,spritz,tool});
   }
   const pin=new T.Object3D(),hand=new T.Vector3();
   function pose(o,p,i,t){
      const stage=p?p.mode:state?'empty':'idle',food=p?.food??i,score=p?.quality;
      const hot=stage==='lid'||stage==='sear',initial=stage==='idle',done=stage==='done',ready=stage==='side',cooked=ready||done||initial,wait=stage==='wait';
      const filled=hot||cooked;
      let f=hot?p.value:0,age=p?.elapsed||0,rise=mask(age*3.7),turn=ready?mask(age*2.11):1;
      let rot=hot?sin(t*34)*.008*f:0;
      const {root,buns,mix,vapor,cover,pan,dish,fire,tool,spritz}=o;
      root.visible=!book||i!==1;
      cover.visible=stage==='lid'&&rise<1||ready&&turn<1||stage==='lid';
      if(cover.visible){
         let a=stage==='lid'?1-rise:turn;
         cover.position.set(.315*a,.146+.387*a+rot,-.29*a);cover.rotation.set(-a*.581,0,-a*1.051);
         cover.scale.setScalar(.998-.984*mask((a-.61)*2.56))
      }
      let plating=ready||done&&score;
      pan.visible=!plating||ready&&turn<.374;
      dish.visible=!!plating&&(!ready||turn>=.373);
      fire.visible=hot||initial;fire.position.y=-.027+sin(t*33)*.006;fire.rotation.y=.273*t;
      tool.visible=ready&&age<.754;
      if(tool.visible){
         let b=mask(age/.72);tool.position.set(.157+sin(b*PI)*.056,.071+.26*b,.437-.433*sin(PI*b));tool.rotation.set(-.142-.26*b,.16+.236*b,-.26*b);
         tool.scale.setScalar(.003+.997*mask(b*6)*mask((1-b)*4.7))
      }
      let fade=done?1-mask((age-.59)*1.94):1;
      let stageNo=done&&!score?3:cooked?2:stage==='lid'||stage==='sear'&&f>.4?1:0;
      for(let j=0;j<4;j++){
         let bean=buns[j];bean.visible=filled;
         if(!filled)continue;
         let key=(food+stageNo*10);
         if(key!==bean.userData.baked){
            let template=pastry(food,stageNo)();
            bean.geometry=template.geometry;bean.userData.baked=key
         }
         const a=j*PI*.5+PI*.25;
         let portion=stage==='sear'?mask((age-j*.072)*5.41):1;
         let arc=ready?sin(PI*turn)*.156:0;
         bean.position.set(.147*sin(a),.049+(1-portion)*.371+arc+.1*(1-fade),.147*cos(a));
         bean.rotation.set(ready?turn*tau:0,j*1.8+rot,.04*cos(a),'YXZ');
         bean.scale.setScalar((.8+.194*(cooked?1:f))*(.017+.983*portion)*fade)
      }
      for(let j=0;j<3;j++){mix[j].visible=!!(done&&score&&p.side===j&&fade>.65);mix[j].position.y=.11*(1-rise)+.018}
      let plume=hot?(stage==='lid'?.933:.696):ready?.927:initial?.687:done?.496*fade:0;
      vapor.amount(book?0:plume);vapor.mesh.visible=!!(plume&&!book);
      spritz.visible=stage==='sear'||initial;
      if(spritz.visible){
         for(let j=0;j<46;j++){
            let h=(t*(1.21+j%9*.124)+j*.1661)%1;
            let r=j%4?.232+.048*h:.036;
            const a=j*2.364;
            pin.position.set(r*sin(a),.039+.051*sin(PI*h)*(j%3),r*cos(a));
            pin.scale.setScalar((.0011+.0053*sin(PI*h))*(.76+.27*sin(j*11)));pin.updateMatrix();
            spritz.setMatrixAt(j,pin.matrix)
         }
         spritz.instanceMatrix.needsUpdate=true
      }
   }
   let tray=new T.Group();addMesh(tray,X,Y+.238,Z);tray.visible=false;
   function exhibit(id){
       if(id<0){tray.visible=book=false;return}
       book=true;selection=id;tray.visible=true;
       if(!trays.has(id)){
          let meal=jig(k,({ring,cyl,rod,box,egg},f)=>{
              cyl(0,0,0,.057,.443,.461,0x993919,oak,52);
              cyl(0,.035,0,.043,.439,.445,0x9e492a,13,52);
              ring(0,.069,0,.447,.012,oldGold,metal,0,PI*.5);
              f.plate(-.041,.061,-.027,.298,ivory,0xb6462a);
              for(let j=0;j<4;j++)f.bao((j%2-.5)*.193-.041,.091,(j>>1?1:-1)*.101-.027,.094,Math.floor(id/3),j*7+23,2,true);
              f.sauce(.261,.066,.108,.083,id%3===0?0x5b2419:id%3===1?0x63a12c:0x342028,id%3===2);
              if(id%3===1)for(let j=0;j<28;j++)f.scallion(.261+.054*sin(j*3.),.134+.006*sin(j),.108+.046*cos(j*1.28),.063,j);
              if(id%3===2)for(let j=0;j<39;j++)egg(.261+.051*sin(j*2.36),.13+.002*sin(j*1.52),.108+.047*cos(j*3.44),.007,.004,.003,ink,0,j*3.33);
              f.sticks(-.043,.061,.298,.157,.355);
              f.teapot(.236,.049,-.213,.101,jade)
          })();
          trays.set(id,meal);tray.add(meal)
       }
       for(let [j,m] of trays)m.visible=j===id
   }
   const jade=0x367064;
   animate((t,dt)=>{
      if(book)tray.rotation.y=.367*sin(t*.59)+spin;
      for(let i=0;i<stations.length;i++){
        let p=state?.pans[i],o=stations[i];pose(o,p,i,t)
      }
   });
   return {assign(s){state=s;exhibit(-1)},exhibit,spin(a){spin+=a},X,Y,Z,stations}
}
