import * as T from 'three';
import {Batch} from './scenery';
const {sin,cos,PI,max,min}=Math,tau=PI*2;
const black=0x14203b,bronze=0x9f4d1c,brass=0xe0953e,gold=0xffbd51,mist=0xfffaab,damask=0x9e1536,scarlet=0xf43c3a;
const glass=[0x106f8a,0x26d1b1,0xffbe54,0xaf2944,0x169fa9,0x1b4572,0xe5473a];
const fit=(b,u,w,r,c,top=r)=>b.rod(...u,...w,r,top,c,6);
const row=(b,line,r,col,loop=true)=>{
   for(let j=0;j<line.length-1+Number(loop);j++)fit(b,line[j],line[(j+1)%line.length],r,col)
};
const join=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
function panes(k){
 const edge=new Batch(),glasslight=new Batch();
 // Asymmetrical pointed arches, each built on its own hinged rib.
 const length=[2.673,2.343,1.982,1.597][k],radius=.405-.018*k;
 const mark=(x,z,h=0)=>[length*x,.161*length*x+.062*sin(x*PI)+h,z*radius];
 const l=mark(.133,0),m=mark(.521,0,.017),n=mark(.796,0,.057),v=mark(1,0),root=mark(-.016,0);
 for(let side of [-1,1]){
    const a=mark(.263,side*.584),b=mark(.494,side),d=mark(.706,side*1.088),e=mark(.851,side*.87);
    edge.face(root,a,m,null,side>0?damask:black);
    edge.face(a,b,m,null,glass[(k+3)%7]);
    edge.face(m,b,d,n,glass[(k+1)%7]);
    edge.face(n,d,e,null,glass[(k+2)%7]);
    edge.face(n,e,v,null,side>0?damask:scarlet);
    row(edge,[root,a,b,d,e,v],.027,[black,black,brass,bronze]);
    row(edge,[a,l,m,b],.011,brass,false);
    row(edge,[b,n,d],.009,bronze,false);
    row(glasslight,[d,n,e],.009,gold,false);
    fit(glasslight,join(n,v,.23),v,.019,k===0?mist:gold,.004);
    const pale=k%2?0xffa357:0x60ffff;
    const o=mark(.622,.56*side,.048);
    glasslight.face(join(m,n,.12),join(b,d,.37),o,join(m,n,.744),pale);
    const curve=[];
    for(let i=0;i<=9;i++){
       const q=PI*i/9;
       curve.push(mark(.433+.089*cos(q),side*(.263+.406*sin(q)),.049))
    }
    row(edge,curve,.01,brass,false);
    if(side<0)row(glasslight,[join(a,b,.53),b,d,e],.009,pale,false)
 }
 fit(edge,root,m,.034,bronze,.019);
 fit(glasslight,mark(.053,0,.033),mark(.396,0,.044),.012,mist,.006);
 fit(edge,mark(.422,0,.046),mark(.46,0,.072),.059,scarlet,.021);
 fit(glasslight,mark(.436,0,.064),mark(.45,0,.095),.022,mist,.011);
 const tip=mark(1.035,0,.086);
 fit(edge,v,tip,.044,brass,.014);
 return [edge,glasslight]
}
export function roseWindow(outer,armor,glow){
 const root=new T.Group(),crown=new T.Group(),arms=[];
 outer.add(root);root.add(crown);
 for(let j=0;j<4;j++){
    const arm=new T.Group(),[frame,pane]=panes(j);
    arm.add(frame.mesh(armor),pane.mesh(glow,false));
    arm.position.set(.072-j*.047,.078-j*.056,-.064+j*.116);
    arms.push(arm);root.add(arm)
 }
 const center=new Batch(),lights=new Batch();
 const pt=(a,r,h)=>[r*cos(a),h,r*sin(a)];
 for(let i=0;i<24;i++){
    const a=tau*i/24,d=a+tau/24;
    center.face(pt(a,.482,.222),pt(d,.482,.222),pt(d,.442,.22),pt(a,.442,.22),i%3?black:scarlet);
    center.face(pt(a,.478,.136),pt(a,.481,.219),pt(d,.481,.219),pt(d,.478,.136),i%3?bronze:brass);
    fit(center,pt(a,.488,.218),pt(d,.488,.218),.017,gold);
    fit(lights,pt(a,.423,.221),pt(d,.423,.221),.014,mist)
 }
 for(let j=0;j<8;j++){
    const a=tau*j/8,q=pt(a,.442,.23),l=pt(a-.364,.246,.32),r=pt(a+.364,.246,.32),s=pt(a,.082,.252);
    center.face(l,q,r,s,j%2?scarlet:0x155f6d);
    row(center,[q,l,s,r],.016,brass);
    lights.face(join(s,q,.31),join(l,q,.14),join(q,s,.29),join(r,q,.14),j%2?0xff963c:0x58ffde)
 }
 center.rod(0,0,0,0,.312,0,.136,.153,black,12);
 center.rod(0,.312,0,0,.36,0,.169,.119,gold,12);
 lights.rod(0,.36,0,0,.453,0,.112,.04,mist,8);
 crown.position.set(.827,.165,.139);crown.scale.setScalar(1.189);
 crown.add(center.mesh(armor),lights.mesh(glow,false));
 const tassel=new T.Group(),b=new Batch(),spark=new Batch();
 for(let j=0;j<3;j++){
    let end=[.394+.283*j,-.138+j*.079,1.73+.186*j];
    let a=[.023,.083*j,.08],n=join(a,end,.77);
    fit(b,a,end,.051,j%2?gold:damask,.019);
    fit(spark,n,end,.034,j===1?mist:0xf13b3f,.007);
    fit(b,join(a,end,.682),join(a,end,.75),.068,brass,.043)
 }
 tassel.add(b.mesh(armor),spark.mesh(glow,false));root.add(tassel);
 return (t,blend,reach,side)=>{
   const k=min(1,max(.038,reach*blend));
   crown.rotation.y=side*t*1.19;
   root.rotation.set(.394+.123*cos(t*3.287),-.147,.123+.096*sin(t*3.287));
   for(let [j,arm] of arms.entries()){
      arm.rotation.set(.084*cos(j+t*2.153),(.322-j*.416)*k,.041*cos(t*3.287-j*.4)-.023*j)
   }
   tassel.scale.z=.24+.76*k;
   tassel.rotation.set(.17+.11*sin(t*3.486),-.242+.218*sin(t*2.78),.061)
 }
}
