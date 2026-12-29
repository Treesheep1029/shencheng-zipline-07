// Roofscape of the office districts. Nothing here changes reach distances,
// standing height, flight gates or the order in which anchor volumes appear.
const {sin,cos,PI,round,max,min}=Math,TAU=2*PI;
const night=0x1b2a41,steel=0x69879a,slate=0x53687b,smoke=0x33485e,graphite=0x243045;
const pale=0xd3d9d6,ceramic=0xf8ead6,cream=0xffdc95,gold=0xfca143,white=0xe4f5f4;
const ink=0x192537,teal=0x215d61,glass=0x296982;
const roofSwatch=[0x42667b,0x67768d,0x76677a,0x516b6b,0x535c79,0x3c657b];
function depth(b,l,x,y,z){
    const tile=(i,j,w,d,c,v=0,g=b)=>{
        g.face([x+i-w*.5,y+v,z+j+d*.5],[x+i+w*.5,y+v,z+j+d*.5],[x+i+w*.5,y+v,z+j-d*.5],[x+i-w*.5,y+v,z+j-d*.5],c)
    };
    function ray(i,j,s,t,w,c,v=0,g=b){
        const p=t-j,q=s-i,h=w*.5/(Math.hypot(p,q)||1),u=-p*h,d=q*h;
        g.face([x+i+u,y+v,z+j+d],[x+s+u,y+v,z+t+d],[x+s-u,y+v,z+t-d],[x+i-u,y+v,z+j-d],c)
    }
    function ring(i,j,r1,r2,c,v=0,g=b,count=20){
        function at(a,r){return [x+i+r*cos(a),y+v,z+j-r*sin(a)]}
        for(let t=0;t<count;t++){
            let u=TAU*t/count,a=u+TAU/count;
            g.face(at(u,r1),at(u,r2),at(a,r2),at(a,r1),Array.isArray(c)?c[t%c.length]:c)
        }
    }
    return {b,l,x,y,z,tile,ray,ring}
}
function wall(b,l,x,z,w,d,n){
    const a=[1,0,-1,0][n],t=[0,1,0,-1][n],span=n%2?d:w,r=(n%2?w:d)*.5;
    const pt=(u,y,v)=>[x+a*u-t*(r+v),y,z+t*u+a*(r+v)];
    function bar(i,y,v,u,h,j,c,g=b){
       g.box(...pt(i,y,v),n%2?j:u,h,n%2?u:j,c)
    }
    function panel(i,y,v,u,h,c,g=b){
       let left=i-u*.5,right=i+u*.5;
       g.face(pt(left,y-h*.5,v),pt(right,y-h*.5,v),pt(right,y+h*.5,v),pt(left,y+h*.5,v),c)
    }
    function slash(i,a,j,h,v,width,c,g=b){
       let x=j-i,y=h-a,r=.5*width/(Math.hypot(x,y)||1),u=-y*r,d=x*r;
       g.face(pt(i-u,a-d,v),pt(j-u,h-d,v),pt(j+u,h+d,v),pt(i+u,a+d,v),c)
    }
    return {b,l,pt,bar,panel,slash,span}
}
export function blockStyle(k,x,z){
   const i=Math.floor((x+k.x)/41)+13,j=Math.floor((z+k.z)/41)+9;
   return (7*i+11*j+i*j*3+round((i+.17)*(j+.61)*.478))%16
}
export function skinTowers(k,x,z,w,d,base,h,frame,accent,id,shape){
   let q=id%6;
   const tall=h>17,high=base+h-.74,y=base+h*.5;
   const main=id>=8?1:0;
   if(h<8.136)return;
   for(let side=0;side<4;side++){
      let {bar,panel,slash,span:m,l}=wall(k.b,k.gl,x,z,w,d,side);
      let street=side===main||side===(main+2)%4;
      if(q===0||q===5){
         // A fluted aluminum edge glows above the dark recess.
         const width=q===0?.576:.387;
         for(let sign of [-1,1]){
           const a=sign*(m*.5-.81);
           bar(a,y,.149,width,h,.332,frame);
           panel(a+width*.5*sign,y,.342,.142,h-.763,night);
           panel(a-width*.186*sign,y,.354,.114,h-.623,accent,l);
           if(street&&tall){
              panel(sign*m*.19,y,.051,.296,h-.491,frame);
              panel(sign*m*.19,y,.07,.079,h-.91,steel)
           }
         }
      }else if(q===1){
         const count=Math.max(3,round(m/2.747)),step=(m-.331)/count;
         for(let i=1;i<count;i++){
           let a=(i-count*.5)*step;
           panel(a,y,.113,.19,h-.252,graphite);
           panel(a-.053,y,.145,.119,h-.497,i%2===0?frame:pale);
           if(tall&&i%2===0)panel(a,high-3.713,.173,.079,6.671,cream,l)
         }
      }else if(q===2&&tall&&street){
         // Diagonal braces divide the large square faces into chevrons.
         const count=Math.max(1,round(h/18)),step=(h-1.14)/count;
         let s=(m*.5-.72);
         for(let j=0;j<count;j++){
            let u=base+.42+j*step,v=u+step;
            const up=j%2===0;
            for(let d of [-1,1]){
                const a=s*d;
                slash(a,up?u:v,0,up?v:u,.138,.561,night);
                slash(a-.12*d,up?u:v,0,up?v:u,.166,.255,frame);
                if(j%2===0)slash(a-.332*d,up?u:v,-.151*d,up?v:u,.181,.083,accent,l)
            }
            panel(0,up?v:u,.216,.66,.779,frame)
         }
      }else if(q===3){
         let a=m*.322*(side%2?1:-1);
         bar(a,y,.201,.881,h-.36,.467,graphite);
         for(let j=0;j<3;j++){
            panel(a+.233*(j-1),y,.451,.136,h-.363,j===1?frame:slate);
            if(tall)panel(a+.233*(j-1),high-4.962-1.4*j,.464,.109,8.774+j*2.1,accent,l)
         }
         if(tall&&street){
            bar(-a,y,.163,.236,h-.714,.43,frame);
            panel(-a,y,.387,.088,h-.814,cream,l)
         }
      }else if(street||shape===1){
         let a=(m*.5-.448);
         for(let t of [-1,1]){
            bar(t*a,y,.072,.24,h-.214,.423,frame);
            panel(t*a,y,.299,.122,h-.691,accent,l)
         }
      }
      if(id%3&&street){
         panel(0,high-.378,.327,m-.76,.634,graphite);
         panel(0,high-.191,.337,m-.88,.114,steel);
         for(let j=-2;j<=2;j++)panel(m*j*.186,high-.45,.341,m*.119,.084,id%2?accent:cream,l)
      }
   }
}
function helideck(a,w,d,accent){
   const {l,tile,ring,ray}=a,r=min(w,d)*.443;
   tile(0,0,w-.13,d-.13,0x29545b,.007);
   ring(0,0,r-.114,r,white,.02,undefined,30);
   ring(0,0,r+.039,r+.217,[gold,0x273448],.021,undefined,32);
   for(let s of [-1,1])tile(.248*r*s,0,.162*r,r*1.041,ceramic,.035);
   tile(0,0,.491*r,.164*r,ceramic,.036);
   for(let j=0;j<8;j++){
      let p=j*PI*.25;
      ray(r*.791*cos(p),r*.791*sin(p),r*.937*cos(p),r*.937*sin(p),.149,j%2?accent:gold,.039,l)
   }
}
function turbine(a,i,j,r){
   const {ring,ray}=a;
   ring(i,j,0,r,night,.019,undefined,16);
   ring(i,j,r*.887,r,steel,.024,undefined,16);
   for(let k=0;k<6;k++){
      const u=k*PI/3;
      ray(i+r*.16*cos(u),j+r*.16*sin(u),i+r*.739*cos(u+.612),j+r*.739*sin(u+.612),.35*r,slate,.036)
   }
   ring(i,j,r*.704,r*.743,steel,.044,undefined,16);
   ring(i,j,0,r*.242,steel,.044,undefined,8)
}
function turbineDeck(a,w,d,n){
    const {tile}=a,fin=n%2?steel:slate;
    tile(0,0,w-.182,d-.174,smoke,.012);
    for(let side of [-1,1]){
       const x=w*.24*side;
       let r=min(w*.197,d*.263);
       turbine(a,x,0,r);
       for(let i=-4;i<=4;i++)for(let sign of [-1,1]){
          tile(x+i*r*.194,sign*(r+(.5*d-r)*.485),.129,(.5*d-r)*.65,fin,.029)
       }
    }
}
function solar(a,w,d,accent){
   const {tile,l}=a;
   tile(0,0,w-.19,d-.22,0x273f5e,.014);
   for(let i=0;i<5;i++){
      let x=(i-2)*w*.184;
      for(let j=0;j<4;j++){
         let y=(j-1.5)*d*.228;
         tile(x,y,w*.171,d*.213,(i+j)%3===2?0x547d98:0x3d6686,.024);
         tile(x,y-d*.07,w*.163,.056,0x9ddce4,.035)
      }
   }
   tile(0,0,.069,d*.838,accent,.052,l)
}
function penthouse(k,x,z,y,w,d,id,frame,accent,antenna){
   const type=id%8;
   const b=k.b,l=k.gl;
   let hut=roofSwatch[id%6];
   const mid=y+1.628;
   const pent=type===2||type===5||type===7,hangar=type===0||type===6;
   let paint=pent?teal:hangar?frame:hut;
   // Standalone solid, expressed identically to the earlier mechanical floor.
   k.box(x,y+.4,z,w,2.47,d,paint);
   b.box(x,y+3,z,w+.32,.27,d+.33,hangar?steel:smoke);
   b.box(x,y+.471,z,w+.287,.222,d+.308,graphite);
   for(let i=0;i<4;i++){
       const {bar,panel,slash,span}=wall(b,l,x,z,w,d,i);
       if(pent){
           panel(0,mid,.057,span-.264,1.913,night);
           const count=max(3,round(span*.716)),width=(span-.371)/count;
           for(let j=0;j<count;j++){
              const x=width*(j-(count-1)*.5);
              const room=(id+i*7+j)%5;
              if(room===1||room===2){
                 panel(x,mid,.094,width-.092,1.789,type===7?accent:cream,l);
                 if(room===1)panel(x,mid-.421,.127,width-.284,.979,0x446370)
              }else{
                 panel(x,mid,.086,width-.083,1.795,room===4?glass:0x374b5e);
                 panel(x,mid+.461,.112,width-.126,.073,0x8abaaf)
              }
           }
           bar(0,mid+.603,.138,span+.266,.081,.296,frame);
           bar(0,mid-.736,.177,span+.357,.096,.342,steel);
           if(type===5){
             for(let a of [-1,1])slash(0,mid-.714,a*span*.443,mid+.829,.376,.168,pale)
           }
       }else if(hangar){
           if(i%2===0){
              bar(0,mid,.046,span*.441,1.968,.211,night);
              for(let j=-3;j<=3;j++)panel(0,mid+.244*j,.169,span*.431,.224,slate);
              panel(0,mid+.571,.193,span*.419,.176,cream,l);
              panel(0,mid,.198,.081,1.921,night);
           }else for(let j=0;j<2;j++)panel(0,mid+.65-j,.049,span*.933,.11,accent,l)
       }else{
           panel(0,mid,.057,span-.276,1.958,ink);
           for(let j=-2;j<=2;j++)panel(0,mid+j*.354,.082,span-.339,.136,frame);
           for(let j of [-1,1])bar(j*span*.29,mid,.086,.168,2.31,.23,pale)
       }
       for(let s of [-1,1]){
           bar(s*(span*.5-.193),mid,.113,.307,2.618,.352,frame);
           if(id%2)panel(s*(span*.5-.174),mid,.304,.108,2.314,accent,l)
       }
       if(pent)panel(0,mid+1.397,.184,span+.354,.092,cream,l);
       if(id===5||id===12)panel(0,mid+.937,.407,span*.823,.067,accent,l)
   }
   const a=depth(b,l,x,y+3.142,z);
   if(!antenna&&hangar)helideck(a,w,d,accent);
   else if(pent||type===6)solar(a,w,d,accent);
   else turbineDeck(a,w,d,id);
}
function rooftop(k,x,z,y,w,d,id,t,accent){
   const b=k.b,g=k.gl,r=depth(b,g,x,y,z),{tile,ray}=r;
   const plate=roofSwatch[(id+3)%6];
   tile(0,0,w-.147,d-.151,plate,.009);
   for(let j of [-1,1]){
      const Z=(d*.5-.35)*j,X=(w*.5-.35)*j;
      tile(0,Z,w-.196,.349,night,.023);
      tile(X,0,.359,d-.211,night,.024);
      tile(0,Z,w-.896,.081,accent,.039,g);
      tile(X,0,.086,d-.903,accent,.042,g);
      for(let i=-2;i<=2;i++){
         tile(0,i*d*.164,w-.744,.043,graphite,.025);
         tile(i*w*.164,0,.053,d-.806,graphite,.026)
      }
      let q=d*.381*j,u=w*.371*j;
      if(id%2){
         tile(0,q,w*.536,d*.123,graphite,.033);
         let count=round(w*.461);
         for(let n=0;n<count;n++)tile(w*.51*((n+.5)/count-.5),q,w*.429/count,d*.101,n%4?0x578290:steel,.046)
      }else{
         ray(-u*.77,q, u*.77,q,.139,ceramic,.053);
         for(let i=-4;i<=4;i++)tile(w*.055*i,q,.083,.216,(i+4)%4?white:gold,.069,g)
      }
      if(t===0||t===4){
         for(let s of [-1,1]){
             let X=(w*.5-.278)*s;
             b.box(x+X,y+.259,z+Z,.427,.537,.426,graphite);
             g.box(x+X,y+.553,z+Z,.285,.081,.289,id%2?cream:accent)
         }
      }
      if(d>13.5){
         const x=j*w*.377;
         tile(x,0,w*.137,d*.446,night,.053);
         for(let i=0;i<6;i++)tile(x,(i-2.5)*d*.071,w*.106,d*.053,0x7392a2,.064);
         for(let i of [-1,1]){
            tile(x+w*.061*i,0,.071,d*.437,steel,.082);
            tile(x,d*.23*i,w*.146,.06,gold,.082,g)
         }
      }
   }
}
function towerAerial(k,x,z,y,id,accent){
   const g=k.gl,b=k.b;
   if(id%3===0){
     for(let s of [-1,1]){
        let u=x+s*.633;
        b.rod(u,y+3.13,z,x,y+7.871,z,.124,.107,pale,4);
        b.rod(x,y+3.13,z+s*.723,x,y+6.973,z,.119,.106,pale,4)
     }
   }
   for(let j=0;j<4;j++){
      let h=y+4.052+j*2.17;
      let r=.718-.092*j;
      b.rod(x,h,z,x,h+.513,z,r,r*.877,j%2===1?steel:night,8);
      g.rod(x,h+.091,z,x,h+.248,z,r+.041,r+.018,id%2?accent:cream,8)
   }
   if(id%3===2){
      for(let sign of [-1,1])for(let j of [-1,1]){
        let u=x+.727*sign,v=z+.227*j;
        b.box(u,y+8.116,v,.238,3.131,.266,slate);
        g.box(u,y+9.166,v,.247,.271,.284,cream)
      }
      for(let j of [-.974,.974])b.box(x,y+8.116+j,z,1.583,.162,.554,night)
   }
}
export function towerTop(k,x,z,w,d,y,shape,id,frame,accent,antenna){
    const round=shape===2&&y>43;
    const cut=shape===1?2:shape===3?1:0;
    const W=w-2.98*cut,D=d-2.44*cut;
    if(!round)rooftop(k,x,z,y+(cut?.328:.234),W,D,id,shape,accent);
    else{
       const {ring,ray,l}=depth(k.b,k.gl,x,y+.028,z),r=min(w,d)*.456;
       ring(0,0,r-.654,r-.417,accent,.031,l,24);
       ring(0,0,r-.866,r-.679,night,.031,undefined,24);
       for(let i=0;i<24;i++){
          let d=TAU*i/24;
          ray((r-1.328)*cos(d),(r-1.328)*sin(d),(r-.815)*cos(d),(r-.815)*sin(d),.104,white,.064)
       }
    }
    penthouse(k,x,z,y,w*.476,d*.446,id,frame,accent,antenna);
    if(antenna)towerAerial(k,x,z,y,id,accent)
}
