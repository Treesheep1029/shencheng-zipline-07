import * as T from 'three';
import {Batch} from './scenery';
import {motorMetal,motorLight,sides,tau,point,cap,cut,
  ink,basalt,pewter,steel,chrome,amber,tangerine,day,red,brass} from './fairing';
import {album,prints,tune,stationGlass} from './v08print';
const {sin,cos}=Math;
const oat=0xffdb9c,biscuit=0xbc7449,cocoa=0x773941,pine=0x23616a,foam=0x85ffdd,root=0x24152a;
function boxmail(b,art,x,y,z,w,h,d,i){
   b.box(x,y+h*.5,z,w,h,d,[0xe1a559,0xdea673,0xdb9358,0xc5874e,0xf3b773][i%5]);
   b.box(x-w*.127,y+h*.51,z,.038,h+.016,d+.005,i%2?oat:biscuit);
   b.box(x,y+h*.81,z,w+.007,.014,d+.009,cocoa);
   b.box(x+w*.159,y+h*.606,z+d*.5,.069,.051,.008,day);
   b.box(x+w*.163,y+h*.664,z+d*.504,.042,.006,.011,ink);
   for(let k=-1;k<=1;k++)b.box(x+w*.163+k*.014,y+h*.588,z+d*.51,.006,.02,.009,basalt);
   if(w>.3)art.at(i%2?6:7,x,y+h*.201,z+d*.53,w*.768,w*.152)
}
function speaker(b,l,x,y,z,r){
   const at=(t,h,d)=>[x+r*h*cos(t),y+r*h*sin(t),z+d*r];
   const rings=[[1,0],[1,.051,basalt],[.949,.089,steel],[.92,.099,ink],[.814,.118,pewter],[.734,.09,ink],
     [.701,.092,basalt],[.428,.043,0x392436],[.399,.048,ink],[.351,.102,pewter],[.291,.126,ink],[.081,.186,basalt],[0,.201,ink]];
   for(let i=1;i<rings.length;i++){
      let [a,h]=rings[i-1],[v,w,c]=rings[i];
      for(let j=0;j<22;j++){
         let t=tau*j/22,u=tau*(j+1)/22;
         (i===3?l:b).face(at(t,a,h),at(u,a,h),at(u,v,w),v?at(t,v,w):null,i===3?amber:c)
      }
   }
}
function door(s,color){
    const rig=new T.Group(),b=new Batch(),art=prints();
    rig.position.set(.958*s,0,2.559);
    const x=-s*.479;
    b.box(x,1.495,-.064,.95,1.496,.101,cut(color,.775));
    b.box(x,1.495,-.003,.914,1.434,.052,color);
    b.box(x,1.504,-.116,.855,1.423,.026,cocoa);
    b.box(x,1.534,-.134,.793,1.222,.012,biscuit);
    for(let j=0;j<5;j++){
       let y=1.013+j*.258;
       b.box(x,y,-.148,.776,.241,.019,j%2?oat:0xeda665);
       b.box(x,y-.113,-.154,.761,.006,.012,cocoa);
       for(let w of [-.361,.361])b.box(x+w,y,-.161,.021,.021,.007,pewter)
    }
    for(let t of sides){
       let a=x+t*.435;
       b.box(a,1.509,-.021,.048,1.459,.132,t===s?pewter:basalt);
       b.box(a,1.492,-.132,.023,1.361,.044,amber)
    }
    for(let y of [.819,2.186]){
        b.box(x,y,.031,.904,.063,.041,steel);
        for(let j=0;j<6;j++)b.box(x-.384+j*.156,y,.063,.018,.017,.011,pewter)
    }
    for(let y of [1.023,1.934]){
        b.box(-.101*s,y,.023,.198,.07,.034,steel);
        b.box(-.173*s,y,.053,.024,.028,.022,pewter)
    }
    const u=-.156*s;
    point(b,[u,.84,.068],[u,2.169,.068],.022,chrome,8);
    for(let y of [.898,1.49,2.108]){
        b.box(u,y,.053,.087,.048,.068,basalt);b.box(u,y,.087,.061,.028,.013,steel)
    }
    b.box(-.868*s,1.087,.026,.149,.184,.078,basalt);
    b.box(-.866*s,1.074,.086,.103,.066,.063,ink);
    b.box(-.837*s,1.107,.101,.162,.037,.031,chrome);
    b.box(x,1.038,.041,.357,.109,.034,pine);
    art.at(s<0?7:6,x,1.045,.063,.321,.072);
    art.at(s<0?1:2,-.611*s,1.623,.033,.676,.821);
    // A strapped-in record rack on one door and two tiers of satchels
    // and letter boxes on the other. These face inward when closed.
    if(s<0){
        b.box(x,1.866,-.173,.721,.505,.042,cocoa);
        b.box(x,1.866,-.195,.698,.479,.024,brass);
        const sleeve=album();sleeve.position.set(x,1.872,-.214);rig.add(sleeve);
        for(let j=0;j<6;j++){
           let a=x+.161-j*.068,y=1.439-j*.041,z=-.207-j*.021;
           const tone=[pine,ink,red,0x41879b,basalt,0xb54844][j];
           b.box(a,y,z,.412,.428,.031,tone);
           b.box(a,y+.151,z-.017,.307,.047,.012,day);
           b.box(a,y-.022,z-.016,.315,.211,.011,basalt);b.box(a,y-.023,z-.024,.179,.084,.011,amber)
        }
        b.box(x,1.016,-.238,.794,.138,.291,pine);
        b.box(x,1.082,-.391,.791,.029,.027,chrome);
        b.box(x,1.185,-.405,.786,.041,.049,brass)
    }else{
        b.box(x,1.966,-.197,.714,.237,.064,cocoa);
        const sign=prints();sign.at(4,0,1.965,.235,.68,.168);
        const face=sign.mesh();face.rotation.y=Math.PI;face.position.x=x;rig.add(face);
        for(let y of [.978,1.424]){
            b.box(x,y,-.286,.765,.046,.301,cocoa);
            b.box(x,y+.014,-.432,.769,.046,.034,amber);
            for(let j=-1;j<=1;j++){
               let u=x+j*.244,h=.318-(j===0?0:.056);
               b.box(u,y+h*.5+.026,-.292,.211,h,.207,j===1?pine:j===-1?0xcb5943:0xc5864d);
               b.box(u,y+h*.812,-.291,.225,.016,.214,ink);
               b.box(u,y+h*.56,-.403,.126,.051,.016,day);
               b.box(u,y+h*.59,-.413,.066,.01,.01,basalt)
            }
            b.box(x,y+.14,-.431,.789,.027,.024,steel)
        }
    }
    rig.add(b.mesh(motorMetal),art.mesh());return rig
}
function receiver(){
    let rig=new T.Group(),a=new Batch(),b=new Batch(),l=new Batch(),art=prints();
    const amberWood=0x91422b;
    b.box(0,1.527,1.719,1.937,1.407,.167,root);
    b.box(0,.858,2.071,1.912,.064,.836,cocoa);
    for(let j=-7;j<=7;j++)b.box(j*.125,.9,2.081,.12,.02,.704,j%2?biscuit:0xd29255);
    b.box(0,.878,2.396,1.829,.062,.047,brass);
    for(let s of sides){
       b.box(.956*s,1.464,2.133,.031,1.41,.61,amberWood);
       b.box(.887*s,1.514,2.291,.036,1.318,.136,cocoa);
       l.box(.887*s,1.514,2.368,.014,1.268,.019,amber);
       let x=s*.641;
       b.box(x,1.27,1.926,.402,.689,.269,biscuit);
       b.box(x,1.27,2.063,.37,.674,.032,root);
       speaker(a,l,x,1.155,2.094,.171);
       speaker(a,l,x,1.435,2.102,.094);
       for(let j of sides)b.box(x+j*.102,1.548,2.092,.059,.019,.013,pewter);
       for(let j=0;j<4;j++)l.box(x+(j-1.5)*.044,1.581,2.095,.018,.012,.012,j===3?red:foam)
    }
    // The tuner and tape transport sit between the woofers.
    b.box(0,1.132,1.967,.826,.438,.368,pine);
    a.box(0,1.173,2.153,.738,.317,.029,0xd9a06b);
    a.box(0,1.196,2.174,.666,.206,.025,root);
    art.at(8,0,1.194,2.2,.442,.142);
    for(let s of sides){
       speaker(a,l,s*.294,1.187,2.186,.039);
       b.box(.3*s,1.358,2.148,.076,.019,.012,brass)
    }
    for(let j=-6;j<=6;j++)a.box(j*.047,1.053,2.185,.033,.029,.041,j===-3?tangerine:basalt);
    b.box(0,1.666,1.947,.812,.599,.295,cocoa);
    b.box(0,1.526,2.101,.796,.322,.031,ink);
    b.box(0,1.806,1.964,1.367,.439,.344,basalt);
    b.box(0,1.817,2.147,1.297,.376,.061,root);
    let label=stationGlass();label.position.set(0,1.815,2.186);rig.add(label);
    for(let s of sides)l.box(.608*s,1.813,2.186,.016,.291,.021,foam);
    let leds=new Batch(),tones=[foam,0xffc153,tangerine];
    const n=25;
    for(let j=0;j<n;j++){
        let x=(j-12)*.0284;
        for(let t=0;t<3;t++){
           let y=[0,.647,.88][t],h=[.64,.227,.12][t];
           leds.face([x-.01,y,0],[x+.01,y,0],[x+.01,y+h,0],[x-.01,y+h,0],tones[t])
        }
    }
    const bars=leds.mesh(motorLight,false);bars.position.set(0,1.397,2.126);
    const field=bars.geometry.attributes.position,base=field.array.slice();
    field.setUsage(T.DynamicDrawUsage);rig.add(bars);bars.userData.liveRibbon=true;
    // Small waybills and taped parcels up in the roof cubbies.
    b.box(0,2.002,1.98,1.753,.023,.344,brass);
    for(let j=-2;j<=2;j++)boxmail(b,art,j*.319,2.018,1.99,.302,.18-(j%2)*.016,.251,j+2);
    boxmail(b,art,.76,1.623,1.941,.217,.33,.276,4);
    boxmail(b,art,-.759,1.623,2,.216,.236,.292,1);
    boxmail(b,art,-.76,1.868,1.977,.222,.119,.228,3);
    for(let j=-2;j<=2;j++)l.box(j*.342,2.217,2.248,.269,.021,.076,day);
    rig.add(a.mesh(motorMetal),b.mesh(motorMetal),l.mesh(motorLight,false),art.mesh());
    return {rig,bars,sample(data){
       const pos=bars.geometry.attributes.position;
       for(let j=0;j<n;j++){
          let index=Math.round(1+Math.pow(j/24,1.584)*77);
          let amp=data?Math.max(data[index],data[index+1],data[index+2]):0;
          let h=.011+.197*cap((amp-19)/221)**1.52;
          for(let i=0;i<12;i++){
             let t=(j*12+i)*3+1;
             pos.array[t]=base[t]*h
          }
       }
       pos.needsUpdate=true
    }}
}
export function mobileStudio(root,color){
    const wings=sides.map(s=>door(s,color)),deck=receiver();
    root.add(deck.rig,...wings);
    const step=(value,song,mute,bins)=>{
       const f=cap(value);
       for(let i=0;i<2;i++)wings[i].rotation.y=sides[i]*2.277*f;
       deck.rig.visible=f>.009;
       if(deck.rig.visible){
           tune(song,mute);deck.sample(mute?null:bins)
       }
    };
    step(0);return step
}
