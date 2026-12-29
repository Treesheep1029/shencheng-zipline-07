import {ellipse,cyl,halo} from './atelier';
import {soot,green,leaf,bamboo,twig,oak,ruby,rust,beige,gilt,iron,ivory,plum,gray,blue,tarpTrail} from './mornkit';
const {sin,cos,PI,floor}=Math;
const turn=PI*2;
const porcelain=0xf5f5e2,mint=0x98d54b,chili=0xde3026,mulberry=0x773444;
const lime=[0x19672c,0x73b639,0xa3d344,0x328643,0x39912d,0x579435];
function blade(b,x,y,z,r,h,w,a,c){
   let u=cos(a),v=sin(a),p=[x,y,z],q=[x+u*r,y+h,z+v*r];
   let ax=x+.49*u*r,az=z+.49*v*r,ay=y+.604*h;
   let l=[ax+v*w,ay,az-u*w],d=[ax-v*w,ay,az+u*w],s=[ax,ay+.49*w,az];
   b.face(p,l,q,s,c);b.face(p,s,q,d,c)
}
function mass(b,x,y,z,u,h,v,c,n=7){
    const at=(i,k,d)=>[x+cos(i*turn/n)*u*k,y+h*d,z+sin(i*turn/n)*v*k];
    for(let i=0;i<n;i++){
       let a=at(i,.714,.213),d=at(i,1,.621),top=at(i,.47,.949);
       let p=at(i+1,.714,.213),s=at(i+1,1,.621),t=at(i+1,.47,.949);
       b.face([x,y,z],p,a,null,c);
       b.face(a,p,s,d,c);b.face(d,s,t,top,c);
       b.face(top,t,[x,y+h+.003,z],null,c)
    }
}
export function thread07(b,x,y,z,s,kind,r){
    // A magnolia, a gardenia or a rose. The long stems are visible in
    // the buckets, and the same flower fits in a wicker basket.
    let u=(r()-.5)*s*.61,v=(r()-.5)*s*.39,h=s*(.58+.43*r()),a=r()*turn;
    b.rod(x,y,z,x+u,y+h,z+v,.007*s,.009*s,green,4);
    for(let k=0;k<3;k++){
       let f=.42+k*.18;
       blade(b,x+u*f,y+h*f,z+v*f,.178*s,.174*s,.059*s,a+k*2.44,lime[(r()*6)|0])
    }
    let n=kind===0?5:kind===1?8:7;
    let c=kind===0?0xfff1c6:kind===1?0xfffff5:r()<.44?0xfd5d6e:chili;
    let k=kind===0?.71:kind===1?.93:1;
    for(let j=0;j<n;j++)blade(b,x+u,y+h,z+v,(kind===1?.133:.106)*s*k,(.191-.086*(j%3)*.61)*s*k,.063*s*k,a+j*turn/n,c);
    mass(b,x+u,y+h+.057*s,z+v,.046*s,.114*s,.046*s,kind===2?0xbf1639:gilt,5)
}
function greens(b,i,x,y,z,s,r){
   if(i===0){
      mass(b,x,y,z,.124*s,.292*s,.107*s,0xdde576);
      for(let j=0;j<9;j++){
         let t=turn*j/9,a=.21-.094*(j%2),h=.183+r()*.266;
         blade(b,x+.066*s*cos(t),y+.083*s,z+.068*s*sin(t),a*s,h*s,.108*s,t,lime[j%6])
      }
   }else if(i===1){
      for(let j=0;j<5;j++){
         let u=x+.072*s*cos(1.21*j),v=z+.062*s*sin(j*1.21),l=u+.128*s,h=y+.24*s;
         b.rod(u,y,v,l,h,v,.034*s,.028*s,0xebecac,4);
         b.rod(l,h,v,u+.29*s,h+(.216+r()*.215)*s,v+.037*s,.03*s,.014*s,lime[j],4)
      }
      b.rod(x+.097*s,y+.166*s,z,x+.118*s,y+.2*s,z,.108*s,.108*s,ruby,7)
   }else if(i===7){
      let X=x-.178*s,Y=y+.316*s;
      b.rod(x,y,z,X,Y,z,.026*s,.103*s,0xff7424,7);
      for(let j=0;j<5;j++)blade(b,X,Y,z,.118*s,.194*s,.045*s,turn*j/5,lime[j])
   }else{
      let apple=i===4,pear=i===5,lemon=i===3,egg=i===8,pepper=i===2;
      let c=lemon?r()<.5?0xff791b:0xff9f19:apple?r()<.44?0xb92329:0xf33426:pear?0xdbcc32:egg?0x522c73:pepper?0x58a825:r()<.5?0xf22719:0xe9411f;
      let u=egg?.103:pepper?.116:.143,h=egg?.368:pear?.298:pepper?.257:apple?.246:.215;
      mass(b,x,y,z,s*u,s*h,s*u,c);
      let a=r()*turn;
      if(egg||pepper||i===6){
        for(let j=0;j<4;j++)blade(b,x,y+h*s,z,.096*s,-.063*s,.039*s,a+j*PI/2,leaf);
        b.rod(x,y+s*h,z,x+.025*s,y+(h+.085)*s,z,.025*s,.014*s,green,4)
      }else if(apple||r()<.72){
         b.rod(x,y+h*s,z,x-.021*s,y+(h+.049)*s,z,.011*s,.017*s,oak,4);
         blade(b,x,y+(h+.028)*s,z,.129*s,.025*s,.043*s,a,leaf)
      }
   }
}
function crate(b,x,y,z,w,d,c,h=.208){
   b.box(x,y+.037,z,w,.068,d,c);
   b.box(x,y+.107,z,w-.076,.076,d-.045,oak);
   for(let s of [-1,1]){
      b.box(x+s*(w*.5-.017),y+h*.5,z,.043,h,d,c);
      b.box(x,y+h*.5,z+s*d*.5,w,h,.042,c);
      b.box(x,y+h-.02,z+s*d*.5,w+.022,.044,.064,beige);
      for(let n of [-1,1])b.box(x+s*(w*.5-.071),y+h*.5,z+n*d*.5,.065,h,.066,n>0?twig:bamboo)
   }
}
function field(k,i,x,z){
   let {food:f,orn:o,r}=k;
   if(i>=9){
     for(let j=-1;j<2;j++){
       let u=x+.554*j;
       const base=j===0?1.11:1.02;
       cyl(o,u,base,z,.324,.153,j===0?green:0x7b8779,9,.242);
       cyl(o,u,base+.283,z,.033,.253,j===0?ivory:bamboo,9);
       cyl(f,u,base+.317,z,.015,.217,0x183838,10);
       for(let q=0;q<9;q++)thread07(f,u+cos(q*.72)*.115,base+.093,z+sin(q*.72)*.103,(r()*.24+.566+.131*Math.abs(j)),i-9,r)
     }
     return
   }
   crate(o,x,1.017,z,2.061,.838,i%3?bamboo:0xbb6237);
   if(i===3){
       let a=x+.553;
       o.box(a,1.309,z,.817,.187,.812,oak);
       for(let j of [-1,0,1])o.box(a,1.416,z+.275*j,.85,.054,.263,j===0?bamboo:beige);
       for(let u of [-1,1])o.box(a+.365*u,1.312,z+.41,.047,.149,.028,beige)
   }
   const pitch=i===0||i===1?.396:.33;
   let n=pitch>.35?5:6;
   for(let j=0;j<n;j++)for(let h=0;h<3;h++){
     if(i===3&&j>=3)continue;
     let a=x+pitch*(j-(n-1)*.5)+(r()-.5)*.054,c=z+(h-1)*.271+(r()-.5)*.031;
     let y=1.135+(h===0?.088:0)+r()*.077;
     greens(f,i,a,y,c,.894+.268*r(),r);
     if(h===1&&i>1&&i!==7&&j<n-1)greens(f,i,a+.156,y+.169,c+.097,.934+r()*.22,r)
   }
}
function bowl(b,x,y,z,s,c=porcelain,rim=blue){
   cyl(b,x,y,z,.04*s,.091*s,rim,9);
   cyl(b,x,y+.018*s,z,.142*s,.092*s,c,11,.21*s);
   cyl(b,x,y+.143*s,z,.017*s,.211*s,rim,11);
   cyl(b,x,y+.16*s,z,.019*s,.199*s,ivory,11)
}
function steamer(b,x,y,z,h,t=0){
   for(let i=0;i<h;i++){
      let base=y+.211*i;
      cyl(b,x,base,z,.206,.435,[bamboo,0xf0bf74,0xe2ac56,bamboo],13);
      cyl(b,x,base+.019,z,.027,.441,twig,13);
      cyl(b,x,base+.171,z,.027,.441,twig,13);
      if(i===h-1)cyl(b,x,base+.2,z,.012,.389,t?bamboo:0x7e4a2e,13)
   }
   if(t){
      cyl(b,x,y+.211*h,z,.084,.431,bamboo,13,.334);
      b.box(x,y+.211*h+.101,z,.263,.057,.066,twig)
   }
   return y+.211*h
}
function buns(f,i,x,y,z,r){
   const rice=i===16||i===19;
   let c=rice?i===16?ivory:0x8eb848:i===22?gilt:i===20?0xffc7d2:0xffdfa3;
   if(i===17||i===18){
      let hue=i===17?0xe48216:0xffede0;
      f.box(x,y+.078,z,.242,.135,.138,hue);
      if(i===18)f.box(x,y+.087,z+.003,.247,.008,.147,0x913326);
      f.box(x,y+.146,z,.169,.011,.079,ivory)
   }else{
      mass(f,x,y,z,i===23?.126:.108,i===22?.186:.156,i===23?.073:.106,c);
      if(i===21||i===23){
         for(let j=0;j<5;j++)blade(f,x,y+.195,z,.095,-.089,.024,j*turn/5,porcelain)
      }else if(i===22)mass(f,x,y+.146,z,.047,.06,.042,0xca581f,4);
      else if(i===20)mass(f,x,y+.123,z,.029,.024,.028,plum,5)
   }
}
function breakfast(k,i,x,z){
   const {orn:o,food:f,r}=k;
   if(i===12||i===14){
      let col=i===12?blue:0x95442b;
      cyl(o,x-.511,1.017,z,.093,.423,iron,13);
      cyl(o,x-.511,1.108,z,.419,.385,gray,14,.415);
      cyl(o,x-.511,1.52,z,.034,.439,soot,14);
      cyl(f,x-.511,1.554,z,.011,.392,i===12?0xffe3a8:0xfff0cb,14);
      o.rod(x-.674,1.551,z,x-.808,1.894,z-.112,.034,.024,oak,6);
      for(let j=0;j<6;j++){
          let a=x+.147+j%2*.511,b=z+(j<2?-.19:.194);
          let base=1.018+(j>=4?.137:0);
          bowl(o,a,base,b,1.047,ivory,col);
          if(i===14)for(let q=0;q<7;q++)f.box(a+(r()-.5)*.245,base+.19,b+(r()-.5)*.24,.054,.023,.049,q%2?green:rust)
      }
   }else if(i===13){
       crate(o,x,1.019,z,1.978,.786,twig);
       for(let j=0;j<21;j++){
          let a=x+(j%7-3)*.26,c=z+(floor(j/7)-1)*.217,h=1.809+.289*r();
          for(let d of [-1,1])f.rod(a+d*.044,1.159,c,a+.174+d*.052,h,c-.09,.067,.058,[0xe18428,0xbb5d14,0xffbc47],6)
       }
   }else if(i===15){
      for(let j of [-1,0,1]){
         let q=x+.586*j,n=4+(r()*4|0);
         for(let l=0;l<n;l++){
            let u=q+.064*(r()-.5),v=z+.061*(r()-.5),h=1.02+l*.063;
            cyl(f,u,h,v,.062,.276,0xc66421,10,.282);
            cyl(f,u,h+.062,v,.019,.249,0xf6b038,10);
            for(let m=0;m<6;m++)f.box(u+(r()-.5)*.28,h+.087,v+(r()-.5)*.28,.011,.011,.027,ivory)
         }
      }
   }else{
      for(let d of [-1,1]){
         let u=x+.485*d;
         let n=(i===21&&d===1)?4:1+((i+d+2)%2),lid=n>3;
         let y=steamer(o,u,1.017,z,n,lid);
         if(!lid)for(let j=0;j<7;j++)buns(f,i,u+(j?cos(j*PI/3)*.244:0),y-.009,z+(j?sin(j*PI/3)*.244:0),r)
      }
   }
}
function catch07(f,i,x,y,z,s,r){
   if(i===25){
      const g=x+.059;
      let line=t=>[g-.126*cos(t*2.76)*s,y+.031*sin(t*2.76),z+.112*sin(t*2.76)*s];
      for(let j=0;j<4;j++){
         let p=line(j/4),v=line((j+1)/4);
         f.rod(...p,...v,.052-j*.009,.047-j*.011,j%2?0xff8d68:0xe6643e,5)
      }
      f.rod(x-.118,y,z,x-.053,y,z+.055,.006,.046,0xf06737,4);
      f.face([x+.166,y,z+.035],[x+.209,y+.083,z-.027],[x+.242,y+.014,z-.031],null,chili);
      return
   }
   let flat=i===26,tip=flat?.749:.506,t=tip*s;
   let color=flat?0x91adcf:0xf3b84d,dorsal=flat?0x3b627c:0xd66b27;
   // Silvery flank, a dorsal fin, and the notched fan of the tail.
   let part=(u,a)=>[x+(u-.48)*t,y+sin(a)*(flat?.056:.087)*s,z+cos(a)*(flat?.056:.136)*s];
   for(let j=0;j<7;j++){
      let a=turn*j/7,h=turn*(j+1)/7,c=j===0||j===6?dorsal:j===3?ivory:color;
      let p=part(.282,a),q=part(.282,h),v=part(.697,h),w=part(.697,a);
      f.face([x-.531*t,y,z],q,p,null,c);
      f.face(p,q,v,w,c);f.face(w,v,[x+.511*t,y,z],null,c)
   }
   f.face([x+.421*t,y,z],[x+.736*t,y+.032,z+.122*s],[x+.69*t,y+.04,z],[x+.736*t,y+.043,z-.137*s],dorsal);
   f.face([x-.127*t,y,z+.046],[x+.193*t,y+.13,z+.083],[x+.163*t,y,z+.064],null,dorsal);
   mass(f,x-.283*t,y+.031,z,.024,.063,.024,soot,4)
}
function fresh(k,i,x,z){
   let {orn:o,food:f,r}=k;
   let c=i<27?blue:i<30?0x913128:twig;
   crate(o,x,1.017,z,1.991,.812,c);
   if(i<27){
      o.box(x,1.178,z,1.928,.051,.681,0xb0dfe2);
      for(let q=0;q<41;q++){
         o.box(x+(r()-.5)*1.771,1.215+r()*.053,z+(r()-.5)*.65,.132,.067,.102,q%3?0xe8fff7:0x9fccdb)
      }
      let n=i===24?3:i===25?6:2;
      for(let j=0;j<n;j++)for(let h=0;h<4;h++){
         catch07(f,i,x+(j+.49-n*.5)*1.872/n,1.272+(3-h)*.077,z+(h-1.5)*.149,.822+.197*r(),r)
      }
   }else if(i===27||i===28){
      for(let j=-2;j<=2;j++)for(let q=0;q<2;q++){
         let u=x+j*.365,t=z+(q-.5)*.357;
         if(i===27){
            f.box(u,1.27,t,.346,.211,.331,0xffeec1);
            f.box(u,1.375,t,.327,.019,.308,porcelain)
         }else for(let l=0;l<4+(j+q+6)%5;l++)f.box(u,1.176+l*.033,t,.329,.029,.303,l%2?0xf1c678:0xffdf88)
      }
   }else if(i<33){
      let c=[0xf6a84a,0xffdcc0,0xcaf3d8,0xf2c794][i-29];
      for(let j=0;j<10;j++)for(let h=0;h<4;h++){
          let u=x+(j-4.5)*.181,v=z+(h-1.5)*.176;
          let y=1.169+.011*r()+sin((j+.52)/10*PI)*.108;
          mass(f,u,y,v,.095,i===29?.129:.202,.091,i===32&&r()>.5?0xc09661:c,6);
          if(i===32)for(let q=0;q<2;q++)f.box(u+.016+.043*q,y+.188-.05*q,v,.031,.027,.034,mulberry)
      }
   }else if(i===33){
      for(let d=-4;d<5;d++)for(let j=0;j<2;j++){
         let u=x+d*.212+j*.031,v=1.211+j*.12;
         f.rod(u,v,z+.256,u-.026,v+.318,z-.188,.088,.044,ivory,7);
         f.rod(u-.026,v+.318,z-.188,u-.079,v+.511+.096*r(),z-.311,.044,.008,0x82a44b,5)
      }
   }else if(i===34){
      for(let j=0;j<3;j++)for(let d of [-1,0,1]){
         let u=x+d*.641,v=1.228+j*.221;
         mass(f,u,v,z,.344,.212,.126,0xf3ce9a);
         f.rod(u-.306,v+.121,z,u-.221,v+.121,z,.076,.088,0xb87e51,6);
         cyl(f,u+.044,v+.233,z+.016,.024,.082,ivory,7)
      }
      for(let j=-3;j<=3;j++){
        let a=x+.247*j;
        f.rod(a,1.384,z+.209,a,1.384,z+.27,.126,.118,beige,9);
        for(let q=0;q<9;q++)f.face([a,1.384,z+.272],[a+.119*cos(q*turn/9),1.384+.119*sin(q*turn/9),z+.272],
            [a+.119*cos((q+1)*turn/9),1.384+.119*sin((q+1)*turn/9),z+.272],null,ivory);
        for(let q=0;q<6;q++)f.box(a+.061*cos(q*turn/6),1.384+.061*sin(q*turn/6),z+.276,.023,.027,.006,twig)
      }
   }else{
      for(let j=-3;j<=3;j++)for(let l=0;l<3;l++){
         let u=x+.257*j,v=z+(l-1)*.211,y=1.232+.13*r();
         mass(f,u,y,v,.104,.13,.093,mulberry,6);
         for(let s of [-1,1])f.rod(u,y+.054,v,u+.158*s,y+.204,v,.069,.006,0x562e39,4)
      }
   }
}
export function wickerBasket(b,x,y,z,s=1,handle=true){
   const ribs=[0xb46f3d,0xd8924d,0xf1be73,0x895231];
   cyl(b,x,y,z,.038*s,.23*s,twig,12,.236*s);
   b.rod(x,y,z,x,y+.286*s,z,.221*s,.321*s,ribs,16);
   for(let i=1;i<5;i++){
      const y0=y+.064*i*s,r=(.227+i*.0226)*s;
      b.rod(x,y0,z,x,y0+.026*s,z,r,r+.01*s,i%2?beige:bamboo,14)
   }
   b.rod(x,y+.278*s,z,x,y+.314*s,z,.337*s,.337*s,ribs,18);
   halo(b,x,y+.312*s,z,.318*s,.016*s,beige,18);
   if(!handle)return;
   let a=t=>[x+.321*s*cos(t*PI),y+(.228+.532*sin(t*PI))*s,z];
   tarpTrail(b,a(0),a,twig,s*.024,12)
}
function pantry(k,i,x,z){
   const {orn:o,food:f,r}=k;
   if(i<=37){
      for(let d of [-1,1]){
        const u=x+d*.476;
        cyl(o,u,1.017,z,.498,.337,beige,10,.378);
        cyl(o,u,1.373,z,.064,.394,blue,10);
        cyl(o,u,1.478,z,.041,.423,bamboo,10);
        mass(f,u,1.275,z,.361,.429,.364,i===36?ivory:mulberry,10);
        for(let n=0;n<63;n++){
            let q=r()*turn,v=.327*Math.sqrt(r());
            f.box(u+cos(q)*v,1.692-v*v*1.633,z+sin(q)*v,.031,.022,.038,i===36?0xfffdf4:r()<.5?0x95243a:0x5b292e)
        }
        o.rod(u+.154,1.573,z,u+.277,1.914,z-.117,.027,.027,oak,6)
      }
   }else if(i<=41){
      for(let j=0;j<4;j++){
         let u=x+(j-1.5)*.468,v=z+(j%2?-.123:.126),h=.948+r()*.316;
         const tint=[gilt,green,0xab482b,plum][i-38];
         cyl(f,u,1.021,v,.113,.163,soot,10,.208);
         cyl(f,u,1.131,v,.373*h,.208,tint,10,.217);
         cyl(f,u,1.131+.37*h,v,.083,.219,oak,10,.142);
         cyl(f,u,1.199+.37*h,v,.038,.153,soot,10);
         cyl(f,u,1.218+.37*h,v,.094,.219,i===38?ivory:ruby,10,.136);
         o.box(u,1.303,v+.215,.196,.226,.01,ivory);
         o.box(u,1.323,v+.223,.117,.037,.012,ruby)
      }
   }else if(i===42){
      for(let j=-3;j<=3;j++){
          let u=x+j*.272;
          for(let q=0;q<9;q++){
             let X=u+.091*cos(q*turn/9),t=z+.11*sin(q*turn/9);
             f.rod(X,1.012,t,X+.056,1.71+r()*.074,t+.061,.044,.041,q%3?0xffe7af:ivory,5)
          }
          cyl(o,u+.016,1.232,z+.017,.189,.169,j%3?ruby:oak,11);
          cyl(o,u+.016,1.261,z+.017,.068,.171,ivory,11);
      }
   }else if(i<45){
      crate(o,x,1.017,z,2.008,.886,bamboo);
      for(let j=-2;j<=2;j++)for(let n=0;n<2;n++){
         let u=x+j*.36,v=z+.345*(n-.5);
         if(i===43)for(let d=0;d<11+(j+n+4)%6;d++)f.box(u,1.157+d*.019,v,.331,.017,.324,d%2?0xffedcc:0xe9c993);
         else for(let l=0;l<3;l++)cyl(f,u+.039*l,1.159+l*.084,v,.078,.143,0xfff8db,9)
      }
   }else if(i===45){
      for(let j=-1;j<=1;j++)wickerBasket(o,x+.663*j,1.017,z,.997)
   }else if(i===46){
      for(let j=-1;j<=1;j++){
         let u=x+j*.637;
         cyl(o,u,1.016,z,.297,.143,twig,10,.188);
         o.rod(u,1.075,z,u,1.763,z,.027,.019,oak,6);
         for(let q=0;q<19;q++){
            let a=q*turn/19,t=u+.293*cos(a),l=1.772+.346*sin(a);
            const p=(j,c)=>[u+.296*cos(a+j),1.772+.351*sin(a+j),z+c];
            f.face([u,1.772,z],p(0,0),p(turn/19,0),null,q%2?beige:ivory);
            o.rod(u,1.521,z+.013,t,l,z+.013,.008,.003,bamboo,4)
         }
      }
   }else for(let j of [-1,1]){
      let u=x+j*.431;
      o.box(u,1.371,z,.577,.082,.491,bamboo);
      for(let d of [-1,1]){
         for(let s of [-1,1])o.rod(u+d*.238,1.04,z+.206*s,u+d*.209,s<0?1.884:1.375,z+.186*s,.036,.036,twig,7);
         o.rod(u+d*.209,1.864,z-.186,u-d*.205,1.864,z-.186,.041,.041,bamboo,6)
      }
      for(let q=-2;q<=2;q++)o.box(u+.072*q,1.643,z-.195,.051,.468,.04,bamboo)
   }
}
function balance(k,x,c){
    const b=k.orn;
    k.shade.soft(x,1.023,2.002,.83,.72,.664,0,.531);
    b.box(x,1.071,1.994,.543,.086,.428,c);
    b.box(x,1.141,2.049,.406,.132,.264,c);
    b.box(x,1.248,2.131,.089,.212,.051,iron);
    b.rod(x,1.242,2.121,x,1.242,2.262,.173,.173,c,18);
    for(let i=0;i<18;i++){
       const p=(j,r,z)=>[x+cos(j*turn/18)*r,1.242+sin(j*turn/18)*r,2.27+z];
       b.face(p(i,.152,0),p(i+1,.152,0),[x,1.242,2.27],null,ivory);
       b.rod(...p(i,.141,.004),...p(i,i%3?.122:.096,.004),.006,.005,i%3?oak:ruby,4)
    }
    b.rod(x,1.242,2.277,x,1.242,2.287,.027,.025,ruby,8);
    b.rod(x,1.197,1.923,x,1.412,1.923,.061,.033,gray,8);
    cyl(b,x,1.39,1.923,.077,.114,iron,12,.289);
    cyl(b,x,1.462,1.923,.031,.297,gray,12)
}
export function merchandise(k,v){
   for(let j=0;j<3;j++){
      let x=(j-1)*2.184,o=k.orn,b=k.food,l=o.p.length,h=b.p.length;
      k.shade.soft(x,1.022,1.962,2.243,1.014,.501,.1,.672);
      [field,breakfast,fresh,pantry][v.lane](k,v.id*3+j,x,1.94);
      // Draw the trays slightly apart at the handover point, so that
      // flowers and scallions flank the owner instead of covering the face.
      const middle=j===1,same=j===1-v.left,slot=-v.left;
      if(!middle&&!same)continue;
      const factor=.851,move=(middle?-slot:slot)*.116;
      for(let [arr,at] of [[o.p,l],[b.p,h]])for(let n=at;n<arr.length;n+=3){
           arr[n]=x+move+(arr[n]-x)*factor
      }
   }
   balance(k,-v.left*1.092,v.lane<2?green:ruby)
}
// A single portion, simplified to fit on the scales. The packet colours
// carry over from the counter. Large portions have a matching paper band.
export function portion07(b,i,r){
    if(i<9)greens(b,i,0,0,0,.93,r);
    else if(i<12){
       for(let j=0;j<5;j++)thread07(b,.058*cos(j*1.25),0,.066*sin(j*1.25),.458,i-9,r);
    }else if(i===12||i===14)bowl(b,0,0,0,.84,i===12?ivory:porcelain,i===12?blue:rust);
    else if(i===13){
       for(let j of [-1,1])b.rod(-.096,0,.048*j,.057,.378,.052*j,.059,.052,[0xff9c27,0xe1701a,0xffba38],7);
       b.rod(-.056,.104,0,-.031,.163,0,.122,.122,ivory,9)
    }else if(i===15){
       cyl(b,0,0,0,.064,.199,0xb2611c,10,.182);
       cyl(b,0,.061,0,.034,.174,bamboo,10);
       for(let j=0;j<9;j++)b.box(.205*(r()-.5),.095,.207*(r()-.5),.018,.009,.034,ivory)
    }else if(i<24)buns(b,i,0,0,0,r);
    else if(i<27)catch07(b,i,-.025,.048,.031,.625,r);
    else if([28,36,37,43,44].includes(i)){
       b.box(0,.094,0,.281,.188,.214,i===37?mulberry:ivory);
       b.box(0,.095,0,.098,.196,.218,i===37?gilt:i===43?green:ruby);
    }else if(i<33){
       mass(b,0,0,0,i===27?.145:.118,.219,.128,[ivory,bamboo,0xedab43,0xffcca2,0xddf9db,0xba884f][i-27])
    }else if(i<36){
       mass(b,0,0,0,.183,.157,.099,[mint,0xeab375,mulberry][i-33])
    }else if(i<42){
       cyl(b,0,0,0,.227,.097,[gilt,green,0x99261e,plum][i-38],10);
       cyl(b,0,.213,0,.057,.108,ruby,10,.089);
       b.box(0,.123,.096,.106,.114,.011,ivory)
    }else if(i===42){
       for(let j=0;j<10;j++){
          let c=.066*cos(j*PI/5),d=.061*sin(j*PI/5);
          b.rod(c,0,d,c+.047,.309+.043*r(),d,.02,.023,j%2?0xfde2af:ivory,4)
       }
       cyl(b,.018,.088,0,.084,.097,ruby,10)
    }else if(i===45)wickerBasket(b,0,0,0,.56);
    else if(i===46){
       b.rod(0,0,0,0,.372,0,.018,.008,bamboo,4);
       ellipse(b,0,.272,0,.16,.164,.025,beige,10,5)
    }else{
       b.box(0,.16,0,.287,.042,.24,bamboo);
       for(let d of [-1,1])for(let j of [-1,1]){
          let x=d*.116,z=j*.099;
          b.rod(x,0,z,x,j===-1?.312:.168,z,.018,.02,twig,6)
       }
       b.box(0,.292,-.099,.259,.055,.04,bamboo)
    }
}
