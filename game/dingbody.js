import * as T from 'three';
import {Batch} from './scenery';
import {ellipse,cyl,halo} from './atelier';
import {Placards} from './dingpaint';
import {shell,lacquer,lamps,pane,rods,loop,glass,pad,wheels,anchor} from './dingkit';
const {PI,cos,sin,abs,sqrt,max,min}=Math;
const {coal,tyre,iron,milk,bone,gilt,trim,case:green,rim,chrome,glass:blue,sand,oak}=shell;
const doorways=[-3.856,1.437],span=1.183;
const side=1.218,half=5.057,rad=.462,flat=half-rad,part=side-rad;
const axle=2.693;
function caps(b,g,posts,tail,vane,face){
 const s=face;
 // The projecting brow is rounded in both elevation and plan. The tinted
 // corner lights go all the way around the cab to the narrow steel posts.
 const point=(j,y,inset=0)=>{
    let k=(j-7)/7;
    if(k<0){let a=-k*PI/2;return [-part-(rad-inset)*sin(a),y,s*(flat+(rad-inset)*cos(a))]}
    if(k>0){let a=k*PI/2;return [part+(rad-inset)*sin(a),y,s*(flat+(rad-inset)*cos(a))]}
    return [0,y,s*(half-inset)]
 };
 function band(y0,y1,c,offset=0,end=offset,k=b){
    for(let n=0;n<=14;n++){
       const i=n<7?n:n-1;
       const p=(j,y,d)=>j===7?[(n<7?-part:part),y,s*(half-d)]:point(j,y,d);
       if(n===7)k.face([-part,y0,s*(half-offset)],[part,y0,s*(half-offset)],[part,y1,s*(half-end)],[-part,y1,s*(half-end)],c);
       else k.face(p(i,y0,offset),p(i+1,y0,offset),p(i+1,y1,end),p(i,y1,end),c)
    }
 }
 band(.264,.43,bone,.101,-.018);band(.43,1.348,green,-.018,0);
 band(.299,.347,trim,-.062,-.058);band(.386,.433,chrome,-.053,-.046);
 band(1.334,1.377,gilt,-.021,-.023);band(1.377,1.46,milk,-.023,.004);
 band(1.46,1.497,iron,-.012);
 band(1.496,2.617,blue,.016,.064,vane);
 band(2.617,2.674,iron,.044,.037);
 band(2.669,2.941,milk,.035,.053);
 band(2.935,3.133,milk,.053,.14);band(3.13,3.235,bone,.14,.327);
 band(2.687,2.734,trim,-.023,-.005);band(3.191,3.24,bone,.271,.368);
 for(let j of [0,4,7,10,14]){
    let p=point(j,1.443,-.018),q=point(j,2.65,.035);
    rods(b,p,q,j===7?.046:.039,j===7?rim:milk,7)
 }
 for(let k of [-1,1]){
    b.box(k*.813,2.661,s*4.887,.062,.112,.125,rim);
    b.box(k*1.196,2.064,s*flat,.072,1.277,.099,bone);
    let x=k*.769,y=.848;
    if(s<0){
       // Twin amber lenses, polished bezel and a thin orange indicator.
       ellipse(b,x,y,-5.069,.244,.239,.154,green,18,8);
       for(let [d,h,c] of [[5.188,.231,chrome],[5.213,.203,rim],[5.24,.187,trim]]){
          halo(b,x,y,-d,h,.023,c,24,'z')
       }
       ellipse(g,x,y,-5.234,.166,.167,.076,0xffce7e,20,10);
       ellipse(g,x,y-.012,-5.255,.143,.121,.071,0xffefbd,16,8);
       ellipse(b,x,.549,-5.093,.084,.082,.038,chrome,12);
       ellipse(g,x,.549,-5.123,.064,.062,.037,0xff7a2b,12);
       b.box(k*.33,.891,-5.112,.366,.053,.043,chrome);
       b.box(k*.314,.826,-5.113,.318,.023,.031,gilt);
       b.box(k*.316,.949,-5.108,.298,.028,.034,gilt);
       b.box(k*.422,1.413,-5.087,.586,.022,.033,gilt)
    }else{
       pad(b,(a,b,d)=>[a,b,5.062+d],k*.749,.834,.249,.588,.08,.044,chrome);
       for(let j=0;j<3;j++){
          let h=.678+j*.16,col=j===2?0xff912a:0xe82f20;
          halo(b,k*.748,h,5.134,.076,.012,rim,16,'z');
          ellipse(j===1?g:tail,k*.748,h,5.128,.072,.072,.049,col,14,6)
       }
       for(let j=0;j<4;j++)b.box(0,1.067+j*.052,5.091,1.132,.032,.048,rim)
    }
 }
 if(s<0){
    const emblem=(x,y,d)=>[x,y,-5.117-d];
    pad(b,emblem,0,.886,.312,.312,.145,.056,chrome);
    halo(b,0,.886,-5.182,.143,.016,trim,24,'z');
    halo(b,0,.886,-5.186,.068,.067,rim,22,'z');
    for(let j=0;j<8;j++){
       let a=j*PI*.25;
       rods(b,[cos(a)*.029,.886+sin(a)*.029,-5.201],[cos(a)*.122,.886+sin(a)*.122,-5.201],.023,gilt,5,.006)
    }
    for(let sign of [-1,1]){
       let x=sign*1.484;
       loop(b,[[sign*1.161,2.598,-4.849],[x,2.636,-4.792],[x,2.359,-4.766]],.028,rim,7);
       let m=(a,y,d)=>[a,y,-4.754+d];
       pad(b,m,x,2.207,.186,.347,.063,.039,rim);
       pad(b,m,x,2.207,.139,.293,.049,.055,chrome);
       pad(b,(a,y,d)=>[a,y,-4.764-d],x,2.207,.189,.35,.06,.041,green)
    }
 }else{
    for(let k of [-1,1]){
       b.box(k*.501,1.289,5.123,.142,.051,.065,chrome);
       loop(b,[[k*.396,1.165,5.117],[k*.396,2.374,5.11],[k*.323,3.029,5.042]],.014,rim);
       ellipse(b,k*.401,1.282,5.136,.093,.091,.067,trim,14)
    }
 }
 const lamp=(x,y,d)=>[x,y,s*(4.99+d)];
 pad(b,lamp,0,2.914,.849,.514,.132,.051,bone,.02);
 pad(b,lamp,0,2.915,.779,.469,.115,.084,iron,.02);
 pad(b,lamp,0,2.913,.741,.413,.092,.103,coal);
 posts.plate('17',0,2.912,s*5.101,.653,.354,s<0?PI:0);
 b.box(0,.48,s*5.203,2.268,.152,.151,bone);b.box(0,.464,s*5.287,2.202,.046,.013,chrome);
 b.box(0,.528,s*5.315,.588,.186,.041,coal);
 posts.plate('licence',0,.528,s*5.342,.536,.152,s<0?PI:0);
 for(let k of [-1,1]){
    b.box(k*.76,.479,s*5.292,.123,.228,.054,coal);
    rods(b,[k*1.115,.479,s*5.196],[k*1.214,.479,s*4.877],.083,bone,6);
    ellipse(g,k*.811,2.787,s*4.999,.071,.042,.047,0xff9d4b,12)
 }
}
function sidewall(b,g,ads,w,sign){
   const right=sign>0,wall=sign*side;
   const map=(z,y,d=0)=>[wall+d*sign,y,z];
   const skin=(z0,z1,lower,upper,c,d=0)=>{
      b.face(map(z0,lower,d),map(z0,upper,d),map(z1,upper,d),map(z1,lower,d),c)
   };
   const segments=right?[[-flat,doorways[0]-span*.5,0],[doorways[0]+span*.5,doorways[1]-span*.5,4],[doorways[1]+span*.5,flat,3]]:[[-flat,flat,9]];
   for(const [start,end,n] of segments){
      const cut=[start,end];
      for(let k of [-1,1])if(axle*k>start&&axle*k<end){
         let z=axle*k;
         for(let j=0;j<=14;j++)cut.push(z+.535*cos(PI*j/14));
         const arch=(j,rad)=>map(z+cos(PI*j/14)*rad,.449+sin(PI*j/14)*rad,.031);
         for(let j=0;j<14;j++){
            const a=arch(j,.493),d=arch(j+1,.493);
            b.face(a,d,arch(j+1,.569),arch(j,.569),rim);
            b.face(a,d,[sign*1.011,d[1],d[2]],[sign*1.011,a[1],a[2]],tyre);
            rods(b,arch(j,.532),arch(j+1,.532),.012,trim,5)
         }
         b.box(sign*.843,.657,z,.282,.719,1.106,coal)
      }
      cut.sort((a,b)=>a-b);
      for(let j=1;j<cut.length;j++){
         let a=cut[j-1],d=cut[j],m=(d+a)*.5;
         let wheel=abs(abs(m)-axle)<.535;
         if(!wheel)b.box(sign*1.155,.806,(a+d)*.5,.062,.59,d-a,oak);
         const floorAt=t=>wheel?.45+sqrt(max(0,.535**2-(abs(t)-axle)**2)):.293;
         b.face(map(a,floorAt(a)),map(a,1.266),map(d,1.266),map(d,floorAt(d)),green);
         if(!wheel){
            skin(a,d,.274,.364,bone,.012);
            skin(a,d,.357,.405,chrome,.017);
            skin(a,d,.434,.456,trim,.021)
         }
      }
      skin(start,end,1.26,1.397,green,.001);skin(start,end,1.301,1.329,trim,.015);
      skin(start,end,1.361,1.417,gilt,.025);skin(start,end,1.414,1.496,milk,.006);
      skin(start,end,1.47,1.517,coal,.017);
      b.box(sign*1.152,1.226,(start+end)/2,.077,.427,end-start,oak);
      b.box(sign*1.153,1.021,(start+end)/2,.074,.061,end-start,oak);
      for(let y of [.77,1.268,1.401])b.box(sign*1.109,y,(start+end)*.5,.071,.034,end-start,trim);
      if(!n){skin(start,end,1.502,2.688,milk);continue}
      const gap=(end-start)/n;
      for(let j=0;j<=n;j++){
         const z=start+gap*j;
         b.box(sign*1.179,2.091,z,.088,1.214,.068,bone);
         b.box(sign*1.126,2.06,z,.036,1.22,.071,oak);
         b.box(sign*1.222,2.072,z,.019,1.17,.024,milk);
         if(j===n)continue;
         const h=z+gap*.5;
         glass(b,w,map,h,2.056,gap-.056,1.164,.093);
         b.box(sign*1.229,2.357,h,.026,.047,gap-.132,chrome);
         b.box(sign*1.193,2.342,h,.022,.025,gap-.134,rim);
         b.box(sign*1.15,1.505,h,.17,.059,gap,bone);
         b.box(sign*1.116,1.542,h,.066,.026,gap*.113,trim);
         for(let a of [-.394,.394]){
            b.box(sign*1.235,2.376,h+gap*a,.026,.047,.023,trim)
         }
         for(let s of [.483,1.17,1.37]){
            if(s<1&&abs(abs(h)-axle)<.585)continue;
            ellipse(b,wall+sign*.022,s,h,.016,.012,.012,trim,5,3)
         }
      }
   }
   // High clerestory, curved shoulder and narrow rain gutter.
   for(let [a,c,y,h,col] of [[0,.038,2.611,2.743,milk],[.035,.066,2.74,2.952,milk],[.064,.151,2.951,3.142,bone],[.151,.361,3.141,3.236,bone]]){
      b.face(map(-flat,y,-a),map(flat,y,-a),map(flat,h,-c),map(-flat,h,-c),col)
   }
   skin(-flat,flat,2.663,2.716,trim,.027);
   skin(-flat,flat,2.615,2.659,coal,.019);
   b.box(sign*1.093,2.743,0,.186,.275,9.162,bone);
   for(let z of [-4.536,-2.61,-.134,2.626,4.529]){
      g.box(sign*1.249,1.267,z,.017,.036,.088,0xffb145)
   }
   const label=(id,z,y,l,h)=>ads.plate(id,sign*(side+.033),y,z,l,h,sign*PI*.5);
   if(right){
      label('flowers',-.874,.856,2.51,.661);
      label('up',-4.034,2.87,.623,.236);
      label('bell',1.415,2.87,.623,.236);
      label('low',3.83,.856,1.176,.404)
   }else{
      label('blue',.098,.867,3.551,.683);label('pearl',-3.821,.826,1.113,.42);
      label('low',3.817,.838,1.178,.387)
   }
   label('17',.052,2.856,.474,.229)
}
function doors(root,b,g){
   let leaves=[];
   for(let i=0;i<doorways.length;i++){
      let z=doorways[i];
      b.box(.987,.524,z,.561,.089,span,iron);
      b.box(1.139,.306,z,.31,.139,span,coal);b.box(1.149,.381,z,.281,.031,span,chrome);
      for(let h of [.389,.589])g.box(1.253,h,z,.018,.034,span,0xffcb6f);
      for(let sign of [-1,1]){
         const p=new Batch(),w=new Batch(),frame=new T.Group(),leaf=new T.Group();
         root.add(frame);frame.add(leaf);frame.position.set(1.232,0,z+sign*span/2);
         let edge=-sign*span/4,l=span/2;
         const map=(d,y,x=0)=>[x,y,d];
         p.box(0,.794,edge,.049,.816,l-.012,green);
         p.box(0,1.249,edge,.058,.194,l-.012,green);
         p.box(0,1.377,edge,.061,.06,l-.012,gilt);
         p.box(0,2.587,edge,.06,.149,l-.013,milk);
         p.box(-.05,1.239,edge,.031,.059,l-.071,trim);
         for(let k of [-1,1]){
           p.box(0,1.493,edge+k*(l/2-.033),.067,2.228,.078,coal);
           p.box(.043,1.493,edge+k*(l/2-.038),.015,2.218,.027,chrome)
         }
         glass(p,w,map,edge,1.965,l-.118,1.151,.068);
         p.box(.03,.711,edge,.051,.364,l-.145,0x074646);
         for(let h of [.578,.849])p.box(.066,h,edge,.011,.021,l-.186,gilt);
         rods(p,[-.087,1.047,edge],[-.087,1.881,edge],.017,trim);
         leaf.add(p.mesh(lacquer),w.mesh(pane,false));leaves.push({frame,z,sign,i})
      }
   }
   return fraction=>{
      const f=fraction*fraction*(3-2*fraction);
      for(let {frame,z,sign,i} of leaves){
         const k=i?Math.max(0,Math.min(1,(f-.054)*1.091)):f;
         frame.position.x=1.232+.129*min(1,k*3);
         frame.position.z=z+sign*span*(.5+.465*k)
      }
   }
}
function roof(b,g){
   const c=0xead1a8;
   b.box(0,3.182,0,1.824,.107,9.372,c);
   b.box(0,2.882,0,2.343,.264,9.444,bone);
   for(let k of [-1,1]){
      b.box(.851*k,3.22,0,.051,.09,9.186,trim);
      b.box(.622*k,3.232,-2.62,.031,.031,3.733,0xffe7c9);
      b.box(.667*k,3.232,3.46,.052,.034,2.316,0xe3b889)
   }
   for(let i=0;i<12;i++)b.box(0,3.235,-4.377+i*.79,1.691,.011,.024,bone);
   b.box(0,3.256,-1.81,1.677,.03,3.196,0xb97847);
   for(let j=-5;j<=5;j++){
      b.box(j*.145,3.277,-1.817,.136,.026,3.104,j%3?0xe2b06e:0xedbc7f);
      for(let z of [-3.251,-.383])cyl(b,j*.145,3.285,z,.017,.021,iron,6)
   }
   for(let k of [-1,1])for(let z of [-3.544,-.133])g.box(.8*k,3.278,z,.052,.041,.148,sand);
   for(let i=0;i<5;i++){
      let z=2.59+i*.333;
      b.box(0,3.267,z,1.017,.133,.267,bone);
      b.box(0,3.344,z,.867,.022,.084,iron)
   }
   b.box(0,3.251,.786,1.58,.198,.914,iron);
   b.box(0,3.359,.786,1.46,.039,.872,rim);
   for(let k of [-1,1]){
      cyl(b,k*.442,3.362,.728,.069,.176,coal,15);
      cyl(b,k*.442,3.42,.728,.057,.135,trim,14);
      b.box(k*.617,3.362,1.934,.063,.153,1.529,chrome)
   }
}
function wiper(root){
   const a=[];
   for(let k of [-1,1]){
      let o=anchor(root,k*.433,1.557,-5.091),b=new Batch();
      b.rod(0,0,-.015,-.221,.55,-.002,.019,.012,iron,7);
      b.rod(-.13,.31,-.006,-.403,1.006,.025,.018,.015,coal,7);
      ellipse(b,0,0,0,.045,.047,.058,chrome,8);
      o.add(b.mesh(lacquer));a.push(o)
   }
   return (t,rain)=>{
      const angle=.585*sin(t*(3.43+rain*.73))-.383;
      for(const q of a)q.rotation.z=rain>.14?angle:.167
   }
}
export function coachwork(root){
 const b=new Batch(),w=new Batch(),g=new Batch(),tail=new Batch(),ads=new Placards();
 const turn=wheels(root),move=doors(root,b,g),clean=wiper(root);
 for(let k of [-1,1]){
   caps(b,g,ads,tail,w,k);
   sidewall(b,g,ads,w,k)
 }
 roof(b,g);
 b.box(0,.43,0,1.874,.366,9.281,coal);
 for(let i of [-1,1])b.box(i*.721,.246,0,.118,.144,8.964,rim);
 const lights=tail.mesh(lamps.clone(),false),windows=w.mesh(pane,false);
 windows.renderOrder=4;
 root.add(b.mesh(lacquer),g.mesh(lamps,false),ads.mesh(),windows,lights);
 return (s,steer,doors,t,rain,stop)=>{
   turn(s,steer);move(doors);clean(t,rain);
   lights.material.color.setScalar(stop?1.56:.328)
 }
}
