// Courier helmet. The visor, seal, chin vents and hinge lamps follow the
// actual head joint, including in the reflected street and the showroom.
import * as T from 'three';
import {Batch} from './scenery';
import {privacy} from './lacquer';
import {sides,tau,ink,coal,pewter,steel,chrome,day,amber,blue,ice,point,bevel,loft,roll,rim,metal,motorLight,cut,blend,intarsia} from './fairing';
const {sin,cos,abs,PI,max}=Math;
export function courierHelmet(color){
   const root=new T.Group(),b=new Batch(),gl=new Batch(),view=new Batch();
   const low=cut(color,.31),crest=blend(color,day,.23);
   const edge=(a,h,push=0)=>{
      const u=abs(a)/1.56;
      const k=1.-.06*(h-.3)**2;
      const y=.079+.052*u**1.7+h*(.154-.055*u);
      const r=.211+.0235*sin(h*3.142)-.011*h;
      return [(.1759+push)*k*sin(a),y,-.014-(r+push)*cos(a)]
   };
   // The rim of the shield is also the open edge of the shell. Carry the
   // same sections around the back, then bridge precisely behind the hinge.
   const step=PI/28;
   function section(a){
      const dy=max(-cos(a),0),front=cos(a)>-.0001;
      const circle=(w,h,d,z=0)=>[w*sin(a),h,z-d*cos(a)];
      const lip=front?edge(a,0):circle(.175,.131-.061*dy,.207,-.014);
      const brow=front?edge(a,1):circle(.1707,.2302,.218,-.014);
      const toe=max(0,cos(a));
      return [
        circle(.085,.021,.102,.005),
        circle(.125,.003+.036*dy,.171,-.001),
        circle(.148,.018+.021*dy,.204,-.003*toe),
        circle(.165,.078-.026*dy-.028*toe,.211,-.01),
        lip,brow,
        circle(.16,.269-.002*toe,.185,.003),
        circle(.135,.301,.151,.009),
        circle(.101,.326,.117,.013),
        circle(.056,.343,.067,.019),
        [0,.35,.019]
      ]
   }
   const stripe=([x,,z])=>{
      const slope=z/.222;
      return (abs(x)-.04+.029*slope*slope)/(.046-.016*slope*slope)
   };
   for(let i=-28;i<28;i++){
      const a=step*i,d=step*(i+1),k=abs(i+.5);
      const p=section(a),q=section(d);
      const colors=[ink,coal,k<12?color:low,k<5?ink:coal,k>21&&k<26?low:0x242640,ink,k>18?low:0x272746,0x272746,ink,ink];
      for(let j=0;j<colors.length;j++){
         if(j===4&&k<14)continue;
         if(j>=5){
            const stops=[[0,colors[j]],[.094,day],[.968,k<14?color:crest],[1.05,low]];
            intarsia(b,[p[j],q[j],q[j+1]],stripe,stops,colors[j]);
            if(j!==9)intarsia(b,[p[j],q[j+1],p[j+1]],stripe,stops,colors[j])
         }else b.face(p[j],q[j],q[j+1],p[j+1],colors[j])
      }
      if(k>=14)continue;
      for(let j=0;j<6;j++){
         const v=j/6,w=(j+1)/6;
         const shade=[0x171c42,0x123767,0x125579,0x22647b,0x325677,0x18335b][j];
         view.face(edge(a,v),edge(d,v),edge(d,w),edge(a,w),shade)
      }
      for(let t of [0,1]){
         point(b,edge(a,t),edge(d,t),t?.009:.006,ink,5);
         if(t)point(gl,edge(a,1.032,.006),edge(d,1.032,.006),.0027,ice,4);
         else point(b,edge(a,-.046),edge(d,-.046),.0048,color,5)
      }
   }
   // A diagonal reflection has to conform to both axes of the visor.
   for(let s of sides){
      const p=(x,y,z)=>[s*x,y,z];
      for(let [a,u,width,c] of [[.667,.899,.152,0x427e9a],[.579,.804,.025,0x82c4cb],[1.152,1.229,.041,0x307995]]){
         const at=(j,d)=>edge(s*(a+(u-a)*j/6+d),.081+.146*j,.0028);
         for(let j=0;j<6;j++)view.face(at(j,0),at(j,width),at(j+1,width),at(j+1,0),c)
      }
      roll(b,[[.146*s,.052],[.175*s,.061,ink],[.184*s,.054,pewter],[.186*s,.036,coal],[.188*s,.012,steel],[.188*s,0,ink]],20,.157,.029);
      rim(gl,.188*s,.157,.029,.036,.04,blue,20,.31,5.66);
      for(let j=0;j<4;j++){
         const a=tau*j/4;
         rim(b,.19*s,.157+.046*cos(a),.029+.046*sin(a),0,.004,chrome,5)
      }
      // The pinion repeats the shape of the fairing light.
      bevel(b,[p(.177,.169,.066),p(.15,.224,.14),p(.099,.254,.238),p(.131,.186,.177),p(.151,.154,.125)],[s*-.017,-.009,-.006],color,low);
      point(gl,p(.178,.174,.076),p(.107,.245,.22),.004,amber,5,.001);
      point(b,p(.171,.11,.062),p(.127,.131,.176),.012,ink,4,.022);
      bevel(b,[p(.035,.021,-.216),p(.103,.037,-.187),p(.155,.102,-.068),p(.143,.043,-.016),p(.072,.001,-.169)],[s*-.018,0,0],color,coal);
      for(let j=0;j<3;j++)point(b,p(.098+j*.013,.046+j*.007,-.199+j*.021),p(.123+j*.012,.07+j*.006,-.172+j*.021),.005,ink,4)
   }
   loft(b,[[-.241,.034,.062,.037],[-.224,.018,.083,.066],[-.192,.003,.08,.104],[-.163,.004,.056,.117]],coal,12,.68);
   for(let i=-2;i<=2;i++)b.box(.013*i,.047,-.242,.006,.019,.003,pewter);
   point(gl,[-.035,.026,-.233],[.035,.026,-.233],.003,blue,5);
   b.box(0,.136,.199,.18,.028,.021,ink);
   gl.box(0,.14,.211,.164,.007,.009,0xff3434);
   root.add(metal(b),metal(gl,motorLight,false),metal(view,privacy(),false));
   return root
}
