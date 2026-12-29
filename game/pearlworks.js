// Small-scale ironwork around the four original traversable landmarks.
// All three towers and the observation spheres keep their existing solids.
const {PI,cos,sin,round,max}=Math,TAU=2*PI;
const navy=0x243759,carbon=0x202946,sky=0x6b9dbb,silver=0xd0e4e3,moon=0xffedda,copper=0x956347,indigo=0x394665;
const rose=0xf4578b,ruby=0xd73167,clay=0xbc6456,gold=0xf3bf72,honey=0xffbc51,cream=0xffe59f,ice=0x86ecff;

export function bay(mesh,a,b,c,d,tint,u,v,cols,rows){
    mesh.face(a,b,c,d,tint);
    (mesh.bays??=[]).push(u,v,u+cols,v,u+cols,v+rows,u,v+rows)
}
export function squareTower(mesh,metal,x,y,z,w,h,d,tint,steps=round(h/3.62),base=0){
   for(let i=0;i<4;i++){
      const a=[1,0,-1,0][i],f=[0,1,0,-1][i],s=(i%2?d:w)/2,r=(i%2?w:d)/2;
      const pt=(t,q)=>[x+t*a-f*r,q,z+t*f+a*r];
      const n=max(1,round(s));
      bay(mesh,pt(-s,y),pt(s,y),pt(s,y+h),pt(-s,y+h),tint,37*i,base,n,steps)
   }
   const l=x-w*.5,r=x+w*.5,t=z-d*.5,b=z+d*.5;
   metal.face([l,y+h,t],[l,y+h,b],[r,y+h,b],[r,y+h,t],0xc3ced9);
   metal.face([l,y,t],[r,y,t],[r,y,b],[l,y,b],navy)
}
function disk(layer,x,y,z,lo,hi,r1,r2,color,N=32,off=0){
   for(let i=0;i<N;i++){
      let a=TAU*i/N+off,b=a+TAU/N;
      let pt=(u,h,r)=>[x+cos(u)*r,y+h,z+sin(u)*r];
      layer.face(pt(b,lo,r1),pt(a,lo,r1),pt(a,hi,r2),pt(b,hi,r2),Array.isArray(color)?color[i%color.length]:color)
   }
}
export function observatory(b,trim,lamps,x,y,z,r){
    const ring=(l,u,h,v,w,t)=>disk(l,x,y,z,u*r,h*r,v*r,w*r,t,48);
    // The dark continuous viewing band is recessed behind narrow gold lips.
    ring(trim,-.166,-.137,1.023,1.041,navy);
    ring(lamps,-.137,-.126,1.042,1.039,r>=12?cream:ice);
    ring(trim,-.125,-.107,1.036,1.027,silver);
    ring(trim,-.107,.087,1.021,1.021,[navy,0x34577b,indigo,0x245373]);
    ring(trim,.086,.109,1.023,1.031,moon);
    ring(lamps,.109,.124,1.034,1.034,honey);
    ring(trim,.126,.147,1.029,1.003,navy);
    if(r>7){
       ring(trim,-.168,-.168,.959,1.03,copper);
       ring(lamps,.326,.336,.956,.953,0xff739f);
       ring(lamps,-.379,-.37,.934,.941,0xff739f);
       ring(trim,-.74,-.695,.683,.733,silver);
       ring(trim,-.781,-.741,.625,.689,indigo);
       ring(lamps,-.804,-.779,.611,.632,honey);
       ring(trim,.601,.657,.828,.781,silver);
       ring(lamps,.652,.667,.797,.766,ice)
    }
    const N=72;
    for(let j=0;j<N;j++){
       let angle=j*TAU/N;
       let pt=(u,h,rad)=>[x+cos(u)*rad*r,y+h*r,z+sin(u)*rad*r];
       let wall=(mesh,u,v,bottom,top,c,t)=>mesh.face(pt(v,bottom,t),pt(u,bottom,t),pt(u,top,t),pt(v,top,t),c);
       let shade=(j*17+3*round(y))%19;
       wall(trim,angle-.0055,angle+.0055,-.112,.089,j%3?silver:moon,1.029);
       wall(trim,angle+.005,angle+.084,-.051,-.043,silver,1.028);
       if(shade<9)wall(lamps,angle+.01,angle+.073,-.037,.034,shade>=7?ice:cream,1.032);
       if(shade>13)wall(lamps,angle+.011,angle+.074,.046,.066,rose,1.031);
       if(j%3===0&&r>7){
          wall(trim,angle-.008,angle+.008,-.194,.161,moon,1.046);
          wall(lamps,angle-.006,angle+.006,-.106,.121,0xffb166,1.053)
       }
    }
}
export function pearlIron(tower,b,l){
    const x=-202,z=298;
    for(let i=0;i<3;i++){
       let t=i*TAU/3,u=sin(t),v=cos(t);
       // Splayed piers and the continuous light rail of the observation lift.
       for(let s of [-1,1]){
          let ix=x+u*18.6+s*1.614*v,jz=z+v*17-s*1.614*u;
          b.rod(ix,.33,jz,x+u*3.42+v*s*1.407,38,z+v*3.42-u*s*1.407,.473,.336,moon,6);
          l.rod(ix+2.267*u,.41,jz+2.267*v,x+5.738*u+1.114*v*s,38,z+5.738*v-1.114*u*s,.098,.073,0xffb67b,5);
          let a=x+5.499*u+.754*v*s,c=z+5.499*v-.754*u*s;
          b.rod(a,49.8,c,a,101,c,.177,.127,moon,6);
          l.rod(a+.174*u,49.85,c+.174*v,a+.15*u,101,c+.15*v,.063,.051,i===1?0xff618d:ice,4)
       }
       for(let j=0;j<9;j++){
           let y=52.08+j*4.942;
           let start=x+u*5.668,end=z+v*5.668;
           b.rod(start-.81*v,y,end+.81*u,start+.81*v,y,end-.81*u,.079,.079,navy,4);
           if(j%3===1){
              l.rod(start-.486*v,y+.134,end+.486*u,start+.486*v,y+.134,end-.486*u,.086,.086,cream,4)
           }
       }
       const cx=x+u*18.6,cz=z+v*17;
       disk(b,cx,0,cz,.07,.416,3.25,3.25,navy,12);
       disk(l,cx,0,cz,.417,.501,3.26,3.26,ice,12);
       disk(b,cx,0,cz,.507,1.08,3.26,2.781,sky,12);
       disk(b,cx,0,cz,1.081,1.367,2.747,2.211,silver,12)
    }
    for(let j=0;j<5;j++){
       let y=60.8+j*6.615,rad=2.566;
       for(let k=0;k<6;k++){
          let a=PI*(k-3)/6,u=a+PI/6;
          disk(tower,x,y,z,rad*sin(a),rad*sin(u),rad*cos(a),rad*cos(u),k%2?ruby:rose,16)
       }
       disk(l,x,y,z,-.119,.173,rad+.116,rad+.127,j%2?honey:ice,16)
    }
    for(let y of [54,68,82,94,116,126]){
       const r=y>108?3.03:5.644;
       disk(b,x,y,z,0,.477,r+.149,r+.561,silver,24);
       disk(l,x,y,z,.478,.656,r+.561,r+.558,y>99?0xf37cab:honey,24);
       disk(b,x,y,z,.656,.785,r+.561,r-.017,navy,24)
    }
    for(let j=0;j<5;j++){
       const y=139.81+j*4.767,r=1.74-j*.246;
       disk(b,x,y,z,-.616,.415,r*.591,r,navy,12);
       disk(l,x,y,z,.411,.724,r,r,j%2?ice:rose,12);
       disk(b,x,y,z,.719,.907,r,r*.675,silver,12)
    }
}
export function summit(steel,g,x,z,ring,N){
   for(let i=0;i<N;i++){
      for(let j=0;j<52;j++){
         let a=ring(i,j),b=ring(i,j+1),d=ring(i+1,j);
         const outside=(pt,y,r)=>[pt[0]+r*(pt[0]-x),pt[1]+y,pt[2]+r*(pt[2]-z)];
         if(i%3===1){
            steel.rod(...outside(a,0,.005),...outside(b,0,.005),.217,.213,0xcdd8e7,5);
            g.rod(...outside(a,0,.016),...outside(b,0,.016),.073,.082,i%2?ice:0x9292ff,4)
         }
         if(j%6===0||j===51)g.rod(...outside(a,-.27,.004),...outside(d,-.27,.004),.061,.061,j===51?0xffb171:0xa3f2fa,4);
      }
      let p=ring(i,52),d=ring(i+1,52);
      steel.rod(...p,...d,.366,.366,0x77a5cd,6);
      g.rod(p[0],p[1]+.242,p[2],d[0],d[1]+.242,d[2],.1,.1,ice,5)
   }
}
