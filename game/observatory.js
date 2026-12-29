import {random} from './scenery';
import {eyeOfNight,armillary} from './orrery';
import {basis} from './waterside';
import {stairRun,disk,hoop,laneSlabs,post} from './veranda';
import {tablet} from './waymarks';
import {hillside} from './estuary';
import {tau,beam} from './tillage';
const {PI,cos,sin,min,max,abs,sqrt,atan2,floor,hypot}=Math;
const copper=0x35807c,copperShadow=0x215469,coal=0x324354,skirt=0x493f4b,brick=0xa24f41,maroon=0x934239,ink=0x1a2e47,ochre=0xead2a8,
  cream=0xefe5c8,milk=0xfff3d6,brass=0xe9af53,light=0xffce72,midnight=0x3c506e,band=0x827469;
const east=-PI/2;
const x0=741,z0=-1393,y0=122.62;
export const domePin={id:'planetarium',kind:'scope',category:'guest',x:713.141,z:z0,y:y0+.146,a:PI/2,name:'星河天文台',detail:true};
export function grounds(art,x,z){
   let lane=(name,far=416)=>art.layer(x,z,name,far,164);
   return {masonry:lane('clinker',1088),limestone:lane('stone',1002),gold:lane('metal',1057),light:lane('lamp',1021),glass:lane('glass',704),trim:lane('stone',388),inlay:lane('metal',281),fine:lane('stone',179)}
}
// Arched windows, with a recessed pale stone arch, a projecting keystone,
// radial fanlight and a close range mullion grille.
export function archivolt(parts,x,y,z,angle,width,height,illuminated=0,door=false){
   const {limestone,glass,light,trim,inlay,fine}=parts;
   const b=basis(x,z,angle),{cuboid:bar,xyz}=b;
   const frame=.122*width,mid=height-width*.5,yc=y+mid;
   const material=door?limestone:illuminated?light:glass;
   const tint=door?0x4b3434:illuminated||0x23486d;
   bar(trim,0,y+.5*mid,-.06,width+.151,mid,.179,coal);
   b.quad(material,0,y+.5*mid,.056,width,mid,tint);
   if(door)for(let d of [-1,1]){
      bar(trim,d*width*.243,y+mid*.441,.097,width*.399,mid*.692,.059,0x724436);
      bar(trim,d*width*.238,y+mid*.71,.133,width*.311,mid*.319,.042,0x233053);
      bar(inlay,d*.164,y+mid*.456,.182,.068,.711,.086,brass)
   }
   bar(limestone,0,y-.096,0,width+frame*3.515,.246,.544,cream);
   bar(trim,0,yc,.11,width+frame*1.239,.143,.269,coal);
   const edge=(i,r,d)=>xyz(cos(i*PI/12)*r,yc+sin(i*PI/12)*r,d);
   for(let dir of [-1,1]){
      bar(limestone,dir*(width+frame)*.5,y+mid*.5,0,frame,mid,.327,ochre);
      bar(fine,dir*(width-.038)*.5,y+mid*.5,.098,.085,mid,.187,skirt);
      bar(trim,dir*(width+frame)*.5,yc-.1,.113,frame*1.56,.211,.459,cream);
   }
   for(let i=0;i<12;i++){
       let r=.5*width;
       let a=edge(i,r,.041),s=edge(i+1,r,.041);
       material.face(xyz(0,yc,.041),a,s,null,tint);
       let u=edge(i,r+frame,.246),v=edge(i+1,r+frame,.246);
       let q=edge(i,r,.238),p=edge(i+1,r,.238);
       limestone.face(q,u,v,p,i%3?ochre:cream);
       trim.face(q,p,s,a,band);
       trim.face(u,v,edge(i+1,r+frame,-.066),edge(i,r+frame,-.066),band);
       if(i%3===0)fine.rod(...xyz(0,yc,.093),...edge(i,r,.093),.026,.026,coal,4)
   }
   if(!door){
      for(let i=0;i<3;i++)bar(fine,0,y+mid*(i+.5)/3,.116,width,.044,.082,ink);
      for(let j of [-1,1])bar(trim,j*width*.156,y+mid*.5,.094,.064,mid,.079,ink)
   }else bar(trim,0,y+mid*.5,.12,.086,mid,.119,ink);
   bar(trim,0,y+height+.12,.239,frame*1.112,frame*1.657,.324,cream)
}
function crown(art,parts,x,y,z,r,h,id){
   let {gold,light,trim,limestone,masonry,glass}=parts;
   let faces=id?16:24,first=h*.211;
   let position=(i,f=r,t=0)=>[x+f*sin(tau*i/faces),y+t,z+f*cos(tau*i/faces)];
   for(let i=0;i<faces;i++){
      let theta=i*tau/faces;
      let f=r*cos(PI/faces);
      let u=position(i,1),a=position(i-.5),b=position(i+.5);
      masonry.face(a,b,position(i+.5,r,h),position(i-.5,r,h),i%3?brick:maroon);
      if(!id){
         for(let k=0;k<2;k++){
            if(k===0&&(i===17||i===18||i===19))continue;
            const [dx,,dz]=position(i,f+.052);
            let ht=k?3.641:5.59,width=k?1.575:2.296;
            archivolt(parts,dx,y+(k?12.123:2.46),dz,theta,width,ht,(i+2*k)%4===0?0xffbf78:(i+k)%5===1?0xffd594:0)
         }
         let [x1,,z1]=a;
         limestone.rod(x1,y+.066,z1,x1,y+h-.741,z1,.316,.278,ochre,8)
      }else{
         const [dx,,dz]=position(i,f+.043);
         let basis1=basis(dx,dz,theta);
         basis1.cuboid(i%3?glass:light,0,y+h*.483,0,1.437,1.791,.266,i%3?0x2c5576:0xffba62);
         basis1.cuboid(trim,0,y+h*.483,.142,.096,1.872,.051,ink);
         basis1.cuboid(trim,0,y+h*.483,.142,1.364,.067,.051,ink)
      }
   }
   let bands=id?[[0,.412,.474,baseTone(2)],[h-.64,.312,.364,cream],[h-.427,.57,.432,copperShadow]]:
      [[0,1.21,.637,band],[1.044,.411,.782,cream],[8.528,.326,.399,ochre],[9.064,1.11,.47,coal],
       [9.321,.426,.62,copper],[9.922,.437,.68,cream],[10.467,.561,.337,ochre],[16.857,.13,.283,brass],[h-1.476,.612,.519,ochre],[h-1.162,.576,.891,cream],[h-.629,.831,1.012,copperShadow]];
   for(let [l,d,k,c] of bands){
      let paint=c===brass||c===copper?gold:limestone;
      paint.rod(x,y+l,z,x,y+l+d,z,r+k,r+k,c,faces*2);
      hoop(paint,x,y+l+d,z,r+k,.0,k+.221,c,faces*2)
   }
   disk(limestone,x,y+h+.156,z,r+1,ink,faces*2);
   hoop(light,x,y+h-.633,z,r+1.023,.157,.323,lightTone(id),faces*2);
   for(let j=-2;j<=2;j++){
      art.solid(x,z+r*j*.4,r*2*sqrt(1-(j*.389)**2),r*.401,y+h+.133,y-.241,{roof:true})
   }
   eyeOfNight(art,x,y+h+.98,z,r*.979,id)
}
const baseTone=i=>[cream,ochre,coal][i%3];
const lightTone=i=>[0xffd38b,0xffbd6a,0x7acdfd][i%3];
function eastWing(art,sign){
   const x=736,z=z0+sign*26.081,y=y0+.179,w=22.306,d=20.731,h=15.866;
   const p=grounds(art,x,z),{masonry,limestone,gold,light,trim}=p;
   const q=basis(x,z,east);
   q.cuboid(masonry,0,y+h*.5-.339,0,w,h+.678,d,sign===1?maroon:brick);
   art.solid(x,z,d,w,y+h+.623,y-1.417,{roof:true});
   for(let [j,t] of [[-.078,1.222],[1.16,.322],[6.832,.324],[7.834,.641],[8.549,.16],[14.994,.636],[15.882,.743]]){
      let c=j<0?skirt:j>15?copperShadow:j>7&&j<8?midnight:cream;
      q.cuboid(limestone,0,y+j+t*.5,0,w+1.136,t,d+1.122,c)
   }
   for(let i=0;i<4;i++){
      let theta=east+i*PI*.5;
      let half=(i%2?d:w)*.5;
      let radius=(i%2?w:d)*.5;
      if(i===1&&sign===-1||i===3&&sign===1)continue;
      let o=basis(x,z,theta);
      for(let j=-2;j<=2;j++){
         let a=j*half*.39;
         for(let m=0;m<2;m++){
            let [u,,v]=o.xyz(a,y,radius+.023);
            let door=!j&&!m&&!i;
            archivolt(p,u,y+(m?9.112:door?.064:2.047),v,theta,door?2.983:m?1.86:2.028,door?5.727:m?4.369:4.143,(j+2*m+4*i+sign)%3===0?0xffc976:0,door)
         }
         if(j%2===0){
            let u=a+(j<0?1:-1)*.99;
            o.cuboid(trim,u,y+7.528,radius+.372,.12,.594,.321,brass)
         }
      }
      for(let j of [-1,1])o.cuboid(limestone,j*(half-.319),y+8.182,radius+.068,.672,14.48,.453,ochre);
      for(let j=-4;j<=4;j++){
         o.cuboid(trim,j*2.224,y+14.906,radius+.313,.493,.515,.689,cream);
         o.cuboid(light,j*2.224,y+14.503,radius+.315,.366,.111,.527,0xffb974)
      }
   }
   q.cuboid(gold,0,y+15.867,0,w+1.683,.322,d+1.794,brass);
   crown(art,p,x,y+16.593,z,7.619,4.226,sign>0?1:2);
   tablet(art,sign>0?14:13,x-d*.5-.699,y+7.609,z,6.27,1.462,east);
   let ax=x-d*.5;
   for(let dir of [-1,1]){
      let f=ax-3.232;
      limestone.rod(f,y,z+dir*3.1,f,y+6.24,z+dir*3.1,.356,.362,cream,10);
      art.pole(f,z+dir*3.18,.271,y+6.752,y-.38)
   }
   gold.box(ax-1.881,y+6.436,z,4.166,.534,7.463,copper);
   art.solid(ax-1.881,z,4.166,7.463,y+6.706,y+6.16,{roof:true});
   laneSlabs(art,701,z,ax,z,5.53);
   art.bake()
}
function portico(art,p){
   const {limestone,gold,light,trim,fine}=p;
   let z=z0,y=y0+1.862,x=724.677;
   // Stairs open to the small star chart in front of the main lens.
   stairRun(art,x-11.825,z,x-7.16,z,y0+.088,y,10.23,0xb5aa9c,cream);
   for(let i=0;i<3;i++)limestone.box(x-1.607,y-1.314+i*.546,z,11.488-i*.447,.607,15.682-.291*i,i===2?ochre:band);
   art.solid(x-1.617,z,10.949,15.203,y+.036,y0-.33,{detail:true});
   for(let i of [-3,-2,-1,1,2,3]){
      let u=x-5.628,v=z+i*2.236;
      limestone.rod(u,y+.192,v,u,y+7.783,v,.466,.378,milk,12);
      limestone.box(u,y+.347,v,1.274,.684,1.283,ochre);
      for(let [h,r,d,c] of [[.636,.583,.247,cream],[.862,.522,.203,band],[6.662,.42,.293,brass],[6.958,.531,.358,ochre],[7.3,.673,.258,cream]]){
         limestone.rod(u,y+h,v,u,y+h+d,v,r,r,c,10)
      }
      for(let j=0;j<10;j++){
         let angle=j*tau/10,r=.391;
         fine.rod(u+.441*sin(angle),y+1.023,v+.441*cos(angle),u+r*sin(angle),y+6.459,v+r*cos(angle),.039,.033,ochre,4)
      }
      art.pole(u,v,.427,y+7.711,y)
   }
   for(let [h,d,span,c] of [[7.428,.54,16.377,ochre],[7.878,1.623,16.836,ink],[9.377,.312,17.211,brass],[9.683,.599,17.379,cream]]){
      limestone.box(x-1.623,y+h+d*.5,z,10.933,d,span,c)
   }
   art.solid(x-1.623,z,10.941,17.397,y+10.293,y+7.404,{roof:true});
   // Classical pediment, sloping copper slopes and a gilded sun badge.
   let gable=x-7.14,h=y+10.207;
   let apex=[gable,h+3.112,z];
   limestone.face([gable,h,z-8.663],apex,[gable,h,z+8.663],null,ochre);
   for(let s of [-1,1]){
      let a=[gable,h,z+8.773*s];
      gold.face(a,apex,[x+3.143,h+3.112,z],[x+3.143,h,z+8.773*s],copper);
      limestone.rod(...a,...apex,.281,.282,cream,7);
      light.rod(a[0]-.29,a[1],a[2],gable-.291,h+3.077,z,.081,.076,0xffd68b,5)
   }
   for(let j=0;j<24;j++){
      let a=tau*j/24,t=1.139;
      let pt=(q,r)=>[gable-.304,h+1.38+sin(q)*r,z+cos(q)*r];
      gold.rod(...pt(a,.583),...pt(a,j%4===0?t:.897),.065,.019,brass,4);
      light.face(pt(a,.618),pt(a+tau/24,.618),pt(a,0),null,0xffd063)
   }
   tablet(art,3,x-7.176,y+8.627,z,7.94,1.933,east);
   archivolt(p,725.856,y+.071,z,east,4.16,6.884,0,true);
   for(let i of [-1,1]){
      archivolt(p,726.503,y+1.357,z+i*5.118,east,2.063,4.583,0xffc77b);
      trim.box(x-3.277,y+7.281,z+i*4.811,3.817,.225,.369,brass);
      light.box(x-3.277,y+7.201,z+i*4.811,3.714,.109,.252,0xffcf7f)
   }
}
function yard(art){
   const y=y0+.031,x=707,z=z0;
   const {gold,light:l,trim}=grounds(art,x,z);
   const patch=art.layer(x,z,'pavers',616);
   laneSlabs(art,685,z,723,z,7.171);
   laneSlabs(art,x,-1361,x,-1423,4.233,0xc7b696,band,.049);
   laneSlabs(art,698,-1374,698,-1419,3.32,0xac9f83,band,.024);
   disk(patch,x,y+.078,z,12.681,0x837969,48);
   disk(patch,x,y+.092,z,11.861,0x263959,48);
   for(let i=0;i<4;i++){
      let r=11.177-i*2.716;
      hoop(gold,x,y+.111,z,r,0,.059,brass,72)
   }
   for(let i=0;i<48;i++){
      let a=tau*i/48,point=(s,r)=>[x+r*sin(a)+s*cos(a),y+.134,z+r*cos(a)-s*sin(a)];
      gold.face(point(-.029,11.251),point(.029,11.251),point(.029,11.581),point(-.029,11.581),cream);
      if(i%6===0){
         const k=i%12===0?l:gold;
         k.face(point(0,0),point(-.551,2.716),point(0,i%12===0?9.777:5.68),null,light);
         gold.face(point(0,0),point(.551,2.716),point(0,i%12===0?9.777:5.68),null,copper)
      }
   }
   let groups=[[[1,-9],[3,-8.8],[5,-7.9],[7,-8.21],[8,-5.943],[6.391,-3.497],[4.71,-3.94]], [[-7,7],[-4.6,8.4],[-2.3,7.75],[-1.8,9.4],[.28,10.2]],[[-4,-3.42],[-5.3,-5.51],[-7.88,-5.96],[-8.86,-4.69],[-9,-3.92]],[[-5.75,1.58],[-5.484,3.341],[-2.38,2.19]]];
   for(let st of groups){
      let prev;
      for(let [u,v] of st){
         let now=[x+u,y+.133,z+v];
         disk(l,...now,.147,0x83ecff,9);
         if(prev)l.rod(...prev,...now,.027,.028,0x73dfff,4);
         prev=now
      }
   }
   armillary(art,707,y,-1414,4.072);
   tablet(art,12,700.47,y+2.617,-1414,4.687,1.143,east);
   for(let i of [-1,1])trim.box(700.765,y+1.338,-1414+i*1.979,.221,2.839,.232,coal);
   let r=random(28471370);
   for(let j of [-1,1]){
      for(let i=0;i<4;i++)post(art,688+i*3.862,y,z+4.48*j,1.471);
      for(let i=0;i<5;i++)post(art,716+i*2.058,y,z+j*8.864,1.167);
      for(let i=0;i<8;i++){
         let n=-1393+j*(17.13+(i%3)*1.616),x=687+i*4.467;
         if(j>0&&x>702)continue;
         art.plant(x,n,1.174+.412*r(),i%3?0:2,hillside(x,n)-.072,1.211)
      }
   }
   for(let i=0;i<40;i++){
      let a=tau*i/40,x=738+40.125*cos(a),z=z0+48.151*sin(a);
      if(x<723&&z> -1414||x<724&&z< -1424||x>761&&z< -1422)continue;
      let y=hillside(x,z);
      art.growth.add(x,z,y,.844+.421*r(),i%5===0?3:1)
   }
   for(let [x,z] of [[704,-1402],[714,-1402],[718,-1379],[699,-1370],[716,-1415],[720,-1419],[728,-1433],[724,-1353],[752,-1411]])art.plant(x,z,1.37+r()*.468,r()<.61?0:2,hillside(x,z)-.123,1.051)
}
export function observatory(art){
   const g=grounds(art,x0,z0);
   crown(art,g,x0,y0,z0,15.264,18.829,0);
   portico(art,g);art.bake();
   eastWing(art,1);eastWing(art,-1);
   yard(art);art.bake()
}
