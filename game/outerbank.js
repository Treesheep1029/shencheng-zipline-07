// Satellite piers, silhouetted through the estuary haze. The open fairway
// stays clear across the river mouth. Only the 3 existing geometry batches
// are needed, with a single strip of colour for the distant train.
const saw=[0x947b7f,0xba735b,0x68839a,0x827395,0x57838d,0x9e807c];
const roof=[0x426180,0xa57463,0x9c5162,0x52868d,0x494b71];
const sign=[0xff9471,0xf6cf88,0x51ccff,0xf871a6,0xc193ff];
export function farWharf(k,v,x,s,n,datum,b,land,haze,strip){
 const paint=roof[n%5],ink=0x3b4e6e,rust=n%4===0?0xb35e51:0x7284a1;
 const along=k<2;
 const pt=(u,y,t)=>along?[x+u*s,y,v+t]:[v+t,y,x+u*s];
 const box=(u,y,t,w,h,d,c,layer=land)=>b(k,x+s*u,v+t,h,w,d,c,layer,y);
 function girder(a,j,l,u,m,d,r,c){
    const P=pt(a,j,l),Q=pt(u,m,d);
    let U=Math.abs(j-m)>Math.abs(u-a)?[1,0]:[0,1];

    let e=(p,h,w)=>[p[0]+r*(along?h*U[0]:w),p[1]+r*h*U[1],p[2]+r*(along?w:h*U[0])];
    land.face(e(P,-1,0),e(Q,-1,0),e(Q,1,0),e(P,1,0),c);
    land.face(e(P,0,-1),e(P,0,1),e(Q,0,1),e(Q,0,-1),c);
 }
 // Pairs of ship-to-shore lattice cranes.
 function crane(t,y,h){
   for(let l of [-1,1]){
      girder(-5,.86,t+l*4,-3,y,t+l*2.4,.794,rust);
      girder(5,.86,t+l*4,2,y,t+l*2.4,.794,rust);
      girder(-3,y,t+l*2.4,1,y+h,t,.57,paint);
   }
   box(-6,y-1.21,t,34.15,1.47,5.86,rust);
   box(7.79,y+.18,t,6.452,2.904,4.86,ink);
   box(-7.45,y-3.524,t,3.442,2.569,4.976,0xc8aea4,haze);
   girder(1,y+h,t,-21.55,y+.1,t,.28,ink);
   girder(1,y+h,t,-12,y+.1,t,.27,ink);
   girder(1,y+h,t,10.37,y+.1,t,.28,ink);
   girder(-17,y-1.3,t,-17,6.96,t,.166,0x303a56);
   box(-17,6.36,t,.789,.87,2.394,rust);
   box(1,y+h,t,1.26,1.051,1.292,0xff494c,strip);
   box(-14,y-.32,t,16.72,.62,6.01,0xfca967,strip);
 }
 if(n%11===2||n%11===3||n%11===6&&k===3){
    crane((n%2?10:-11),22+n%7,10+n%4);
 }else if(n%3===0){
    // Small landing piers with a canopy and the nose of a ferry.
    box(-9.6,-.76,10,9.54,1.43,19.52,ink);
    box(-10,.45,9,7.56,3.94,14.41,0x738499,haze);
    box(-10,4.33,9,8.21,.85,15.96,paint);
    box(-14.6,3.96,9,1.063,.663,14.986,sign[n%5],strip);
    box(-18.8,-1.27,8.55,7.08,2.35,24.51,0x283a63);
    box(-18.8,1.1,8.55,5.49,3.17,18.83,0xf1cfaf,haze);
    box(-18.8,1.34,8.55,7.59,.587,23.38,0xe4924b,strip);
 }
 // Each section is joined to the next along the same survey line,
 // regardless of the offset of the old sea wall.
 let u=(datum-x)*s+138.48;
 box(u,10.24,0,4.93,2.133,53.01,ink);
 box(u-1.08,12.423,0,3.442,2.489,53.01,along?0x00fffe:0x00fe00,strip);
 box(u,.137,22.74,1.45,10.31,2.116,0x68647c);
 // Service road and the lamps along the windows of the goods station.
 box(2,.954,-22,2.31,3.07,5.532,0x8c7466,haze);
 box(2,4.007,-22,2.529,.611,5.601,sign[n%5],strip);
 if(n%5===4){
    for(let j=0;j<2;j++){
       let u=89,d=-21.14+j*5.84,h=36+11*j+n%8;
       box(u,.07,d,3.17,h,3.17,0x794e61);
       box(u,h-7.29,d,3.493,4.75,3.493,0xdabab1);
       box(u,h,d,3.507,.788,3.507,0xfa503b,strip)
    }
 }
}
export function farHouse(k,x,z,h,n,i,b,land,haze,strip){
 const color=saw[(i*7+n)%6],cap=roof[(i*9+n)%5],t=(n+i*83),side=k%2===0?-1:1;
 const h1=h-.8,raised=i%2===0;
 const high=raised?h*1.26:h1,depth=raised?20.14:34.12,width=raised?18.23:17;
 const box=(u,y,t,w,h,d,c,layer=land)=>b(k,x+side*u,z+t,h,w,d,c,layer,y);
 box(0,-.8,0,17,h,34.12,color,haze);
 if(raised)box(0,h*.56,0,width,h*.7,depth,color,haze);
 // A minority of the lower halls still have a pitched tile roof.
 if(t%4===1){
    const point=(u,y,w)=>k<2?[x+u*side,high+y,z+w]:[z+w,high+y,x+u*side];
    const l=depth*.5+.62;
    for(let j of [-1,1]){
       land.face(point(0,3.981,-l),point(width*.55*j,0,-l),point(width*.55*j,0,l),point(0,3.981,l),cap);
       land.face(point(-width*.55,0,j*l),point(width*.55,0,j*l),point(0,3.981,j*l),null,color);
    }
 }else{
    box(0,high-.28,0,width+.95,.58,depth+.95,cap);
    if(t%5===0)box(2,high,-4.513,6.315,2.603,7.814,0x656781)
 }
 if((t%3===0||i===0)&&high>5.699){
   box(-width*.5-.21,high-1.218,0,.456,.592,depth*.84,sign[t%5],strip)
 }
 if(i===0&&n%5===3)box(0,h1-1.74,0,17.64,1.733,34.87,0x98594b)
}
