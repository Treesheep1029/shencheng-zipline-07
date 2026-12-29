import {Batch} from './scenery';
import {sides,tau,brass,chrome,pewter,basalt,coal,ink,red,steel,day,tangerine,point,roll,bevel,rim,metal} from './fairing';
const {sin,cos,PI}=Math;
const tread=0x151524,rubber=0x1b1a27,cord=0x272735;
const tyre=[[-1,.265],[-1,.297],[-.908,.319],[-.734,.333],[-.461,.344],[-.202,.349],[0,.351],[.202,.349],[.461,.344],[.734,.333],[.908,.319],[1,.297],[1,.265]];
// Distance from axle to the supporting plane for any wheel camber.
// Match the tread's compound curve. Its cross-section isn't a circle.
export function rollingRadius(normal,front){
   const f=Math.abs(normal)*(front?.071:.097),r=Math.sqrt(Math.max(0,1-normal*normal));
   let height=0;
   for(let j=6;j<tyre.length;j++)height=Math.max(height,f*tyre[j][0]+r*tyre[j][1]);
   return height
}
const cache=[];
function rotor(b,s,r,hub){
   const x0=s*hub,x1=s*(hub+.006),x2=s*(hub+.008);
   roll(b,[[x0,r-.038],[x0,r,pewter],[x1,r,chrome],[x1,r-.036,steel],[x0,r-.038,basalt]],36);
   rim(b,x2,0,0,r-.032,r-.029,chrome,38);
   rim(b,x2,0,0,r-.011,r-.009,pewter,38);
   for(let j=0;j<24;j++){
      const a=j*PI/12,off=j%2?.014:.022;
      let y=(r-off)*cos(a),z=(r-off)*sin(a);
      rim(b,x2+s*.0009,y,z,.0002,.0046,ink,5);
   }
   for(let i=0;i<7;i++){
      const a=tau*i/7;
      const p=(u,q)=>[x0,u*cos(a+q),u*sin(a+q)];
      bevel(b,[p(.029,-.52),p(.066,-.36),p(r-.032,.21),p(r-.036,.419),p(.056,.131),p(.031,.523)],[-s*.008,0,0],pewter,ink);
      rim(b,x2,p(r-.036,.31)[1],p(r-.036,.31)[2],.0,.0079,brass,8);
      rim(b,x2+s*.001,p(.052,0)[1],p(.052,0)[2],.0,.0058,chrome,6)
   }
}
export function alloy77(front){
   const key=front?0:1;
   if(cache[key])return cache[key].clone();
   const b=new Batch();
   const w=front?.071:.097;
   roll(b,tyre.map(([x,r],i)=>[x*w,r,i<=2||i>=11?tread:i===3||i===10?cord:rubber]),48);
   point(b,[-w*.96,0,0],[w*.96,0,0],.038,pewter,20);
   for(let s of sides){
      const x=w*s,blade=x*.384;
      // Tyre shoulder, broken rim tape, valve and radius cut-outs.
      roll(b,[[x,.279],[x,.254,cord],[x*.901,.244,steel],[x*.575,.232,basalt],[0,.232,coal]],42);
      rim(b,x*1.014,0,0,.264,.27,pewter,48);
      rim(b,x*1.014,0,0,.285,.29,basalt,48);
      rim(b,x*.958,0,0,.248,.255,tangerine,48);
      rim(b,x*.966,0,0,.247,.249,chrome,48);
      const sidewall=(i,a)=>{
         let [h,k]=tyre[i];
         return [x*h,(k+.0012)*cos(a),(k+.0012)*sin(a)]
      };
      for(let j=0;j<30;j++){
         let a=j*tau/30+s*.067;
         let v=front?1:-1;
         for(let j=6;j<11;j++){
            const p=a+v*(j-6)*.032,q=p+v*.032;
            b.face(sidewall(j,p),sidewall(j,p+.018),sidewall(j+1,q+.016),sidewall(j+1,q),j===10?basalt:ink)
         }
      }
      for(let j=0;j<3;j++){
         const a=j*tau/3;
         rim(b,x*1.027,0,0,.302,.311,pewter,7,a,.414);
         for(let k=0;k<4;k++){
            rim(b,x*1.016,0,0,.271,.28,k===0?day:steel,2,a+k*.057,.031)
         }
         rim(b,x*.981,0,0,.25,.256,day,4,a+.34,.328);
         rim(b,x*.981,0,0,.25,.256,red,5,a+.85,.57)
      }
      point(b,[.056*s,0,0],[.103*s,0,0],.046,basalt,16,.039);
      rim(b,.084*s,0,0,.026,.048,tangerine,20);
      rim(b,.092*s,0,0,.015,.032,chrome,18);
      for(let i=0;i<6;i++){
         const angle=tau*i/6;
         const p=(k,a,wide=1)=>[blade*wide,k*cos(a+angle),k*sin(a+angle)];
         // A tapering Y in two finishes. Negative space leaves the brake
         // carrier visible through the far half of each wheel.
         bevel(b,[p(.027,-.482),p(.071,-.315),p(.231,.101,1.37),p(.242,.185,1.37),p(.111,.137),p(.047,.406)],[-blade,0,0],steel,basalt);
         bevel(b,[p(.091,.049),p(.164,.133),p(.244,.388,1.27),p(.238,.462,1.27),p(.166,.364),p(.118,.198)],[-blade*.69,0,0],pewter,ink);
         b.face(p(.091,-.23,1.06),p(.097,-.149,1.06),p(.235,.153,1.459),p(.235,.108,1.452),chrome)
      }
      if(front||s>0)rotor(b,s,front?.162:.133,front?.076:.095);
      else{
         rim(b,-.108,0,0,.052,.114,brass,32);
         rim(b,-.11,0,0,.066,.11,basalt,32);
         for(let j=0;j<18;j++){
            const a=tau*j/18;
            rim(b,-.113,.089*cos(a),.089*sin(a),0,.009,ink,6);
            rim(b,-.116,0,0,.098,.121,j%2?brass:steel,3,a,.162)
         }
      }
   }
   cache[key]=metal(b);return cache[key].clone()
}
