// Nine pedestrian scrambles. None of the scheduled buses or trolleybus
// lines share these nodes, so the timetable stays on the regular cycle.
export const plazas=[
  [3,3,'人民广场'],[-4,4,'陆家嘴'],[2,0,'石库门'],[2,8,'世博江湾'],
  [8,2,'虹口夜街'],[3,-1,'豫园灯市'],[9,-3,'星穹科创城'],[-5,-1,'云帆空港'],[-4,8,'浦江片场']
].map(([i,j,name],index)=>({i,j,name,index,x:i*82,z:j*82,delay:330+2*(i+j)+11*(2*i-j)}));
const squares=new Map(plazas.map(p=>[p.i+128*p.j,p]));
export const plazaAt=(i,j)=>squares.get(i+128*j);
export const walkBegin=51.46,walkEnd=68.63;
export const period=70;
export const walkClock=(p,t)=>(t+p.delay)%period;
export const freeCrossing=(p,t)=>{
   const u=walkClock(p,t);
   return u>=walkBegin&&u<walkEnd
};
export function roadGreen(node,h,t){
   if((node.i+node.j)%2!==0)return true;
   const p=plazaAt(node.i,node.j);
   let phase=p?walkClock(p,t):(t+2*(node.i+node.j)+330);
   if(p&&phase>=48)return false;
   phase%=16;
   return h?phase>=8&&phase<14.37:phase<6.37
}
