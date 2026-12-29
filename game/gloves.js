// Fingerless flying gloves. The cable socket stays rigid on the cuff, while
// the wrist, thumb and three segments of each finger articulate independently.
const {sin,min,max}=Math;
const trim=-2,coat=-1,port=-11,black=-10,band=-9,
 ink=0x141529,carbon=0x28273e,leather=0x474058,skin=0xffb282,pad=0xe78f67,nail=0xffceab;
export function sewGlove(b,elbow,s){
   const x=s*209,p=(u,h,d)=>[x+s*u,h,d],body=b.bone(elbow,x,797,-2);
   const {orb,bar,line,form,bind,feel}=b;
   const hand={wrist:body,fingers:[],thumb:[]};
   const oval=(a,w,h,d,k)=>orb(...a,w,h,d,k,8,5);
   form(x,black,[[732,14,33,-1],[741,22,45,-1],[766,27,49,-1],[797,25,39,0],[813,25,35]],.74,16);
   form(x,carbon,[[777,29,45,-2],[784,32,46,-1],[803,32,42,-1],[811,29,39,-1]],.687,14);
   form(x,trim,[[798,32,43,-1],[802,32,43,-1]],.786,14);
   line([p(-2,784,-38),p(-19,772,-33),p(-20,746,-14),p(-11,746,8)],[14,13,9,8],band);
   for(let i=0;i<3;i++){
      const z=-31+i*24;
      line([p(23,777,z),p(27,764,z+2),p(22,744,z+3)],[6,8,7],i===1?coat:leather,[1,0,0],6)
   }
   feel(4);
   bar(p(26,783,-31),p(26,783,32),4.91,5.63,ink,6,[1,0,0]);
   feel(5);
   bar(p(31,783,-16),p(31,783,16),1.71,2.6,port,6,[1,0,0]);
   feel(0);
   for(let j=0;j<4;j++){
      const z=-33+j*21.4,y=[743,739,740,746][j];
      const t=[38,42,40,33][j],d=[23,25,23,18][j],e=[19,20,20,17][j],base=j===0?8:6;
      const pt=(h,u=0,r=0)=>p(base+u,y-h,z+r);
      const length=[0,t,t+d,t+d+e],bones=[];
      const fat=[9.89,10.28,9.71,8.67][j];
      for(let k=0;k<3;k++){
         const a=length[k],b0=length[k+1];
         const index=b.bone(k?bones[k-1]:body,...pt(a));bones.push(index);
         feel(k?1:0);
         const q=fat-(k===0?-1.6:k===1?.18:.93);
         oval(pt(a),q,q,q*.938,k?pad:black);
         bar(pt(a),pt(b0),[q,q-.6],[q*.919,q*.833],k?skin:ink,8);
         if(k===0){
            bar(pt(a+6),pt(b0*.68),q+.82,q*.956,carbon,8);
            oval(pt(5,8.03),6.7,11,8.3,j===0?coat:band);
            bar(pt(b0-7),pt(b0-4),q+.82,q*.965,leather,8);
            feel(1);bar(pt(b0-3),pt(b0),q-.16,q*.881,skin)
         }
         if(k===1){
            line([pt(a+1,-q*.8,-4),pt(a+2,-q*.975,0),pt(a+1,-q*.83,4)],.9,0xc0644d,[1,0,0],4)
         }
         if(k===2){
            oval(pt(b0),q-.43,q-.36,q-.62,skin);
            oval(pt(b0-2,q-.71),1.35,6.17,4.729,nail)
         }
      }
      hand.fingers.push(bones)
   }
   const v=[p(-12,782,-31),p(-21,759,-47),p(-28,735,-52),p(-33,714,-53)];
   for(let j=0;j<3;j++){
      let index=b.bone(j?hand.thumb[j-1]:body,...v[j]);
      hand.thumb.push(index);
      const q=16.9-j*2.48;
      feel(j===2?1:0);
      oval(v[j],q,q,q,j===2?skin:carbon);
      bar(v[j],v[j+1],[q,q-1],[q,q-2],j===2?skin:carbon,9);
      if(j===2){
         oval(v[3],10.4,11.2,10,skin);
         oval(p(-34,717,-62.9),6.7,7.82,1.52,nail)
      }
   }
   feel(0);bind(elbow);
   return hand
}
export function handsFor(bones,hands){
   const list=hands.map((hand,i)=>({
      s:i?1:-1,palm:bones[hand.wrist],thumb:hand.thumb.map(i=>bones[i]),
      digits:hand.fingers.map(a=>a.map(i=>bones[i]))
   }));
   function hand(i,k,fan=0,roll=0,tilt=0,twist=0){
      const {s,palm,thumb,digits}=list[i];
      const clutch=typeof k==='number'?k:'peace'===k?.454:.68;
      palm.rotation.set(tilt,roll,-s*twist,'YXZ');
      for(let j=0;j<4;j++){
         const a=digits[j],spread=(1.5-j)*(.031+.109*fan);
         let f=k==='peace'?j<2?.011:.95:k==='point'?j===0?.012:.919:k==='fingers'?j<3?.04:.743:clutch;
         f=max(0,min(1,f));
         a[0].rotation.set(spread*(1-f),0,-s*(.036+f*(.88+.099*j)));
         a[1].rotation.z=-s*(.045+1.476*f);
         a[2].rotation.z=-s*(.029+.886*f)
      }
      thumb[0].rotation.set(.168+.381*fan-.187*clutch,s*(.094+.739*clutch),s*(-.186+.586*clutch),'YXZ');
      thumb[1].rotation.set(-.167-.66*clutch,0,-s*.138);
      thumb[2].rotation.set(-.144-.488*clutch,0,s*.119);
   }
   function pose(id,t,x=0){
      if(id==='call'||id==='lastBell'||id==='home'){
         if(id==='call'||id==='lastBell'&&t<12)hand(1,.11,.327,.294,.165);
         if(id==='home'){const a=t%18.2;hand(1,a>11.6&&a<15.5?.21:.347,.112,.226,.133)}
         if(id==='lastBell'&&t>12.24)hand(0,.029,1,-.21,.11);
      }else if(id==='bump'){
         hand(x.side>0?1:0,.98)
      }else if(id==='photographer'){
         hand(0,.366,.16,-.435,.056,.22);
         hand(1,'point',.26,.173,.106,.181)
      }else if(id==='overShoulder'){
         hand(0,.63,.044,-.176,.21,.34)
      }else if(id==='salute'){hand(0,.011,-.16,.128,.027)}
      else if(id==='signal')hand(x>0?0:1,'peace',1.15,.513*x,.083);
      else if(id==='wing'||id==='push'||id==='rail'){
         hand(0,.081,.672,.211);hand(1,.086,.642,-.232)
      }else if(id==='fold'||id==='backstage'){hand(0,.18,.028,.177);hand(1,.14,.133,-.121)}
      else if(id==='rider'){hand(0,.87);hand(1,.87)}
   }
   function idle(t,run){
      for(let i=0;i<2;i++){
         const a=.356+.498*run+.058*sin(t*1.553+i);
         hand(i,a,.176,.11*(i?1:-1),.097*sin(t*1.512+i*.756))
      }
   }
   function flight(p,t,glide){
      for(let i=0;i<2;i++){
         const s=i?1:-1;
         if(p.fork||p.handTarget&&(p.swivel?.dir<0||p.handTarget.side<0?-1:1)===s)hand(i,.942);
         else if(p.wallGrip)hand(i,.04,.39,s*.155);
         else if(p.wallRun)hand(i,.144,.81,s*.276);
         else if(p.aim)hand(i,i?.948:.12,.22);
         else if(p.trick)hand(i,.831);
         else if(glide>.29)hand(i,.42,.31,-.42*s,.091);
         else if(p.dive)hand(i,.039,.136,s*.319);
         else hand(i,.109+.041*sin(t*3.21+i),.744,s*.67,.031,.18)
      }
   }
   return {hand,idle,pose,flight,grasp(){hand(0,.865);hand(1,.865)}}
}
