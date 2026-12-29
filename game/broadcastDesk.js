import * as T from 'three';
import {tau,shade,ink,plum,rust,oldGold,ivory,cream,red,pine,aqua,oak,linen,metal,reed,paper,glass,light,dial,groove} from './setwork';
const {PI,sin,cos,max,min}=Math;
export function booth(k,f,print,g){
 const {at,box,glow,pad,egg,cyl,rod,ring,cable,dark,lamp,wall,r,own,addMesh,animate}=k;
 const {board,snapshot,note}=print;
 const steel=0x5f6d85,black=0x151325,silver=0xb5bec5;
 function mic(x,z,h,side=-1,reach=.418,y=.794){
   at(x,y,z,side>0?PI:0,()=>{
      cyl(0,.066,0,.132,.042,.047,ink,metal,14);
      cyl(0,.071,0,.029,.048,.049,oldGold,metal);
      let m=[-.116,.603,-.095],t=[.187,h+.14,-reach];
      for(let u of [.041,-.041]){
         let a=[u,.132,.0],c=[m[0]+u,m[1],m[2]],d=[t[0]+u,t[1],t[2]];
         rod(a,c,.014,.014,black,metal,6);rod(c,d,.013,.013,black,metal,6)
      }
      for(let [a,b,c] of [[0,.13,0],m,t]){
         rod([a-.06,b,c],[a+.06,b,c],.037,.037,steel,metal,12);
         rod([a-.066,b,c],[a+.066,b,c],.022,.022,oldGold,metal,10)
      }
      cable([[0,.0,0],[-.146,.187,0],[-.185,.432,-.061],[-.111,.673,-.104],[.05,h+.242,-reach*.67],[t[0],h+.203,-reach],[t[0],h+.12,-reach]],.008,ink,0,2.7);
      at(t[0],h,-reach,0,()=>{
        cyl(0,.049,0,.198,.049,.049,0x32344b,metal,18);
        cyl(0,.082,0,.063,.051,.052,0x25314b,linen);
        cyl(0,-.074,0,.122,.06,.063,0x373546,groove,16);
        egg(0,-.132,0,.06,.044,.06,0x242338,linen);
        for(let a of [.011,.066])cyl(0,a,0,.013,.057,.053,oldGold,metal,18);
        for(let a of [0,.045])ring(0,a,0,.088,.007,steel,metal,0,PI/2);
        for(let j=0;j<7;j++){
          let base=j*tau/7;
          rod([.088*cos(base),0,.088*sin(base)],[.047*cos(base),.081,.047*sin(base)],.003,.003,silver,metal,4)
        }
        glow(0,.052,.058,.011,.012,.006,red,3)
      },.306)
   })
 }
 function monitor(x,y,z,yaw=0,width=.681){
   at(x,y,z,yaw,()=>{
      let h=width*.514;
      box(0,.022,-.011,.251,.044,.195,ink,metal);
      box(0,.169,-.071,.085,.297,.042,steel,metal,0,-.246);
      pad(0,.189+h*.5,0,width+.047,h+.047,.058,.02,black,metal);
      glow(.31,.19,.031,.012,.007,.011,aqua,2.2);
      let a=print.sign(0,.190+h*.5,.034,width,h,(ctx,W,H)=>{
         ctx.fillStyle='#11152c';ctx.fillRect(0,0,W,H);
         ctx.fillStyle='#e9e6be';ctx.font='bold 13px Arial';ctx.fillText('SHEN RADIO   /   LIVE     107.7 MHz',19,23);
         ctx.fillStyle='#ff6d52';ctx.fillRect(W-56,11,36,11);
         for(let q=0;q<5;q++){
            let y=H*(.19+q*.139);
            ctx.fillStyle=q%2?'#18203e':'#202747';ctx.fillRect(12,y-6,W-27,.133*H);
            ctx.fillStyle=['#ff8e66','#89f9e6','#ffcc51','#73a7ef','#da8ffc'][q];
            for(let j=0;j<128;j++){
               let h=r()*25*(.655+.3*sin(j*.226+q));
               ctx.fillRect(53+3.33*j,y+11-h/2,2,h)
            }
            ctx.fillRect(21,y,15,17)
         }
         for(let j=0;j<54;j++){ctx.fillStyle=j<41?'#6cffb9':'#ffbd55';ctx.fillRect(14+j*8.818,H*.9,6,11)}
      },0,0,0,1.28);
      let line=new T.Mesh(own(new T.BoxGeometry(.0023,h*.77,.003)),own(new T.MeshBasicMaterial({color:0xffbb9e})));
      addMesh(line,0,.183+h*.5,.039);let x0=line.position.x,z0=line.position.z;
      animate(t=>{let q=((.068*t)%.912-.452)*width;line.position.x=x0+q*cos(yaw);line.position.z=z0-q*sin(yaw)})
   })
 }
 function vu(x,y,z,w,h,yaw=0){
   // The bars read the signal coming from the in-game music bus.
   const tex=print.sign(x,y,z,w,h,(ctx,W,H)=>{ctx.fillStyle='#19162d';ctx.fillRect(0,0,W,H)},yaw,0,0,1.61);
   let prev=-1e9;
   animate(t=>{
     if(t-prev<.05)return;
     prev=t;
     let val=g.sound.spectrum(),{p,cv,tex:t1}=tex,W=cv.width,H=cv.height;
     p.fillStyle='#151326';p.fillRect(0,0,W,H);
     let n=46;
     for(let j=0;j<n;j++){
       let a=val?val[Math.min(val.length-1,Math.floor(j*j*.045)+1)]/255:0;
       for(let k=0;k<13;k++){
          p.fillStyle=k<a*12.7?(k>10?'#ff5951':k>8?'#ffce51':'#5dffc1'):'#23233f';
          p.fillRect(6+j*(W-11)/n,H-7-(k+1)*(H-13)/13,(W-11)/n-2,(H-13)/13-1)
       }
     }
     t1.needsUpdate=true
   })
 }
 function mixer(x,y,z,a=0){
   at(x,y,z,a,()=>{
     box(0,.063,0,1.49,.118,.762,0x382841,metal);
     at(0,.122,0,0,()=>{
         box(0,0,0,1.46,.107,.741,0x44435d,metal);
         for(let s of [-1,1])box(.731*s,.011,0,.068,.13,.747,rust,oak);
         for(let j=0;j<18;j++){
            let x=(j-8.5)*.077;
            box(x,.063,.111,.012,.011,.258,black);
            box(x-.025,.063,.096,.002,.008,.283,silver);
            box(x,.085,.021+r()*.181,.044,.043,.061,j%4?ivory:red,metal);
            for(let o=0;o<3;o++){
               let z=-.107-.073*o;
               cyl(x,.086,z,.06,.019,.018,[steel,ink,j%3===1?red:aqua][o],metal,8);
               glow(x,.119,z,.009,.003,.017,o===1?aqua:cream,.962)
            }
            glow(x,.063,.284,.038,.011,.038,j%4===1?red:aqua,1.195);
            box(x,.072,-.318,.046,.034,.034,0xffb12f,dial);
         }
     },.108)
   })
 }
 function speaker(x,y,z,w=.394,h=.63,yaw=0){
   at(x,y,z,yaw,()=>{
     pad(0,h/2,0,w,h,w*.77,.025,0x211a2c,oak);
     box(0,h/2,w*.387,w-.042,h-.052,.014,black);
     for(let j of [0,1]){
        let y=j?h*.774:h*.339,rad=w*(j?.178:.372),p=d=>[0,y,w*.42+d];
        rod(p(-.013),p(.024),rad*1.08,rad,ink,metal,24);
        rod(p(.025),p(.041),rad*.871,rad*.469,j?oldGold:steel,linen,22);
        rod(p(.043),p(.056),rad*.425,rad*.352,ink,glass,19);
        ring(...p(.03),rad*.935,.009,j?oldGold:0x574951,metal)
     }
     glow(w*.384,h*.924,w*.405,.02,.015,.01,red,1.79)
   })
 }
 function keyboard(x,y,z,a=0,s=.023){
    at(x,y,z,a,()=>{
      box(0,.012,0,s*17.36,.022,s*5.433,black);
      for(let i=0;i<17;i++)for(let j=0;j<5;j++){
         if(j===4&&i>5&&i<11)continue;
         box(s*(i-8),.029,(j-2)*s,s*.854,.023,s*.836,i>13?0xa29caa:0x67687c)
      }
      box(0,.026,s*2,s*5.757,.023,.831*s,silver);
      egg(.313,.024,0,.042,.023,.064,ink,metal)
    })
 }
 function turntable(x,y,z,a=0){
    at(x,y,z,a,()=>{
       pad(0,.067,0,.653,.134,.484,.022,rust,oak);
       box(0,.134,0,.618,.038,.452,steel,metal);
       for(let [dy,rad,c] of [[.158,.218,ink],[.17,.21,silver],[.181,.209,black],[.186,.076,red],[.198,.017,cream]])cyl(-.073,dy,0,.011,rad,rad,c,0,32);
       for(let i=0;i<4;i++)ring(-.073,.188,0,.117+i*.022,.0015,0x453a55,metal,0,PI/2);
       cyl(.207,.201,-.152,.109,.048,.048,ink,metal);
       rod([.207,.249,-.152],[.052,.214,.077],.011,.011,ivory,metal);
       box(.049,.214,.072,.055,.042,.057,ink);
       glow(.239,.156,.159,.053,.011,.038,red,2);
       const needle=new T.Mesh(own(new T.BoxGeometry(.044,.007,.008)),own(new T.MeshBasicMaterial({color:ivory})));
       addMesh(needle,-.073,.193,0);
       let x0=needle.position.x,z0=needle.position.z;
       animate(t=>{needle.position.x=x0+.047*cos(t*3.2);needle.position.z=z0+.047*sin(t*3.2);needle.rotation.y=-t*3.2})
    })
 }
 function desk(){
   let y=.793;
   f.table(-.312,-1.406,y,4.187,1.167,0xb36340,.111);
   f.seat(-.411,-2.353,0,0x28676e,true,1.073);
   f.seat(1.078,-.319,PI,0x9d4235,true,1.05);
   for(let s of [-1,1]){
      let x=-.31+s*1.614;
      box(x,.324,-1.441,.731,.574,.831,0x7e3f35,oak);
      for(let j=0;j<3;j++){
         box(x,.163+j*.157,-1.01,.65,.137,.041,ink,metal);
         for(let n=-1;n<2;n++){
            let u=x+.082*n;
            rod([u,.168+j*.157,-.993],[u,.168+j*.157,-.951],.029,.029,steel,metal,12)
         }
         glow(x-.235,.174+j*.157,-.953,.044,.021,.011,red,1.34);
         box(x+.209,.173+j*.157,-.976,.114,.032,.031,aqua,dial)
      }
   }
   box(-.473,.472,-.939,1.98,.487,.082,0x31243d,groove);
   board(-.473,.498,-.885,1.37,.302,'午夜电台',0x882f38,0xffc679,0,0,0,1.82,'S H E N　 R A D I O　  /　  1 0 7 . 7');
   glow(-.32,.701,-.827,4.061,.032,.026,0xff9555,2.81);
   lamp(-.51,.613,-.733,2.286,0xff6d4f,.516);
   mic(-.849,-1.846,.313,-1,.247);
   mic(1.483,-1.054,.316,1,.236);
   mixer(-1.279,y,-1.443,PI-.07);
   monitor(.673,y,-1.184,-.098,.502);
   keyboard(.421,y,-.962,.021);
   for(let i=0;i<4;i++)box(-.262+i*.004,y+.009+i*.006,-1.48,.281,.008,.394,i===3?0xf1d69d:cream,paper,.041*i);
   note(-1.19,1.016,-1.047,0xffba62,.321,'20:00');
   f.cup(-.668,y,-1.812,0xffd398,true);
   f.cup(1.471,y,-1.16,0xd27254,true);
   egg(.812,.83,-1.791,.09,.036,.048,0xe45a31,metal);
   box(-2.226,1.051,-1.478,.145,.542,.647,0x302744,metal);
   for(let j=0;j<7;j++)glow(-2.224,.872+j*.057,-1.15,.078,.017,.021,j<2?0xff9c32:aqua,1.18);
   cable([[.78,.708,-1.375],[.568,.241,-1.432],[.116,.038,-1.781],[-.112,.034,-1.728],[-.229,.455,-1.377]],.014,ink)
 }
 return {desk,turntable,mic,mixer,monitor,vu,speaker,keyboard}
}
