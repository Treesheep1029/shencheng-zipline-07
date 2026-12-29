// The last angle identifies a real, unobstructed tangent into open space.
// In a score, a positive number is an unbounded lantern, a pair is a
// lantern either inside (-1) or outside (+1) the neutral orbit.
import {towers} from './towers';
const {PI,sin,cos,min,max,round}=Math;
const deg=PI/180;
export const folios=['第一卷 · 引灯','第二卷 · 张弛','第三卷 · 交错','终卷 · 织星'];
const list=[
  [0,'一颗明珠',1,80,450,[62,150,248,332],7.31],
  [5,'九层夜色',-1,100,450,[49,93,189,283,355],6.75],
  [7,'半空游乐场',1,250,450,[53,140,188,241,303,391],10.95],
  [12,'水中另一轮月',-1,250,540,[64,171,224,317,391,435],8.26],
  [4,'贴近天线',1,320,450,[43,[155,-1],[263,-1],343],5.51],
  [1,'云端大回旋',-1,190,450,[69,[142,1],[231,1],324],8.43],
  [3,'一线天光',-1,10,540,[[118,-1],196,260,[403,-1]],6.46],
  [14,'松梢听风',1,140,540,[[99,1],[157,1],252,311,427],9.38],
  [8,'桥柱间的风',1,300,630,[[124,-1],169,[365,1],430,529],8.82],
  [2,'春笋抽芽',-1,110,630,[41,[134,1],210,[358,-1],425,503],8.29],
  [10,'织金梭',-1,180,630,[[135,-1],[333,1],[511,-1]],8.36],
  [15,'花海风车',1,20,630,[[104,1],[252,-1],[392,1],[532,-1]],10.39],
  [9,'拆开一根纱',-1,130,810,[[115,-1],[317,1],386,[503,-1],[703,1]],11.73],
  [13,'屋檐挂双星',1,160,900,[[124,1],[321,-1],[518,1],[717,-1],793],11.07],
  [11,'银线穿针',1,350,900,[35,[164,-1],[341,1],[527,-1],[702,1],[795,1]],13.55],
  [6,'海上星图',-1,320,1080,[[71,1],[122,1],[290,-1],[488,1],548,[658,-1],726,[863,1],973],15.31]
];
export const levelY=(m,r)=>m.y-min(19.117,max(7.69,r*.436));
export const polar=(m,r,a)=>({x:m.x+sin(a)*r,z:m.z-cos(a)*r,y:levelY(m,r)});
export const helixes=list.map(([index,name,dir,last,length,notes,best],i)=>{
    let m=towers[index],start=(last-dir*length)*deg,stop=last*deg;
    let {x,y,z}=polar(m,m.radius,start);
    let volume=Math.floor(i/4);
    let points=notes.map(note=>{
        let [q,key]=Array.isArray(note)?note:[note,0];
        let a=start+q*dir*deg;
        let r=m.radius+((key<0?m.low:m.high)-m.radius)*(key?.68:0);
        let widen=key?Math.abs(r-m.radius)*.707+1.41:5.18;
        return {...polar(m,r,a),a:a+dir*PI*.5,q,key,rho:r,widen}
    });
    let finish=polar(m,m.radius,stop),fwd=stop+dir*PI*.5;
    const out=34;
    points.push({x:finish.x+sin(fwd)*out,y:finish.y+5,z:finish.z-cos(fwd)*out,a:fwd,q:length,key:0,widen:9.43,out:true});
    const assist='按住 4 绕楼，';
    const notesHint=volume===0?'依次点亮星灯。':i===4?'出现蓝灯时按住 W 收短。':i===5?'出现粉灯时按住 S 放长。':'蓝灯按住 W 收短，粉灯按住 S 放长。';
    return {
       id:'turn'+(i+1),kind:'orbit',group:'orbit',name,desc:m.line,index,i,dir,length,points,
       target:m,volume,start,stop,hour:m.hour,rain:[10,12,14].includes(i)?.526:0,
       hint:assist+notesHint+'等到金色提示再松手，穿过终点。T 开启辅助。',
       move:'air',origin:[x,y,z,start+dir*PI*.5],seconds:round(best*3+23),
       medals:[best,round((best*1.529+1)*10)/10,round(best*3+23)],
       music:['moon','paper','speed','sunrise'][volume],reward:345+volume*105+i*7,r:7
    }
})
