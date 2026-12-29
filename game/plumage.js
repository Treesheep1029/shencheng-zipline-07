const {PI,cos,sin}=Math;
const ink=0x17172f,dark=0x292947,alloy=0x646784,red=0xff3b32,sky=0x66c8ff,ice=0xc6f8ff,rose=0xf34568,
      jade=0x62ffe7,gold=0xffac38,cream=0xffedc0;
const polar=(a,r,z)=>[r*cos(a),r*sin(a),z];
function stern(k,c,x,y,z,r,logo=false){
 const {rod,oval,ring,box,patch}=k;
 rod(ink,[x,y,z+.83*r],[x,y,z-.066*r],r*1.217,r,1,14);
 ring(alloy,x,y,z-.044*r,r,.112*r);
 ring(c,x,y,z-.089*r,.92*r,.051*r,0,2*PI,1.78);
 for(let i=0;i<8;i++){
    let a=i*PI*.25;
    let blade=(a,d,h)=>[x+d*r*cos(a),y+d*r*sin(a),z-h*r];
    patch(i%2?alloy:dark,[blade(a,.25,.23),blade(a+.51,.871,.132),blade(a+.96,.858,.123),blade(a+.38,.35,.234)]);
    if(i%2)box(cream,x+.997*r*cos(a),y+.997*r*sin(a),z-.11*r,.257*r,.156*r,.225*r,0,0,a,1.177)
 }
 rod(ink,[x,y,z],[x,y,z-.298*r],.535*r,.571*r,1,12);
 ring(c,x,y,z-.307*r,.53*r,.07*r,0,2*PI,2.731);
 if(logo){
   ring(cream,x+.21*r,y,z-.31*r,.155*r,.037*r,0,2*PI,2);
   box(cream,x-.198*r,y+.139*r,z-.328*r,.262*r,.071*r,.053*r,0,0,0,1.83);
   box(cream,x-.208*r,y-.023*r,z-.33*r,.071*r,.378*r,.053*r,0,0,.435,1.83)
 }else{
   oval(c,x,y,z-.326*r,.431*r,.431*r,.123*r,1.85);
   oval(ice,x,y,z-.435*r,.27*r,.27*r,.069*r,2.23)
 }
}
function tuft(k,x,y,z,s,c1,c2,t){
 let points=[[x,y,z],[x+s*1.29,y-.423,z-.248],[x+s*.91,y-1.47,z-.51],[x+s*.114,y-.917,z-.341],[x-.3*s,y-.611,z-.337]];
 k.ridge(c1,c2,points,[0,0,-.29]);
 k.rod(t,points[1],points[2],.071,.031,1.82);
}
function scarlet(k){
 for(let s of [-1,1]){
    for(let j=0;j<3;j++)tuft(k,(.27+.344*j)*s,1.481-.178*j,-3.212+.187*j,s,j===1?gold:red,j===1?cream:rose,gold);
    k.rod(ink,[.524*s,1.327,-3.169],[1.452*s,1.11,-2.773],.236,.142);
    k.rod(gold,[.616*s,1.759,-2.407],[1.511*s,1.176,-2.816],.092,.071,1.61);
 }
 stern(k,gold,0,.58,-3.908,.823,true);
 for(let i=0;i<4;i++){
    let z=-1.02-i*.532;
    k.box(i<3?red:gold,0,2.155-.066*i,z,1.063-.11*i,.088,.44,-.16)
 }
}
function kite(k){
 for(let s of [-1,1]){
    stern(k,jade,1.386*s,.394,-4.388,.571);
    for(let j=0;j<3;j++){
       let x=.287+j*.401,z=-4.652+j*.283;
       k.rod(jade,[x*s,1.432,z+1.426],[s*(x+.514),1.022,z],.083,.063,1.94);
       k.oval(ice,s*(x+.54),1.051,z,.082,.11,.091,2.2)
    }
    k.rod(ice,[2.217*s,.84,-3.63],[2.892*s,.477,-2.677],.131,.092)
 }
}
function greatDrum(k){
 const {ring,patch,rod,oval}=k;
 const z=-3.769;
 ring(red,0,0,z,2.876,.183);ring(cream,0,0,z-.039,2.56,.072,0,2*PI,1.553);
 ring(gold,0,0,z,2.193,.08);
 for(let i=0;i<18;i++){
   let a=i/9*PI;
   let hex=[polar(a,1.059,z-.07),polar(a+.159,1.642,z-.12),polar(a,2.228,z-.137),polar(a-.16,1.634,z-.13)];
   k.ridge(i%2?red:cream,i%2?rose:gold,hex,[0,0,-.107]);
   oval(gold,...polar(a,2.856,z-.17),.112,.114,.124,1.643)
 }
 stern(k,gold,0,0,z-.118,1.221,true);
 for(let j=0;j<6;j++){
    let a=(j+.5)*PI/3;
    for(let s of [-1,1])rod(cream,polar(a,1.495,z-.169),polar(a+s*.114,2.125,z-.212),.057,.102,1.767)
 }
}
function cosmos(k,c){
 const {ring,box,patch,oval}=k;
 ring(alloy,0,0,-2.309,2.467,.18);
 ring(c,0,0,-2.425,2.601,.066,0,2*PI,1.95);
 for(let j=0;j<12;j++){
   let a=j*PI/6;
   let f=[polar(a,3.41,-1.71),polar(a+.23,2.667,-2.438),polar(a,1.514,-3.421),polar(a-.23,2.667,-2.438)];
   k.ridge(j%3?alloy:gold,j%2?ink:dark,f,[0,0,-.512]);
   oval(cream,...polar(a,3.134,-2.437),.114,.115,.12,1.966);
   box(c,...polar(a,2.3,-3.194),.741,.11,.114,0,0,a,2.042)
 }
 stern(k,c,0,0,-3.212,1.674,true)
}
function small(k,c,fat){
 const r=fat?1.21:1;
 stern(k,c,0,0,-1.102*r,.539*r);
 for(let s of [-1,1])for(let i=0;i<3;i++){
   k.box(i===0?c:alloy,s*(.673+.073*i)*r,.157-.226*i,-.925*r,.244,.086,.083,0,.274*s,.318*s,i?1:1.896)
 }
}
export function tailGear(k,kind,tone){
 if(kind==='falcon')scarlet(k);
 else if(kind==='manta')kite(k);
 else if(kind==='drum')greatDrum(k);
 else if(kind==='dawn'||kind==='astra')cosmos(k,tone);
 else if(kind!=='pin')small(k,tone,kind==='vault')
}
