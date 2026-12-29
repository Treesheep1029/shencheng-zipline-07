// A pocket of warm tungsten light above the river. The view through the
// brass window is live, so fog, aircraft and neon belong to the same city.
import * as T from 'three';
import {Batch,flat,random} from './scenery';
import {person} from './people';
import {borrowCity} from './tracking';
import {camera} from './packs';
import {actorMaterial,threads} from './wardrobe';
import {tailor} from './tailor';
import {themes} from './flightwear';
const {PI,sin,cos,max,min,tan,exp}=Math,tau=PI*2;
const nav=0x182b37,lagoon=0x146365,leaf=0x0e4647,dim=0x172d38,velvet=0x512b31,gold=0xe2a354,brass=0xa56a34,
 ivory=0xffedd0,bronze=0x714735,ruby=0x993530,jade=0x418783,oak=0x7f4930,vanilla=0xffda9e;
function interiorLighting(g){
   // The window grid projects a broad oblique stripe down the parquet.
   // Keep the smallest threads stable at distance by fading the grain.
   const m=flat.clone();
   m.onBeforeCompile=shader=>{
     let decl='varying vec3 vLocal; varying vec3 vN;\n';
     shader.uniforms.nightHour=g.U.fNight;
     shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLocal=position; vN=normal;');
     shader.fragmentShader='uniform float nightHour;\n'+decl+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 N=normalize(vN),P=vLocal;
       float u=dot(N,normalize(vec3(-.41,1.,.72)));
       float lit=.69+.197*abs(u)+.19*max(0.,u);
       float light=exp(-1.35*pow(abs(P.x-1.67),2.)-.79*pow(abs(P.y-2.5),2.))+
                   exp(-1.35*pow(abs(P.x+1.67),2.)-.79*pow(abs(P.y-2.5),2.));
       vec3 c=diffuseColor.rgb;
       c*=mix(vec3(1.03,.992,.904),vec3(.733,.736,.927),nightHour)*lit;
       c+=light*(.16+.112*nightHour)*vec3(1.,.53,.18)*(c+.14);
       if(P.y<.005){
           float x=P.x-.55*(P.z+1.55);
           float slice=smoothstep(.0,.07,1.76-abs(x))*(1.-smoothstep(2.8,3.66,P.z));
           float shade=smoothstep(.012,.046,abs(abs(x)-1.29));
           shade*=smoothstep(.044,.104,abs(P.z+.683));
           vec3 shine=mix(vec3(.82,.472,.224),vec3(.154,.316,.517),nightHour);
           c+=shine*slice*shade*(c+.04)*.691;
           c*=.799+.201*smoothstep(.04,.594,length(P.xz));
           c*=.73+.27*smoothstep(.0,.3,abs(P.z+2.13));
           c+=.008*sin(181.*P.x+1.57*sin(P.z*6.105));
       }
       outgoingLight=c;
       #include <opaque_fragment>
     `)
   };
   m.customProgramCacheKey=()=> 'sewing-room-v1';return m
}
function room(g){
   let root=new T.Group(),solid=new Batch(),light=new Batch(),r=random(63895);
   const box=solid.box.bind(solid),rod=solid.rod.bind(solid),quad=solid.face.bind(solid),hot=light.box.bind(light);
   const segment=(p,q,w,c,b=solid,n=7)=>b.rod(...p,...q,w,w,c,n);
   function disk(x,y,z,a,c,n=44,b=solid){
      let p=i=>[x+a*cos(i*tau/n),y,z+a*sin(i*tau/n)];
      for(let i=0;i<n;i++)b.face([x,y,z],p(i+1),p(i),null,c)
   }
   const circle=(x,y,z,a,w,c,n=46,b=solid)=>{
      let p=(i,d)=>[x+d*cos(i*tau/n),y,z+d*sin(i*tau/n)];
      for(let i=0;i<n;i++)b.face(p(i,a),p(i+1,a),p(i+1,a-w),p(i,a-w),c)
   };
   const stand=(x,y,z,w,h,color,n=16)=>{
      rod(x,y,z,x,y+h,z,w,w,color,n);disk(x,y+h,z,w,color,n)
   };
   for(let j=0;j<48;j++){
      let x=-6.67+j*.28;
      for(let i=0;i<4;i++){
         let z=-3.507+i*2.207+(j%2)*1.107;
         box(x,-.193,z,.279,.071,2.203,[0x66332d,0x673931,0x844735,0x773a2e,0x713933][Math.floor(r()*5)])
      }
   }
   for(let i of [-1,1]){
      const x=i*3.853;
      box(x,1.775,-2.295,4.113,4.51,.29,leaf);
      box(x,.456,-2.083,4.17,1.29,.199,oak);
      for(let j=0;j<21;j++){
         let a=i*(1.763+j*.206);
         box(a,2.5,-2.128,.014,2.896,.047,lagoon);
         box(a,.407,-1.978,.013,1.17,.042,bronze);
         if(j%2===1)for(let k=0;k<4;k++){
            let h=1.333+k*.707;
            for(let s of [-1,1])segment([a,h-.087,-2.106],[a+s*.083,h,-2.107],.005,brass);
            for(let s of [-1,1])segment([a,h+.086,-2.106],[a+s*.083,h,-2.107],.005,brass)
         }
      }
      for(let [h,k] of [[.038,bronze],[.165,brass],[.93,velvet],[.99,brass],[1.016,gold],[1.086,oak],[3.08,oak],[3.127,gold],[3.212,brass]])box(x,h,-2.037,4.184,.047,.205,k)
   }
   box(0,3.964,-2.298,12,1.02,.321,leaf);
   box(0,3.719,.58,12,.23,5.628,nav);
   // Tall arched casement above a panelled bookcase. Most of the opening is
   // left clear, so that heads and hats can be seen against the sunset.
   const curve=(q,d=1.794,z=-2.056)=>[d*cos(q),1.693+d*sin(q),z];
   for(let j=0;j<72;j++){
      let a=PI*j/72,t=PI*(j+1)/72,v=curve(a),w=curve(t);
      quad(v,w,[w[0],3.582,-2.056],[v[0],3.582,-2.056],leaf);
      for(let [rad,size,col] of [[1.788,.095,bronze],[1.695,.023,gold],[1.596,.006,brass],[1.901,.016,gold]]){
          segment(curve(a,rad,-2.012),curve(t,rad,-2.012),size,col)
      }
   }
   for(let s of [-1,1]){
      box(1.78*s,1.024,-2.009,.182,1.383,.194,velvet);
      box(1.701*s,1.019,-1.926,.037,1.461,.053,gold);
      for(let [v,w,y] of [[1.221,.048,2.845],[1.318,.013,2.779],[1.584,.02,2.283]]){
         box(s*v,(y+.421)/2,-2.168,w,y-.421,.048,bronze);
         box(s*v-.008,y/2+.212,-2.138,w*.4,y-.453,.013,gold)
      }
      let a=1.451*s;
      for(let j=0;j<5;j++){
         let h=.616+j*.433;
         for(let q of [-1,1]){
            segment([a,h,-2.175],[a+q*.127,h+.202,-2.172],.009,brass);
            segment([a+q*.127,h+.202,-2.172],[a,h+.428,-2.172],.009,brass)
         }
      }
   }
   box(0,.127,-2.134,3.604,.659,.212,bronze);
   for(let [h,w,k] of [[.023,.058,brass],[.369,.015,brass],[.442,.079,oak],[.506,.021,gold],[2.651,.062,velvet],[2.736,.019,gold]])
      box(0,h,-2.127,3.729,w,h<1?.411:.092,k);
   for(let i=-7;i<=7;i++)box(i*.238,.189,-2.011,.018,.274,.048,brass);
   for(let i=-5;i<=5;i++){
      let a=PI/2+i*.159;
      segment(curve(a,1.681,-2.158),[cos(a)*.812,2.765,-2.158],.019,bronze)
   }
   // Brass inlay and a weave of gold compass points on the fitting dais.
   rod(0,-.154,0,0,-.024,0,1.06,1.043,[velvet,oak,velvet],60);
   for(let y of [-.137,-.036])rod(0,y,0,0,y+.021,0,1.065,1.065,gold,60);
   disk(0,-.021,0,1.057,bronze,60);
   rod(0,-.023,0,0,-.007,0,.992,.984,ruby,64);
   disk(0,-.006,0,.984,0x314b54,76);
   for(let [rad,v,c] of [[.982,.018,gold],[.943,.078,nav],[.852,.006,brass],[.803,.006,brass],[.631,.006,gold],[.59,.02,nav]])
       circle(0,-.0058,0,rad,v,c,72);
   for(let j=0;j<62;j++){
      let angle=j*tau/62,p=(x,y=0)=>[x*sin(angle)+y*cos(angle),-.0049,x*cos(angle)-y*sin(angle)];
      quad(p(.881,-.006),p(.881,.006),p(j%2?.905:.931,.004),p(j%2?.905:.931,-.004),gold)
   }
   for(let j=0;j<24;j++){
      let a=j*tau/24,p=(x,y=0)=>[x*sin(a)+y*cos(a),-.004,x*cos(a)-y*sin(a)];
      quad(p(.439),p(.687,-.039),p(.784),p(.687,.039),j%2?lagoon:brass)
   }
   // Hanging lanterns, a lacquered rail and a rack of sample garments.
   for(let s of [-1,1]){
      let x=1.683*s,y=2.487,z=-1.059;
      rod(x,3.662,z,x,y+.19,z,.016,.016,brass);
      rod(x,y+.33,z,x,y+.219,z,.067,.121,bronze,14);
      rod(x,y+.23,z,x,y+.19,z,.171,.196,gold,18);
      light.rod(x,y+.19,z,x,y-.181,z,.18,.128,[0xffeda9,0xffd17e,0xffe1ac],18);
      for(let j=0;j<9;j++){
         let c=cos(j*tau/9),d=sin(j*tau/9);
         rod(x+c*.185,y+.197,z+d*.185,x+c*.129,y-.182,z+d*.129,.008,.008,brass)
      }
      rod(x,y-.182,z,x,y-.219,z,.134,.149,brass,18);
      stand(x,y-.228,z,.144,.016,brass,18);
      stand(x,y-.249,z,.097,.02,vanilla,15)
   }
   for(let i=0;i<2;i++){
      let x=-1.296-i*1.536;
      stand(x,-.156,-1.221,.126,.126,bronze);
      stand(x,-.03,-1.221,.028,2.12,gold,10);
      stand(x,2.069,-1.221,.056,.071,brass)
   }
   rod(-2.881,2.022,-1.221,-1.24,2.022,-1.221,.032,.032,gold,12);
   for(let j=0;j<7;j++){
      let x=-1.428-j*.193,y=1.909+(j%2)*.017,z=-1.221;
      let col=[0xb34b36,0xf8c965,0xdfd5a1,0x60b4ac,0x2e7081,0x804254,0x884c3b][j];
      let p=(u,h,d)=>[x+u+.077*d,y-h,z+d];
      let t=(v,w,r,c)=>segment(p(...v),p(...w),r,c);
      t([0,-.003,0],[0,-.114,0],.009,brass);t([0,-.114,0],[.031,-.159,-.003],.008,gold);
      t([.031,-.159,-.003],[.051,-.148,.001],.009,gold);
      for(let s of [-1,1]){
         t([0,0,0],[0,.119,.311*s],.027,oak);
         let l=1.191+.324*sin(j*2+.5);
         rod(...p(0,.037,.061*s),...p(0,.174,.283*s),.085,.095,col,11);
         rod(...p(0,.161,.277*s),...p(.022,.854,.362*s),.093,.082,col,11);
         rod(...p(.022,.78,.352*s),...p(.023,.828,.36*s),.087,.091,nav,11);
         rod(...p(.024,.792,.354*s),...p(.026,.803,.36*s),.093,.093,gold,11);
         rod(...p(0,.133,.106*s),...p(.003,l,.156*s),.182,.231,col,12);
         rod(...p(.003,l-.032,.156*s),...p(.003,l,.156*s),.233,.234,nav,12)
      }
   }
   // A low rack of folded bolts and drawers. Rolled edges catch the light.
   for(let i of [1.722,3.84])box(i,1.007,-1.613,.103,2.341,.649,bronze);
   for(let i=0;i<6;i++){
      let y=.068+i*.412;
      box(2.774,y,-1.62,2.213,.063,.706,oak);
      box(2.774,y,-1.273,2.211,.023,.027,gold);
      if(i<2)for(let j=0;j<4;j++){
         let x=1.993+j*.511;
         box(x,y+.195,-1.585,.495,.356,.631,velvet);
         box(x,y+.195,-1.251,.453,.312,.04,oak);
         box(x,y+.206,-1.217,.133,.059,.03,gold);
         box(x,y+.206,-1.2,.112,.042,.021,ivory)
      }else if(i<5)for(let j=0;j<5;j++){
         for(let k=0;k<3;k++){
            let x=1.996+j*.403,z=-1.348+.061*r();
            let c=[0xe07663,0x484270,0x2c7970,0xffc588,0x652e49,0xf3dfb0][Math.floor(r()*6)];
            box(x,y+.105+k*.098,z-.133,.371,.09,.297,c);
            rod(x-.161,y+.11+k*.098,z,x+.161,y+.11+k*.098,z,.043,.043,c,10);
            box(x-.069,y+.11+k*.098,z+.043,.04,.112,.017,ivory)
         }
      }
   }
   // A pot of magnolias at the window. Stylised creased petals.
   function flowers(x,y,z,radius,count){
      const v=.261*radius;
      rod(x,y,z,x,y+v,z,.098*radius,.136*radius,[leaf,lagoon,jade],13);
      disk(x,y+v,z,.132*radius,dim,13);
      rod(x,y+v-.023,z,x,y+v,z,.141*radius,.143*radius,brass,13);
      for(let i=0;i<count;i++){
         let a=tau*i/count,l=(.311+.206*r())*radius;
         const p=(t,dx,dy,dz=0)=>[x+l*t*cos(a)+radius*dx,y+v+(.227+t*.469)*radius+dy*radius,z+radius*(dz+.175*t*sin(a))];
         const q=.34+.57*r();
         segment([x,y+v,z],p(q,0,0),.0076*radius,leaf);
         for(let s of [-1,1])quad(p(q,0,-.023),p(q,.037*s,.057,.046),p(q,.134*s,.14),p(q,.096*s,.019),s<0?lagoon:leaf);
         let c=[ivory,vanilla,0xfca889][i%3];
         for(let j=0;j<7;j++){
             let t=j*tau/7;
             let u=(d,h,l=0)=>p(q,d*cos(t)+l*sin(t),h,d*sin(t)-l*cos(t));
             quad(u(0,0),u(.074,.029,.045),u(.112,.105),u(.057,.064,-.049),c)
         }
      }
   }
   flowers(1.703,-.152,-.62,1.32,12);flowers(-1.069,.509,-2.039,.61,7);
   for(let i=0;i<7;i++){
      let x=1.926+i*.268,y=2.165,h=.163+r()*.154;
      stand(x,y,-1.614,.085,.026,oak);
      stand(x,y+.024,-1.614,.07,h,[velvet,ruby,gold,jade,nav,ivory,lagoon][i],20);
      stand(x,y+h+.02,-1.614,.082,.023,oak)
   }
   hot(-2.548,2.301,-2.122,.313,.04,.025,vanilla);
   root.add(solid.mesh(interiorLighting(g),false),light.mesh(flat,false));
   return root
}


export const lights=['金色时分','晴日','华灯','江风','摄影棚'];
export const looks=['全身','半身','近景','鞋履'];
export const poses=['站姿','问好','挂索','跑步','抱臂','电台','留影'];
const shop=new WeakMap();
export function lensKit(actor){
   const b=tailor(threads);
   b.bone(-1,0,0,0);camera(b,true);
   const {geo}=b.finish();
   geo.translate(0,-1.217,-.235);
   geo.deleteAttribute('skinIndex');geo.deleteAttribute('skinWeight');
   const obj=new T.Mesh(geo,actorMaterial(0));
   obj.rotation.y=PI;obj.position.set(.009,.356,-.287);obj.scale.setScalar(.756);
   const j=actor.userData.joints;
   j.bones[j.spine].add(obj);obj.visible=false;
   return obj
}
function props(g){
   const root=new T.Group(),actor=person(0),atelier=room(g);
   const set=new T.Group(),ground=new Batch();
   for(let j=0;j<46;j++){
       const v=j/46,d=(j+1)/46;
       const q=u=>[-15,2.95-3.1*cos(u*PI*.633),-1-3.1*sin(u*PI*.633)];
       let l=q(v),k=q(d);
       let a=l.slice(),b=k.slice();a[0]=b[0]=15;
       ground.face(l,a,b,k,new T.Color(0xffc9ab).lerp(new T.Color(0x74365a),v))
   }
   ground.box(0,-.179,2,36,.051,6,0xffc9ab);
   set.add(ground.mesh(flat,false));
   const actors=[actor,person(0,1)],film=lensKit(actor);
   const rig=new T.Group();rig.add(...actors);root.add(atelier,rig,set);
   root.rotation.y=1.054;
   root.position.set(16.4,37.411,457.45);g.scene.add(root);
   let bundle={root,actors,atelier,set,rig,film};
   shop.set(g,bundle);return bundle
}
export function boutique(g){
   let {actors,atelier,root,set,film}=shop.get(g)||props(g),stop=borrowCity(g),cam=g.cam;
   root.visible=true;
   let {book:{save}}=g,still=save.settings.soften;
   let role=save.lead,code,angle=-.21,lift=0,fy=2.3,bias=1,inst=true,depth=1,look=0,age=0;
   const center=new T.Vector3(),shift=new T.Vector3(),q=new T.Quaternion(),euler=new T.Euler(),tmp=new T.Vector3();
   let clothes=save.wardrobe.worn;
   let before=g.U.fBlink.value;
   function wear(i,worn){
      role=i;clothes=worn;code=worn[i];
      for(let j=0;j<2;j++){
         const u=actors[j].userData;
         u.become(j,worn[j]);
         if(u.paintId!==save.theme){u.paint(themes[save.theme]);u.paintId=save.theme}
      }
   }
   function light(i){
      atelier.visible=i<3;set.visible=i===4;
      g.weather.quick([17.921,12.638,21.31,18.425,15.21][i],0);g.weather.live=false;
      g.weather.damp=i===2?.59:0;
      root.position.y=i===3?30.072:37.411;
      root.rotation.y=i===3?1.25:1.054;
      look=i
   }
   function frame(dt,opt,capture=false){
      let {turn,pitch,area,pose,lens,zoom,paired}=opt;
      age+=dt;
      const t=9.39+(still&&pose!==3?0:age);
      let blend=still||inst||capture?1:1-exp(-dt*12.6);
      const target=(q,v)=>q+(v-q)*blend;
      angle=target(angle,turn);
      lift=target(lift,pitch);
      let a1=code.hat===6?.239:code.hat===9||code.hat===10?.064:code.hat?.037:0;
      if(paired)a1=max(...clothes.map(c=>c.hat===6?.23:c.hat?.062:0));
      let action=pose===2||pose===3,body=paired?.989:role?.951:1;
      let height=[1+a1*.427,1.37+a1*.19,1.673+a1*.26,.357][lens];
      if(pose===2)height+=.146;
      if(pose===3)height+=.057;
      let span=[2.249+a1,1.127+a1,.727+a1,.973][lens]*body;
      if(lens===0&&action)span*=1.225;
      if(paired&&lens===1)span+=.081;
      const {x,y,w,h}=area;
      const limit=paired?(action?.944:[1.042,.642,.503,.599][lens]):lens===0?(action?1.31:1.87):1;
      const scale=max(.1,min(h,w*cam.aspect*limit));
      depth=target(depth,[35.8,29.7,25.4,33.2][lens]);
      fy=target(fy,span*zoom/scale);bias=target(bias,height*body);
      inst=false;
      const distance=fy/(2*tan(depth*PI/360));
      const yaw=root.rotation.y;
      const elevation=max(lift,-Math.asin(min(1,max(0,bias-.163)/distance)));
      q.setFromEuler(euler.set(-elevation,yaw,0,'YXZ'));
      cam.fov=depth;
      shift.set(0,0,distance).applyQuaternion(q);
      center.copy(root.position);center.y+=bias;
      cam.position.copy(center).add(shift);cam.quaternion.copy(q);
      cam.updateProjectionMatrix();
      // Optical shift rather than moving the camera below the floor on tall phones.
      cam.projectionMatrix.elements[8]=1-2*x;
      cam.projectionMatrix.elements[9]=2*y-1;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      film.visible=pose===6;
      for(let j=0;j<2;j++){
         const actor=actors[j],u=actor.userData;
         actor.visible=paired||j===role;
         if(!actor.visible)continue;
         let side=j?1:-1;
         const gap=pose===6?.402:action?.631:.497;
         actor.position.set(paired?gap*side:0,look===4?-.142:0,paired?side*.038:0);
         actor.rotation.set(0,PI+angle+(pose===6?(j?-2.482:.31):paired?-.23*side:0),0);
         u.bag(!(j===0&&pose===6&&clothes[j].bag===2),j&&pose===6&&clothes[j].bag===6?-.397:0);
         if(pose===2){
            u.fly(17,5,-14,true,t);
            u.grip(1,1);u.grip(0,.43);
            actor.position.y+=.116+.031*sin(t*3.57)
         }else if(pose===3)u.walk(6.412*dt,6.412,t);
         else u.pose(['stand','salute','','','fold','call',j?'overShoulder':'photographer'][pose],t+.354*j);
      }
      if(capture||lens===2)g.U.fBlink.value=0;else g.U.fBlink.value=-1;
      tmp.copy(root.position);g.playback(t,tmp)
   }
   function hide(){
      root.visible=false;stop();g.U.fBlink.value=before
   }
   return {frame,wear,light,hide,get actor(){return actors[role]}}
}

