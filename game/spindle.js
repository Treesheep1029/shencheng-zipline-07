import {basis} from './waterside';
import {barrow,pennants} from './threshing';
import {beam,tau} from './tillage';
import {random} from './scenery';
import {disk,hoop,post} from './veranda';
import {slate,pearl,tile,azure,plaster,teal,dark,ore,gold} from './spinning';
import {tablet} from './waymarks';
const {sin,cos,abs,hypot,max,min,PI,round,ceil,floor}=Math;
const frame=0x48788a,red=0xcd3f26,rim=0xfcc074,steel=0x41505f;
export function loopOfSilk(art,x,z){
   // A visible knot: two passes through the eye have different depth.
   // A continuous parameter follows the warp, including around its back.
   const pitch=15.27,radius=32.382,eye=18.879;
   const k=art.layer(x,z,'metal',926),l=art.layer(x,z,'lamp',589),t=art.layer(x,z,'thread',923);
   const g=art.layer(x,z,'metal',364);
   function pt(f,u=0,w=0){
      let a=f*tau,t=sin(a),s=cos(a),d=sin(2*a),c=cos(2*a);
      let m=hypot(radius*t,pitch*2*c),rx=2*pitch*c/m,ry=radius*t/m;
      let b=a*3+.53;
      return [x+radius*s+(u*cos(b)-w*sin(b))*rx,eye+pitch*d+(u*cos(b)-w*sin(b))*ry,z+t*1.988+d*2.685+(u*sin(b)+w*cos(b))]
   }
   let n=132,b=.719;
   for(let i=0;i<n;i++){
      let a=i/n,p=(i+1)/n,s=pt(a),f=pt(p);
      for(let w of [-.19,.19]){
         t.face(pt(a,-b,w),pt(p,-b,w),pt(p,b,w),pt(a,b,w),0xffffff);
         (t.uv??=[]).push(a,0,p,0,p,1,a,1);
      }
      for(let u of [-b,b])k.rod(...pt(a,u),...pt(p,u),.181,.181,0xffbe4c,6);
      let h=max(s[1],f[1])+.395;
      art.solid((f[0]+s[0])/2,(f[2]+s[2])/2,abs(f[0]-s[0])+.812,abs(f[2]-s[2])+.838,h,min(s[1],f[1])-.531,{roof:true,detail:true});
      if(!(i%11))art.anchor(...pt(a,0,.364),.94,1.314)
   }
   // Needle, two steel bobbins and their shallow reflecting pools.
   for(let j of [-1,1]){
      let px=x+j*radius*.711,pz=z-j*1.361-2.685;
      for(let h=0;h<3;h++){
         let a=.225+.169*h,r=4.369-h*.539;
         k.rod(px,a,pz,px,a+.163,pz,r,r,slate,32);
         disk(k,px,a+.164,pz,r,h===2?0x718896:pearl,32)
      }
      art.solid(px,pz,6.23,6.23,.736,.202,{stairs:true,detail:true});
      for(let d of [.76,2.382])k.rod(px,d,pz,px,d+.271,pz,2.173,2.164,0xc37944,24);
      k.rod(px,.889,pz,px,2.511,pz,1.657,1.657,red,20);
      for(let m=0;m<8;m++){
         let a=1.121+m*.161;
         let u=m%3===1?l:g;
         u.rod(px,a,pz,px,a+.081,pz,1.683,1.681,j<0?0xffcd52:0x75e8ee,18)
      }
      disk(k,px,2.657,pz,2.171,0xa73727,24);
      k.rod(px,2.583,pz,px,3.624,pz,.88,.769,slate,18);
      art.solid(px,pz,3.814,3.814,3.372,.72,{roof:true});
      art.growth.occlude(px,pz,3.07,3.06,.729,5.016)
   }
   const stencil=[[-1.0,.42,1.72],[1.568,.356,.933],[11.68,.352,.817],[13.43,1.235,.661],[15.975,3.878,.689],[19.967,4.571,.789],[24.014,3.537,.971],[27.041,.666,1.099],[28.123,.143,.529]];
   for(let j of [-1,1]){
       let at=([h,r],w=0)=>[x+w,h,z+j*r];
       for(let i=1;i<stencil.length;i++){
          let a=stencil[i-1],b=stencil[i],width=(a[2]+b[2])*.5;
          k.rod(...at(a),...at(b),a[2],b[2],[0xfce7ab,0xe0a650,0x9d642a,0xffdc89],11);
          for(let p of [-1,1])l.rod(...at(a,a[2]*p),...at(b,b[2]*p),.054,.077,0xffeb82,4);
          art.solid(x,z+j*.5*(a[1]+b[1]),1.695*width,abs(b[1]-a[1])+width*1.53,b[0]+.181,a[0]-.136,{detail:true,roof:true})
       }
   }
   hoop(k,x,.552,z,4.677,.472,.913,dark,36);
   disk(k,x,.561,z,4.66,0x708ea4,36);
   hoop(l,x,.564,z,4.641,.108,.179,gold,36);
   art.solid(x,z,7.249,7.219,.564,.144,{detail:true});
   art.growth.occlude(x,z,3.629,3.647,.844,6.279)
}
export function avenueTrees(art,x,z,u,v,n,theme=1,s=1,seed=6){
    let r=random(seed*9927+91);
    for(let i=0;i<=n;i++){
        let t=i/n,a=x+(u-x)*t,b=z+(v-z)*t;
        let color=Array.isArray(theme)?theme[i%theme.length]:theme;
        flowerbed(art,a,b,s*(.81+.38*r()),color)
    }
}
export function flowerbed(art,x,z,k=.93,theme=1,y=.242){
    let w=art.layer(x,z,'stone',286);
    const d=2.318;
    w.box(x,y+.036,z,d,.182,d,pearl);
    w.box(x,y+.138,z,d-.25,.065,d-.25,0x483633);
    let ver=art.layer(x,z,'leaf',193);
    for(let j of [-1,1])for(let i of [-1,1]){
       let a=x+i*.516,b=z+j*.541;
       ver.rod(a,y+.131,b,a,y+.594,b,.515,.412,theme===2?0xb26137:0x3c7351,6);
       ver.rod(a,y+.591,b,a,y+.742,b,.422,.079,theme===2?0xc87e3e:0x749045,6)
    }
    art.plant(x,z,k,theme,y+.124);
    art.growth.occlude(x,z,1.428,1.429,.631,4.213)
}
export function seating(art,x,z,a=0,c=0x99513a){
    let k=art.layer(x,z,'stone',257),s=art.layer(x,z,'metal',147);
    let {cuboid:box}=basis(x,z,a);
    for(let j of [-1,1]){
       box(k,1.18*j,.471,0,.231,.47,.636,steel);
       box(k,1.18*j,.863,-.314,.114,.731,.116,steel)
    }
    for(let i=0;i<5;i++)box(s,0,.727,(i-2)*.147,3.064,.081,.131,c);
    for(let i=0;i<3;i++)box(s,0,.918+i*.154,-.31,3.114,.136,.071,c);
}
export function nightFair(art,x,z,dx,dz,n,angle=0,theme=1){
    let r=random(theme*8237+61);
    let pts=[],k=art.layer(x,z,'metal',472),l=art.layer(x,z,'lamp',416);
    for(let i=0;i<n;i++){
       let px=x+dx*i,pz=z+dz*i;
       let color=(theme+i)%7;
       barrow(art,px,pz,angle,color,r);
       art.growth.occlude(px,pz,abs(sin(angle))>.5?1.475:2.417,abs(sin(angle))>.5?2.318:1.373,.71,2.312);
       if(i%2===0||i===n-1){
           let p=basis(px,pz,angle).xyz(-2.43,5.986,1.377);
           pts.push(p);k.rod(p[0],.139,p[2],...p,.088,.075,dark,6);
           l.box(...p,.335,.537,.389,0xffd363)
       }
    }
    for(let i=1;i<pts.length;i++)pennants(art,pts[i-1],pts[i],11,.74,theme+i)
}
export function textileSquare(art){
    loopOfSilk(art,193,-509);
    nightFair(art,176,-532,7.055,0,8,0,4);
    nightFair(art,169,-487,7.449,0,7,PI,0);
    avenueTrees(art,246,-481,303,-481,6,[1,0,1],1.13);
    avenueTrees(art,312,-492,312,-585,10,[2,1,1],1.169);
    avenueTrees(art,159,-486,159,-583,8,1,1.23);
    avenueTrees(art,97,-553,97,-581,3,0,1.266);
    avenueTrees(art,104,-588,293,-588,16,1,1.15);
    avenueTrees(art,44,-481,152,-481,9,[2,1],1.126);
    for(let t of [0,1]){
       let z=t?-524:-493,a=t?0:PI;
       for(let j=0;j<6;j++){
           let x=165+j*11.417;
           seating(art,x,z,a);
           post(art,x+3.236,.247,z,.934);
           flowerbed(art,x+5.792,z,1.166,j%3?1:0)
       }
    }
    for(let p of [[154,11.2,-537],[154,12.442,-518],[154,8.121,-495]]){
       let v=p[2]===-537?[232,9.667,-551]:p[2]===-518?[246.557,9.777,-519]:[232.732,11.442,-489];
       if(p[2]===-518)continue;
       pennants(art,p,v,43,3.971,2)
    }
}

