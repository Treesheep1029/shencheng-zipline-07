import {beam,tau} from './tillage';
import {basis,festival} from './waterside';
import {mount} from './inlay';
import {random} from './scenery';
import {LOW} from './county';
const {sin,cos,PI,round,min,max,floor,abs,hypot}=Math;
const roof=0x2e3f56,midnight=0x172744,wood=0x884326,dusk=0x582935,wood2=0x8f2822,brass=0xe7aa57,pearl=0xffe5b6,stone=0xd8c2a4,deep=0x295556;
const direction=(m,n,t=PI/m)=>[cos(t+n*tau/m),sin(t+n*tau/m)];
const straight=(k,p,q,w,h,c)=>beam(k,...p,...q,w,h,c);
const ring=(x,y,z,r,m,i)=>{
  const [u,v]=direction(m,i);
  return [x+r*u,y,z+r*v]
};
const segment=(a,b,t,h=0)=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t+h,a[2]*(1-t)+b[2]*t];
function base(art,x,z){
  const {layer}=art;
  return {wall:layer(x,z,'stone',954),trim:layer(x,z,'stone',362),light:layer(x,z,'lamp',720),clay:layer(x,z,'clay',892),board:layer(x,z,'inkboard',381),tiny:layer(x,z,'stone',152,80)}
}
// A bell eave is a stack of ruled surfaces sweeping from a raised hip into
// a low middle and back up to the next ridge. Tie beams are separate solids.
export function cupola(parts,x,y,z,m,inner,outer,rise,up=.869,tile=roof,floorLight=true,stretchX=1,stretchZ=1){
   const {wall,trim,light,clay,tiny}=parts;
   for(let i=0;i<m;i++){
      const [a,b]=direction(m,i),[u,v]=direction(m,i+1);
      function f(t,s,h=0){
         let r=inner+(outer-inner)*t,turn=abs(s*2-1)**3.4;
         let dx=(a+s*(u-a))*(1+turn*.081*t)*r;
         let dz=(b+s*(v-b))*(1+turn*.081*t)*r;
         return [x+stretchX*dx,y+h+rise*(1-t)*(1-.447*t)+up*turn*t*t,z+stretchZ*dz]
      }
      const l=[0,.256,.744,1];
      for(let j=1;j<l.length;j++){
        let s=l[j-1],p=l[j];
        for(let e=0;e<3;e++){
           let n=e/3,d=(e+1)/3;
           clay.face(f(n,s),f(n,p),f(d,p),f(d,s),tile);
           if(e>=1)trim.face(f(n,s,-.165),f(d,s,-.165),f(d,p,-.165),f(n,p,-.165),wood);
        }
        straight(wall,f(1,s,-.234),f(1,p,-.234),.222,.246,midnight);
        straight(floorLight?light:trim,f(1,s,-.265),f(1,p,-.265),.165,.068,floorLight?0xf49941:brass);
        straight(tiny,f(1,s,-.313),f(1,p,-.313),.088,.069,wood2);
        for(let k=0;k<5;k++){
            let q=s+(p-s)*k/5;
            straight(tiny,f(.68,q,-.104),f(.985,q,-.221),.086,.065,brass)
        }
      }
      for(let j=0;j<3;j++){
         let p=f(j/3,0,.035),q=f((j+1)/3,0,.035);
         wall.rod(...p,...q,.185,.165,midnight,6);
         light.rod(...f(j/3,0,.191),...f((j+1)/3,0,.191),.048,.048,0xffcc72,4)
      }
      let p=f(1,0,.067),q=f(1.066,0,.372);
      wall.rod(...p,...q,.219,.142,midnight,6);wall.rod(...q,...f(1.089,0,.865),.146,.047,brass,5);
      let a1=f(1,0,-.27),a2=f(1,0,-.77);
      trim.rod(...a1,...a2,.019,.017,brass,4);
      trim.rod(...a2,...f(1,0,-1.074),.087,.209,brass,6);
      light.rod(...f(1,0,-1.067),...f(1,0,-1.179),.21,.079,0xffbc58,6)
   }
}
function balustrade(parts,x,y,z,m,r,c=wood2){
   let {wall,trim,light}=parts;
   for(let i=0;i<m;i++){
     let a=ring(x,y,z,r,m,i),b=ring(x,y,z,r,m,i+1);
     straight(wall,a,b,.324,.207,c);
     straight(wall,segment(a,b,0,.97),segment(a,b,1,.97),.207,.111,c);
     straight(trim,segment(a,b,0,.548),segment(a,b,1,.548),.079,.124,wood);
     for(let j=0;j<6;j++){
        let h=j?1:1.14,d=j?.102:.169,q=segment(a,b,j/6);
        trim.box(q[0],y+h*.5,q[2],d,h,d,c);
        if(!j)light.box(q[0],y+1.196,q[2],.166,.124,.166,0xffb842)
     }
   }
}
export function pagoda(art,x,z,y=LOW+.035,levels=7,scale=1,white=false){
  let p=base(art,x,z),{wall,trim,light,board}=p;
  const m=8,h=5.382*scale,r=6.633*scale,cl=white?0xe6d2ac:0xb33528;
  let floor=y+.711;
  for(let i=0;i<3;i++)wall.box(x,y+.138+.249*i,z,2.63*r-.43*i,.258,2.63*r-.43*i,i===2?stone:0x877972);
  art.solid(x,z,r*2.51,r*2.51,floor,y-.12,{detail:true});
  for(let k=0;k<levels;k++){
     let a=floor+h*k,b=a+h,radius=r*(1-.079*k),outer=radius+1.18*scale;
     let crown=k===levels-1;
     let inside=crown?.135:radius*.588;
     let eave=b-1.447*scale;
     for(let i=0;i<m;i++){
        let f=ring(x,a,z,radius*.83,m,i),s=ring(x,a,z,radius*.83,m,i+1);
        const t=h-1.19*scale;
        wall.face(f,s,segment(f,s,1,t),segment(f,s,0,t),white?stone:dusk);
        let u=ring(x,a,z,radius*.833,m,i),v=ring(x,a,z,radius*.833,m,i+1);
        let start=i%2&&k<1?.115:.794;
        mount(board,segment(u,v,.08,start),segment(u,v,.92,start),segment(u,v,.92,t-.501),segment(u,v,.08,t-.501),i%2&&k===0?48+k%4:32+(k+i*2)%4);
        wall.rod(...f,...segment(f,s,0,t),.286,.244,cl,7);
        let g1=ring(x,a,z,radius,m,i),g2=ring(x,a,z,radius,m,i+1);
        wall.rod(...g1,...segment(g1,g2,0,t),.141,.126,wood2,7);
        straight(wall,segment(g1,g2,0,t-.849),segment(g1,g2,1,t-.849),.221,.298,deep);
        straight(light,segment(g1,g2,0,t-.716),segment(g1,g2,1,t-.716),.237,.062,0xff9842);
        for(let dir of [-1,1]){
           let pt=ring(x,a+t-.327,z,radius+.519,m,i+dir*.194);
           trim.rod(...segment(g1,g2,0,t-1.51),...pt,.119,.188,brass,6)
        }
        if((i+k)%2===0){
           let a1=ring(x,eave-.603,z,radius+.197,m,i+.5);
           festival(trim,light,...a1,scale*.343,i%3===0?0xffc34b:0xff4323)
        }
     }
     wall.rod(x,a-.219,z,x,a+.116,z,radius+.297,radius+.297,wood,8);
     if(k>0)balustrade(p,x,a,z,m,radius+.3);
     cupola(p,x,eave,z,m,inside,outer,crown?3.923*scale:1.583*scale,.958*scale,white?0x344652:0x23505b);
     const high=crown?eave+3.986*scale:b+.152;
     art.solid(x,z,1.904*radius,1.904*radius,high,a-.13,{roof:true,pagoda:true});
     if(k%2===0)for(let j=0;j<m;j+=2){
         const q=ring(x,eave+1.808*scale,z,outer*1.134,m,j);
         art.anchor(...q)
     }
     if(crown){
       const bottom=high-.391;
       wall.rod(x,bottom,z,x,high+6.321*scale,z,.441*scale,.084,deep,10);
       for(let j=0;j<7;j++){
          let n=high+(.137+j*.627)*scale,d=scale*(.971-.083*j);
          (j%2?wall:light).rod(x,n,z,x,n+.162,z,d,d*.693,0xffb957,12);
          wall.rod(x,n-.243,z,x,n,z,d*.34,d,brass,12)
       }
       light.rod(x,high+4.53*scale,z,x,high+5.345*scale,z,.152,.462,0xffd67c,8);
       light.rod(x,high+5.345*scale,z,x,high+6.161*scale,z,.462,.061,0xffbd4e,8);
       art.pole(x,z,.371,high+6.24*scale,high-.113);
       art.anchor(x,high+6.43*scale,z)
     }
  }
}
export function gardenHall(art,x,z,y=LOW+.038,large=false,rect=false,angle=0,sign=true){
   const p=base(art,x,z),{wall,trim,light,board}=p;
   let o=basis(x,z,angle),w=large?16.105:rect?11.4:9.74,d=large?10.322:8.16,sy=y+.562,ht=large?6.38:4.35;
   let lx=w*.5,lz=d*.5;
   o.cuboid(wall,0,y+.148,0,w+1.451,.327,d+1.421,0x8f857e);
   o.cuboid(wall,0,y+.423,0,w+.901,.295,d+.937,stone);
   o.cuboid(trim,0,y+.563,0,w+.189,.039,d+.338,wood);
   o.solid(art,0,sy,0,w+1.235,d+1.186,y-.041,{detail:true});
   for(let sign of [-1,1]){
      for(let s of [-1,1]){
        let a=sign*lx*.956,b=s*lz*.946;
        o.cuboid(wall,a,sy+ht*.5,b,.391,ht,.391,wood2);
        o.cuboid(trim,a,sy+.326,b,.686,.641,.676,dusk);
        o.cuboid(trim,a,sy+.665,b,.603,.13,.609,brass);
        let [u,,v]=o.xyz(a,sy,b);
        art.pole(u,v,.241,sy+ht,sy);
        for(let i=0;i<4;i++){
            let dx=1.82-i*.331,dy=sy+ht-.157-i*.213;
            o.cuboid(trim,a,dy,b,i%2?dx:.341,.243,i%2?.341:dx,i%2?deep:brass)
        }
        festival(trim,light,...o.xyz(a-sign*.962,sy+ht-1.541,b),large?.58:.411)
      }
      o.cuboid(wall,0,sy+ht-.534,sign*lz*.951,w+.362,.667,.486,deep);
      o.cuboid(wall,sign*lx*.951,sy+ht-.533,0,.412,.671,d+.326,deep);
      for(let b of [-.188,-.749]){
         o.cuboid(trim,0,sy+ht+b,sign*(lz+.039),w,.099,.291,brass)
      }
   }
   if(large||rect){
      o.cuboid(wall,0,sy+ht*.474,-lz*.783,w-.533,ht*.94,.4,dusk);
      o.solid(art,0,sy+ht,-lz*.783,w-.432,.471,sy);
      for(let i=0;i<5;i++)o.stamp(board,(i-2)*w*.185,sy+ht*.459,-lz*.783+.237,w*.17,ht*.745,i===2?49:32+i%3);
      if(large){
        for(let s of [-1,1])for(let i=0;i<5;i++){
           let a=s*(lx-.834-i*.426),h=ht-.63-i*.634;
           o.cuboid(trim,a,sy+ht-.228-h*.5,lz-.64,.434,h,.164,i%2?0xde4421:0xb12326);
           o.cuboid(trim,a,sy+ht-.228-h,lz-.637,.436,.139,.196,brass)
        }
      }
      o.cuboid(trim,0,sy+ht-.771,lz+.273,5.48,1.489,.196,wood);
      if(sign)o.stamp(board,0,sy+ht-.77,lz+.386,5.28,1.278,large?2:22)
   }
   let height=large?3.845:2.79;
   let u=o.twist?d:w,v=o.twist?w:d;
   cupola(p,x,sy+ht,z,4,.092,(v*.5+1.161)*1.414,height,1.307,large?0x225366:roof,true,(u+2.322)/(v+2.322),1);
   o.solid(art,0,sy+ht+height*.481,0,w+1.398,d+1.482,sy+ht-.648,{roof:true});
   art.anchor(x,sy+ht+height+.751,z);
   wall.rod(x,sy+ht+height-.386,z,x,sy+ht+height+1.591,z,.333,.101,brass,8)
}

function lotusPool(art,x,z){
   const {wall,trim,light}=base(art,x,z),pond=art.layer(x,z,'pond',286),leaf=art.layer(x,z,'leaf',182);
   const r=random(193+round(x*51-z));
   wall.box(x,.364,z,15,.322,14,stone);
   pond.box(x,.572,z,14.348,.094,13.216,0x1f6b6a);
   for(let s of [-1,1]){
      trim.box(x+.097,.612,z+s*6.78,15.216,.293,.514,0x877975);
      trim.box(x+s*7.371,.612,z,.47,.292,13.413,0x7d7278)
   }
   for(let i=0;i<7;i++){
      let a=tau*i/7;
      let u=x+6.392*cos(a),v=z+5.872*sin(a),size=.622+r()*.697,h=size*(.72+r());
      trim.rod(u,.56,v,u+.336,.619+h*.711,v-.11,size*.609,size*.461,0x586272,6);
      trim.rod(u+.336,.619+h*.711,v-.11,u,.619+h,v,size*.461,.134,0x71837b,6);
   }
   for(let i=0;i<61;i++){
      let a=x+(r()-.5)*13.22,b=z+(r()-.5)*11.57,y=.635+r()*.037,d=.224+r()*.23,l=r()*tau;
      let f=(t,q=1)=>[a+cos(t+l)*d*q,y+.037*cos(t*3),b+sin(t+l)*d*q];
      let c=r()<.5?0x38936b:0x65b766;
      for(let j=0;j<7;j++)leaf.face([a,y-.06,b],f(tau*j/8),f(tau*(j+1)/8),null,c);
      if(i%4===0&&!(abs(a-x)<5.294&&abs(b-z)<4.694)){
         let h=y+.284;
         for(let j=0;j<7;j++){
            let v=l+j*tau/7;
            let d=(u,g,k)=>[a+cos(u)*g,h+k,b+sin(u)*g];
            leaf.face([a,h-.079,b],d(v-.513,.13,.04),d(v,.227,.19),d(v+.513,.13,.04),j%2?0xff719b:0xff9aba)
         }
         light.box(a,h+.063,b,.123,.121,.137,0xffca59);
         trim.rod(a,.464,b,a,h-.036,b,.021,.024,0x3b825a,4)
      }
   }
   art.solid(x,z,15,14,.638,LOW-.12,{detail:true});
   gardenHall(art,x,z,.63,false,false)
}
export function precincts(art,plan){
    for(let p of plan){
       let {x,n,id}=p,z=-n;
       if(id==='tower')pagoda(art,x,z,.272,x>360?5:7,x>360?.91:1.16,x>360);
       if(id==='stage')gardenHall(art,x,z,.27,true);
       if(id==='screen')gardenHall(art,x,z,.27,false,true,PI/2);
       if(id==='hall')gardenHall(art,x,z,.27,false,true,x<200?-PI/2:0);
       if(id==='pond')lotusPool(art,x,z)
    }
    art.bake()
}
