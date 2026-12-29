import * as T from 'three';
import {Kit,cyl,ellipse,halo,TAU} from './atelier';
const {max,sin,cos,PI}=Math;
const navy=0x142944,tea=0xb27146,wood=0xdf9d67,pearl=0xffedcf,ink=0x182037,ivory=0xfff7e6,
      bronze=0xb48141,gilt=0xffcf76,iron=0x38466a,jet=0x202532,warm=0xffdd99,fog=0x92cfe9;
function section(b,lines,caps,color){
   let band=(l,r,n)=>[r[1+n*2]*l,r[2+n*2],r[0]];
   for(let i=1;i<lines.length;i++){
      let a=lines[i-1],e=lines[i],n=(a.length-3)/2;
      for(let s of [-1,1])for(let j=0;j<n;j++)
         b.face(band(s,a,j),band(s,e,j),band(s,e,j+1),band(s,a,j+1),color[j]);
      b.face(band(1,a,n),band(1,e,n),band(-1,e,n),band(-1,a,n),caps);
      if(i===1||i===lines.length-1){
         let f=i===1?a:e;
         for(let j=0;j<n;j++)b.face(band(-1,f,j),band(1,f,j),band(1,f,j+1),band(-1,f,j+1),color[j])
      }
   }
}
function lifering(b,side,x,y,z,r=.363){
   const point=(i,w)=>[side*x,y+sin(i*TAU/24)*w,z+cos(i*TAU/24)*w];
   for(let i=0;i<24;i++){
      const c=i%6<=1?ivory:0xe93e23;
      b.face(point(i,r),point(i+1,r),point(i+1,r*.64),point(i,r*.64),c)
   }
}
function silhouette(b,s,x,y,z,j){
   const hat=!!(j%3),dark=j%2?0x55334a:0x323559;
   b.rod(s*x,y,z,s*x,y+.354,z,.215,.124,dark,6);
   ellipse(b,s*x,y+.439,z,.135,.15,.132,dark,7,4);
   if(hat)b.box(s*x,y+.563,z-.043,.254,.059,.34,dark);
   if(j%4===0)b.rod(s*x,y+.226,z,s*(x+.021),y+.513,z+.236,.062,.049,dark,5)
}
function louvers(k,s,y,n,gap,mint,trim){
   const b=k.b,g=k.gl,x=2.548-(y>3?.078:0);
   for(let j=-n;j<=n;j++){
      const z=j*gap+.32,i=j+n;
      b.box(s*x,y,z,.139,1.196,gap-.094,navy);
      b.box(s*(x+.091),y,z,.071,1.026,gap-.211,bronze);
      let r=i%3!==2;
      const c=r?(i%5===3?0xffbb72:y>3?0xffc581:0xffda98):mint?0x66afce:0x7494bd;
      g.box(s*(x+.139),y,z,.051,.844,gap-.276,c);
      if(r&&(i+s)%4===0)silhouette(b,s,x+.197,y-.38,z+.107,i+(s>0?1:0));
      b.box(s*(x+.193),y+.256,z,.034,.051,gap-.241,navy);
      b.box(s*(x+.192),y-.10,z-.265,.038,.737,.046,0x643a2f);
      if(!r)b.face([s*(x+.204),y-.346,z-.293],[s*(x+.204),y+.198,z+.123],[s*(x+.204),y+.198,z+.266],[s*(x+.204),y-.346,z-.162],fog);
      b.box(s*(x+.19),y,z+gap*.5,.178,1.309,.096,pearl);
      b.box(s*(x+.24),y+.449,z,.122,.075,gap-.127,trim);
      if(i%2===1){
         g.box(s*(x+.31),y+.335,z+gap*.5,.081,.188,.117,warm);
         b.box(s*(x+.31),y+.484,z+gap*.5,.126,.074,.147,bronze)
      }
   }
}
function deck(k,trim,glow){
   const b=k.b,g=k.gl;
   b.box(0,4.554,0,6.044,.346,16.86,ivory);
   b.box(0,4.699,0,5.801,.079,16.747,trim);
   for(let i=-9;i<=9;i++){
      let x=i*.281;
      b.box(x,4.735,0,.266,.011,16.33,[0xcd8e5f,0xf1b677,0xe0a46c,0xdf9a60,0xebaf74][(i+10)%5]);
      for(let sign of [-1,1])b.box(x,4.742,sign*(2.91+(i+10)%3*.961),.274,.005,.017,tea)
   }
   for(let i of [-1,1]){
      b.box(i*2.741,4.742,0,.112,.011,16.69,gilt);
      for(let j=0;j<4;j++)b.box(i*2.455,4.748,-6.85+j*4.2,.058,.008,1.213,ivory)
   }
   halo(b,0,4.756,0,1.785,.074,ivory,48);
   halo(g,0,4.761,0,1.559,.027,glow,48);
   halo(b,0,4.758,0,1.257,.028,ivory,44);
   for(let j=0;j<8;j++){
      let a=j*PI/4,c=cos(a),s=sin(a),pt=(r,w)=>[c*r-s*w,4.765,s*r+c*w],end=j%2?.81:1.414;
      b.face(pt(0,0),pt(.3,.242),pt(end,0),null,ivory);
      b.face(pt(0,0),pt(.3,-.242),pt(end,0),null,trim)
   }
   for(let s of [-1,1]){
      const rod=(y,w,col)=>b.rod(s*2.988,y,-8.23,s*2.988,y,8.22,w,w,col,6);
      rod(5.409,.05,tea);rod(5.142,.025,bronze);rod(4.913,.026,pearl);
      b.box(s*2.997,4.631,0,.134,.105,16.996,trim);
      g.box(s*3.032,4.467,0,.08,.054,16.935,glow);
      for(let i=-6;i<=6;i++){
         let z=i*1.353;
         b.box(s*2.988,5.041,z,.043,.763,.061,bronze);
         if(i%3===0)cyl(b,s*2.988,5.426,z,.077,.078,gilt,6)
      }
      for(let i of [-1,1]){
         lifering(b,s,3.035,5.011,i*5.43,.369);
         b.box(s*2.986,5.297,i*5.43,.11,.129,.115,bronze)
      }
   }
   for(let z of [-8.21,8.21]){
      for(let j of [4.92,5.136,5.411])b.rod(-3,j,z,3,j,z,.042,.042,j>5.3?tea:pearl,5);
      for(let i=-3;i<4;i++)b.box(.929*i,5.042,z,.053,.734,.052,bronze);
      for(let x of [-2.181,2.181])g.box(x,5.411,z,.191,.168,.167,warm)
   }
}

function bridge(k,trim,light){
   const b=k.b,g=k.gl;
   // Separate pilot cabin, forward of the rooftop landing rectangle.
   const skin=[];
   for(let [z,w] of [[-10.738,.694],[-10.447,1.623],[-9.721,2.368],[-8.44,2.488],[-8.257,2.474]]){
      skin.push([z,w-.093,1.731,w-.038,2.77,w+.037,2.901,w+.036,3.125,
         w-.091,3.19,w+.046,4.352,w+.165,4.432,w+.178,4.719]);
   }
   section(b,skin,wood,[trim,ivory,navy,bronze,0x24618a,bronze,pearl]);
   for(let i=0;i<skin.length-1;i++){
      const a=skin[i],d=skin[i+1];
      for(let s of [-1,1]){
         b.rod(s*a[1],3.065,a[0],s*(a[1]+.172),4.414,a[0],.081,.099,pearl,6);
         b.rod(s*a[1],2.374,a[0],s*(a[1]+.093),2.83,a[0],.075,.076,gilt,6);
         b.rod(s*(a[1]+.193),3.84,a[0],s*(d[1]+.161),3.84,d[0],.026,.026,navy,5);
         g.rod(s*(a[1]+.21),4.389,a[0],s*(d[1]+.21),4.389,d[0],.038,.038,light,5)
      }
   }
   for(let i=-2;i<=2;i++){
      b.box(i*.327,3.733,-10.745,.047,1.278,.069,ivory);
      if(i===-2||i===2)g.box(i*.979,4.59,-10.536,.321,.187,.156,ivory);
      b.box(i*.237,4.774,-10.25,.099,.056,.607,0x79472d)
   }
   b.box(0,3.973,-8.31,5.41,.796,.361,trim);
   b.box(0,3.282,-8.447,5.53,.244,.851,ivory);
   b.box(0,4.591,-8.429,5.677,.276,.511,ivory);
   b.box(0,4.882,-9.437,2.24,.346,1.17,trim);
   b.box(0,5.079,-9.415,2.47,.105,1.33,pearl);
   for(let s of [-1,1]){
      for(let i=0;i<4;i++)b.box(.41*s,4.794+i*.058,-10.034,.611,.026,.053,navy);
      cyl(b,s*1.67,4.667,-9.449,.209,.148,bronze,8);
      cyl(g,s*1.67,4.875,-9.449,.169,.117,s>0?0x54ebc8:0xff4933,9);
      cyl(b,s*1.67,5.038,-9.449,.042,.151,brass,10);
      b.rod(.57*s,5.413,-9.12,.57*s,5.438,-9.87,.077,.221,brass,9);
      b.box(.57*s,5.243,-9.41,.056,.329,.092,bronze);
      b.rod(0,6.368,-9.272,2.554*s,4.691,-8.326,.016,.017,bronze,4);
      for(let i=0;i<5;i++){
         let u=.18+i*.157;
         g.face([s*u*2.554,6.369-1.676*u,-9.269+.941*u],[s*(u+.121)*2.554,6.369-1.676*(u+.121),-9.269+.941*(u+.121)],
            [s*(u+.05)*2.554,6.369-1.676*u-.491,-9.269+.941*(u+.071)],null,[0xff6247,0xffe4ac,0x34ccc1][(i+1)%3])
      }
   }
   cyl(b,0,5.094,-9.282,2.419,.082,brass,8,.048);
   b.box(0,6.311,-9.282,1.52,.093,.069,navy);
   cyl(g,0,7.437,-9.282,.239,.138,0xff5729,10);
   ellipse(g,0,7.729,-9.282,.119,.113,.121,warm,8,4);
   for(let i=0;i<6;i++){
      function hem(j,y){return [.111*sin(.91*j),y-.027*j,-9.269+.207*j]}
      b.face(hem(i,7.441),hem(i,6.87),hem(i+1,6.87),hem(i+1,7.441),i===2?ivory:0xff463d)
   }
}
const brass=0xecaf54;
function hull(k,trim,light){
   const b=k.b,g=k.gl;
   let frame=[];
   for(let [z,x,r=0] of [[-14.7,.076,.471],[-13.47,1.72,.216],[-11.893,2.79,.086],[-10.36,3.131],[8.63,3.131],[10.388,2.96],[11.11,2.515],[11.39,2.07]]){
      const w=off=>max(.029,x-off);
      frame.push([z,w(.66),-.463,w(.33),.423,w(.152),.822+r*.5,w(.072),.922+r*.6,x,1.329+r,
       x+.051,1.372+r,x+.052,1.514+r,x+.039,1.723+r])
   }
   section(b,frame,wood,[0x972942,0x22304c,ivory,navy,ink,trim,pearl]);
   for(let s of [-1,1]){
      for(let i=1;i<frame.length;i++){
         const point=(a,y)=>[s*(a[13]+.037),a[16]+y,a[0]];
         const a=frame[i-1],d=frame[i];
         for(let y of [.404,.69])b.rod(...point(a,y),...point(d,y),.031,.031,y>.5?tea:pearl,6);
         g.rod(...point(a,-.172),...point(d,-.172),.027,.027,light,6);
         const m=Math.ceil((d[0]-a[0])/1.073);
         for(let j=0;j<m;j++){
            let x=a[13]+(d[13]-a[13])*j/m,z=a[0]+(d[0]-a[0])*j/m;
            b.box(s*(x+.027),a[16]+(d[16]-a[16])*j/m+.324,z,.052,.719,.059,pearl)
         }
      }
      for(let j=-4;j<5;j++){
         let z=j*2.1;
         if(j%2){
            b.rod(s*3.192,1.85,z-.15,s*3.217,1.102,z,.027,.033,jet,4);
            halo(b,s*3.225,1.102,z,.294,.117,jet,14,'x');
            halo(b,s*3.244,1.102,z,.359,.021,iron,14,'x')
         }else if(j!==0){
            halo(b,s*3.113,1.162,z,.139,.041,gilt,12,'x');
            halo(g,s*3.117,1.162,z,.052,.059,light,12,'x')
         }
      }
      for(let i of [-1,1]){
         const z=i*6.584;
         lifering(b,s,3.204,2.164,z);
         b.box(s*3.172,2.426,z,.156,.113,.118,tea);
         for(let e=0;e<2;e++)cyl(b,s*(1.73+.38*e),1.694,10.268,.332,.093,navy,7)
      }
      b.box(s*1.643,2.37,10.53,.162,1.482,.167,pearl);
      g.box(s*1.643,3.089,10.53,.221,.188,.217,gilt)
   }
   for(let x of [-.504,.504]){
      cyl(b,x,1.883,-12.56,.34,.118,navy,8);
      cyl(b,x,2.213,-12.56,.086,.17,brass,10)
   }
   for(let y of [2.08,2.41])b.box(0,y,11.38,4.31,.051,.066,pearl);
   for(let j=-2;j<=2;j++)b.box(j*.921,2.058,11.364,.044,.752,.059,brass)
}

// Enamel destination boards share one small canvas, including the reverse
// of the stern board. UVs are set per sailing so clones need no new texture.
let portSigns;
function signAtlas(){
   if(portSigns)return portSigns;
   const c=document.createElement('canvas');c.width=768;c.height=1920;
   const a=c.getContext('2d');
   for(let i=0;i<10;i++){
      const jade=i%2===1;
      a.save();a.translate(0,192*i);
      a.fillStyle='#101b33';a.fillRect(0,0,768,192);
      a.fillStyle=jade?'#006864':'#ac3829';a.fillRect(12,9,744,174);
      a.lineWidth=6;a.strokeStyle='#ffe5a2';a.strokeRect(21,18,726,156);
      a.fillStyle='#fff6d8';a.textAlign='center';a.textBaseline='middle';
      a.font='900 87px "PingFang SC","Microsoft YaHei",sans-serif';a.fillText('浦 江 轮 渡',300,85,462);
      a.font='800 30px Helvetica,sans-serif';a.fillText('P U J I A N G    F E R R Y',295,145,453);
      a.fillStyle='#ffe294';a.fillRect(543,36,5,123);a.font='900 italic 109px "Arial Black",sans-serif';a.fillText(String(i+1).padStart(2,'0'),642,102,149);
      a.restore()
   }
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   return portSigns=new T.MeshBasicMaterial({map,side:T.DoubleSide})
}
export function boardNumber(index){
   const p=[],u=[],ix=[];
   function add(x,y,z,w,h,theta){
      const first=p.length/3,dx=cos(theta)*w,dz=-sin(theta)*w;
      for(let j of [0,1,2,3]){
         const a=j%2,b=j>>1;
         p.push(x+dx*(a-.5),y+(b-.5)*h,z+dz*(a-.5));u.push(a*.992+.004,1-(index+.977-b*.954)*.1)
      }
      ix.push(first,first+1,first+3,first,first+3,first+2)
   }
   add(0,3.637,8.714,4.491,1.162,0);
   for(let s of [-1,1])add(s*2.916,3.757,.27,3.426,.843,s*PI/2);
   add(0,3.808,-10.792,1.652,.413,PI);
   let geom=new T.BufferGeometry();
   geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.setAttribute('uv',new T.Float32BufferAttribute(u,2));geom.setIndex(ix);
   return new T.Mesh(geom,signAtlas())
}
export function bundFerry(jade){
   const trim=jade?0x10796d:0xe84931,light=jade?0x92ffcf:0xffac47;
   let k=new Kit(0,0,135,[]),b=k.b,g=k.gl;
   hull(k,trim,light);
   b.box(0,2.303,-.12,5.083,1.247,18.042,trim);
   b.box(0,3.03,-.297,5.967,.246,18.822,ivory);
   b.box(0,3.745,-.112,4.992,1.231,16.426,navy);
   b.box(0,4.349,.11,5.964,.201,16.72,trim);
   for(let s of [-1,1]){
      louvers(k,s,2.347,5,1.491,jade,trim);
      louvers(k,s,3.722,4,1.751,jade,trim);
      b.box(s*2.949,3.077,-.223,.117,.108,18.741,trim);
      b.box(s*2.843,3.748,.275,.063,1.009,3.616,bronze);
      g.box(s*3.032,2.957,-.214,.084,.069,18.763,light);
      for(let z of [-8.1,-4.117,.044,4.026,8.132]){
         b.box(2.911*s,2.304,z,.138,1.303,.154,pearl);
         b.box(2.781*s,3.742,z,.119,1.287,.189,pearl)
      }
      for(let z of [-7.934,7.937]){
         b.box(s*2.817,4.028,z,.131,.373,.129,bronze);
         ellipse(g,s*2.87,3.712,z,.161,.264,.186,light,7,4)
      }
   }
   b.box(0,3.708,8.342,5.284,1.209,.441,trim);
   b.box(0,3.628,8.595,4.668,1.334,.185,bronze);
   for(let j=-2;j<=2;j++)g.box(j*.954,2.31,8.917,.771,.831,.104,j===0?0x68b6cc:warm);
   b.box(0,3.09,10.075,4.63,.137,2.019,trim);
   g.box(0,3.017,11.075,4.63,.071,.064,gilt);
   for(let i=0;i<11;i++)b.box(i*.41-2.064,3.162,10.075,.188,.017,1.912,ivory);
   bridge(k,trim,light);deck(k,trim,light);
   return k.finish()
}
