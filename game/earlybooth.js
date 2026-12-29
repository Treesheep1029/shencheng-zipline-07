import {ellipse,cyl} from './atelier';
import {soot,green,bamboo,twig,oak,ruby,rust,beige,gilt,iron,ivory,plum} from './mornkit';
const {sin,PI}=Math;
export function earlyLamp(k,x,y,z,tone=0xff4a1c,r=.26,drop=.65){
   const {b,light}=k;
   b.box(x,y+r*1.16+drop*.5,z,.028,drop,.028,soot);
   let colors=[tone,tone,0xffb34b,tone,tone,tone,tone,0xffb34b];
   const h=r*1.173;
   light.rod(x,y-h*.83,z,x,y+h*.83,z,r*.91,r*.91,colors,16);
   for(let d of [-1,1]){
      light.rod(x,y+d*h*.822,z,x,y+d*h,z,r*.91,r*.561,tone,10);
      cyl(b,x,y+d*h-r*.112,z,r*.22,r*.631,oak,9);
      cyl(b,x,y+d*h*.86-r*.047,z,r*.092,r*.914,gilt,9)
   }
   cyl(b,x,y-h-r*.675,z,r*.521,r*.081,ruby,5);
   cyl(b,x,y-h-r*.913,z,r*.455,r*.217,gilt,6,r*.092)
}
function canvas(k,v){
    const {b,fabric:f,orn,light,ad,r}=k;
    let tall=v.style===2,roll=v.style===1,silk=v.style===3,num=14,span=7.678,reach=silk?2.848:2.625;
    let sign=v.left;
    function at(x,q,y=0){
       const z=q*reach+.19;
       const roof=roll?Math.sin(q*PI*.5):silk?q*q:q;
       return [x,3.845-.927*roof+.099*(x/3.8)**2+y,z]
    }
    b.box(0,3.84,.219,span+.217,.185,.236,soot);
    let color=v.color;
    for(let j=0;j<num;j++){
       const a=(j/num-.5)*span,c=a+span/num;
       let tint=tall?j%7===2?v.trim:color:silk?j%7===0?ivory:color:j%2===v.id%2?color:ivory;
       let p=roll||silk?5:2;
       for(let q=0;q<p;q++)f.face(at(a,q/p),at(c,q/p),at(c,(q+1)/p),at(a,(q+1)/p),tint);
       for(let l=0;l<4;l++){
          let x=a+(c-a)*l/4,u=x+(c-a)/4;
          let y=silk?-.25:tall?-.11-.23*sin(l/4*PI):-.194-.104*sin(l/4*PI);
          let h=silk?-.25:tall?-.11-.23*sin((l+1)/4*PI):-.194-.104*sin((l+1)/4*PI);
          f.face(at(x,1),at(u,1),at(u,1,h),at(x,1,y),tint);
          f.face(at(x,1,y),at(u,1,h),at(u,1,h-.033),at(x,1,y-.033),silk?v.trim:tall?ivory:color)
       }
    }
    b.rod(...at(-span*.5,1),...at(span*.5,1),.067,.067,soot,6);
    for(let x of [-3.76,0,3.76]){
      if(x)b.rod(x,2.122,.15,...at(x,1,-.044),.044,.041,iron,6);
      else b.rod(x,3.81,1.091,...at(x,1,-.055),.022,.022,ivory,4);
      if(x)b.rod(x,3.469,1.381,x,2.364,.166,.037,.037,iron,5)
    }
    if(silk||v.id===0){
       for(let x of [-2.973,-1.487,1.487,2.973])earlyLamp(k,x,2.426,2.352,x*sign>0?0xff833f:0xf4341c,.203,.367);
    }else{
       let c=tall?0xff684a:0xffcf7c;
       for(let x of [-3.224,3.224]){
          if(tall&&x*sign>0){earlyLamp(k,x,2.441,2.171,c,.257,.374);continue}
          b.box(x,2.725,2.215,.033,.605,.033,soot);
          b.rod(x,2.557,2.215,x,2.411,2.215,.069,.289,color,9);
          ellipse(light,x,2.399,2.215,.186,.093,.186,0xffe1a3,8,3)
       }
    }
    light.box(0,2.715,1.936,4.325,.043,.096,0xffd88f);
    // Projecting striped support between the old shutters and fascia.
    b.box(0,4.256,.496,7.635,1.101,.511,soot);
    b.box(0,4.266,.786,7.271,1.022,.13,color);
    b.box(0,4.287,.869,4.228,1.145,.135,oak);
    for(let s of [-1,1]){
       b.box(0,4.256+.534*s,.892,7.723,.096,.211,v.trim);
       b.box(0,4.261+.439*s,.88,7.642,.043,.05,ivory);
       for(let i=0;i<4;i++)b.box(s*(2.473+i*.316),4.274,.894,.061,.771,.084,v.trim)
    }
    ad.label(v.id,0,4.281,.971,4.236,1.166);
    // Paint repeated on the hanging tab, legible from below the awning.
    let x=3.458*sign;
    b.box(x,2.257,2.202,.658,.926,.124,soot);
    ad.label(64+v.id,x,2.257,2.287,.628,.862);
    for(let i of [-1,1])orn.box(x+i*.21,2.864,2.215,.021,.339,.025,oak);
    const side=sign*3.668;
    if(v.id%2===1){
       b.box(side,2.997,1.915,.112,.089,3.452,oak);
       const z=3.111,q=84+2*v.lane+(v.style===1?1:0);
       for(let d of [-1,1])ad.label(q,side+d*.016,2.22,z,.61,1.657,d*PI*.5);
       for(let i of [-1,1])b.box(side,2.213+.793*i,z,.066,.061,.714,bamboo)
    }
    for(let n=0;n<6;n++){
       let x=-2.78+1.11*n,top=2.974+.112*r();
       b.box(x,top,1.392,.031,.661,.032,soot);
       ellipse(light,x,top-.364,1.392,.048,.079,.048,0xffe2a3,6,3)
    }
}
function furniture(k,v){
   const {b,orn:o,card,ad,shade,r}=k;
   const c=v.color,side=v.left,deep=v.id<4||v.id===8;
   const rest=deep?twig:green;
   b.box(0,.196,.949,7.99,.176,1.66,0x604747);
   b.box(0,1.704,.178,7.594,3.141,.202,soot);
   b.box(0,.62,.361,7.74,.984,.482,rest);
   for(let x of [-3.834,3.834,-1.93,1.93]){
      b.box(x,1.984,.226,.182,3.883,.499,oak);
      b.box(x,.622,.257,.229,.785,.531,0x3c3234)
   }
   let shelf=[1.009,1.662,2.227,2.864];
   for(let [i,y] of shelf.entries()){
      b.box(0,y,.481,7.503,.075,.554,beige);
      b.box(0,y-.076,.725,7.656,.105,.064,c);
      if(i>2)continue;
      for(let j=0;j<16;j++){
         let x=(j-7.5)*.459;
         if((j+i+v.id)%6===0)continue;
         let t=[v.trim,ivory,rust,twig,iron,beige,c][(i+j*v.left+30)%7],h=.193+r()*.193;
         if((v.id+j*2+i*3)%5<=1){
            const belly=j%4===1||i===0;
            const base=belly?.151:.122,neck=belly?.171:.103;
            cyl(o,x,y+.039,.51,h,base,t,9,neck);
            cyl(o,x,y+.037+h,.51,.036,neck+.009,belly?gilt:beige,9,.111);
            cyl(o,x,y+.073+h,.51,.04,.116,(i+j)%3?ruby:v.trim,8);
            if(belly||i===1)card.label(96+v.id,x,y+.046+h*.459,.519+.54*base+.46*neck,.16,.13)
         }else{
            let w=.213+r()*.186;
            o.box(x,y+.037+h*.5,.51,w,h,.312,t);
            o.box(x,y+.034+h,.51,w+.018,.053,.322,(i+j)%2?plum:ivory);
            if((i+j)%3!==0)card.label(96+v.id,x,y+.04+h*.524,.672,w*.681,h*.577);
            else{
               o.box(x,y+.038+h*.51,.671,w*.339,h*.923,.011,j%2?beige:c);
               o.box(x,y+.039+h*.622,.682,w*.272,.021,.011,j%2?ruby:ivory)
            }
         }
      }
   }
   // A low timber or lacquered counter. The owner stands in the gap.
   b.box(0,.525,1.889,6.878,.807,.915,deep?0x7d3c2c:c);
   b.box(0,.969,1.92,7.064,.096,1.096,deep?bamboo:ivory);
   b.box(0,.9,2.448,7.019,.041,.048,soot);
   for(let i=0;i<17;i++){
      const x=(i-8)*.399;
      b.box(x,.573,2.363,.348,.534,.053,deep?(i%3===1?0xb47543:0xa66335):c);
      if(!deep)o.box(x,.672,2.406,.063,.333,.04,v.trim)
   }
   b.box(0,.207,2.383,6.932,.173,.116,soot);
   for(let x of [-3.322,3.322,-1.157,1.157]){
      b.box(x,.513,2.421,.115,.773,.102,deep?oak:beige);
      b.box(x,.523,1.414,.14,.784,.116,rest)
   }
   shade.soft(0,.123,1.161,8.24,3.937,.47,0,.647);
   shade.soft(0,.124,1.372,7.361,2.711,.42,0,.584);
   shade.soft(0,.128,2.21,8.344,5.213,-.36,1,.113);
   for(let d of [-1,1]){
      let x=d*3.376;
      for(let y of [.21,.48,.75]){
         o.box(x,y,1.123,.719,.238,.519,d>0?twig:iron);
         for(let h of [-1,1])o.box(x,y+.091*h,1.391,.76,.047,.046,d>0?beige:0x7e99a2)
      }
   }
   // Three separate enamel cards and individual chalk labels.
   for(let j=0;j<3;j++){
      let x=(j-1)*2.196-.489*side;
      o.box(x,1.119,2.428,.029,.32,.034,oak);
      o.box(x,1.292,2.472,.326,.35,.032,soot);
      ad.label(16+v.id*3+j,x,1.292,2.495,.318,.34,0,0,(r()-.5)*.044)
   }
}
export function morningBooth(k,v){
   furniture(k,v);canvas(k,v)
}
