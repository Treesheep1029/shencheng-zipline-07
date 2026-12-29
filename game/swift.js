// Wind wardens along the river and in the glass canyons. The ring is
// locked to the socket. Only the stabilisers, wings and rotors move.
import * as T from 'three';
import {Batch,flat,clamp} from './scenery';
const {min,sin,cos,hypot,abs,PI}=Math,tau=2*PI;
export const birdPost=(x,y,z,yaw=0,i=0,offset)=>({x,y,z,yaw,i,offset,goldBird:true});
const path=(x,z,a,spacing,levels,stride)=>{
   const u=sin(a),v=-cos(a);
   return levels.map((h,i)=>{
      let shift=(i%2?-1:1)*stride;
      return [x+u*i*spacing-v*shift,h,z+v*i*spacing+u*shift,a,shift]
   })
};
// Wider spacing towards the river gives room for high-speed launches.
// Keep the four low passages under the bridges free of overhead targets.
export const roosts=[
   [7,59,419],[-5,55,367],[6,58,308],[-6,61,247],[6,64,184],[-6,67,120],[6,77,54],[-6,87,-13],
   ...path(-164,699,0,59,[65,72,83,79,74,66,71,76,85,90,83,79],7),
   ...path(328,307,0,52,[67,58,63,69,73,70,64,58],8),
   ...path(211,492,PI/2,56,[51,46,49,52,53,55,48,44],8),
   ...path(-342,164,PI/2,62,[85,72,59,54,45,42,48,52],7),
   ...path(-88,770,0,99,[41,38,38,44,39,41,43,40,42],10)
].map(([x,y,z,a=0,b=x],i)=>birdPost(x,y,z,a,i,b));
export function swiftInRange(p,last,bias){
   let best=49.46,spot=null;
   if(p.y<7.19&&p.x<-22&&p.x>-142.5)return;
   const ux=sin(p.a),uz=-cos(p.a);
   for(let o of roosts){
      if(o===last||abs(o.x-p.x)>72||abs(o.z-p.z)>72)continue;
      let dy=o.y-p.y,dx=o.x-p.x,dz=o.z-p.z;
      const follow=last?.goldBird&&last.yaw===o.yaw&&abs(o.i-last.i)===1;
      if(follow?(dy<3.76||dy>89.94):(dy<8.7||dy>49.18))continue;
      let f=dx*ux+dz*uz,d=dz*ux-dx*uz;
      if(f<8.71||f>65||abs(d)>(follow?min(34,f*.92+10):min(24,f*.563+5.77)))continue;
      if(bias&&d*bias<-3.71)continue;
      let t=.81*abs(f-clamp(24.57+p.speed*.463,22,48))+.763*abs(d)+.54*abs(dy-28)-(follow?22:0);
      if(t<best){best=t;spot=o}
   }
   return spot
}
const ink=0x161832,night=0x29305c,rich=0x52304c,steel=0x434e73,sea=0x107985,
  jade=0x4ff7df,coral=0xf64836,rose=0xbe2b40,ivory=0xfff5ca,sun=0xffdf68,gold=0xf49720,foil=0xffbe30;
function hoop(b,x,y,z,r,w,n,c,vertical=false){
   const p=(t,h,k)=>vertical?[x+h*cos(t),y+h*sin(t),z+k]:[x+h*cos(t),y+k,z+h*sin(t)];
   for(let i=0;i<n;i++){
      let a=tau*i/n,d=tau*(i+1)/n,col=Array.isArray(c)?c[i%c.length]:c;
      const at=(a,j)=>p(a,r+w*.5*cos(j*PI/3),w*.5*sin(j*PI/3));
      for(let j=0;j<6;j++)b.face(at(a,j),at(d,j),at(d,j+1),at(a,j+1),j===0?col:j===1||j===2?sun:j===4?rich:gold)
   }
}
// A folded, faceted vane, with a contrasting leading edge and a metal rib.
function leaf(b,u,v,w,tone,shadow,trim,depth=.048){
   const k=u.map((a,j)=>a*.328+v[j]*.32+w[j]*.352+(j===1?depth:0));
   b.face(u,k,w,null,tone);b.face(u,k,v,null,shadow);b.face(w,k,v,null,trim);
   const lo=k.map((t,j)=>t-(j===1?depth*1.851:0));
   b.face(u,lo,w,null,trim);b.face(v,lo,w,null,tone);b.face(v,lo,u,null,shadow);
   b.rod(...u,...w,.045,.004,trim,5)
}
function shell(){
   let b=new Batch();
   // Tow ring, sprung yoke and safety chevrons.
   hoop(b,0,.175,0,.511,.158,20,[foil,ivory,gold,foil,night],true);
   for(let s of [-1,1]){
      b.rod(.37*s,.58,0,.481*s,1.17,.13,.099,.127,[ink,steel,gold]);
      b.rod(.37*s,.58,0,.41*s,.796,.053,.111,.111,coral);
      b.rod(.13*s,.72,.047,.331*s,.92,.071,.063,.114,sun);
   }
   b.rod(0,.65,.025,0,1.167,.025,.133,.396,[ink,sea,night,steel]);
   b.rod(0,.753,.026,0,.858,.026,.223,.271,jade,12);
   // Body stations along the keel. Face colours are authored on both sides.
   const profile=[
     [-2.079,1.372,.024,.01],[ -1.431,1.484,.357,.186],[-1.021,1.662,.563,.509],
     [-.509,1.744,.567,.576],[.048,1.626,.747,.68],[.84,1.571,.517,.488],[1.76,1.537,.136,.134]
   ];
   const wingColors=[ivory,sun,gold,coral,rose,rich,ink,night,steel,night];
   const at=(j,i)=>{
      const [z,h,r,ry]=profile[j];
      return [sin(i*PI/6)*r,h-ry*cos(i*PI/6),z]
   };
   for(let j=0;j<profile.length-1;j++)for(let i=0;i<12;i++){
      let k=i<6?i:11-i;
      let col=j===0?[rose,gold,foil,sun,sun,ivory][k]:j===1?[rose,coral,ink,night,steel,night][k]:
       j===2?[ivory,rose,ink,ink,night,steel][k]:j===3?[ivory,gold,night,steel,sea,jade][k]:
       j===4?[ivory,ivory,foil,night,steel,sea][k]:[rich,ink,night,steel,coral,rose][k];
      b.face(at(j,i),at(j,i+1),at(j+1,i+1),at(j+1,i),col)
   }
   for(let s of [-1,1]){
      // Eye lens, brass brow and little red streamer by each cheek.
      const eye=(x,d,r,c)=>b.rod(x*s,1.706,-1.071,(x+d)*s,1.706,-1.071,r,r,c,12);
      eye(.466,.169,.229,ink);eye(.612,.044,.199,foil);
      eye(.651,.031,.155,sea);eye(.677,.026,.134,jade);
      b.rod(s*.7,1.706,-1.071,s*.732,1.707,-1.071,.092,.012,ivory,10);
      b.rod(s*.472,1.799,-1.323,s*.656,1.947,-.634,.042,.101,ivory);
      leaf(b,[s*.491,1.36,-.79],[s*.593,1.45,-.238],[s*.83,1.01,.331],coral,rich,rose);
      b.rod(s*.19,2.081,-.836,s*.495,2.603,.221,.102,.021,[gold,foil,sun,gold]);
      for(let j=0;j<3;j++){
         const c=wingColors[j+4];
         leaf(b,[s*(.17+j*.132),1.61,1.013-j*.083],[s*(.027+j*.162),1.465,1.414],
          [s*(1.483-j*.259),1.996-j*.218,4.097-j*.656],j?steel:night,j?rich:c,j===1?jade:foil,.086)
      }
      b.rod(s*.338,1.591,.921,s*1.515,2.06,4.131,.095,.012,[ink,gold,gold,coral]);
      b.rod(s*.42,1.641,.122,s*1.259,1.596,.022,.277,.218,[ink,night,coral,gold],10);
      b.rod(s*.84,1.642,.08,s*.99,1.646,.07,.297,.299,ivory,10)
   }
   b.rod(0,1.66,1.118,0,1.6,1.978,.21,.045,[rose,coral,gold,sun]);
   return b
}
function wing(s){
   const b=new Batch();
   // Fold lies at x=0.9 and follows the propeller pod, so the struts stay joined.
   const pt=(u,v,w)=>[u*s,v,w];
   for(let j=0;j<5;j++){
      let q=j/4;
      const u=pt(1.41+q*.765,.053-q*.087,-.631+q*1.362),
       v=pt(1.38-q*.91,.065-q*.041,-.234+q*1.331),
       w=pt(4.178-q*1.65,.895-q*.981,-.106+q*2.315);
      leaf(b,u,v,w,[night,sea,night,ink,coral][j],[ink,steel,rich,sea,rose][j],j===2?jade:j===4?ivory:foil,.097);
      const p=(t,a)=>w.map((x,k)=>x*t+a[k]*(1-t));
      let a=p(.623,u),d=p(.623,v),c=p(.714,v),e=p(.714,u);
      b.face(a,d,c,e,j===1?ivory:gold);
      b.rod(...p(.793,u),...w,.049,.009,j?ivory:jade)
   }
   b.rod(...pt(0,0,0),...pt(.62,.04,-.76),.145,.121,ink);
   b.rod(...pt(.61,.04,-.76),...pt(1.65,.17,-1.12),.125,.075,[ink,coral,gold]);
   b.rod(...pt(1.65,.17,-1.12),...pt(4.273,.936,-.122),.111,.007,[sun,foil,gold,ink]);
   b.rod(...pt(2.092,.338,-.849),...pt(3.767,.944,-.381),.091,.012,jade);
   leaf(b,pt(1.647,.162,-1.12),pt(1.71,0,-.358),pt(3.663,.736,-.191),coral,rose,ivory,.121);
   for(let j=0;j<2;j++){
      const x=s*1.086;
      hoop(b,x,j?.109:-.112,0,.906,j?.172:.132,20,j?[ink,ink,ivory,coral,gold]:[coral,jade,coral,ink]);
   }
   for(let j=0;j<6;j++){
      let a=tau*j/6;
      b.rod(...pt(1.086+.90*cos(a),-.112,.90*sin(a)),...pt(1.086+.90*cos(a),.108,.9*sin(a)),.064,.047,steel,5)
   }
   b.rod(...pt(1.086,-.197,0),...pt(1.086,.187,0),.251,.267,[gold,night,sea,jade],12);
   b.rod(...pt(1.086,.187,0),...pt(1.086,.354,0),.267,.003,ivory,12);
   b.rod(...pt(1.086,-.197,0),...pt(1.086,-.329,0),.251,.013,jade,12);
   return b
}
function prop(){
   const b=new Batch();
   for(let i=0;i<5;i++){
      const at=(r,t,y)=>[r*cos(t+tau*i/5),y,r*sin(t+tau*i/5)];
      b.face(at(.171,-.106,-.014),at(.796,.239,-.034),at(.797,.47,.037),at(.169,.491,.019),i&1?sea:night);
      b.face(at(.739,.218,-.037),at(.8,.244,-.037),at(.8,.47,.041),at(.739,.45,.04),i%3?jade:coral)
   }
   return b
}
const capacity=11;
export function wardens(scene){
   const mount=new T.Group();
   scene.add(mount);mount.visible=false;
   let base,blades,sides,all;
   const place=new T.Object3D(),frame=new T.Object3D(),rotor=new T.Object3D();
   place.add(frame);frame.add(rotor);
   const mesh=(b,c=capacity)=>{
      const m=new T.InstancedMesh(b.mesh(flat,false).geometry,flat,c);
      m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mount.add(m);return m
   };
   const hide=()=>mount.visible=false;
   function draw(p,enabled,course,focus,t){
      if(!enabled){hide();return}
      const aim=focus?.target||focus;
      let list=course?course.posts:roosts,pick=[];
      if(aim?.goldBird)pick.push(aim);
      for(let q of list||[]){
         if(q===aim||abs(q.z-p.z)>176||abs(q.x-p.x)>176||abs(q.y-p.y)>129)continue;
         if(hypot(q.x-p.x,q.z-p.z)>178)continue;
         pick.push(q)
      }
      if(!pick.length){hide();return}
      if(!base){
         base=mesh(shell());blades=mesh(prop(),capacity*2);
         sides=[mesh(wing(-1)),mesh(wing(1))];all=[base,blades,...sides]
      }
      mount.visible=true;
      let n=min(capacity,pick.length);
      for(let i=0;i<n;i++){
         let q=pick[i],held=p.handTarget?.target===q;
         const beat=sin(t*2.573+q.i*1.745);
         place.position.set(q.x,q.y,q.z);place.rotation.y=-q.yaw+.133*sin(t*.84+q.i);
         place.rotation.x=held?-.093:beat*.034;
         place.rotation.z=held?-.052*p.bank:.038*sin(q.i+t*1.72);
         place.updateMatrix();base.setMatrixAt(i,place.matrix);
         for(let j=0;j<2;j++){
            let s=j*2-1,wave=sin(t*(held?11.4:4.03)+q.i*2.776+j*.156);
            frame.position.set(s*.9,1.63,.083);
            frame.rotation.z=s*(held?.143+.117*wave:.049+.183*wave+.024*beat);
            rotor.position.set(s*1.086,0,0);
            rotor.rotation.y=s*t*17.97;
            rotor.updateWorldMatrix(true,false);
            sides[j].setMatrixAt(i,frame.matrixWorld);blades.setMatrixAt(i*2+j,rotor.matrixWorld)
         }
      }
      for(const m of all){
          m.count=m===blades?2*n:n;m.instanceMatrix.needsUpdate=true
      }
   }
   return {draw,hide}
}

// The shoulder drive shares the wardens' rotor and folded vanes. Each
// half of the swallow tail pitches independently during deployment.
export function returnWing(outer,armor,glow){
   const body=new T.Group(),tail=new T.Group(),bulb=new Batch(),fork=new Batch(),rod=new Batch();
   const blades=prop().mesh(glow,false);
   blades.position.set(1.086,0,0);
   body.scale.setScalar(.628);
   const ring=(y,r,h,c)=>{
      for(let i=0;i<24;i++){
         const a=i*tau/24,d=(i+1)*tau/24;
         const pt=(t,v)=>[1.086+cos(t)*v,y,sin(t)*v];
         if(i%6!==5)bulb.face(pt(a,r),pt(d,r),pt(d,r+h),pt(a,r+h),i%3?c:ivory)
      }
   };
   ring(.203,.851,.071,jade);ring(-.187,.875,.065,sun);
   bulb.rod(1.086,.305,0,1.086,.4,0,.143,.012,jade,8);
   bulb.rod(2.216,.383,-.82,4.302,.971,-.117,.051,.014,sun,5);
   for(let j=0;j<3;j++){
      let a=[-.134+.19*j,.052,.096+.247*j],
        b=[.528+.12*j,.161,.719+.17*j],
        c=[1.056+.488*j,.39-.118*j,4.396-.634*j];
      leaf(fork,a,b,c,[ink,rich,night][j],[steel,gold,sea][j],[coral,ivory,foil][j],.109);
      let w=c.map((t,k)=>t*.64+b[k]*.36);
      rod.rod(...w,...c,.063,.012,j?sun:jade,6)
   }
   fork.rod(-.073,.117,.144,.617,.174,1.436,.153,.083,[gold,coral,ink,night]);
   tail.add(fork.mesh(armor),rod.mesh(glow,false));
   tail.position.set(-.37,-.11,.423);
   body.add(wing(1).mesh(armor),blades,bulb.mesh(glow,false),tail);
   outer.add(body);
   return (time,opening,reach,side)=>{
      const k=reach*opening;
      blades.rotation.y=time*(side<0?-1:1)*18.58;
      const beat=sin(time*4.724+side*.168);
      body.rotation.set(.089+.082*beat,-.111*(1-k),.144+.135*beat);
      tail.scale.z=.22+.78*k;
      tail.rotation.set(-.11+.104*cos(time*3.441),-.093+.089*beat+.154*(1-k),.043)
   }
}
