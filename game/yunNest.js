import {Kit,ellipse,halo} from './atelier';
import {point} from './fairing';
import {edge,gilt,bronze,ice,ivory,ink,deep,plated,swag,slice} from './yunPier';
import {warmth} from './yunGarden';
import {decoMark} from './yunPrint';
const {cos,sin,PI,pow}=Math,TAU=2*PI;
const red=0xd53227,lacquer=0x8a1524,fern=0x136668;
function tail(b,g,s,length,width,twist){
   function path(u,t){return [s*(.16+5.421*t+1.937*sin(t*5.012+twist)+width*u*(1-.3*t)),-1.3-length*t+.21*cos(t*21)*u,.7*t+1.241*sin(7.346*t)]}
   for(let i=0;i<22;i++){
      let t=i/22,q=(i+1)/22;
      b.face(path(0,t),path(1,t),path(1,q),path(0,q),i%7===2?edge:red);
      for(let j of [0,1])point(g,path(j,t),path(j,q),.027,edge,4)
   }
}
export function paperSwift(){
   const doll=new Kit(0,0,883,[]),b=doll.silk,g=plated(doll),l=doll.gl;
   for(let s of [-1,1]){
      const curve=u=>1.732*sin(PI*u)-.921*pow(u,5);
      let wing=(u,v,offset=0)=>[s*(.419+u*9.512),.69+curve(u)+2.907*(.5-v)*(1-.971*pow(u,1.946)),.76*sin(PI*u)-1.438*pow(u,3)+.31*sin(PI*v)+offset];
      const pigments=[lacquer,edge,red,red,red,0x8a1537,edge,0x16656d,edge,ivory,red];
      for(let i=0;i<28;i++){
         let t=i/28,n=(i+1)/28;
         for(let p=0;p<pigments.length;p++){
            let v=p/pigments.length,w=(p+1)/pigments.length;
            b.face(wing(t,v),wing(n,v),wing(n,w),wing(t,w),pigments[p])
         }
         if(i%2===0)point(g,wing(t,0,.081),wing(n,.991,.101),.033,edge,4);
         for(let q of [.039,.596,.949])point(g,wing(t,q,.031),wing(n,q,.031),.034,edge,4)
      }
      for(let i=0;i<5;i++){
         let a=.082+.167*i,[x,y,z]=wing(a,.462,.217),r=.498*(1-.109*i);
         for(let j=0;j<7;j++){
            let th=j*TAU/7;
            slice(b,x+cos(th)*r*.806,y+sin(th)*r*.806,z,.0,r*.512,0,TAU,j%2?0xff9290:ivory,8)
         }
         slice(l,x,y,z+.062,0,r*.531,0,TAU,gilt,10);
         halo(g,x,y,z+.029,r*1.473,.039,edge,18,'z')
      }
      tail(b,g,s,8.61,.418,.24);
      tail(b,g,s,6.472,.237,.41);
      b.face([0,.841,.141],[s*1.625,-.31,.468],[s*4.097,-3.274,-.733],[0,-1.514,.08],red);
      point(g,[0,-1.52,.14],[s*4.073,-3.249,-.677],.058,edge,4)
   }
   ellipse(b,0,.427,0,1.085,2.23,.918,red,14,8);
   ellipse(b,0,1.983,.071,.862,1.461,.872,0x12274a,12,8);
   ellipse(b,0,2.641,.076,.943,.965,.921,deep,16,8);
   ellipse(b,0,1.127,.66,.712,1.676,.402,ivory,14,8);
   for(let s of [-1,1]){
      ellipse(l,.557*s,2.891,.808,.237,.201,.097,gilt,10,6);
      ellipse(b,.536*s,2.899,.862,.14,.134,.079,ink,9,4);
      point(g,[.491*s,3.116,.904],[.841*s,3.227,.526],.047,edge,5)
   }
   point(g,[0,2.588,.759],[0,2.426,1.869],.378,edge,5,.006);
   for(let i=0;i<3;i++)halo(g,0,1.776+i*.17,0,.976,.067,i%2?red:edge,16);
   slice(l,0,.166,1.091,.0,.442,0,TAU,gilt,8);
   return doll.finish()
}
export function kites(k,hi,pr,spins){
   let b=k.b,g=plated(k);
   let body=paperSwift();k.g.add(body);body.position.set(-.345,17.414,-6.266);
   k.pin(-.345,17.342,-6.236);
   for(let s of [-1,1]){
      let x=6.153*s,z=2.611;
      b.rod(x,0,z,x,3.032,z,.171,.151,bronze,7);
      g.rod(x,2.655,z,x,3.31,z,.287,.131,edge,7);
      g.rod(x-1.131,1.441,z,x+1.131,1.441,z,.41,.41,bronze,10);
      for(let j of [-1,1])halo(g,x+.761*j,1.441,z,.493,.166,deep,12,'x');
      let v=[x,2.988,z],u=[-.357+s*1.377,17.19,-6.311];
      swag(b,v,u,.553,.04,edge,11,([x,y,z],j)=>{
           if(j%3===2){
              k.silk.face([x-.786,y+.462,z],[x-.019,y-.13,z],[x+.431,y-.612,z+.17],[x-.82,y-.087,z-.176],j%2?red:0x299f86)
           }
      });
      k.hit(x,0,z,1.843,1.94,.969,{detail:true});
      k.pin(x,3.287,z);
      for(let j=0;j<3;j++){
         let t=[s*(8.776+j*4.29),11.36+j*2.984+(s+1)*.817,-11.721-1.654*j];
         let [u,v,w]=t;
         let c=[0xfeb23e,0x0587b1,red][j];
         k.silk.face([u,v+1.716,w],[u+1.332,v,w+.1],[u,v-2.227,w+.45],[u-1.332,v,w+.216],c);
         point(g,[u-1.322,v,w+.344],[u+1.351,v,w+.297],.052,edge,4);
         point(g,[u,v+1.716,w+.11],[u,v-2.227,w+.571],.045,ivory,4);
         swag(g,[u,v-2,w+.421],[u+s*2.449,v-3.81,w+.664],.434,.057,edge,6);
         k.pin(u,v,w)
      }
   }
   spins.push(t=>{
      body.position.y=17.421+.27*sin(t*.931);
      body.rotation.set(-.228+.061*sin(.739*t),.079*cos(.678*t),.099*sin(.916*t))
   })
}
function luggage(k,hi,x,y,z,hue,size){
   let b=k.b,g=plated(hi),w=1.191*size,h=.693*size,d=.621*size;
   b.box(x,y+h*.5,z,w,h,d,hue);
   for(let s of [-1,1]){
      g.box(x+s*w*.279,y+h*.5,z,w*.094,h+.031,d+.044,bronze);
      g.box(x+s*w*.28,y+h*.621,z+d*.5+.034,w*.079,.159,.047,edge);
      g.box(x+s*w*.109,y+h+.046,z,.043,.166,.061,ink)
   }
   b.box(x,y+h+.129,z,w*.287,.067,.088,bronze);
   hi.b.box(x+w*.343,y+h*.439,z+d*.5+.059,.148,.179,.044,ivory)
}
export function terminus(k,hi,pr,spins){
   const b=k.b,g=plated(k),l=k.gl,glass=k.glass;
   const Z=-3.71;
   for(let s of [-1,1]){
      for(let j=0;j<4;j++){
         let u=s*8.712,z=Z-j*4.34;
         b.box(u,3.653,z,.746,7.311,.841,deep);
         k.hit(u,0,z,.746,7.311,.841,{roof:true});
         for(let [h,w,r,color] of [[.284,.538,1.243,bronze],[.685,.258,1.122,edge],[5.627,.136,.914,edge],[6.97,.669,1.083,fern],[7.379,.141,1.336,edge]]){
            g.box(u,h,z,r,w,r,color)
         }
         for(let t of [-1,1]){
            g.box(u+t*.269,3.913,z,.091,6.289,.923,edge);
            l.box(u+t*.171,3.161,z,.072,4.459,.891,gilt)
         }
         g.rod(u,4.897,z,u-s*2.73,7.223,z,.113,.163,bronze,8);
         if(j<3){
            const v=z-2.17;
            g.box(u,7.379,v,.678,.36,4.347,edge);
            g.box(u,6.819,v,.389,.411,4.34,fern);
            g.box(u,1.414,v,.571,2.837,4.36,fern);
            g.box(u,2.858,v,.747,.169,4.36,edge);
            for(let a=-2;a<=2;a++)g.box(u,4.852,v+.68*a,.091,3.797,.113,bronze)
         }
      }
   }
   for(let j=0;j<4;j++){
      let z=Z-j*4.34,r=9.095;
      const p=(t,v=0)=>[r*cos(t),7.372+.684*r*sin(t),z+v];
      for(let i=0;i<36;i++){
         let a=PI*i/36,c=a+PI/36;
         if(j<3)glass.face(p(a),p(c),p(c,-4.34),p(a,-4.34),i%2?0x216171:0x3a9caf);
         point(g,p(a),p(c),.193,edge,7);
         if(i%3===0&&j<3)point(g,p(a),p(a,-4.34),.136,bronze,6);
         if(!j&&i%2===1)ellipse(l,...p(a,.159),.137,.144,.134,gilt,6,4)
      }
   }
   for(let s of [-1,1]){
      let u=s*8.131;
      b.box(u,7.453,Z-6.518,2.287,.141,13.211,fern)
   }
   for(let [v,u] of [[8.925,17.184],[11.011,14.121],[12.817,9.129],[13.621,4.492]]){
      k.hit(0,v-1.792,Z-6.511,u,1.792,13.169,{roof:true})
   }
   g.box(0,7.216,Z,18.874,.176,.558,edge);
   b.box(0,6.957,Z,9.497,2.398,.769,fern);
   pr.at(decoMark(1),0,7.095,Z+.419,7.063,2.361);
   for(let s of [-1,1]){
      slice(l,s*4.087,7.09,Z+.41,.193,.311,0,TAU,gilt,12)
   }
   // The seven luggage bays become lit from the inside, one for each
   // chapter. Each gate remembers which way that minute was sent.
   const pairs=[];
   for(let j=0;j<7;j++){
      let x=2.126*(j-3),z=-9.028;
      b.box(x,1.938,z,2.067,3.873,2.174,deep);
      b.box(x,1.956,z+1.067,1.897,3.671,.154,fern);
      g.box(x,.912,z+1.149,1.616,1.167,.162,bronze);
      b.box(x,2.514,z+1.184,1.488,1.749,.144,0x251c38);
      for(let side of [-1,1]){
         g.box(x+side*.817,2.461,z+1.246,.094,1.86,.126,edge);
         g.box(x,2.461+side*.927,z+1.249,1.741,.092,.154,edge)
      }
      let v=z+1.249;
      for(let t=0;t<=j;t++)l.box(x+.17*(t-j*.5),3.629,v,.083,.171,.078,gilt);
      let twin=[ice,gilt].map((c,i)=>{
         let box=new Kit(0,0,j,[]);
         box.gl.box(x,2.412,v+.037,1.576,1.746,.022,c);
         slice(box.b,x,2.534,v+.061,.378,.446,0,TAU,i?red:fern,22);
         for(let side of [-1,1]){
            let u=i?1:-1;
            point(box.b,[x,2.522,v+.094],[x+.198*side,2.521+.196*u,v+.096],.054,i?red:fern,4)
         }
         let m=box.finish(k.g);m.visible=false;return m
      });
      pairs.push(twin);
      luggage(k,hi,x,.141,v+.529,[red,fern,0x285086,bronze,0x186e6b,lacquer,0x713548][j],.912+j%3*.136)
   }
   let rear=-9.014;
   g.box(0,4.009,rear,15.231,.27,2.299,edge);
   g.box(0,.141,rear+.612,15.252,.282,3.611,bronze);
   k.hit(0,0,rear,15.17,4.11,2.419,{roof:true});
   k.hit(0,0,rear+1.686,15.17,1.096,1.016,{detail:true});
   g.box(0,4.911,rear,4.782,1.718,.174,deep);pr.at(decoMark(3),0,4.911,rear+.091,4.582,1.596);
   spins.push((t,decisions)=>{
      pairs.forEach(([left,right],i)=>{
         left.visible=decisions[i]===0;right.visible=decisions[i]===1
      })
   });
   for(let s of [-1,1]){
      for(let i=0;i<3;i++){
         let u=s*(5.219+1.213*i),v=.461-i*.181;
         luggage(k,hi,u,0,v,i?red:fern,.891);luggage(k,hi,u,.683,v,0x9e6831,.787);
         k.hit(u,0,v,1.164,1.243,.706,{detail:true})
      }
   }
   for(let j=-3;j<=3;j++){
      let x=j*1.92,y=11.414-.172*j*j,z=-7.671;
      g.rod(x,8.437,z,x,y+.473,z,.022,.023,bronze,4);
      ellipse(l,x,8.311,z,.249,.417,.25,j%2?ice:gilt,10,6);
      warmth(k,x,-4.792,3.19,j%2?'#22dfd5':'#ffae46',.21)
   }
   k.pin(0,13.697,-4.647)
}
