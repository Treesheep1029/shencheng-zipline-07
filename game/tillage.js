const {PI,sin,cos}=Math;
export const tau=PI*2;
export function paintRod(k,a,b,r,c,sides=6,r2=r){k.rod(...a,...b,r,r2,c,sides)}
export function beam(k,x,y,z,xx,yy,zz,w,h,c){
   let a=Math.atan2(xx-x,zz-z),u=cos(a)*w*.5,v=-sin(a)*w*.5;
   let p=[x+u,y+h,z+v],q=[x-u,y+h,z-v],r=[xx-u,yy+h,zz-v],s=[xx+u,yy+h,zz+v],l=[x+u,y,z+v],m=[x-u,y,z-v],o=[xx-u,yy,zz-v],i=[xx+u,yy,zz+v];
   k.face(p,q,r,s,c);k.face(s,i,l,p,c);k.face(q,m,o,r,c);
   k.face(p,l,m,q,c);k.face(s,r,o,i,c)
}
