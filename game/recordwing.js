import * as T from 'three';
import {Batch} from './scenery';
import {halo,cyl,TAU,ellipse} from './atelier';
const {cos,sin,PI}=Math;
const gold=0xffbd47,ice=0xfff1ce,copper=0xb74e2d,night=0x121332,vinyl=0x161945,black=0x050923,steel=0x455790,cream=0xfff9dc;
const persimmon=[0xff532a,0xff9d40,0x912848,0xffe675],turquoise=[0x02cfb2,0x50fff1,0x0f5478,0xe6ffff];
const at=(a,r,h)=>[r*cos(a),h,r*sin(a)];
function band(b,a,t,r,R,h,c,n){
   for(let i=0;i<n;i++){
      let u=a+t*i/n,v=a+t*(i+1)/n;
      b.face(at(u,r,h),at(v,r,h),at(v,R,h),at(u,R,h),c)
   }
}
function mount(group,b,g,armor,glow){
   if(b?.p.length)group.add(b.mesh(armor));
   if(g?.p.length)group.add(g.mesh(glow,false))
}
function trim(b,u,v,r,c,tip=r){b.rod(...u,...v,r,tip,c,7)}
function platter(colors,armor,glow){
   const [tone,lit,low,high]=colors;
   let hub=new T.Group(),b=new Batch(),g=new Batch();
   // Recessed vinyl pressing with foil highlights and a punched paper label.
   cyl(b,0,.034,0,.098,.887,black,48,.876);
   cyl(b,0,.132,0,.023,.842,vinyl,48);
   halo(g,0,.14,0,.854,.014,lit,52);
   for(let i=0;i<10;i++){
      let r=.392+i*.0456;
      halo(b,0,.158,0,r,.0085,i%2?0x373d70:0x242e5e,48)
   }
   for(let s of [0,PI]){
      for(let j=0;j<6;j++){
         const a=s-.81+j*.104;
         band(b,a,.104,.389,.825,.161,[0x232a55,0x323560,0x3f4d84,0x4a5b92,0x3c446c,0x2c345d][j],2)
      }
      for(let j=0;j<4;j++){
        let r=.421+.087*j;
        band(g,s-.73+.096*j,.238,r,r+.011,.165,j%2?low:lit,3)
      }
      for(let j=0;j<7;j++)band(g,s+.193*j,.075,.766,.818,.166,j%3?lit:cream,2);
      band(g,s+1.443,.771,.742,.771,.167,lit,9)
   }
   cyl(b,0,.155,0,.024,.364,tone,36);
   band(b,0,PI,.102,.324,.181,low,24);
   halo(g,0,.182,0,.341,.012,high,32);
   halo(g,0,.182,0,.291,.008,lit,30);
   for(let s of [-1,1])for(let i=-2;i<=2;i++){
       let h=[.081,.207,.137,.174,.066][i+2];
       g.box(s*.187,.187,i*.051,h*.569,.013,.029,high)
   }
   cyl(b,0,.188,0,.038,.108,night,16);
   cyl(b,0,.216,0,.039,.074,gold,12,.051);
   cyl(g,0,.251,0,.013,.041,cream,10);
   mount(hub,b,g,armor,glow);return hub
}
// The pickup has two moving links. It lowers onto the record as the outer
// wing unfolds and parks by the hinge when the pilot banks between towers.
function stylus(group,armor,glow,lit){
   const rod=new T.Group(),b=new Batch(),g=new Batch();
   const end=[.772,.01,.351],joint=[.511,.038,.115];
   cyl(b,0,-.167,0,.183,.115,steel,12);
   cyl(b,0,.009,0,.092,.143,gold,12,.117);
   cyl(g,0,.104,0,.015,.082,lit,12);
   trim(b,[-.171,.047,-.031],joint,.044,night);
   trim(b,joint,end,.044,night);
   trim(b,[-.121,.067,-.027],[.511,.059,.115],.026,ice);
   trim(b,[.511,.059,.115],[.788,.031,.351],.026,ice);
   trim(g,[.194,.079,.043],[.417,.074,.097],.012,lit);
   ellipse(b,...joint,.06,.055,.06,gold,8,4);
   b.box(.791,.001,.372,.142,.117,.147,copper);g.box(.788,.067,.373,.114,.019,.103,lit);
   trim(b,[.807,.015,.371],[.806,-.139,.371],.034,ice,.009);
   b.box(-.211,.046,-.042,.188,.164,.162,night);b.box(-.21,.131,-.042,.114,.019,.173,gold);
   rod.position.set(-.885,.32,-.411);group.add(rod);mount(rod,b,g,armor,glow);
   return rod
}
function cone(b,g,col){
   const [tone,lit,low,high]=col;
   // Exponential horn with a scalloped enamel bell and dark central bore.
   const h=(f,a)=>[.863+f*.441+(.087+.211*f*f)*cos(a),.022+f*.086+(.087+.211*f*f)*sin(a),.53+.704*f+.024*f**5*cos(a*8)];
   for(let i=0;i<16;i++){
      let a=i*TAU/16,c=a+TAU/16;
      for(let q=0;q<6;q++){
          let u=q/6,v=u+1/6;
          b.face(h(u,a),h(v,a),h(v,c),h(u,c),q<2?low:i%2?tone:gold)
      }
      trim(g,h(1,a),h(1,c),.022,i%4?lit:high);
      trim(b,h(.77,a),h(.77,c),.019,copper)
   }
   trim(b,[.86,.022,.53],[.947,.047,.69],.085,night,.089);
   trim(g,[.951,.047,.692],[.97,.047,.712],.053,lit,.045)
}
export function recordWing(outer,armor,glow,side){
   const col=side<0?persimmon:turquoise,[tone,lit,low,high]=col;
   const console=new T.Group(),b=new Batch(),g=new Batch(),deck=new T.Group(),meters=[];
   console.position.set(1.05,.225,-.073);
   outer.add(console);console.add(deck);
   cyl(b,0,-.136,0,.19,1.006,night,44,.992);
   cyl(b,0,-.162,0,.031,.876,low,32,.956);
   halo(g,0,-.165,0,.804,.062,lit,38);
   halo(g,0,.065,0,.949,.038,tone,50);
   halo(b,0,.066,0,.904,.014,gold,50);
   halo(b,0,.06,0,.996,.02,copper,48);
   for(let k=0;k<32;k++){
      let a=k*PI/16;
      band(g,a,.083,.918,.982,.076,k%4?lit:ice,2)
   }
   for(let s of [-1,1]){
      let p=[0,-.054,s*.53],q=[-.962,.031,s*.183];
      trim(b,p,q,.095,steel,.125);
      trim(g,p,q,.037,lit,.051)
   }
   for(let j=0;j<3;j++){
      let u=.14+.31*j,z=-.84+.291*j,tip=1.82-j*.116;
      const m=[u,.015,z],n=[u+.536,.103,z-.313],p=[tip,.262,z+.15],q=[tip-.269,.206,z+.316];
      b.face(m,n,p,q,j===1?low:night);
      trim(b,n,p,.066,j?gold:ice,.029);
      trim(b,q,p,.051,low,.041);
      trim(g,[u+.567,.131,z-.277],[tip-.1,.27,z+.164],.037,lit,.028)
   }
   // Five independent equalizer bars along the leading edge.
   for(let k=0;k<5;k++){
      let x=-.633+.177*k,z=-Math.sqrt(1.02-x*x);
      trim(b,[x,.015,z+.141],[x,.055,z-.228],.081,night,.073);
      let bar=new Batch();
      bar.box(0,.068,-.169,.096,.044,.338,k===3?gold:lit);
      bar.box(0,.068,-.396,.106,.049,.061,high);
      let mesh=bar.mesh(glow,false);
      mesh.position.set(x,.043,z);meters.push(mesh);deck.add(mesh)
   }
   cone(b,g,col);
   const arm=stylus(deck,armor,glow,lit),disc=platter(col,armor,glow);
   deck.add(disc);
   mount(deck,b,g,armor,glow);
   return (t,opening,reach)=>{
      console.rotation.z=.237+.083*sin(t*2.79+.401*side);
      console.rotation.x=.341+.071*sin(t*3.03)+.492*(1-opening);
      disc.rotation.y=t*(3.492+.237*(1-reach));
      arm.rotation.y=-.093+.063*sin(.853*t)+1.147*(1-opening*reach);
      arm.rotation.z=.469*(1-opening*reach);
      for(let [i,m] of meters.entries()){
         const v=.5+.27*sin(7.04*t+i*1.08)+.23*sin(13.9*t-.77*i+side);
         m.scale.z=.413+.983*v
      }
   }
}

