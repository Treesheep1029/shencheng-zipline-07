import {Batch,lit} from './scenery';
import {weather} from './sky';
import {basis} from './waterside';
import {beam,tau} from './tillage';
import {mat} from './atelier';
import {disk,hoop} from './veranda';
import {spinning,teal,slate,plaster,pearl,dark,gold,azure,ore,tile} from './spinning';
const {cos,sin,PI,round,floor,max,min}=Math;
const roof=0x387872,bronze=0x91542a,indigo=0x23435c,bright=0xffc479,white=0xffedc9;
function lens(art,hands,x,y,z,d,r,angle=0){
   let {xyz:p,cuboid:box}=basis(x,z,angle);
   const k=art.layer(x,z,'metal',692),l=art.layer(x,z,'lamp',688),s=art.layer(x,z,'metal',185);
   const at=(t,u,w)=>p(u*sin(t),y+u*cos(t),d+w);
   for(let i=0;i<48;i++){
      let a=tau*i/48,b=a+tau/48;
      l.face(p(0,y,d+.237),at(a,r,.237),at(b,r,.237),null,white);
      k.face(at(a,r,.288),at(b,r,.288),at(b,r+.387,.286),at(a,r+.387,.286),bronze);
      k.rod(...at(a,r+.282,.17),...at(b,r+.282,.17),.229,.229,indigo,6);
      k.rod(...at(a,r+.047,.255),...at(b,r+.047,.255),.106,.106,bright,6);
      if(i%4===0){
         k.rod(...at(a,r*.698,.312),...at(a,r*.927,.312),.167,.133,indigo,5);
         let c=at(a,r+.347,.445);l.box(...c,.156,.151,.157,0xff9043)
      }
   }
   for(let i=0;i<60;i++){
      let a=tau*i/60;
      if(i%5)s.rod(...at(a,r*.821,.303),...at(a,r*.906,.303),.052,.044,slate,4)
   }
   k.rod(...p(0,y,d+.212),...p(0,y,d+.709),.414,.28,indigo,19);
   l.box(...p(0,y,d+.715),.254,.273,.233,bright);
   let pair=[];
   for(let i=0;i<2;i++){
      let b=new Batch(),len=r*(i?.852:.592),wide=i?.091:.189;
      b.rod(0,-len*.227,0,0,len*.763,0,wide*.745,wide,indigo,6);
      b.rod(0,len*.714,0,0,len,0,wide*1.422,.029,indigo,6);
      b.box(0,-len*.159,0,wide*2.16,len*.185,.132,i?0x336264:bronze);
      let m=b.mesh(mat.stone,false);
      m.position.set(...p(0,y,d+.436+i*.133));
      m.rotation.order='YXZ';m.rotation.y=angle;
      art.install(m,x,z,684);
      pair.push(m)
   }
   hands.push(pair)
}
export function millclock(art,x,z){
    const k=art.layer(x,z,'clinker',836),b=art.layer(x,z,'metal',783),stone=art.layer(x,z,'stone',679);
    const l=art.layer(x,z,'lamp',746);
    const w=18;
    const y=spinning(art,x,z,w,w,2,7,0,3,null,5.031,.241,false).top;
    let hands=[];
    for(let j=0;j<4;j++){
       let angle=PI*.5*j,{xyz:p,cuboid:box}=basis(x,z,angle);
       for(let v of [-1,1]){
          let u=v*8.441;
          box(k,u,y*.5,8.91,1.176,y+.573,1.027,0xb8593b);
          for(let i of [1,5.593,27.389,33.672])box(stone,u,i,8.974,1.495,.376,1.339,plaster);
          box(b,u*.778,y+7.498,8.281,.652,14.757,.596,pearl);
          box(l,u*.803,y+8.272,8.53,.126,12.117,.181,0xffdd89);
       }
       lens(art,hands,x,y+7.693,z,8.266,5.337,angle);
       for(let i=-3;i<=3;i++){
          let u=i*1.808;
          box(b,u,y+16.494,6.726,1.617,2.735,.27,indigo);
          box(l,u,y+16.342,6.981,.966,1.735,.169,bright);
          box(stone,u,y+16.42,7.07,.138,1.913,.131,pearl);
          box(b,u,y+16.432,7.086,.987,.118,.151,slate)
       }
    }
    art.dynamic((a,b)=>{
       if((x-a)**2+(z-b)**2>830*830)return;
       for(let [h,m] of hands){
          h.rotation.z=-tau*weather.hour/12;m.rotation.z=-tau*weather.hour
       }
    });
    let shape=[[.481,19.89],[1.012,18.871],[1.432,17.286],[14.506,16.524],[14.891,17.399],[15.338,15.25],[17.783,13.323],[18.182,15.927],[18.784,14.973]];
    let bottom=-.64;
    for(let i=0;i<shape.length;i++){
       let [top,d]=shape[i],height=top-bottom;
       let panel=i===3||i===6;
       let paint=panel?k:i===4||i===7?b:stone;
       paint.box(x,y+(bottom+top)/2,z,d,height+.033,d,panel?0xb34f36:i===4||i===7?0x5f5754:plaster);
       if(i===1||i===4||i===7)l.box(x,y+bottom+.027,z,d+.13,.141,d+.129,bright);
       if(i===3||i===6)art.solid(x,z,d+.431,d+.431,y+top+.652,y+bottom-2.628,{roof:true,iconic:true});
       bottom=top
    }
    let high=y+18.784;
    let sections=[[-.091,11.14],[1.207,9.08],[2.489,7.74],[4.308,6.927],[8.491,6.093],[11.653,4.682],[13.129,2.468],[15.136,.813]];
    const at=(a,j,r=0)=>[x+cos(a)*(sections[j][1]+r),high+sections[j][0],z+sin(a)*(sections[j][1]+r)];
    for(let i=0;i<8;i++){
       let a=PI/8+PI*i*.25,c=a+PI*.25;
       for(let j=1;j<sections.length;j++){
          b.face(at(a,j-1),at(c,j-1),at(c,j),at(a,j),j%4?roof:0x235f60);
          b.rod(...at(a,j-1,.066),...at(a,j,.066),.189,.167,bronze,7);
          if(j===3||j===6)l.rod(...at(a,j,.076),...at(c,j,.076),.107,.119,0x7affef,5);
          if(j>=4)l.rod(...at(a,j-1,.196),...at(a,j,.196),.081,.081,gold,5)
       }
       if(i+1<sections.length){
          let [lo,r]=sections[i],top=sections[i+1][0];
          art.solid(x,z,r*1.571,r*1.571,high+top+.061,high+lo-.052,{roof:true})
       }
    }
    let tip=high+15.111;
    b.rod(x,tip-.181,z,x,tip+.912,z,1.28,1.187,bronze,21);
    b.rod(x,tip+.817,z,x,tip+9.776,z,.309,.109,indigo,9);
    l.rod(x,tip+9.638,z,x,tip+10.602,z,.369,.215,0xff6144,8);
    art.solid(x,z,1.996,1.986,tip+.918,tip-.754,{roof:true});
    art.anchor(x,tip+10.427,z);
    let p=art.layer(x,z,'metal',459);
    p.box(x+1.702,tip+8.024,z,3.538,.111,.284,bright);
    for(let t of [-1,1])p.rod(x+2.478,tip+8.202,z,x+5.476,tip+8.697,z+t*.817,.314,.028,bright,7);
    return y
}
