import * as T from 'three';
import {Batch} from './scenery';
import {cyl,halo,TAU,ellipse} from './atelier';
const {sin,cos,PI,pow,abs,min,max}=Math;
const pale=0xfff9e7,ivory=0xffe1d8,honey=0xffcd63,mint=0x62f5e7,gold=0xf0a933,ochre=0xb66017,
      green=0x118876,dark=0x112e47,cherry=0xd52558,garnet=0x920f44,violet=0x471637;
const strut=(b,x,y,r,c,g=r)=>b.rod(...x,...y,r,g,c,6);
function mount(node,b,c,armor,glow){
   node.add(b.mesh(armor),c.mesh(glow,false));return node
}
// Cupped leaves use six curved cross sections, a darker lining under the
// lip, a centre vein and flanking arcs of hammered gold.
function sail(b,c,len,half,rise,angle,dip,leaf,index){
    const base=leaf?dark:index%2?0xd24e68:0xe86783;
    const tone=leaf?0x0fad94:ivory;
    const cream=leaf?0xa5f7c2:pale;
    const edge=leaf?0x087a7c:0xffb29e;
    function pt(t,w,l=0){
       const m=pow(max(0,sin(PI*pow(t,1.148))),leaf?.743:.519);
       const y=rise*t+dip*sin(PI*t)+w*w*.109*m+.038*w*t;
       const z=half*w*(.018+m)+t*t*.127-.074*sin(PI*t);
       const a=angle+.251*t;
       return [t*len*cos(a)-sin(a)*z,y+l,t*len*sin(a)+cos(a)*z]
    }
    for(let k=0;k<13;k++){
        const t=k/13,u=(k+1)/13;
        for(let i=-3;i<3;i++){
           const p=i/3,q=(i+1)/3;
           const v=abs(i+.5),shade=k<2?base:k<5?tone:cream;
           const paint=v>2?edge:v<1&&k<9?tone:shade;
           b.face(pt(t,p),pt(t,q),pt(u,q),pt(u,p),paint);
           b.face(pt(t,p,-.037),pt(u,p,-.037),pt(u,q,-.037),pt(t,q,-.037),v>2?base:leaf?green:ivory);
        }
        for(let d of [-1,1]){
           b.face(pt(t,d),pt(t,d,-.037),pt(u,d,-.037),pt(u,d),gold);
           strut(c,pt(t,d,.007),pt(u,d,.007),.0091,k===12?honey:gold);
           if(leaf&&k>=3&&k<11&&k%2)strut(c,pt(t,0,-.046),pt(t+.173,d*.79,-.039),.0064,honey)
        }
        if(k<12){
           strut(c,pt(t,0,.009),pt(u,0,.009),.014*(1-t)+.005,k<4?gold:honey);
           strut(c,pt(t,0,-.042),pt(u,0,-.042),.011*(1-u)+.004,honey)
        }
    }
    const q=pt(.892,.14,.041);
    ellipse(c,...q,.029,.027,.04,leaf?pale:honey,7,4)
}
export function magnolia(outer,armor,glow){
    const b=new Batch(),c=new Batch(),sails=[];
    for(let t of [-1,1]){
       b.rod(.016,.017,.13*t,.831,.076,.061*t,.074,.054,dark,7);
       c.rod(.063,.047,.129*t,.78,.096,.077*t,.016,.014,mint,6);
       sail(b,c,t<0?2.51:2.09,.249,.128,t<0?-.487:.694,-.164,true,2)
    }
    for(let k=0;k<7;k++){
       const o=new T.Group();outer.add(o);o.position.set(.106,.096,.124);
       const leaf=new Batch(),trim=new Batch();
       const angle=-.593+k*.252;
       const len=2.95-.077*k-.013*k*k;
       sail(leaf,trim,len,.329-.013*k,.297+.816*sin(PI*(k+.33)/6.45),angle,.049+.119*cos(k*1.688),false,k);
       sails.push(mount(o,leaf,trim,armor,glow))
    }
    cyl(b,.172,.094,.129,.164,.278,green,15,.292);
    halo(c,.172,.271,.129,.266,.02,honey,24);
    ellipse(b,.172,.281,.129,.207,.132,.217,gold,16,9);
    for(let k=0;k<12;k++){
       const t=k*TAU/12,x=.172+cos(t)*.238,z=.129+sin(t)*.238;
       const p=[x,.394+.129*sin(t*3),z+.072];
       strut(c,[.172,.212,.129],p,.012,ochre,.023);
       ellipse(c,...p,.041,.067,.039,k%2?honey:pale,6,4)
    }
    mount(outer,b,c,armor,glow);
    return (t,blend,reach,side)=>{
       const shut=1-min(1,blend*(.29+.71*reach));
       for(let k=0;k<7;k++){
           const h=sails[k],u=t*2.96-k*.561+side*.231;
           h.rotation.y=shut*(k-2.892)*.186+.026*sin(u);
           h.rotation.z=-.125*shut+.082*sin(u-.59);
           h.rotation.x=cos(u+.41)*.054
       }
    }
}
function suspender(side,b,c){
    const plum=side<0?garnet:cherry;
    const pt=(i,d,p=0)=>{
        const t=i/14;
        return [t*(2.67-.75*side)+.14+sin(PI*t)*.123,-.283*t-.106*sin(PI*t)+p,.173+1.166*t+.572*side*t+.141*d*(1-t*t)+.293*sin(PI*t)]
    };
    for(let j=0;j<14;j++){
       b.face(pt(j,-1),pt(j,1),pt(j+1,1),pt(j+1,-1),j>11?honey:plum);
       for(let d of [-1,1])strut(c,pt(j,d,.007),pt(j+1,d,.007),.014,j>10?pale:gold)
    }
}
function petals(armor,glow){
   const b=new Batch(),c=new Batch(),node=new T.Group();
   const tones=[0xfc7196,0x46dbc8,0xff993c,0x92cfff];
   const pt=(angle,r,y=0)=>[r*cos(angle),y,r*sin(angle)];
   halo(c,0,.01,0,1.018,.016,honey,48);
   halo(c,0,.012,0,1.127,.008,pale,48);
   for(let i=0;i<12;i++){
      const a=i*TAU/12,tint=tones[Math.floor(i/3)];
      for(let f of [-1,1]){
         const q=(t,w=0)=>{
            const r=.236+t*1.109;
            const fan=sin(PI*t)*.186;
            return pt(a+f*fan*w+.175*t,r,.184*sin(t*PI)-.02*t+.084*w*w)
         };
         for(let j=0;j<9;j++){
           const p=j/9,m=(j+1)/9;
           b.face(q(p),q(p,.82),q(m,.82),q(m),j<2?violet:j<5?garnet:f===1?tint:pale);
           c.face(q(p,.82),q(p,1),q(m,1),q(m,.82),j>6?tint:honey);
           if(f<0)strut(c,q(p),q(m),.0133,honey)
         }
      }
      b.rod(...pt(a,.171,.012),...pt(a+.447,.577,-.032),.033,.055,cherry,5);
      const cut=pt(a-.091,1.129,.052);
      ellipse(c,...cut,.063,.046,.073,i%3?tint:honey,7,5);
      if(!(i%3)){
         c.face(pt(a-.203,1.073,.032),pt(a-.061,1.289,.086),pt(a-.127,1.51,.142),pt(a-.161,1.245,.092),tint);
         strut(c,pt(a-.143,1.174,.064),pt(a-.127,1.51,.142),.016,pale,.007)
      }
   }
   cyl(b,0,-.105,0,.31,.357,[cherry,violet],16,.291);
   for(let u of [-1,1]){
      halo(c,0,.165*u,0,.334,.023,honey,24);
      ellipse(b,0,.166*u,0,.24,.169,.244,cherry,16,7);
      ellipse(c,0,.287*u,0,.14,.109,.143,honey,16,8);
      for(let i=0;i<6;i++){
         const a=i*PI/3;
         c.face(pt(a,.068,.341*u),pt(a-.317,.193,.29*u),pt(a+.119,.267,.218*u),pt(a+.409,.183,.291*u),pale)
      }
   }
   return mount(node,b,c,armor,glow)
}
export function flowerWind(outer,armor,glow){
   const b=new Batch(),c=new Batch(),hub=new T.Group();
   hub.position.set(1.342,.526,.338);outer.add(hub);
   for(let d of [-1,1]){
       strut(b,[.01,.034,.171*d],[1.38,.487,.352+.104*d],.063,violet,.121);
       strut(c,[.069,.114,.187*d],[1.38,.568,.352+.114*d],.022,honey,.031);
       suspender(d,b,c);
   }
   const rings=petals(armor,glow);hub.add(rings);
   const bells=[];
   for(let k=0;k<3;k++){
      const theta=k*1.024-.983;
      const m=new T.Group();m.position.set(1.436+1.014*sin(theta),.021,.433+.507*cos(theta));
      const wood=new Batch(),shine=new Batch();
      const length=.25+.28*cos(theta);
      strut(shine,[0,0,0],[0,-length,0],.014,honey);
      cyl(wood,0,-length-.283,0,.268,.186,[gold,cherry],9,.093);
      halo(shine,0,-length-.265,0,.193,.017,pale,16);
      ellipse(shine,0,-length-.316,0,.063,.067,.064,honey,7,4);
      strut(wood,[0,-length-.361,0],[0,-length-.652,.1],.017,garnet,.078);
      outer.add(m);mount(m,wood,shine,armor,glow);bells.push(m)
   }
   mount(outer,b,c,armor,glow);
   return (t,blend,reach,side)=>{
      hub.rotation.x=.811+.091*sin(t*2.344+.433*side);
      hub.rotation.z=.173+cos(t*3.95)*.082;
      rings.rotation.y=t*.786+side*.173+.137*sin(t*1.431);
      const pulse=.928+.072*reach;
      rings.scale.setScalar((.688+.312*blend)*pulse);
      for(let k=0;k<3;k++)bells[k].rotation.x=-.781-.28*reach+.112*cos(t*5.616+k*1.505+side*.312)
   }
}
