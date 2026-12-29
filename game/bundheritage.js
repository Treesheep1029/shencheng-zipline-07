// The fourteen river bays have a paired house on the street behind.
// The original sill heights and terraces are kept for grappling routes.
const {sin,cos,PI,hypot,abs,max,min}=Math;
const TAU=2*PI;
const milk=0xf6d8ae,bronze=0xb8773d,gold=0xf6b952,brass=0xfad38a,ink=0x233340,port=0x174c48;
const cream=0xffe5a7,honey=0xffb555,shine=0xffda8a;
const rows=[
 // Wall, shadow, copper or enamel, cap, trim, windows, ornament
 [0xac593d,0x663c39,0x285956,0x773230,0xffd9a2,0xd1e6e5,'post'],
 [0xe7c7a1,0xad7653,0x19605e,0x163c42,0xffedc5,0xf8dfbf,'portico'],
 [0xe2aa72,0x926044,0x772f22,0x624348,0xfbe6ba,0xebeee7,'arc'],
 [0xd4c7ac,0x846356,0x223d56,0x263642,0xfae0ac,0xd7ecef,'spire'],
 [0xf1dcc0,0xaf8b70,0x6f4b46,0x274859,0xffeed7,0xf2f9ff,'portico'],
 [0xe5d0b6,0xb47250,0x166052,0x164e4a,0xffdaaa,0xf7ebe3,'arc'],
 [0x914638,0x603831,0x233e48,0x583135,0xfad6a9,0xd7eed9,'post'],
 [0xf6e3cb,0xbd9586,0x1a6870,0x285266,0xfff4e4,0xc3e9fc,'liner'],
 [0xe4be96,0x836655,0x2c4d53,0x405468,0xfbe3b8,0xffefda,'portico'],
 [0xeac696,0x9d684d,0x21594d,0x125453,0xffe6bf,0xf8eeee,'clock'],
 [0xb76a4a,0x754033,0x236357,0x2e4041,0xffdfad,0xfff8f1,'post'],
 [0xf3deba,0xb07c58,0x164e66,0x263e59,0xffe3b5,0xe7f5f6,'sun'],
 [0xc68562,0x654038,0x3f594f,0x8e4942,0xeccd9d,0xfdeee1,'sun'],
 [0xe4c5a6,0xad7761,0x2e5d51,0x134b4a,0xffead0,0xc6dfef,'spire']
];
const inner=[7,10,11,4,6,8,13,1,12,2,3,0,9,5];
export function quayHouse(j,a,b,base,logo){
   let slot=2*j+(b>0?1:0),n=a<0?slot:inner[slot];
   const [color,deep,metal,cap,trim,glass,theme]=rows[n];
   return {n,slot,west:a<0,color:a>0&&n%4===1?base:color,deep,metal,cap,trim,glass,theme,logo}
}
// Local facade coordinates: x across a bay, y above pavement, z outward.
function work(walls,lights,s){
   const pt=s.pt,flat=s.face;
   const glow=(x,y,z,w,h,c)=>lights.face(pt(x-w/2,y,z),pt(x+w/2,y,z),pt(x+w/2,y+h,z),pt(x-w/2,y+h,z),c);
   function band(x,y,z,u,v,w,c,lit=false,depth=0){
      const a=u-x,b=v-y,l=.5*w/(hypot(a,b)||1),i=-b*l,j=a*l;
      const lay=lit?lights:walls;
      lay.face(pt(x-i,y-j,z),pt(u-i,v-j,z+depth),pt(u+i,v+j,z+depth),pt(x+i,y+j,z),c)
   }
   function ring(x,y,z,inside,outside,c,n=16,lit=false,start=0,d=TAU){
      const point=(a,r)=>pt(x+r*cos(a),y+r*sin(a),z),l=lit?lights:walls;
      for(let k=0;k<n;k++){
         let a=start+d*k/n,b=start+d*(k+1)/n;
         l.face(point(a,inside),point(a,outside),point(b,outside),point(b,inside),Array.isArray(c)?c[k%c.length]:c)
      }
   }
   return {box:s.box,flat,pt,ring,band,glow}
}
function capital(k,x,y,z,r,c,t){
   const {box,flat,glow}=k;
   box(x,y,z,r*2.85,.158,r*1.63,c,true);
   box(x,y+.148,z,r*3.367,.117,r*1.949,t,true);
   flat(x,y+.04,z+r*.988,r*1.286,.124,bronze);
   glow(x,y+.193,z+r*1.012,r*2.13,.027,cream)
}
function column(k,walls,x,base,top,r,stone){
   const {pt,box,band}=k,z=.304;
   box(x,base,.197,r*2.576,top-base,.39,stone.deep);
   const form=(a,y,f)=>pt(x+r*cos(a)*f,y,z+r*sin(a)*f);
   for(let j=0;j<9;j++){
      const a=j*PI/9,b=a+PI/9;
      walls.face(form(b,base,1),form(a,base,1),form(a,top,.849),form(b,top,.849),j%2?stone.trim:stone.color)
   }
   box(x,base,z,r*2.473,.297,r*1.81,stone.trim,true);
   box(x,base+.272,z,r*2.153,.176,r*1.596,stone.deep);
   capital(k,x,top-.245,z,r,stone.color,stone.trim);
   band(x-r*.64,base+.37,z+r*.91,x-r*.559,top-.193,.036,milk,false,-.057)
}
function fan(k,x,y,z,w,h,t){
   const {band,ring,flat}=k;
   const span=w*.469;
   flat(x,y,z,w,h,t.metal);
   for(let j=-4;j<=4;j++){
      const a=j*PI*.113;
      band(x+.183*sin(a),y+.121+.182*cos(a),z+.012,x+span*sin(a),y+.054+h*.881*cos(a),j%2?.048:.081,j%2?bronze:brass)
   }
   ring(x,y+.083,z+.021,0,.237,shine,9,true,0,PI);
   band(x-w/2+.037,y+.043,z+.026,x+w/2-.037,y+.043,.076,gold,true)
}
function balcony(k,x,y,width,c,t,glass=false){
   const {box,flat,band,glow}=k;
   box(x,y-.192,.414,width+.324,.194,.834,t.trim,true);
   flat(x,y-.154,.841,width+.273,.092,t.metal);
   box(x,y+.689,.801,width+.142,.081,.102,c);
   for(let d of [-1,1])box(x+d*width*.492,y+.691,.411,.065,.066,.801,c);
   flat(x,y+.031,.801,width,.077,t.metal);
   let count=max(3,round(width/.617));
   let step=width/count;
   for(let j=0;j<=count;j++)flat(x-width*.5+j*step,y,.808,.047,.733,c);
   if(glass)flat(x,y+.094,.752,width,.529,t.cap);
   else for(let j=0;j<count;j++){
      let a=x-width/2+j*step;
      for(let d of [-1,1]){
         band(a+.043,y+.382,.824,a+step*.501,y+.379+.239*d,.034,c);
         band(a+step*.501,y+.379+.239*d,.824,a+step-.029,y+.382,.034,c)
      }
   }
   glow(x,y-.081,.855,width*.989,.026,cream)
}
const round=Math.round;
function shade(k,s,walls,x,y,w,c){
   const {flat,box}=k,d=.616;
   let m=7,step=w/m;
   for(let j=0;j<m;j++){
      let a=x-w/2+(j+.5)*step,color=j%2?milk:c;
      s.face(a,y,d,step,.385,color,-1,d-.062);
      flat(a,y-.163,d,step,.171,color)
   }
   for(let l of [-1,1]){
      const ax=x+w*l/2,p=s.pt(ax,y,.034);
      walls.face(p,s.pt(ax,y,d),s.pt(ax,y+.385,.035),p,c)
   }
   box(x,y+.319,.096,w+.137,.077,.157,ink)
}
function oldDoor(k,house,x,w){
   const {box,flat,glow,band}=k;
   box(x,3.891,.55,w+.718,.12,1.14,house.metal,true);
   flat(x,3.939,1.126,w+.72,.054,gold);
   for(let d of [-1,1]){
      const a=x+d*.5*(w+.401);
      band(a,3.77,.132,a,3.97,.068,bronze,false,.853);
      // Inset bronze lamp holder and its long amber panes.
      box(a,2.438,.153,.328,1.325,.332,ink,true);
      glow(a,2.587,.34,.201,1.009,shine);
      flat(a,2.816,.349,.21,.033,bronze)
   }
}
export function finishFront(s,walls,lights,v,h,dir,floors,street){
   const k=work(walls,lights,s),{box,flat,band,ring,glow}=k;
   const {theme,trim,deep,metal,cap}=v,cell=4.06;
   const clock=theme==='clock',portico=theme==='portico',arc=theme==='arc',marine=theme==='liner';
   const classic=clock||portico,slender=theme==='spire'||theme==='sun';
   const hero=dir===(v.west?1:3),flagship=street&&(hero||v.west);
   const rail=clock?0x3e5352:metal;
   const eave=h-1.3,last=6.13+3.9*(floors-1);
   if(!street){
      // Masonry courses continue all the way around the returns.
      box(0,5.862,.14,21.713,.212,.331,trim,true);
      for(let x of [-9.984,9.984])flat(x,.33,.113,.72,h-1.316,trim);
      flat(0,h-1.448,.237,21.651,.102,metal);
      if(theme==='post'||marine)for(let i=1;i<floors;i++)flat(0,5.898+i*3.9,.137,20.8,.197,trim);
      return
   }
   attic(k,walls,v,h,hero);
   // Parapet and projecting dentils.
   box(0,h-1.173,.503,21.893,.297,.359,trim,true);
   flat(0,h-.71,.509,21.78,.134,metal);
   glow(0,h-1.193,.711,21.944,.051,honey);
   if(!marine&&!slender){
      for(let j=-17;j<=17;j++)flat(j*.617,h-1.551,.437,.238,.251,trim);
   }
   glow(0,5.654,.489,21.801,.046,cream);
   for(let t=0;t<=5;t++){
      const x=cell*(t-2.5),outer=t===0||t===5;
      if(classic){
         if(!outer)column(k,walls,x,6.049,eave-.213,.399,v);
         else{
            box(x,5.907,.114,1.192,h-7.126,.71,trim);
            flat(x,6.671,.471,.633,h-8.768,deep)
         }
      }else if(slender){
         const w=outer?.941:.759;
         box(x,6.03,.264,w,h-7.21,.581,trim);
         flat(x,6.146,.566,.298,h-7.838,deep);
         flat(x,6.19,.583,.196,h-7.903,metal);
         glow(x,6.941,.601,.061,h-9.177,hero?shine:cream);
         for(let d of [-1,1])flat(x+.316*d,6.3,.556,.066,h-8.278,brass)
      }else if(!marine){
         box(x,6.127,.109,outer?.91:.614,h-7.656,.487,v.color);
         flat(x,6.274,.469,.299,h-8.158,deep);
         for(let i=0;i<floors;i++)flat(x,6.171+i*3.9,.476,outer?.863:.61,.316,trim)
      }
      if(!marine){
         flat(x,.33,.493,.344,4.341,deep);
         flat(x,.54,.504,.183,3.933,metal);
         glow(x,4.856,.524,.398,.091,shine)
      }
   }
   for(let j=-2;j<=2;j++){
      const x=j*cell;
      if(arc||classic){
         const r=1.279;
         ring(x,last+1.947,.182,r-.092,r+.138,[trim,milk],12,false,0,PI);
         flat(x,last+2.87,.247,.389,.503,trim);
         if(arc||j%2===0)glow(x,last+2.93,.252,.116,.317,honey)
      }
      for(let i=0;i<floors-1;i++){
         const y=6.13+i*3.9;
         if(marine||slender){
            flat(x,y+.137,.042,slender?2.585:3.457,3.544,metal);
            flat(x,y+3.172,.082,slender?2.468:3.15,.318,cap);
            if(slender){
               flat(x,y+3.127,.091,1.046,.276,bronze);
               for(let z of [-.351,0,.351])flat(x+z,y+3.071,.129,.113,.388,trim)
            }
         }else if(theme==='post'){
            const r=1.179;
            for(let a of [-1,1])flat(x+a*1.152,y+.32,.116,.184,2.728,trim);
            flat(x,y+3.127,.172,r*2+.23,.227,trim);
            flat(x,y+3.356,.171,r*2+.51,.082,deep);
            if((v.slot+i+dir)%3===0)shade(k,s,walls,x,y+2.817,2.436,v.n===6?0x892b28:metal)
         }else{
            // Recessed stone window, a keystone at the centre of each arch.
            flat(x,y+3.28,.221,2.339,.12,trim);
            flat(x,y+3.082,.219,.272,.403,trim);
            if(v.n===4||v.n===8)for(let d of [-1,1]){
               band(x+1.352*d,y+3.144,.203,x,y+3.734,.122,trim)
            }
         }
      }
   }
   if(marine){
      for(let i=0;i<floors;i++){
         const y=6.087+i*3.9;
         box(0,y-.157,.194,22.091,.337,.794,trim,true);
         flat(0,y-.226,.605,21.921,.117,metal);
         glow(0,y+.012,.598,22.117,.038,honey);
         if(i%2===1)balcony(k,0,y+.188,11.684,bronze,v,true)
      }
      for(let j=-2;j<=2;j++)ring(j*cell,last+1.472,.143,1.171,1.319,metal,18)
   }
   if(slender&&flagship){
      for(let j=-1;j<=1;j++){
         const x=j*cell;
         fan(k,x,h-2.381,.62,3.389,1.017,v)
      }
   }
   if(flagship&&!marine){
      if(portico)balcony(k,0,6.483,11.97,ink,v);
      else if(theme==='post'||arc){
          const floor=6.133+3.9*(v.slot%2&&floors>3?1:0);
          for(let j of [-1,1])balcony(k,j*2*cell,floor+.301,2.839,ink,v)
      }else if(clock||slender)balcony(k,0,6.343,7.381,ink,v)
   }
   for(let side of [-1,1]){
      const x=side*8.123;
      if(theme==='post'&&flagship)oldDoor(k,v,x,2.811);
      if(classic||arc){
         ring(x,4.871,.164,.277,.432,rail,10);
         ring(x,4.871,.171,0,.181,shine,8,true)
      }
   }
}
// Fine radial brass seams and glazed copper shingles follow the existing
// hemispherical roof. They share the exact clearance used by the hook test.
export function crownOfBund(walls,lights,side,x,z,h,r,clock,v){
   const count=24,top=h+2.36;
   const angle=i=>i*TAU/count;
   const front=(a,y,m)=>[x+m*cos(a),y,z+m*sin(a)];
   function ledge(y1,y2,m1,m2,c,n=count,d=walls){
      for(let i=0;i<n;i++){
         const a=TAU*i/n,b=TAU*(i+1)/n;
         d.face(front(b,y1,m1),front(a,y1,m1),front(a,y2,m2),front(b,y2,m2),Array.isArray(c)?c[i%c.length]:c)
      }
   }
   const patina=v.n===5||v.n===9?[0x237464,0x368374,0x155947]:
        v.n===2?[0x8b5239,0x814632,0x995d3d]:[0x32546a,0x283d4e,0x3c637a];
   if(!clock){
      ledge(h,h+.297,r+.387,r+.367,v.deep);
      ledge(h+.282,h+.441,r+.396,r+.396,v.trim)
   }
   ledge(h+.327,h+1.883,r+.028,r+.03,patina);
   for(let j=0;j<count;j++){
      const half=angle(j+.5),a=angle(j+.086),b=angle(j+.914);
      const panel=(y1,y2,radius,c,shell=walls)=>{
         shell.face(front(b,y1,radius),front(a,y1,radius),front(a,y2,radius),front(b,y2,radius),c)
      };
      panel(h+.534,h+1.652,r+.093,ink);
      panel(h+.672,h+1.544,r+.106,j%5?shine:0x72bece,lights);
      for(let offset of [-.038,.038]){
         const u=half+offset;
         walls.face(front(u+.009,h+.619,r+.137),front(u-.009,h+.619,r+.137),front(u-.009,h+1.612,r+.137),front(u+.009,h+1.612,r+.137),v.metal)
      }
   }
   ledge(h+1.68,h+1.782,r+.134,r+.329,v.deep);
   ledge(h+1.781,h+2.148,r+.337,r+.337,v.trim);
   ledge(h+2.139,h+2.235,r+.351,r+.351,honey,count,lights);
   ledge(h+2.223,top,r+.307,r+.252,patina[0]);
   const curve=t=>[(r+.238)*cos(t*PI/2),top+r*sin(t*PI/2)];
   // Slightly stagger the joints on alternating courses.
   for(let j=0;j<7;j++){
      let [r0,y0]=curve(j/7),[r1,y1]=curve((j+1)/7);
      ledge(y0,y1,r0,r1,[patina[j%3],patina[(j+1)%3],patina[0],patina[1]]);
      if(j>0&&j<6)ledge(y0+.023,y0+.098,r0+.048,r0+.021,j===3?bronze:patina[2]);
      for(let k=0;k<12;k++){
         const a=angle(k*2),dx=.018;
         const rib=(a,h,rad)=>front(a,h+.043,rad+.047);
         walls.face(rib(a+dx,y0,r0),rib(a-dx,y0,r0),rib(a-dx,y1,r1),rib(a+dx,y1,r1),k%3?bronze:gold)
      }
   }
   const y=top+r;
   ledge(y-.19,y+.27,.742,.45,bronze,12);
   ledge(y+.193,y+.291,.53,.542,shine,12,lights);
   ledge(y+.3,y+.677,.427,.214,v.metal,12);
   ledge(y+.642,y+1.301,.143,.169,brass,9);
   ledge(y+1.274,y+1.703,.11,.338,bronze,10);
   ledge(y+1.68,y+2.19,.356,.044,shine,10,lights);
   if(!clock)return;
   const base=h-12.09;
   for(let a=0;a<4;a++){
       let s=side(x,z,2*r,2*r,a);
       const {flat,ring,glow,box}=work(walls,lights,s);
       for(let d of [-1,1]){
          box(d*(r-.382),base+.461,.301,.531,11.332,.376,v.trim);
          flat(d*(r-.38),base+.773,.489,.241,10.301,v.deep);
          glow(d*(r-.38),base+1.243,.493,.047,9.531,cream);
          flat(d*2.896,base+1.081,.083,.407,2.969,v.metal)
       }
       box(0,base+4.774,.334,r*2+.778,.377,.77,v.metal,true);
       glow(0,base+4.891,.733,r*2+.76,.062,cream);
       const Y=base+8.36;
       ring(0,Y,.224,2.78,3.025,[v.deep,bronze],40);
       ring(0,Y,.258,2.72,2.802,brass,44);
       ring(0,Y,.259,2.771,2.795,shine,44,true);
       ring(0,Y,.23,3.023,3.064,gold,44);
       for(let d of [-1,1])for(let q of [-1,1]){
          const x=d*2.682,h=Y+q*2.408;
          ring(x,h,.153,.292,.506,v.metal,12);
          ring(x,h,.214,0,.233,shine,10,true)
       }
   }
}
// Flush mosaics and leaded skylights make a recognizable landing mark.
export function riverRoof(walls,lights,facade,v,x,z,h,special,start){
    const at=(u,d,y=.052)=>[x+u,h+y,z+d];
    function tile(u,d,w,l,c,y=.05,s=walls){
        s.face(at(u-w/2,d+l/2,y),at(u+w/2,d+l/2,y),at(u+w/2,d-l/2,y),at(u-w/2,d-l/2,y),c)
    }
    const rim=v.n%3===1?port:v.cap;
    const border=v.n%2?0xd39768:0xb69c83;
    // Copper coping, drain channels and corner tiles.
    for(let j=0;j<4;j++){
       let side=facade(x,z,j),edge=side.pt;
       side.box(0,h+.008,10.691,21.632,.149,.235,rim,true);
       side.box(0,h+.157,10.691,21.817,.108,.312,v.trim,true);
       side.face(0,h+.086,10.832,21.644,.06,bronze);
       if(!start){
          walls.face(edge(-10.11,h+.067,10.076),edge(10.11,h+.067,10.076),edge(10.11,h+.067,9.633),edge(-10.11,h+.067,9.633),border);
          for(let i=-7;i<=7;i++){
            const q=i*1.276;
            walls.face(edge(q,h+.077,9.597),edge(q+.218,h+.077,9.853),edge(q,h+.077,10.11),edge(q-.218,h+.077,9.853),rim)
          }
       }
       for(let x of [-9.847,9.847]){
          side.box(x,h+.027,10.611,.417,.358,.476,v.deep,true);
          side.box(x,h+.353,10.611,.514,.068,.528,v.trim,true)
       }
       if(v.theme==='liner'||start||v.theme==='sun'){
          for(let i=-1;i<=1;i++){
             const a=i*6.14;
             lights.face(edge(a-1.927,h+.279,10.726),edge(a+1.927,h+.279,10.726),edge(a+1.927,h+.279,10.644),edge(a-1.927,h+.279,10.644),shine)
          }
       }
    }
    if(special){
       for(let d of [-1,1]){
          tile(6.878,d*4.43,2.398,7.722,v.deep);
          tile(6.878,d*4.43,2.181,7.515,v.trim,.068);
          for(let j=0;j<7;j++){
             tile(6.878,d*(1.327+j*1.039),1.97,.872,j%3?v.metal:rim,.083);
             tile(6.878,d*(1.286+j*1.039),1.779,.054,brass,.096)
          }
       }
       return
    }
    if(start||v.n%3===0){
       const rad=start?3.119:4.363,N=32;
       const point=(u,r,y)=>at(r*cos(u),-r*sin(u),y);
       const surround=(r,t,c,y)=>{
          for(let j=0;j<N;j++){
             let a=j*TAU/N,b=a+TAU/N;
             walls.face(point(a,r,y),point(a,t,y),point(b,t,y),point(b,r,y),typeof c==='number'?c:c[j%2])
          }
       };
       surround(.01,rad,v.metal,.062);surround(rad,rad+.174,brass,.076);
       surround(rad+.174,rad+.437,[v.deep,v.trim],.082);
       for(let i=0;i<8;i++){
          const a=TAU*i/8,d=i%2?.531:.93;
          walls.face(point(a-.768,.157*rad,.107),point(a,d*rad,.107),point(a+.768,.157*rad,.107),at(0,0,.107),i%2?milk:brass)
       }
       surround(.026,.086*rad,v.trim,.124)
    }else{
       // The light wells are set into the paving and split into glass blocks.
       const core=v.n%2===0?0x415c68:0x336b77,glass=[core,0x598898,0x85b0ac,0x577793];
       for(let t of [-1,1]){
          let d=t*4.472;
          tile(.0,d,9.48,2.984,v.trim);
          tile(.0,d,9.269,2.795,v.deep,.066);
          for(let j=-4;j<=4;j++)for(let f of [-1,1]){
             let u=j*.99;
             tile(u,d+.645*f,.888,1.189,glass[(j+5+f+v.n)%4],.084)
          }
       }
    }
}

// Pediments are outside the building footprint. Leave the landing slab
// clear even on the narrowed towers and the flight-school launch block.
function attic(k,walls,v,h,hero){
   const {metal,trim,deep,theme}=v;
   const {pt,flat,box,ring,band,glow}=k;
   const big=hero&&theme!=='liner';
   const post=theme==='post',sail=theme==='liner',spire=theme==='spire'||theme==='sun';
   if(!hero&&v.slot%3===2)return;
   function upright(x,y,w,t,c){
      box(x,h+y,.361,w,t,.463,c,true)
   }
   function step(x,y,w,t,c){
      upright(x,y,w,t,c);
      box(x,h+y+t-.019,.372,w+.258,.091,.638,trim,true)
   }
   if(spire||sail){
      for(let d of [-1,1]){
         const x=d*(sail?8.13:6.096);
         let n=sail?1:2;
         for(let j=0;j<=n;j++){
            const w=(sail?3.618:2.747)-.972*j;
            step(x,-.661+.733*j,w,.81,j%2?trim:metal);
            flat(x,h-.588+.733*j,.612,w-.212,.403,j%2?metal:deep)
         }
         if(!sail)for(let t of [-1,0,1]){
            let a=x+t*.249;
            box(a,h-1.294,.703,.154,t===0?3.287:2.715,.124,metal,true);
            glow(a,h-.867,.778,.074,t===0?2.699:2.175,shine)
         }
      }
      if(big){
         step(0,-.091,6.428,.532,metal);
         for(let j=-4;j<=4;j++){
            const a=j*.527,t=h+.322;
            glow(a,t-.124,.607,.186,.174,cream)
         }
      }
      return
   }
   if(post){
       for(let d of [-1,1]){
          const x=8.116*d;
          for(let j=0;j<3;j++){
             step(x,-.283+.423*j,3.473-.994*j,.483,j===2?trim:v.color)
          }
          ring(x,h+.157,.613,.339,.46,trim,12);ring(x,h+.157,.638,.056,.318,metal,12);
          for(let z of [-1,1]){
             let t=x+1.707*z;
             upright(t,-.48,.286,.897,trim);glow(t,h-.33,.606,.12,.62,honey)
          }
       }
       return
   }
   if(hero&&v.theme==='arc'){
      const width=2.57,y=h-.451;
      step(0,-.398,8.026,.617,deep);
      const pt=(a,r,z)=>k.pt(r*cos(a),y+r*.833*sin(a),z);
      for(let i=0;i<18;i++){
         let a=i*PI/18,b=(i+1)*PI/18;
         walls.face(pt(a,0,.454),pt(a,width,.454),pt(b,width,.454),pt(b,0,.454),metal);
         walls.face(pt(a,width,.474),pt(a,width+.213,.474),pt(b,width+.213,.474),pt(b,width,.474),i%2?trim:milk);
         walls.face(pt(a,width+.213,.474),pt(a,width+.213,.112),pt(b,width+.213,.112),pt(b,width+.213,.474),trim);
         walls.face(pt(b,0,.112),pt(b,width+.213,.112),pt(a,width+.213,.112),pt(a,0,.112),deep);
         if(i%2===1)band(.327*cos(a),y+.326*sin(a),.541,width*.93*cos(a),y+width*.77*sin(a),.092,brass)
      }
      ring(0,h-.215,.667,0,.58,cream,16,true);
      return
   }
   const w=big?(theme==='portico'?6.294:4.565):3.957;
   const H=big?(theme==='portico'?2.186:1.613):1.23;
   const a=h+.061;
   step(0,-.39,w*2+.357,.434,metal);
   const plane=(s,z,top,c)=>{
      let A=pt(-s,a,z),B=pt(s,a,z),C=pt(0,top,z);
      walls.face(A,B,C,C,c)
   };
   const head=a+H;
   plane(w,.502,head,trim);
   plane(.836*w,.521,head-.289,metal);
   const A=pt(-w,a,.196),B=pt(w,a,.196),C=pt(0,head,.196);
   walls.face(C,B,A,A,deep);
   walls.face(pt(-w,a,.502),pt(0,head,.502),C,A,trim);
   walls.face(pt(0,head,.502),pt(w,a,.502),B,C,trim);
   for(let t of [-1,1]){
      band(t*w,a,.55,0,head,.097,bronze);
      band(t*w*.81,a,.572,0,head-.308,.073,brass,true);
      for(let j=0;j<4;j++){
         const x=t*(1.113+j*.771);
         if(abs(x)>w*.639)continue;
         band(x,a+.056,.565,x*.734,a+H*(.654-abs(x)*.624/w),.065,brass)
      }
   }
   const r=min(.678,H*.322);
   ring(0,a+r,.559,r*.657,r,trim,16);
   ring(0,a+r,.57,0,r*.51,honey,16,true);
   if(!hero)return;
   for(let d of [-1,1]){
      const x=d*9.689;
      step(x,-.175,1.035,.724,trim);
      upright(x,.619,.511,.414,deep);
      glow(x,h+.717,.608,.324,.217,cream)
   }
}

// The long view across the water. All dimensions come from solid volumes,
// with a five-segment copper dome and a small number of exterior cornices.
export function quaySilhouette(b,c,bx,bz,j){
   const x=c.x-bx,z=c.z-bz,h=c.h,base=c.bottom||0;
   const a=x<0?-1:1,v=quayHouse(j,a,z<0?-1:1,0xe7c8ac,0);
   if(c.cupola){
       let r=c.cupola,d=base+2.36;
       const panels=v.n===5||v.n===9?0x267461:v.n===2?0x854828:0x35566b;
       b.rod(x,base,z,x,d-.65,z,r+.03,r+.11,panels,12);
       b.rod(x,d-.65,z,x,d,z,r+.38,r+.38,0xffad44,12);
       for(let i=0;i<3;i++){
          let u=i*PI/6,w=u+PI/6;
          b.rod(x,d+r*sin(u),z,x,d+r*sin(w),z,cos(u)*(r+.215),cos(w)*(r+.215),panels,12)
       }
       b.rod(x,h-.23,z,x,h+1.77,z,.51,.153,bronze,6);
       return
   }
   const clock=c.w<10;
   b.box(x,(c.h+base)/2,z,c.w,h-base,c.d,v.color);
   b.box(x,h-.295,z,c.w+.831,1.048,c.d+.831,v.trim);
   b.box(x,base+(clock?4.875:5.741),z,c.w+.768,.533,c.d+.768,clock?v.metal:v.trim);
   if(clock)return;
   b.box(x,h-.483,z,c.w+.918,.318,c.d+.918,v.metal);
   const post=v.theme==='post',slender=v.theme==='sun'||v.theme==='spire';
   if(post||slender){
      for(let s of [-1,1]){
          const p=z+s*(post?8.116:6.096);
          b.box(x+a*11.141,h+.39,p,.68,post?1.493:2.169,2.314,v.trim);
      }
   }else if(v.theme!=='liner'){
      const px=x+a*11.177;
      let w=v.theme==='portico'?6.294:4.569;
      b.face([px,h-.217,z+w],[px,h-.217,z-w],[px,h+1.961,z],null,v.trim)
   }
   if(a>0||[0,3,7,10,12].includes(v.slot))return;
   let side=v.slot===11||v.slot%3===1?-1:1,q=z-9.02*side;
   b.box(x-11.452,h+1.26,q,.186,4.92,.181,v.deep);
   b.box(x-11.583,h+2.198,q+side*2.024,.19,2.379,4.073,v.metal)
}
