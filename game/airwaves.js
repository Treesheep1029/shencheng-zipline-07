import {palace,soundStage,openScreens,reelHall} from './movieRow';
import {deckElevator} from './entrances';
import * as T from 'three';
import {Kit,mat,TAU,ellipse,cyl,halo,glowSign,panel,sin,cos} from './atelier';
import {style,U} from './look';
import {warehouse} from './dock';
const {PI,abs}=Math;
const coral=0xff5742,lemon=0xffc431,pink=0xf74389,plum=0x462850,ink=0x24233e,mint=0x21f8d2,sky=0x5fdfff,metal=0x72728f,cream=0xfde5b1;
const colors=[0x51ecfe,0x7345ff,0xff44b3,0xff7e58,0xffcb43,0x4dffa1];
function radio(k,anim){
 let b=k.b,g=k.gl;
 k.g.userData.key=true;
 k.box(0,0,0,45.56,6.01,39.82,0x24283d);
 k.box(0,6.02,0,46.73,2.06,41.11,0xf05933);
 k.box(0,8.08,0,37.17,20.58,34.61,0x292854,'glass');
 k.box(0,28.66,0,38.44,2.32,36.66,0x593159);
 k.box(0,30.98,0,32.41,7.91,30.84,0x353454,'glass');
 k.box(0,38.89,0,35.18,.98,33.14,0xb44b66);
 for(let z of [-20,20]){
    for(let j=-4;j<=4;j++){
      let x=j*4.76;
      b.box(x,2.89,z,.45,5.95,.48,0xd7804d);
      g.box(x,4.16,z,.5,2.57,.39,0xffd473)
    }
 }
 for(let y of [6.56,7.32])g.box(0,y,0,46.84,.117,41.22,0xffcb63);
 for(let s of [-1,1]){
    glowSign(k,0,0,7.91,s*20.78,18.39,5.27,s===1?0:PI);
    glowSign(k,25,18.94*s,18.05,.04,17.26,17.26,s*PI*.5);
    for(let x of [-16.68,16.68]){
      g.box(x,17.55,17.53*s,.36,19.08,.49,pink)
    }
    // Studio portrait and the spectrum pillars on the south and north walls.
    glowSign(k,24,-7.56*s,18.51,s*17.75,15.43,15.43,s===1?0:PI);
    for(let i=0;i<12;i++){
       let x=(1.89+i*1.132)*s,h=4.26+abs(sin(.78*i))*9.52;
       for(let j=0;j<h*.83;j++)g.box(x,11.64+j*1.18,s*17.43,.848,.886,.38,colors[(j/2|0)%6])
    }
 }
 g.box(0,30.14,0,38.54,.22,36.73,0xff3e88);
 deckElevator(k);
 for(let f of [-1,1])for(let v of [-1,1]){
    k.box(14.3*f,39.86,13.4*v,2.94,.94,2.55,0x423857);
    g.box(14.3*f,40.79,13.4*v,3.11,.21,2.57,lemon)
 }
 // The broad roof terrace remains accessible all the way around the mast.
 halo(g,0,39.95,0,11.17,.194,sky,40);
 for(let i=0;i<60;i++){
    let t=TAU*i/60;
    g.box(11.86*cos(t),39.97,11.86*sin(t),.15,.104,i%5?.32:.76,i%5?mint:lemon)
 }
 for(let j=0;j<8;j++){
    let r=9-j*.831,t=r-.831,h=40+j*8.77,c=j%2?0xf8dcc1:0xa62c55;
    for(let i=0;i<3;i++){
       let a=TAU*i/3,u=a+TAU/3,p=[cos(a)*r,h,sin(a)*r],q=[cos(a)*t,h+8.77,sin(a)*t];
       let m=[cos(u)*r,h,sin(u)*r],n=[cos(u)*t,h+8.77,sin(u)*t];
       b.rod(...p,...q,.543,.473,c,7);
       b.rod(...p,...n,.237,.216,c,5);b.rod(...m,...q,.219,.212,c,5);
       b.rod(...m,...p,.257,.23,c,5);
       g.rod(p[0],h+.35,p[2],m[0],h+.35,m[2],.127,.109,j%2?mint:pink,4)
    }
    k.solid(0,0,r*1.311,r*1.44,h+8.77,h)
 }
 for(let [h,r] of [[61.11,9.1],[84.14,6.3],[107.91,4.1]]){
    cyl(b,0,h,0,1.32,r,plum,16);
    cyl(g,0,h+.53,0,.54,r+.18,h===61.11?pink:lemon,16);
    k.solid(0,0,r*1.75,r*1.75,h+1.32,h);
 }
 cyl(b,0,108,0,22,1.29,cream,10,.28);
 for(let i=0;i<6;i++)cyl(g,0,113+i*3,0,.56,1.81-i*.245,i%2?mint:pink,10);
 ellipse(g,0,131,0,.91,1.38,.91,0xff3255,12,6);
 k.solid(0,0,1.8,1.8,132.21,109.13);
 let antenna=new Kit(0,0,8,[]);
 for(let q=0;q<3;q++){
    let radius=5.51+q*3.68;
    halo(antenna.gl,0,q*1.44,0,radius,.23,[mint,pink,lemon][q],48);
    for(let i=0;i<11;i++)antenna.gl.box(radius*cos(i*.5712),q*1.44,radius*sin(i*.5712),.61,.84,.61,cream)
 }
 const group=antenna.finish(k.g);group.position.y=113;
 anim(t=>{
   group.rotation.set(sin(t*.42)*.174,t*.345,cos(t*.41)*.18);
   group.position.y=115+sin(t*.69)*1.72
 })
}
function camera(k,x,z,turn=1){
 let b=k.b,g=k.gl;
 for(let a=0;a<3;a++)b.rod(x,6.83,z,x+sin(a*2.094)*3.94,.13,z+cos(a*2.094)*3.94,.17,.39,ink,7);
 b.box(x,8.27,z,7.24,4.54,3.32,0x293152);
 b.rod(x+turn*3.49,8.21,z,x+turn*6.58,8.21,z,1.12,2.12,0x926047,10);
 ellipse(g,x+turn*6.55,8.21,z,.13,1.96,1.96,lemon,12,6);
 for(let v of [-1,1]){
   let a=x+v*2.14;
   b.rod(a,12.23,z-1.11,a,12.23,z+1.11,2.13,2.13,0x241d3c,12);
   for(let s of [-1,1]){
      halo(g,a,12.23,z+1.131*s,2,.093,cream,16,'z');
      for(let j=0;j<5;j++){
         let dx=a+cos(1.26*j)*1.13,y=12.23+sin(1.26*j)*1.13;
         ellipse(b,dx,y,z+s*1.144,.491,.51,.13,0xbf8552,8,4)
      }
   }
 }
 k.solid(x,z,5.11,3.77,12.96)
}
function cinema(k,classic=true){
 palace(k,classic);
 k.g.userData.key=true;
 let c=classic?0xb15443:0x412451,b=k.gold,g=k.gl,neon=classic?lemon:pink;
 k.box(0,0,-3,42.46,15.18,36.27,c,'gold');
 k.box(0,15.18,-3,32.79,6.17,33,0x5d4b58,'gold');
 k.box(0,21.35,-3,19.74,4.53,26,0x934457,'gold');
 k.box(0,25.88,-3,10.55,4.48,22.76,0xac644b,'gold');
 for(let s of [-1,1]){
    glowSign(k,classic?27:25,s*21.59,7.97,-3,12.34,12.34,s*PI*.5);
    for(let x of [5.51,8.33,11.37,14.11,17.07,20.15]){
       let h=x>16?16.05:x>9?21.53:27.36;
       b.box(x*s,h*.5,14.93,1.44,h,2.27,0x8c5042);
       g.box(x*s,h*.5,16.11,.241,h+.137,.11,neon)
    }
    for(let i=0;i<3;i++){
       let x=s*(7.22+i*5.66);
       k.ad.add(i===0?24:i===1?25:27,x,3.53,16.39,4.27,5.4,0);
       b.box(x,3.42,16.21,4.42,5.74,.28,ink)
    }
 }
 for(let t of [0,1,2]){
   let h=22.91+3.41*t;
   b.box(0,h,14.83,11.84-t*2,.711,5.42,0xc17c53);
   g.box(0,h,15.21,11.89-t*2,.346,5.48,neon);
 }
 // Deep marquee with individual bulbs around the border.
 k.box(0,6.53,17,26.21,2.61,9.21,0x4b2137,'gold');
 for(let j=0;j<2;j++){
    for(let i=-19;i<=19;i++)g.box(i*.67,6.79+j*2.04,21.68,.238,.29,.21,(i+j)%2?neon:cream)
 }
 k.ad.add(classic?3:21,0,7.82,21.72,7.87,1.9);
 glowSign(k,classic?13:22,0,16.23,17.7,10.84,5.56);
 glowSign(k,classic?3:0,0,24.23,17.89,8.52,5.46);
 for(let z of [15.6,16.5,17.4,18.3])b.box(0,2.46,z,6.66,4.92,.93,0x3d2538);
 for(let v of [-1,1])g.box(1.27*v,2.38,18.79,.11,3.77,.106,cream)
}
function reel(k,anim){
 reelHall(k,k.x>0);
 let b=k.b,g=k.gl;
 for(let z of [-10,15])k.box(0,0,z,45.5,6.79,17,0x4d545f);
 k.box(-7.7,6.77,15,12.83,7.47,12.96,0x955275);
 const film=new Kit(0,0,4,[]);
 for(let i=0;i<6;i++){
   let a=i*TAU/6;
   halo(film.gl,6.58*cos(a),6.58*sin(a),0,2.91,.467,lemon,16,'z');
   film.b.rod(0,0,0,9.99*cos(a+.522),9.99*sin(a+.522),0,.52,.475,rust,6)
 }
 halo(film.b,0,0,0,11.01,.71,cream,32,'z');
 let spin=film.finish(k.g);spin.position.set(-7.7,24.46,15);
 anim(t=>{spin.rotation.z=t*.26});
 k.box(13.21,6.79,-10,15.11,17.26,4.78,ink);
 glowSign(k,27,13.24,15.32,-7.51,14.24,14.24);
 k.g.userData.key=true
}
const rust=0xb7594d;
function filmLot(k,i,j,anim){
 if(i===-3&&j===8)return cinema(k,true);
 if(i===-3&&j===9)return reel(k,anim);
 if(i===-4&&j===7||i===-6&&j===10){
   openScreens(k,i===-6);
   for(let s of [-1,1])camera(k,s*14,-7,-s);
   k.box(0,0,15,46.9,1.76,14.31,0x5d3d54);
   for(let v of [-1,1]){
      k.box(v*14,1.76,15,17.37,13.19,1.41,ink);
      k.ad.add(v>0?27:24,v*14,8.33,14.27,16.54,12.46,PI)
   }
   return
 }
 if(i===-5||i===-6&&j===9){
   const h=15+k.r()*8.18;
   warehouse(k,0,0,47.75,42.72,h,3,0x765263);
   soundStage(k,h,j-7+(i===-6?1:0));
   if(j%2===0){
      let x=-10,z=5;
      for(let a of [-1,1])for(let v of [-1,1])k.b.box(x+a*3.51,23.53,z+v*3.51,.52,24, .52,ink);
      cyl(k.b,x,32.81,z,8.97,6.18,rust,12);
      for(let y of [33.14,38.25,41.25])cyl(k.b,x,y,z,.48,6.34,ink,12);
      cyl(k.b,x,41.85,z,3.07,6.51,0x9c4f57,12,.69);
      k.solid(x,z,10.97,10.96,42.5,32.81);
      glowSign(k,3,x,37.17,z+6.23,8.61,4.31)
   }
   return
 }
 return false
}
function neonGate(k,x,z,back=true){
 const g=k.gl,b=k.b;
 for(let s of [-1,1]){
    let dz=z+s*11.3;
    k.box(x,0,dz,1.59,12.63,1.09,ink);
    b.box(x,11.44,z,1.63,2.16,24.26,plum);
    for(let t of [-1,1]){
       g.box(x+t*.826,6.31,dz,.141,12.63,.33,s===1?mint:pink);
       g.box(x+t*.87,10.31,z,.124,.186,24,sky);
       g.box(x+t*.87,12.61,z,.124,.164,24,pink);
       glowSign(k,back?22:0,x+t*.97,11.53,z,11.37,4.53,t*PI*.5)
    }
 }
 k.solid(x,z,1.74,23.8,12.56,10.31)
}
function screenTower(k){
 let b=k.b,g=k.gl;
 k.g.userData.key=true;
 k.box(0,0,0,42.26,11.1,42.19,0x252246);
 k.box(0,11.16,0,35.17,34.23,36.46,0x3b405d,'glass');
 k.box(0,45.32,0,37.84,2.21,38.25,0x512b67);
 k.box(0,47.53,0,26.52,17.18,25.71,0x3e3270,'glass');
 k.box(0,64.71,0,29.81,.87,30.02,0x342950);
 for(let s of [-1,1]){
    glowSign(k,22,0,7.42,s*21.49,22.62,8.62,s>0?0:PI);
    glowSign(k,s===1?24:25,0,28.74,s*18.77,30.64,30.67,s>0?0:PI);
    glowSign(k,s===1?25:27,s*17.97,28.74,0,30.64,30.67,s*PI/2);
    glowSign(k,18,s*13.67,57.32,0,23.89,11.42,s*PI/2);
    for(let x of [-18.27,18.27]){
       k.box(x,0,21.47*s,1.76,16.24,1.56,plum);
       g.box(x,8.16,22.28*s,.66,16.29,.21,pink)
    }
 }
 for(let n=0;n<6;n++)g.box(0,45.49+n*.34,0,37.96,.13,38.38,colors[n]);
 // A pixelated rabbit mascot above the arcade.
 let grid=[' ##     ## ',' ##     ## ','  ##   ##  ','  ##   ##  ',' ######### ','###########','#OO#####OO#','####M#M####',' ###MMM### ','  #######  '];
 for(let j=0;j<grid.length;j++)for(let i=0;i<grid[j].length;i++){
   let a=grid[j][i];if(a===' ')continue;
   g.box((i-5)*1.56,81.77-j*1.56,0,1.552,1.552,4.77,a==='O'?0x241545:a==='M'?0xf34292:0x7cbbff)
 }
 k.solid(0,0,17.2,4.78,77.92,67.42)
}
export function artDistricts(k,i,j,anim,zone){
 if(zone==='film')return filmLot(k,i,j,anim)!==false;
 if(i===8&&j===2){radio(k,anim);return true}
 if(i===9&&j===3){screenTower(k);return true}
 if(i===7&&j===1){cinema(k,false);return true}
 if(zone==='neon'&&j===3&&i!==9)neonGate(k,0,-41,i!==8);
 if(i===10&&j===6){reel(k,anim);return true}
 if(i===10&&j===-3){screenTower(k);return true}
 return false
}
