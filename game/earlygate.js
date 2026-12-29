import {ellipse,cyl} from './atelier';
import {earlyLamp} from './earlybooth';
import {soot,green,bamboo,oak,ruby,rust,beige,iron,ivory,gray,tarpTrail} from './mornkit';
const {sin,PI}=Math;
function laundry(k,v,n,x,y,w,d){
   const {fabric:f,orn:o,r}=k;
   const t=q=>[x+q*w,y-sin(PI*q)*.494,-d+.305*(q-.5)];
   tarpTrail(o,t(0),t,soot,.015,12);
   for(let i=0;i<11;i++){
      let p=.104+i*.078;
      if((i+v.i)%7===3)continue;
      let [a,b,c]=t(p);
      const width=.36+r()*.226,h=.47+.392*r();
      const tint=[0xefe9c8,0x329b9d,0xfad07d,0x325c8f,0xe48563,0xfbf1de,0x74cdb5,0xd45147][(v.i*2+i)%8];
      const shirt=i%3!==1;
      const at=(q,z)=>[a+width*q,b-h*z,c+.16*z+.053*sin(z*5+i)+q*.13];
      for(let j=0;j<4;j++){
          let x=j*.25,t=(j+1)*.25;
          f.face(at(-.5,x),at(.5,x),at(.5,t),at(-.5,t),i%4===3&&j===2?ivory:tint)
      }
      if(shirt){
         for(let s of [-1,1])f.face(at(.43*s,.01),at(.823*s,.12),at(.76*s,.43),at(.445*s,.351),tint);
         f.face(at(-.206,0),at(.206,0),at(.112,.116),at(-.112,.116),soot)
      }
      for(let s of [-1,1])o.box(a+s*width*.39,b-.017,c,.047,.133,.056,bamboo)
   }
}
function windows(k,v,d){
   const {b,orn:o,r}=k;
   const x=v.w/2;
   for(let s of [-1,1]){
     // An old waste pipe with clamps, shutters and little wrought-iron
     // balconies on the rear faces of the residential buildings.
     let X=s*(x-.277);
     if((v.i===2&&s<0)||(v.i===3&&s>0))continue;
     for(let z of [-1.056,-d+1.016]){
        b.rod(X,.192,z,X,10.683,z,.077,.087,iron,6);
        for(let h=1;h<11;h+=2.63)b.box(X,h,z,.221,.147,.22,soot)
     }
     for(let l=0;l<2;l++){
        let y=4.933+l*3.3;
        for(let i=-2;i<=2;i++){
           let z=-d*.5+i*((d-.666)/5);
           b.box(X,y-.084,z,.477,.144,2.252,beige);
           b.box(X,y+1.047,z,.061,2.091,.048,soot);
           b.box(X,y+1.509,z,.052,.038,1.873,soot);
           if((i+v.i+l+s+11)%4===1)continue;
           if((i+l+v.i)%2){
              for(let side of [-1,1]){
                 let a=z+side*1.225;
                 b.box(X,y+1.068,a,.114,2.135,.554,green);
                 for(let j=0;j<12;j++)o.box(X-s*.077,y+.17+j*.166,a,.029,.039,.476,0x298576)
              }
           }else {
              b.box(X-.215*s,y-.123,z,.743,.154,2.502,gray);
              b.box(X-.552*s,y+.552,z,.047,.067,2.412,soot);
              for(let j=0;j<=8;j++)o.box(X-.549*s,y+.252,z-1.2+.3*j,.029,.587,.045,iron);
              for(let j of [-1,1]){
                b.box(X-.283*s,y+.547,z+j*1.18,.544,.077,.043,soot);
                if(r()>.4){
                   cyl(o,X-.218*s,y-.039,z+.716*j,.241,.143,rust,7,.188);
                   ellipse(o,X-.218*s,y+.257,z+.716*j,.23,.223,.25,r()<.5?0x45a058:0x327447,6,3)
                }
              }
           }
        }
     }
   }
}
export function arch07(k,v){
   const {b,orn:o,light,ad,shade,fabric,r}=k;
   const span=v.w,edge=span*.5-.374,h=4.728;
   for(let s of [-1,1]){
      let x=edge*s;
      b.box(x,2.726,0,.473,5.137,.612,0x6c5044);
      b.box(x,.574,0,.696,.922,.797,0x696070);
      for(let y of [1.079,3.268,4.255,5.247]){
         b.box(x,y,0,.726,.162,.821,beige);
         b.box(x,y+.114,0,.651,.067,.762,ivory);
      }
      b.box(x,2.432,.323,.451,2.301,.065,v.color);
      ad.label(84+2*v.i+(s>0?1:0),x,2.551,.37,.437,1.517);
      x-=s*.441;
      b.rod(x,3.735,.216,x-1.637*s,5.002,.216,.088,.132,green,6);
      b.rod(x,4.166,.39,x-1.382*s,5.10,.39,.061,.061,bamboo,6);
      b.box(x,4.557,0,.149,1.637,.727,green);
      earlyLamp(k,x-.677*s,3.667,.547,v.i===2?0xffb629:0xff4218,.323,.929);
      shade.soft(x,.126,0,1.731,1.887,.412);
      shade.soft(x-s*.72,.129,.377,3.348,4.577,-.397)
   }
   b.box(0,h+.423,0,v.w+.406,.761,.727,green);
   b.box(0,h+.074,0,v.w+.532,.139,.817,0x173749);
   light.box(0,h+.033,.414,v.w+.173,.037,.067,0xffc26b);
   for(let z of [-.34,.34]){
      b.box(0,5.758,z,span+.827,.21,.642,0x35435e);
      let start=-span*.5-.25;const count=Math.round((span+1.032)*4.71);
      for(let i=0;i<count;i++){
         let x=start+.221*i;
         o.rod(x,5.713,z*2.325,x,6.073,0,.068,.057,i%2?0x6c6b75:0x544e5a,6)
      }
   }
   const w=5.558;
   b.box(0,5.391,.437,w+.367,1.307,.527,soot);
   b.box(0,5.391,.717,w+.164,1.217,.113,bamboo);
   ad.label(80+v.i,0,5.391,.786,w,1.124);
   b.box(0,5.362,-.397,4.191,1.026,.186,oak);
   ad.label(v.i===0?92:v.i===1?93:95,0,5.354,-.517,4.057,.799,PI);
   for(let s of [-1,1]){
      b.box(s*(w*.5+.196),5.443,.716,.153,1.686,.197,soot);
      cyl(b,s*(w*.5+.196),6.216,.716,.116,.134,beige,6);
      for(let i=0;i<6;i++){
          let x=s*(w*.5+.486+i*.234);
          if(Math.abs(x)>edge)break;
          b.box(x,5.178,.493,.134,.424,.084,i%2?v.color:ivory)
      }
   }
   // Paper pennants, sockets and small catenaries reveal the depth of a lane.
   let d=[18.74,18.464,19.843,19.941][v.i];
   for(let j=0;j<3;j++){
      let a=-span*.5,c=.23*r(),z=-d*(.147+.391*j);
      let y=5.203-j*.44+c;
      const line=x=>[a+span*x,y-1.176*sin(x*PI),z+.68*x];
      tarpTrail(b,line(0),line,soot,.022,14);
      for(let i=1;i<21;i++){
         let u=i/21,[x,h,l]=line(u);
         if(i%3===0){
            b.box(x,h-.126,l,.049,.255,.052,soot);
            ellipse(light,x,h-.232,l,.098,.138,.098,0xffda96,6,3)
         }else{
            const left=line(u-.02),right=line(u+.02);
            fabric.face(left,right,[x+.032,h-.316-r()*.213,l+.14],null,[ivory,v.color,ruby,0xffca41,0x4ad6cd][(v.i+j+i)%5])
         }
      }
   }
   for(let q of [0,1])laundry(k,v,q,-span*.5,8.626+q*.39,span,5.279+8.97*q);
   windows(k,v,d)
}
