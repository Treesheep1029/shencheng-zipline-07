import * as T from 'three';
import {halo,cyl,ellipse,TAU} from './atelier';
import {Batch} from './scenery';

const {sin,cos,max,min,abs,hypot,sqrt}=Math;
const ink=0x0c1435,brass=0xe88a29,gold=0xffca49,cream=0xfff4b4,cinnabar=0xf03b23,clay=0x811e41;
const blue=0x1e3da2,teal=0x00b98e,sea=0x2affd7;
const palettes=[
  [0x182e5d,0x215ba1,0x0274ae,0x00baab,0x4af8cf,0x1763b4,0x8effd5],
  [0x153078,0x017b84,0x00bbb1,0x23e69a,0xffcd51,0x057984,0x66ffe3],
  [0x6c163e,0xc22348,0xf24323,0xff851f,0xffcb59,0xd82667,0xfff274],
  [0x14405c,0x88c958,0xffc238,0xff9828,0xffe095,0xfd4939,0xfff988]
];
// The shaft arches up from the shoulder, and each vane twists off its edge.
// Vary the notches, sweep and width along the full length of the feather.
function plume(b,g,tip,z0,palette,short=false){
   const [x,y,z,w,lean=1]=tip;
   const [shadow,mid,low,top,band,end,hot]=palettes[palette];
   const L=hypot(x,z),right=-z/L,along=x/L;
   let n=short?13:21;
   const p=(u,v=0,rise=0,barb=0)=>{
      let t=max(.001,min(.999,u));
      let f=sin(3.1416*t),width=w*sqrt(max(.0001,f))*(.54+.596*t);
      let off=v*width+f*(short?.028:.129)*lean;
      // An off-centre spine, and overlapping, slightly raised leading edges.
      let sh=u+abs(v)*(.143*(1-t)*f+barb);
      return [sh*x+off*right,z0+y*sh-.109*f-.161*v*width-.033*abs(v)*f+rise,z*sh+off*along]
   };
   for(let j=0;j<n;j++){
      const u=j/n,v=(j+1)/n;
      let fill=u<.11?shadow:u<.27?mid:u<.518?low:u<.691?top:u<.821?band:u<.89?shadow:end;
      for(let a of [1,-1]){
         const notch=u<.312||j%6===1?1:j%4===0?.633:.913;
         const strip=u>.56&&j%4===3&&u<.801?.836:.925;
         let f=a*(a>0?1:.941),vane=f*notch;
         let shade=j%4===0&&u<.536?mid:fill;
         let g0=p(u,.022*a),g1=p(v,.022*a);
         let t1=p(u,vane*strip),t2=p(v,f*.887,.0,.005);
         b.face(g0,g1,t2,t1,shade);
         b.face(t2,t1,p(u,vane),p(v,f,0,.004),u>.69?shadow:ink);
         if(j>4&&j%2===1){
            let tip=short?.74:.836;
            g.face(p(u,.084*f,.007),p(u+.012,.064*f,.007),p(v-.036,f*tip,.004),null,u>.57?cream:hot)
         }
      }
      let width=.012*(1-u)+.004;
      b.rod(...p(u,0,.008),...p(v,0,.008),width,width*.84,j<5?brass:cream,4);
      if(j===n-4||j===n-2){
         for(let s of [-1,1]){
            g.face(p(u,0,.016),p(u,.086*s,.018),p(v,.815*s,.008),p(v-.024,.667*s,.006),hot)
         }
      }
   }
   if(!short){
      const mark=(a,r,h)=>p(.704+r*.076*cos(a),r*.51*sin(a),h);
      for(let j=0;j<12;j++){
         let f=j*TAU/12,t=(j+1)*TAU/12;
         b.face(mark(f,1,.012),mark(t,1,.012),mark(t,.661,.026),mark(f,.661,.026),gold);
         b.face(mark(f,.669,.028),mark(t,.669,.028),p(.704,0,.076),null,ink);
         g.face(mark(f,.414,.064),mark(t,.414,.064),p(.704,0,.079),null,hot)
      }
   }
}
function medallion(armor,glow){
   const b=new Batch(),g=new Batch(),frame=new T.Group();
   const point=(a,r,y,circle=true)=>{
      let x=cos(a),z=sin(a);
      if(!circle)r/=max(abs(x),abs(z));
      return [r*x,y,r*z]
   };
   for(let i=0;i<40;i++){
      let u=i*TAU/40,v=(i+1)*TAU/40;
      for(let h of [-.057,.057]){
         b.face(point(u,.113,h,false),point(u,.351,h),point(v,.351,h),point(v,.113,h,false),gold);
         b.face(point(u,.119,h*1.03,false),point(u,.287,h*1.03),point(v,.287,h*1.03),point(v,.119,h*1.03,false),brass);
         if(i%5<2)g.face(point(u,.211,h*1.11),point(u,.263,h*1.13),point(v,.263,h*1.13),point(v,.211,h*1.11),cream)
      }
      b.face(point(u,.351,.057),point(v,.351,.057),point(v,.351,-.057),point(u,.351,-.057),i%4===0?brass:0xd46222);
      b.face(point(u,.113,.057,false),point(v,.113,.057,false),point(v,.113,-.057,false),point(u,.113,-.057,false),clay)
   }
   halo(g,0,.062,0,.318,.008,cream,32);
   halo(g,0,-.062,0,.318,.008,cream,32);
   frame.add(b.mesh(armor),g.mesh(glow,false));
   return frame
}
function knot(base,b,g){
   cyl(b,0,.214,0,.079,.336,blue,12,.315);
   cyl(b,0,.278,0,.065,.281,clay,14);
   halo(g,0,.347,0,.228,.026,sea,20);
   for(let j=0;j<12;j++){
      let a=j*TAU/12;
      let pt=(r,h,u=0)=>[r*cos(a+u),h,r*sin(a+u)];
      b.face(pt(.226,.34),pt(.378,.287,-.075),pt(.51,.316),pt(.357,.32,.122),j%2?gold:teal);
      if(j%3===1){
         b.rod(...pt(.311,.308),...pt(.353,.51),.023,.026,cinnabar,6);
         ellipse(g,...pt(.36,.539),.048,.061,.048,gold,7,5)
      }
   }
   base.position.set(0,.504,0)
}
export function magpie(outer,armor,glow){
   const holder=new T.Group(),mount=medallion(armor,glow),rack=new Batch(),rivet=new Batch();
   outer.add(holder);
   // The plumage fans out before the coin reaches its full spin.
   const tips=[[2.479,1.145,-.628,.283,-.53],[2.676,1.098,.056,.325,-.211],
      [2.41,.947,.721,.389],[2.211,.756,1.367,.376],[1.65,.455,1.932,.461],
      [.843,.314,2.172,.401],[.066,.119,2.328,.373],[-.612,.071,2.095,.361]];
   const rows=[[0,1],[2,3,4],[5,6,7]];
   let layers=[];
   for(let ids of rows){
      let root=new T.Group(),b=new Batch(),g=new Batch();
      for(let j of ids){
         const u=tips[j],angle=j/7;
         let offset=.11-.142*angle;
         plume(b,g,u,offset,[0,1,0,1,2,3,2,1][j]);
         plume(b,g,[u[0]*.654,u[1]*.619+.081,u[2]*.627-.133,u[3]*.978,.408],offset+.077,[2,3,2,1,0,1,0,2][j],true)
      }
      root.add(b.mesh(armor),g.mesh(glow,false));holder.add(root);layers.push(root)
   }
   knot(mount,rack,rivet);holder.add(mount,rack.mesh(armor),rivet.mesh(glow,false));
   return (time,opening,reach,side)=>{
      const power=opening*reach;
      holder.rotation.set(.13+.045*sin(time*3.774+side*.092),-.027,.066+.075*sin(time*3.105),'YXZ');
      mount.rotation.y=-time*2.322*side;
      mount.rotation.z=.134+.09*cos(time*4);
      for(let i=0;i<layers.length;i++){
         const arm=layers[i],phase=time*3.76-.434*i+side*.138;
         arm.rotation.set(.051*sin(phase),-.19*(2-i)*(1-power)+.036*sin(phase+.616),
            .152*sin(phase-1.061)*(1-.183*i)+.377*(1-power),'YXZ');
         arm.scale.z=.122+.878*power
      }
   }
}
