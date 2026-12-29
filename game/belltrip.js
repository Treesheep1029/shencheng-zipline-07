import {railPoint,sail,placesInSky,positionAt} from './sailplan';
const notes=[
   ['第一声风铃','看见金色再松手。外滩的万国建筑群，会从第一只铜铃下钻出来。',18.62,.02,0,'000'],
   ['潮水铃','江风能把人举多高？沿着蓝色灯带，追上灯塔边的船。',6.21,0,0,'0000'],
   ['吊臂上的汽笛','码头的汽笛有长有短，铜铃之间的距离也会跟着变。',17.53,.05,1,'0-+0'],
   ['花粉快信','趁风车还没转过半圈，把一包海棠花粉送去船尾。',8.71,0,1,'0++--'],
   ['湖心的回信','晨雾里，顺着岛上灯塔的方向，沿两列花瓣越过湖面。',6.44,.21,1,'--++-0'],
   ['小桥夜话','铃下是一场船灯会。灯笼靠得很近，试着保住连击。',20.48,0,2,'0-++-0'],
   ['九曲飞花','九曲桥和宝塔顶之间有一阵斜风。提前向花印转身。',19.56,.08,2,'+-+--++'],
   ['未眠频道','广播塔发出一道短波，七枚铜铃依次收到消息。',22.94,.39,2,'--+0-++'],
   ['落日长弧','展馆上的红色屋檐，映出空中翻身的影子。离索后试试翻滚。',18.37,0,3,'0++--+-0'],
   ['末班游乐场','穿过最后一圈灯火。星轮转到顶端，末班船刚好靠岸。',19.75,.071,3,'+--+0-++-0']
];
export const tones=[0xf74a61,0x10b6ba,0x7568e4,0xce335b];
export const waveNames=['学摆','借风','追光','长弧'];
export function alongWake(s,ship,d=s.d,y=s.y,x=s.x,out={}){
   const at=railPoint(ship.s-s.route.span+d);
   return positionAt(at,x,0,y,out)
}
export const bellRuns=notes.map(([name,desc,hour,rain,tier,sequence],index)=>{
   let next=33.226,place=placesInSky[index];
   const count=sequence.length,epoch=place.t-(2.147*count+1.583);
   const knots=Array.from(sequence,(mark,i)=>{
      const lane=mark==='+'?1:mark==='-'?-1:0;
      const r=tier===0?41.771:39.122+(i*3+index*2)%7;
      const gap=tier===0?85.041:76.347+(i*5+index)*7%19;
      const goal=tier===0?.399:.369+.023*((index*3+i)%7);
      const band=[.236,.194,.158,.131][tier];
      const j={i,r,gap,goal,band,x:0,y:r-12,d:next,
         flower:lane*[0,4.626,7.45,9.431][tier],ring:next+33.732,brass:(i+index)%4};
      next+=gap;
      return j
   });
   let span=knots.at(-1).d+136.217;
   const ship=sail(epoch),launch=railPoint(ship.s-span);
   const points=knots.map(k=>{
      let r=railPoint(ship.s-span+k.d);
      return {x:r.x,y:r.y+k.y,z:r.z}
   });
   const medals=[Math.round([970,1044,1081,1131][tier]*count),[757,812,842,874][tier]*count,[322,482,548,631][tier]*count];
   let gold=medals[0];
   let note='按住空格挂索，金色时松手。腾空后再次按住，最后按 Q 收索登船。';
   return {id:'bell'+(index+1),kind:'bellride',group:'liner',index,tier,name,place:place.name,desc,hour,rain,
      metric:'points',move:'air',origin:[launch.x,launch.y+4.708,launch.z,launch.a],points,
      epoch,span,knots,count,gold,medals,seconds:17+count*5.271,music:index%2?'moon':'rosebay',
      reward:270+count*91,hint:note+(tier?'左右调整，穿过海棠花。':'按 T 看辅助示范。')}
})

