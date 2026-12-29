import * as T from 'three';
import {ellipse,cyl,halo,Kit,panel} from './atelier';
import {point,pipe} from './fairing';
import {deep,bronze,edge,gilt,ice,ivory,ink,plated,swag} from './yunPier';
import {shopMark} from './yunPrint';
import {warmth} from './yunGarden';
const {cos,sin,PI}=Math,tau=PI*2;
export function cinema(k,hi,pr,spins){
   let red=0xa71836,ruby=0xc32334,plum=0x5f1537;
   const g=plated(k),b=k.b,l=k.gl;
   b.box(0,6.401,-12.228,22.967,12.802,10.08,plum);
   k.batch('clinker').box(0,5.796,-12.107,23.022,11.593,10.174,red);
   k.hit(0,0,-12.214,23.061,12.82,10.181,{roof:true});
   b.box(0,5.609,-6.953,20.241,11.221,.587,ink);
   b.box(0,1.162,-6.411,21.388,2.292,.761,0x492643);
   b.box(0,.641,-6.056,21.961,1.332,.773,red);
   for(let i=0;i<3;i++){
      let y=.413*i;
      b.box(0,y+.198,-4.273-i*.761,17.182-2.1*i,.42,.817,red);
      g.box(0,y+.416,-4.651-i*.761,17.182-2.1*i,.047,.107,edge);
      k.hit(0,y,-4.273-i*.761,17.182-2.1*i,.413,.842,{detail:true})
   }
   for(let s of [-1,1]){
      for(let j=0;j<4;j++){
         let x=s*(8.32+j*.971),h=13.63-j*.729;
         b.box(x,h*.5,-6.936,1.214,h,1.892,j%2===0?red:plum);
         g.box(x,h*.5,-5.949,.644,h,1,bronze);
         l.box(x,h*.5,-5.406,.2,h-.69,.14,j%3?gilt:ice);
         for(let f of [.518,.82,h-1.753,h-1.534,h-.314,h])g.box(x,f,-6.438,1.234,.112,2.346,edge)
      }
      let x=s*10.043;
      k.hit(x,0,-6.734,4.167,12.13,2.788,{roof:true});
      for(let i=0;i<10;i++){
         let u=(7.711-.152*i)*s;
         let a=[u,10.538,-6.261-.103*sin(i*2.6)],v=[u+1.069*s,4.686,-5.982-.118*sin(i*2.6)],w=[u+.162*s,2.102,-6.102-.138*sin(i*2.6)];
         pipe(k.silk,[a,v,w],[.227,.201,.278],i%2?0xac1738:0xd42136,7);
         g.box(v[0],v[1],v[2],.313,.197,.481,edge)
      }
      for(let j=0;j<4;j++){
         let z=-1.926+j*2.278;
         for(let t=0;t<4;t++){
            let u=s*(3.018+t*1.297);
            b.box(u,.278,z,1.148,.542,1.091,plum);
            b.box(u,.586,z,1.174,.214,1.114,ruby);
            k.silk.box(u,1.069,z+.47,1.171,1.001,.197,red);
            k.silk.box(u,1.487,z+.47,1.021,.327,.254,ruby);
            for(let side of [-1,1])g.box(u+.579*side,.826,z,.082,.134,.956,edge)
         }
         k.hit(4.913*s,0,z,5.212,.732,1.079,{detail:true});
         k.hit(4.913*s,.66,z+.47,5.211,.924,.264,{detail:true})
      }
      g.box(s*3.531,1.081,4.929,.042,.473,.081,edge)
   }
   for(let h of [2.214,10.118]){
      g.box(0,h,-6.454,16.227,.23,.181,edge);
      l.box(0,h,-6.271,15.881,.071,.097,gilt)
   }
   // Four original small films share the same reel, cropped on the GPU.
   let film=new T.TextureLoader().load(window.LANEART[19]||window.LANEART[18]);
   film.colorSpace=T.SRGBColorSpace;film.repeat.set(.492,.487);
   let screen=new T.Mesh(new T.PlaneGeometry(13.901,7.826),new T.MeshBasicMaterial({map:film}));
   screen.position.set(0,6.172,-6.496);screen.userData.noMirror=true;
   k.g.add(screen);
   let projector=new Kit(0,0,2,[]);
   projector.b.box(0,1.624,0,1.221,1.151,1.108,deep);
   for(let s of [-1,1]){
      let x=s*.427;
      for(let t of [-1,1])projector.b.rod(x,.103,t*.439,x*.686,1.374,t*.257,.073,.051,bronze,5);
      for(let u of [-1,1]){
         let t=s;
         let z=u*.553,w=t*.111;
         halo(plated(projector),w,2.412,z,.443,.061,edge,16,'x');
         for(let j=0;j<5;j++){
            let a=j*tau/5;
            point(plated(projector),[w,2.412,z],[w,2.412+.432*cos(a),z+.432*sin(a)],.044,bronze,4)
         }
      }
   }
   point(plated(projector),[0,1.716,-.486],[0,1.812,-1.021],.213,bronze,9,.28);
   ellipse(projector.gl,0,1.83,-1.049,.192,.21,.146,gilt,8,4);
   projector.finish(k.g).position.set(5.937,0,7.451);
   k.hit(5.937,0,7.451,1.217,2.826,1.554,{detail:true});
   for(let j=0;j<17;j++){
      let x=(j-8)*.893,h=11.413+.322*(8-Math.abs(j-8));
      b.box(x,h-.113,-6.614,.923,3.162,.996,j%2?plum:ruby);
      g.box(x,h+.031,-6.044,.263,3.181,.227,edge);
      l.box(x,h+.036,-5.88,.102,3.061,.12,gilt)
   }
   b.box(0,11.863,-6.317,10.812,2.961,1.728,deep);
   k.hit(0,10.283,-6.334,10.812,3.183,1.743,{roof:true});
   pr.at(shopMark(8),0,11.827,-5.391,9.984,2.551);
   for(let s of [-1,1])for(let i=-18;i<=18;i++){
      let x=i*.29;
      l.box(x,11.846+s*1.37,-5.389,.143,.121,.142,gilt)
   }
   k.pin(0,15.739,-6.448);
   warmth(k,0,-4.25,7.476,'#ffd98d',.272);
   let j=-1;
   spins.push(t=>{
      let f=Math.floor(t/7.2)%4;
      if(f!==j){film.offset.set(f%2*.5+.004,(f<2?.5:0)+.006);j=f}
      let a=.975+.071*sin(t*13.63)+.037*sin(t*21.104);
      screen.material.color.setRGB(a,.983*a,.926*a)
   })
}
function paperBoat(k,x,y,z,r,color){
   function p(u,v,w){return [x+u*r,y+v*r,z+w*r]}
   for(let s of [-1,1])for(let t of [-1,1]){
      k.gl.face(p(0,.15,0),p(.95*s,.469,0),p(.557*s,.009,.32*t),p(0,0,.37*t),t>0?gilt:0xff7934);
      k.silk.face(p(.04,.952,0),p(.04,.118,0),p(t*.56,.19,.071*s),null,t>0?color:ivory)
   }
}
export function bridge(k,hi,pr,spins){
   const b=k.b,g=plated(k),l=k.gl;
   const span=10.25,mid=-.96,half=2.429;
   for(let s of [-1,1]){
      let x=s*13.36;
      b.box(x,.278,mid,20.062,.573,8.675,0x9a7968);
      panel(k.batch('pond'),x,mid,19.789,8.423,0x12859a,.594);
      k.hit(x,0,mid,20.061,.576,8.673,{detail:true});
      for(let u of [-1,1]){
         let v=mid+4.234*u;
         g.box(x,.619,v,20.23,.241,.321,edge);
         for(let t=0;t<=10;t++){
            let U=x-9.643+t*1.931;
            b.box(U,.857,v,.279,.836,.274,deep);
            if(t%2){
               l.box(U,1.326,v,.316,.403,.331,gilt);
               g.box(U,1.588,v,.421,.151,.446,bronze)
            }
         }
         b.box(x,1.123,v,19.871,.081,.146,0xab442c)
      }
      for(let j=0;j<20;j++){
         let u=x+k.r()*16.832-8.416,v=mid+6.264*(k.r()-.5),r=.43+k.r()*.6;
         halo(l,u,.629,v,r*.663,.024,k.r()>.5?ice:gilt,12,'y',.679);
         if(j%3){
            cyl(hi.leaf,u,.618,v,.016,r*.571,j%2?0x71ac43:0x1d6e62,9);
            if(j%2===0)ellipse(hi.silk,u,.768,v,.375,.219,.374,0xffb5b7,6,4)
         }else paperBoat(k,u,.671,v,r*.744,0xe56235)
      }
   }
   k.batch('pond').box(0,.421,mid,7.161,.354,8.586,0x3d7593);
   k.hit(0,0,mid,6.701,.585,8.528,{detail:true});
   function p(x,v,h=0){return [x,2.963*(1-(v/span)**2)+.097+h,mid+v]}
   for(let i=-12;i<12;i++){
      let v=i*span/12,w=v+span/12;
      let n=(v+w)*.5,height=p(0,n)[1];
      b.box(0,height-.261,mid+n,2*half,.552,w-v+.061,i%2?0xbe5b41:0xac4935);
      k.hit(0,height-.55,mid+n,half*2,.577,w-v+.051,{detail:true});
      for(let s of [-1,1]){
         let x=s*half;
         b.face(p(x,v,-.216),p(x,w,-.216),p(x,w,-.689),p(x,v,-.689),deep);
         point(g,p(x,v,-.508),p(x,w,-.508),.077,edge,5);
         point(g,p(x,v,.907),p(x,w,.907),.071,edge,6);
         point(b,p(x,v,.409),p(x,w,.409),.061,0xb2372a,5);
         point(b,p(x,v,-.393),p(x,v,1.096),.103,0x862635,5);
         if(i%3===0){
            let [u,y,q]=p(x,v,1.273);
            g.box(u,y-.21,q,.267,.166,.273,bronze);l.box(u,y,q,.237,.271,.231,gilt)
         }
      }
   }
   for(let s of [-1,1]){
      let u=5.236*s;
      b.rod(u,.251,mid,u,7.633,mid,.229,.126,0x7c3a39,8);
      g.rod(u,7.476,mid,u,8.347,mid,.296,.021,edge,7);k.pin(u,8.273,mid)
   }
   swag(k.b,[-5.236,7.516,mid],[5.236,7.516,mid],1.085,.047,ink,10,([x,y,z],j)=>{
      let r=j%2?.28:.193;
      ellipse(k.gl,x,y-.449,z,r,.391,r,j%2?0xff7134:gilt,10,6);
      k.b.box(x,y-.921,z,.109,.283,.101,redSilk)
   });
   let flier=new Kit(0,0,33,[]);paperBoat(flier,0,0,0,1.737,0xe63127);
   let ghost=flier.finish(k.g);
   spins.push(t=>{
      ghost.position.set(10.498*cos(t*.391),9.411+1.363*sin(t*.747),mid+1.874*sin(t*.391));
      ghost.rotation.set(.19*sin(t),t*.25,.124*sin(t*1.308))
   });
   warmth(k,0,mid,5.671,'#ff8846',.24)
}
const redSilk=0xe3322b;
