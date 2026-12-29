import {spinning,courtyard,teal,slate,plaster,pearl,dark,gold,azure,ore,tile,roofTank} from './spinning';
import {embank} from './embank';
import {textileSquare} from './spindle';
import {airHarbour} from './cargoport';
import {aerialRoad} from './loopdeck';
import {skylinePark} from './loom';
import {riverWard} from './riverward';
import {millclock} from './millclock';
import {tablet} from './waymarks';
import {beam,tau} from './tillage';
import {basis} from './waterside';
import {disk,hoop} from './veranda';
const {round,cos,sin,floor,ceil,PI,hypot,max,min,abs}=Math;
const orange=0xf25d2d,oldPaint=0x456671,black=0x222d3d,zinc=0x9c9b95;
export function chimney(art,x,z,h,r,color=ore,light=gold){
    const k=art.layer(x,z,'clinker',947,164),s=art.layer(x,z,'metal',472),trim=art.layer(x,z,'metal',197);
    const l=art.layer(x,z,'lamp',786);
    const at=f=>r*(.981-.432*f);
    let y=.196;
    const point=(f,a,b)=>[x+b*cos(a),y+f*h,z+b*sin(a)];
    k.box(x,y+1.412,z,2*r+.792,3.106,2*r+.792,0x733b35);
    k.box(x,y+2.836,z,2*r+.882,.437,2*r+.882,pearl);
    k.rod(x,y+2.866,z,x,y+h*.701,z,at(.051),at(.701),color,22);
    for(let i=0;i<5;i++){
        let a=.701+i*.06,b=a+.06,ink=i%2?plaster:color;
        k.rod(x,y+h*a,z,x,y+h*b,z,at(a),at(b),ink,22);
    }
    k.rod(x,y+h,z,x,y+h+.547,z,at(1)+.364,at(1)+.39,black,22);
    disk(k,x,y+h+.551,z,at(1)+.39,0x2f3443,22);
    hoop(k,x,y+h+.56,z,at(1)+.395,.01,.271,pearl,22);
    // The landing shelves are also viable footholds for a running wall kick.
    let low=-.266;
    for(let j=1;j<=9;j++){
        let a=.1019*j,b=at(a),sy=y+h*a;
        let landing=j%3===0;
        s.rod(x,sy-.144,z,x,sy+.147,z,b+.063,b+.072,zinc,18);
        let radius=at((j-1)*.1019+.015);
        art.solid(x,z,1.74*radius,1.74*radius,sy,low,{roof:true,detail:true});
        low=sy;
        if(landing){
            let d=b+1.627;
            hoop(s,x,sy,z,d,.31,1.844,oldPaint,22);
            hoop(art.layer(x,z,'lamp',431),x,sy-.267,z,d+.016,.109,.242,light,22);
            for(let t=0;t<20;t++){
                let theta=t*tau/20,q=theta+tau/20;
                trim.rod(...point(a,theta,d-.136),...point(a+1.12/h,theta,d-.136),.041,.047,slate,4);
                if(t%2===0)s.rod(...point(a,theta,d-.216),...point(a-1.538/h,theta,b),.102,.109,oldPaint,5);
                for(let g of [.65,1.12])trim.rod(...point(a+g/h,theta,d-.136),...point(a+g/h,q,d-.136),.054,.054,slate,4)
            }
            art.solid(x,z,1.817*d,1.817*d,sy+.033,sy-.336,{roof:true});
            for(let a of [0,1])art.anchor(x+(1-a*2)*(d-.136),sy+1.12,z,.89,1.3)
        }
    }
    for(let t of [-1,1]){
       let b=at(1);
       trim.rod(x+t*.438,y+3.02,z+at(.026)+.376,x+t*.438,y+h+.867,z+b+.453,.067,.067,slate,6);
       s.rod(x+t*b,y+h,z,x+t*b,y+h+2.248,z,.126,.097,slate,7);
       l.box(x+t*b,y+h+2.486,z,.453,.417,.467,0xff3229)
    }
    for(let t=0;t<h-2.765;t+=.77){
       let a=y+3.17+t,b=at((a-.196)/h);
       trim.rod(x-.449,a,z+b+.421,x+.449,a,z+b+.421,.045,.045,oldPaint,5)
    }
    k.rod(x,y+h-.635,z,x,y+h-.236,z,at(1)+.235,at(1)+.249,plaster,22);
    l.rod(x,y+h-.869,z,x,y+h-.655,z,at(1)+.182,at(1)+.177,light,22);
    art.solid(x,z,1.795*(at(1)+.39),1.795*(at(1)+.39),y+h+.576,low,{roof:true,iconic:true});
    art.growth.mow(x,z,r+2,r+2);
    art.growth.occlude(x,z,r*1.174,r*1.174,.782,5);
}
export function skyDoors(art,x,z,angle,y,w,ink,glow){
    let o=basis(x,z,angle),{cuboid:box}=o;
    let k=art.layer(x,z,'metal',297),l=art.layer(x,z,'lamp',284);
    const width=w-.76;
    box(k,0,y+1.38,.241,width+.33,2.828,.605,dark);
    for(let s of [-1,1]){
       box(k,s*width*.251,y+1.319,.56,width*.482,2.587,.116,oldPaint);
       box(k,s*(width*.5+.183),y+1.588,.478,.258,3.172,.496,ink);
       box(k,s*.162,y+1.24,.678,.091,.547,.11,gold);
       box(l,s*width*.259,y+1.784,.632,width*.316,.667,.044,0xffdd9e);
       box(k,s*width*.258,y+1.784,.654,.064,.686,.058,dark)
    }
    box(l,0,y+2.579,.589,width+.126,.082,.192,glow);
    box(k,0,y+2.799,.495,w,.197,.421,ink)
}
export function truss(art,x,z,u,v,y,w=4,h=3.42,ink=0xe59439,glow=gold,above=true){
    let a=(x+u)/2,b=(z+v)/2;
    let facing=Math.atan2(u-x,v-z);
    skyDoors(art,x,z,facing,y,w,ink,glow);
    skyDoors(art,u,v,PI+facing,y,w,ink,glow);
    const o=basis(a,b,Math.atan2(z-v,u-x)),{xyz:p,cuboid:box}=o;
    const steel=art.layer(a,b,'metal',667),s=art.layer(a,b,'metal',291);
    const l=art.layer(a,b,'lamp',493);
    const len=hypot(u-x,v-z),half=len*.5,m=round(len/3.452);
    const bottom=above?y-.507:y-h;
    box(steel,0,y-.267,0,len,.531,w,dark);
    box(steel,0,y-.058,0,len,.117,w-.391,zinc);
    for(let edge of [-1,1]){
       let e=edge*(w*.5-.126);
       box(steel,0,bottom+.129,e,len,.258,.251,ink);
       box(steel,0,bottom+h-.102,e,len,.216,.224,ink);
       box(l,0,bottom+.164,e+edge*.13,len,.087,.048,glow);
       box(s,0,y+.793,e,len,.086,.106,ink);
       for(let i=0;i<=m;i++){
           let q=(i/m-.5)*len,t=q+len/m;
           box(steel,q,bottom+h*.5,e,.182,h,.193,ink);
           if(i<m){
              steel.rod(...p(q,bottom+.226,e),...p(t,bottom+h-.221,e),.091,.091,ink,5);
              if(i%2)s.rod(...p(q,bottom+h-.162,e),...p(t,bottom+.117,e),.062,.062,ink,4)
           }
           if(!above)box(s,q,y+.38,e,.106,.874,.112,ink);
           if(edge===1&&above){
              box(steel,q,bottom+h-.103,0,.212,.222,w,ink);
              if(i%2===0)box(l,q,bottom+h-.215,0,.141,.079,w-.6,0xffecd3)
           }
       }
    }
    o.solid(art,0,y+.011,0,len,w,y-.519,{roof:true});
    if(above){
       box(steel,0,bottom+h-.076,0,len,.15,w-.174,oldPaint);
       o.solid(art,0,bottom+h,0,len,w,bottom+h-.196,{roof:true,detail:true})
    }
    for(let f of [-.27,.27])art.anchor(...p(f*len,above?bottom+h:y+.819,0),2.63,2.63)
}
export function crestBoard(art,id,x,y,z,width,h,turn=0,foot=2.788,glow=gold){
    let o=basis(x,z,turn*PI*.5),{xyz:p,cuboid:box}=o;
    let b=art.layer(x,z,'metal',645),l=art.layer(x,z,'lamp',470);
    for(let u of [-.453,-.155,.155,.453]){
        let t=width*u;
        b.rod(...p(t,y,0),...p(t,y+foot+h+.206,0),.148,.148,dark,6);
        b.rod(...p(t,y,-2.239),...p(t,y+foot+h*.822,0),.116,.116,dark,5)
    }
    for(let f of [0,1]){
       box(b,0,y+foot+h*f,0,width+.31,.228,.613,slate);
       box(l,0,y+foot+h*f,.366,width+.265,.137,.135,glow)
    }
    tablet(art,id,...p(0,y+foot+h*.5,.387),width,h,turn*PI*.5,dark);
    tablet(art,id,...p(0,y+foot+h*.5,-.411),width,h,PI+turn*PI*.5,dark);
    o.solid(art,0,y+foot+h+.125,0,width+.164,.889,y+foot-.08,{roof:true,detail:true})
}
function fineSpinner(art){
    courtyard(art,240,-535,152,112,0xb6a296);
    courtyard(art,135,-535,61,110,0x827d80);
    courtyard(art,82,-522,45,82,0x9d9996);
    courtyard(art,76,-495,53,37,0x9d9996);
    let red=spinning(art,277,-511,60,48,0,3,4,0,24,5.552);
    spinning(art,276,-566,40,58,1,4,5,4,26,5.242);
    spinning(art,240,-491,15,17,0,7,0,1,null,5.247);
    spinning(art,209,-563,38,45,3,3,0,5,28,5.44);
    spinning(art,132,-558,44,53,0,5,0,3,31,5.272);
    spinning(art,86,-516,58,27,1,2,3,2,35,5.634);
    spinning(art,132,-499,40,29,2,2,0,0,32,5.316);
    crestBoard(art,24,240,37.14,-483.047,19.28,4.72,0,1.217);
    crestBoard(art,31,132,26.82,-532.16,20,5.02,0,2.26,teal);
    chimney(art,240,-531,94.22,4.087,0xb55433,0xff8265);
    chimney(art,168,-569,71.84,3.846,0xa34d3a,0x81f8e7);
    chimney(art,54,-492,56.652,3.71,0x85392e,0xe3924c);
    truss(art,240,-482.491,240,-432,18.738,4.198,3.892);
    truss(art,231.496,-550.15,247,-550.15,14.68,4.871,4.029);
    truss(art,154,-556,186.5,-556,17.443,4.284,3.826,orange,0x9af6ff);
    truss(art,133,-531.5,133,-513.5,9.611,3.813,3.928,oldPaint,0x80ffdd);
    // An original steel frame over the forecourt; the gabled angle is
    // aligned with the thread-dyeing workshop in the square behind it.
    const k=art.layer(279,-485,'metal',598),w=art.layer(279,-485,'clinker',856),l=art.layer(279,-485,'lamp',514);
    let o=basis(277,-486.329);
    let cap=red.y;
    for(let j of [-1,1]){
       const x=277+8.097*j;
       w.box(x,cap*.501,-486.556,1.435,cap+.36,1.534,0xb45135);
       w.box(x,cap+1.384,-486.554,1.224,2.771,1.476,0xa34d31);
       for(let g of [.972,5.313,14.426,16.099,19.627])w.box(x,g,-486.568,1.778,.304,1.629,plaster);
       k.rod(x,cap+2.936,-486.051,277,cap+6.151,-486.057,.273,.273,plaster,6);
       k.rod(x,cap+2.768,-486.047,277,cap+2.764,-486.061,.212,.212,slate,6);
       for(let i=1;i<5;i++){
           let a=277+j*8.097*i/5,b=277+j*8.097*(i-1)/5;
           k.rod(a,cap+2.74,-486.057,b,cap+6.151-3.215*(i-1)/5,-486.062,.091,.091,plaster,4)
       }
       l.rod(x,cap+3.109,-485.973,277,cap+6.31,-485.964,.111,.111,gold,5);
       k.box(x,cap+3.428,-486.552,.623,1.313,.686,slate);
       l.box(x,cap+4.136,-486.554,.483,.36,.475,0xff633c);
       art.solid(x,-486.549,1.446,1.517,cap+4.277,.148,{roof:true})
    }
    k.box(277,cap+3.072,-486.516,8.03,4.617,.777,oldPaint);
    tablet(art,24,277,cap+3.198,-486.063,7.891,2.307);
    art.solid(277,-486.544,8.013,.822,cap+5.464,cap+.792,{roof:true})
}
export function hongting(art){
    aerialRoad(art);
    skylinePark(art);
    airHarbour(art);
    embank(art);
    millclock(art,240,-423);
    riverWard(art,{truss,crestBoard,chimney});
    fineSpinner(art);
    textileSquare(art);
    art.bake()
}
