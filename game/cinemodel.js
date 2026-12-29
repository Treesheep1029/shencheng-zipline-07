// Camera department. Positive local z points to the tail of the vehicle.
// The stage strips are exactly 1.28 metres apart. The return socket travels
// with the sprung hull, not the film sprockets or the gimbal.
import * as T from 'three';
import {style} from './look';
import {Batch} from './scenery';
import {mat,cyl,halo,ellipse} from './atelier';
const {PI,sin,cos,min,max}=Math,tau=2*PI;
export const brass=0xffaf32,steel=0x4d6583,hull=0x20223e,ink=0x101322,
    gold=0xffdd56,cream=0xfff6ce,aqua=0x31f6e3,red=0xff403c,silver=0x9cb6d8,lemon=0xffee8a;
export const metal=style(new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x49465c,shininess:36}),'car');
function bevel(b,x,y,z,w,h,d,r,color,hi=color){
   w*=.5;d*=.5;
   let rim=[[-w+r,-d],[w-r,-d],[w,-d+r],[w,d-r],[w-r,d],[-w+r,d],[-w,d-r],[-w,-d+r]];
   const top=rim.map(([u,v])=>[u+x,y+h*.5,z+v]),bottom=rim.map(([u,v])=>[u+x,y-h*.5,z+v]);
   for(let i=0;i<8;i++){
      const q=(i+1)%8;
      b.face(top[i],top[q],bottom[q],bottom[i],i%2?hi:color);
      b.face(top[q],top[i],[x,y+h*.5,z],null,color);
      b.face(bottom[i],bottom[q],[x,y-h*.5,z],null,color)
   }
}
function cap(b,x,y,z,r,h,c,n=16,t=r){
   b.rod(x,y,z,x,y,z+h,r,t,c,n);
   const p=i=>[x+cos(i*tau/n)*t,y+sin(i*tau/n)*t,z+h];
   for(let i=0;i<n;i++)b.face(p(i),p(i+1),[x,y,z+h],null,Array.isArray(c)?c[i%c.length]:c)
}
export function spool(b,x=0,y=0,z=0,r=1,color=brass){
   for(let d of [-1,1]){
      const pts=(a,u,v)=>[x+cos(a)*u*r,y+sin(a)*u*r,z+v*r*d];
      cap(b,x,y,z,r*.895,.242*r*d,ink,32);
      cap(b,x,y,z+.239*r*d,r*.965,.07*r*d,color,32,r);
      halo(b,x,y,z+.311*r*d,r*.863,r*.038,cream,40,'z');
      for(let i=0;i<6;i++){
         let a=PI/3*i,[cx,cy]=pts(a,.558,.314);
         cap(b,cx,cy,z+r*.312*d,.226*r,.012*r*d,ink,11,.221*r);
         halo(b,cx,cy,z+r*.328*d,r*.218,.018*r,hull,14,'z')
      }
      cap(b,x,y,z+.312*r*d,r*.233,.074*r*d,silver,17,.195*r);
      cap(b,x,y,z+.387*r*d,r*.09,.018*r*d,ink,12)
   }
}
function capEar(b,e,x,y,z,dir,mask){
   const map=(u,v,w)=>[x+dir*u,y+v,z+w];
   const a=map(-.418,0,0),q=map(.325,.745,-.135),p=map(.417,-.133,0),k=map(.021,.128,-.44);
   b.face(a,q,p,null,ink);b.face(p,q,k,null,hull);b.face(k,q,a,null,steel);b.face(a,p,k,null,ink);
   b.rod(...q,...a,.046,.078,brass,5);b.rod(...q,...p,.047,.073,brass,5);
   e.face(map(-.211,.072,.021),map(.262,.552,-.069),map(.276,-.001,.017),null,mask);
   e.face(map(-.048,.117,.026),map(.207,.343,-.026),map(.189,.064,.019),null,cream)
}
// The folding ears, camera irises and spool axles are separate animated
// pieces. At speed the machine reads as a cat even in silhouette.
function catHead(mask,small){
   const root=new T.Group(),b=new Batch(),e=new Batch();
   let eye=new Batch(),pots=[];
   bevel(b,0,.026,-.07,2.327,1.172,1.365,.245,ink,steel);
   bevel(b,0,-.465,-.128,2.152,.286,1.657,.281,brass,cream);
   bevel(b,0,-.602,-.129,1.683,.138,1.367,.119,ink,hull);
   bevel(b,0,.544,-.199,2.264,.194,1.2,.223,hull,silver);
   for(let dir of [-1,1]){
       capEar(b,e,.815*dir,.572,.431,dir,mask);
       const x=dir*.532;
       cap(b,x,.048,.512,.484,.284,hull,22,.507);
       cap(b,x,.048,.784,.502,.107,brass,22,.482);
       cap(b,x,.048,.893,.446,.073,ink,22,.406);
       cap(b,x,.048,.958,.372,.028,steel,20,.326);
       cap(eye,x,0,.989,.306,.027,mask,24);
       const t=(i,r,z,y=.049)=>[x+cos(tau*i/21)*r,y+sin(tau*i/21)*r,z];
       for(let i=0;i<21;i++)if(i%3){
           b.face(t(i,.407,.978),t(i+1,.407,.978),t(i+.62,.456,.949),t(i-.38,.456,.949),i%2?cream:brass)
       }
       ellipse(eye,x,.016,1.017,.126,.259,.038,ink,12,6);
       ellipse(eye,x-.069,.136,1.056,.059,.058,.014,cream,8,6);
       cap(b,dir*1.064,.229,.635,.099,.04,red,12);
       for(let j=0;j<3;j++){
          let u=-.18-j*.139;
          b.rod(dir*.962,u,.712,dir*1.512,u+.087-j*.117,.914,.032,.014,cream,4)
       }
       if(!small){
          const part=new Batch();spool(part,0,0,0,.487,brass);
          const m=part.mesh(metal,false);m.position.set(dir*1.199,-.06,-.196);m.rotation.y=dir*PI*.5;
          pots.push(m);root.add(m)
       }
   }
   e.face([-.118,-.244,1.01],[.118,-.244,1.01],[0,-.391,1.053],null,red);
   for(let h of [-1,1])e.rod(0,-.375,1.036,h*.195,-.449,.935,.021,.012,cream,4);
   const eyes=eye.mesh(mat.lamp,false);eyes.position.y=.056;
   root.add(b.mesh(metal,false),e.mesh(mat.lamp,false),eyes);
   function look(t,beat=0){
      eyes.scale.y=max(.065,min(1,(1+sin(1.917*t))*29));
      for(let [i,p] of pots.entries())p.rotation.z=(i?1:-1)*t*(2.677+beat*2)
   }
   return {root,look}
}
function turbine(b,e,x,z,d,mask){
   const y=-.918;
   bevel(b,x,y+.214,z,.86,.456,2.397,.253,ink,steel);
   cyl(b,x,y-.19,z,.583,.492,hull,15,.373);
   cyl(e,x,y-.231,z,.091,.464,mask,15,.477);
   cyl(b,x,y-.427,z,.187,.527,steel,15,.441);
   cyl(e,x,y-.517,z,.086,.356,cream,15,.374);
   halo(e,x,y-.54,z,.443,.017,mask,24);
   b.box(x+.356*d,y+.251,z,.1,.384,.772,brass);
   for(let j=-1;j<=1;j++){
      b.box(x+.394*d,y+.271,z+j*.226,.095,.252,.091,ink);
      e.box(x+.406*d,y+.289,z+j*.226,.092,.103,.06,mask)
   }
}
function runner(mask,paint){
   const b=new Batch(),e=new Batch(),path=new Batch();
   bevel(b,0,-.925,0,3.013,1.316,8.233,.885,ink,hull);
   bevel(b,0,-.707,0,3.524,.568,8.863,.663,paint,steel);
   bevel(b,0,-.368,0,3.863,.472,9.104,.409,hull,silver);
   bevel(b,0,-.299,0,4.047,.11,9.215,.39,brass,cream);
   bevel(b,0,-.145,0,4.135,.192,9.265,.339,ink,steel);
   bevel(b,0,-.043,0,3.954,.081,9.012,.28,paint,steel);
   bevel(b,0,.025,-3.728,3.41,.146,1.321,.329,ink);
   bevel(b,0,.143,-3.712,2.775,.126,1.076,.3,brass);
   for(let dir of [-1,1]){
      const x=dir*1.68;
      for(let z of [-2.763,2.592])turbine(b,e,x,z,dir,mask);
      bevel(b,dir*1.93,-.123,0,.346,.398,2.526,.121,brass,cream);
      for(let z=-3.763;z<4.061;z+=.426){
         const side=dir*1.941;
         e.box(side,.031,z,.052,.014,.236,mask);
         b.box(dir*1.748,.012,z,.112,.029,.211,ink);
         b.box(dir*1.749,.028,z,.085,.006,.128,silver)
      }
      for(let z of [-2.483,2.854]){
         b.box(dir*1.919,.116,z,.149,.236,1.584,ink);
         e.box(dir*1.919,.246,z,.087,.028,1.474,mask)
      }
      for(let j=0;j<6;j++){
         let z=j*.893-2.83,u=dir*1.859;
         b.rod(u,-.671,z,u,-.247,z+.622,.071,.057,brass,5)
      }
      for(let j=0;j<2;j++){
         const u=dir*(1.353-.416*j);
         cap(b,u,-.952,4.045,.246,.358,steel,14,.223);
         cap(b,u,-.952,4.407,.178,.023,ink,14);
         cap(e,u,-.952,4.435,.097,.011,mask,14);
         halo(e,u,-.952,4.452,.157,.024,mask,20,'z')
      }
      for(let j=0;j<3;j++){
         let u=(1.475-j*.523)*dir;
         b.box(u,-.439,4.534,.46,.229,.213,hull);
         e.box(u,-.437,4.646,.406,.127,.025,j?red:cream)
      }
      b.rod(x,.142,-4.267,x,1.039,-4.228,.049,.071,brass,10);
      e.box(x,1.082,-4.228,.123,.167,.12,mask);
      for(let k=0;k<3;k++){
         let u=(1.448-k*.417)*dir;
         e.face([u,.009,4.139],[u-dir*.351,.009,4.139],[u-dir*.584,.009,4.481],[u-dir*.217,.009,4.481],k?cream:mask)
      }
      e.box(dir*1.679,-.326,4.483,.112,.366,.11,red)
   }
   bevel(b,0,-.887,4.172,1.096,.422,.522,.072,brass,cream);
   b.box(0,-.885,4.439,.821,.317,.09,ink);
   for(let j=0;j<4;j++)e.box((j-1.5)*.176,-.89,4.49,.081,.194,.022,j===3?red:lemon);
   for(let n=-1;n<=1;n++){
      const x=1.28*n;
      bevel(b,x,.012,.466,1.147,.027,6.691,.138,hull,steel);
      for(let k=-3;k<=4;k++){
         b.box(x,.034,k*.767,.971,.027,.636,ink);
         b.box(x,.048,k*.767,.864,.021,.562,paint);
         const z=k*.767+.033;
         for(let j of [-1,1])path.face([x,.074,z-.176],[x+.281*j,.074,z-.022],[x+.281*j,.074,z+.093],[x,.074,z-.059],mask)
      }
      for(let d of [-1,1])e.box(x+d*.569,.04,.433,.018,.016,6.453,mask)
   }
   const core=new T.Group(),lines=mat.lamp.clone();lines.transparent=true;lines.depthWrite=false;
   core.add(b.mesh(metal,false),e.mesh(mat.lamp,false),path.mesh(lines,false));
   return {core,lines}
}
export function carrier(alt=false){
   const root=new T.Group(),mask=alt?gold:aqua,paint=alt?0x904139:0x155574;
   const {core,lines}=runner(mask,paint),head=catHead(mask,false);
   core.add(head.root);
   head.root.position.set(0,1.064,-3.614);head.root.scale.setScalar(1.189);
   const legs=new Batch();
   for(let d of [-1,1]){
      legs.rod(d*.617,.157,-3.577,d*.375,.731,-3.441,.218,.194,steel,8);
      legs.rod(d*.957,.157,-3.274,d*.516,.647,-3.287,.057,.084,brass,8)
   }
   const under=new Batch();
   for(let d of [-1,1])for(let j of [-1,1]){
      const z=j<0?-2.763:2.592,x=d*1.68;
      under.rod(x,-1.389,z,x,-2.394,z,.228,.426,mask,13);
      under.rod(x,-1.414,z,x,-2.773,z,.356,.645,mask,14)
   }
   const glow=mat.lamp.clone();glow.transparent=true;glow.depthWrite=false;
   core.add(legs.mesh(metal,false),under.mesh(glow,false));
   root.add(core);root.visible=false;
   function draw(t,o,mood,roll=0){
      root.visible=!!o;if(!o)return;
      root.position.set(o.x,o.y-.074,o.z);root.rotation.y=-o.a;
      core.rotation.z=roll;core.position.y=0;
      const beat=(sin(t*7.515)+1)*.5;
      glow.opacity=.122+beat*.094;lines.opacity=.137+beat*.219;
      head.root.position.y=1.081+.078*sin(5.674*t+.926);
      head.root.rotation.y=mood*.232+.087*sin(t*1.567);
      head.root.rotation.z=.026*sin(t*6)-.146*mood;head.root.rotation.x=.164+.036*cos(t*6.33);
      head.look(t,beat)
   }
   return {root,draw,head}
}
export function newsDrone(mask=gold){
   const cat=catHead(mask,true);
   const b=new Batch(),e=new Batch(),spin=new Batch();
   for(let d of [-1,1]){
      for(let k of [-1,1]){
         const u=1.76*d,z=.846*k;
         b.rod(.795*d,0,.224*k,u,.251,z,.116,.083,brass,6);
         cyl(b,u,.15,z,.266,.201,hull,12,.166);
         cyl(e,u,.412,z,.073,.175,mask,12);
      }
   }
   for(let i=0;i<6;i++){
      const p=(r,v)=>[cos(tau*i/6)*r-sin(tau*i/6)*v,0,sin(tau*i/6)*r+cos(tau*i/6)*v];
      spin.face(p(.089,-.058),p(.744,-.157),p(.777,.022),p(.153,.094),i%2?brass:hull)
   }
   halo(spin,0,0,0,.755,.014,mask,27);
   const root=cat.root,seed=spin.mesh(metal,false),motors=[];
   for(let d of [-1,1])for(let k of [-1,1]){
      const prop=seed.clone();prop.position.set(d*1.76,.524,.846*k);
      motors.push(prop);root.add(prop)
   }
   root.add(b.mesh(metal,false),e.mesh(mat.lamp,false));
   return {root,draw(t){cat.look(t);for(let [i,m] of motors.entries())m.rotation.y=(i%2?1:-1)*t*52.37}}
}
