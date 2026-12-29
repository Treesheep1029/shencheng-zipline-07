import * as T from 'three';
import {U} from './look';
import {Batch,random} from './scenery';
const {min,max,sin,cos,abs,PI}=Math;
const paper=0xffedd9;
export const signatures=['花瓣折翼 · 绯色樱吹雪','蝉翅导流板 · 流萤','金扇翼面 · 银杏叶','水晶冰棱 · 星形雪片','墨尖长羽 · 金色纸鹤','月牙镂空 · 绯色弯月','双侧星盘 · 流光星屑','燕尾绢翼 · 朱红纸燕','漆金鱼鳍 · 水光鱼群','折屏尾羽 · 孔雀翎','星图翼面 · 小星鲸','金边折扇 · 翡翠双坠'];
signatures[23]='白瓷飞羽 · 海鸥掠影';
// Each set changes both the planform and the moving particles in flight.
export function filigree(i,wing,hot,prism,t){
    const [,coat,mid,light,low]=t;
    function lance(root,tip,r,width,tone,bright,off=.47){
       let [x,y,z]=root,[X,Y,Z]=tip,L=Math.hypot(X-x,Z-z)||1;
       let dx=(Z-z)/L*width,dz=(x-X)/L*width;
       let u=x+(X-x)*off,v=y+(Y-y)*off+r,w=z+(Z-z)*off;
       let a=[u+dx,v,w+dz],b=[u-dx,v,w-dz];
       prism(wing,[root,a,tip,b],tone,.053,low);
       hot.rod(x,y+.022,z,u,v+.054,w,.028,.018,bright,5);
       hot.rod(u,v+.054,w,X,Y+.019,Z,.018,.016,bright,5);
       return [u,v,w]
    }
    function petal(x,y,z,length,width,theta,color){
       let u=cos(theta)*length,v=sin(theta)*length;
       let dx=sin(theta)*width,dz=-cos(theta)*width;
       let at=(p,w,h)=>[x+u*p+dx*w,y+h,z+v*p+dz*w];
       let foot=at(.0,0,.0),tip=at(.902,0,.107),a=at(.544,1,.088),b=at(.544,-1,.088);
       prism(wing,[foot,a,at(.887,.62,.119),tip],color,.045,low);
       prism(wing,[foot,tip,at(.887,-.62,.119),b],color,.045,low);
       hot.rod(x,y+.01,z,x+.59*u,y+.106,z+.59*v,.014,.007,light,4)
    }
    if(i===12){
       for(let j=0;j<11;j++){
          const s=j/10,x=.125+1.766*s,y=.113+.33*s;
          let a=1.16-1.2*s,v=1.144+.383*s;
          let point=[x+.18+v*cos(a),y+.084+.131*s,.118+v*sin(a)+.228*s];
          let mid=[x+.174+.71*v*cos(a),y+.131+.093*s,.115+.71*v*sin(a)+.223*s];
          lance([x,y,.066],point,.083,.216,coat,j%2?light:paper,.597);
          lance(mid,[point[0]+.075,point[1]+.023,point[2]+.049],.029,.114,low,mid[0]<2?0xffc54e:0x93dbc0,.171)
       }
       for(let g of [-1,1])petal(.747,.426,.003,.71,.176,.312*g,0xd94325);
       petal(1.011,.479,0,.566,.076,.026,light)
    }else if(i===8){
       for(let j=0;j<5;j++){
          let angle=-.479+j*.515;
          petal(1.62,.401,.014,.981-.062*j,.266,angle,j%2===1?mid:coat)
       }
       for(let j=0;j<5;j++)petal(1.53,.468,.012,.393,.081,PI*.4*j,0xff547a);
       hot.rod(1.52,.472,0,1.52,.623,0,.081,.023,0xffb433,7);
       for(let j=0;j<3;j++)petal(.391+.374*j,.147+.057*j,.437,1.01+.117*j,.187,.98,mid)
    }else if(i===9){
       for(let j=0;j<3;j++){
          let x=.897+j*.401,y=.211+j*.079,z=.23-j*.133;
          let tip=[1.371+.657*j,.289+j*.169,1.612-j*.566];
          let m=lance([x,y,z],tip,.019,.19+.032*j,j===0?mid:coat,light,.683);
          for(let k of [1,-1])wing.rod(m[0],m[1]+.015,m[2],m[0]+k*.156,m[1]+.031,m[2]-k*.056,.016,.009,low,6)
       }
       lance([.772,.398,-.25],[2.601,.637,-.564],.052,.149,mid,light,.62)
    }else if(i===10){
       for(let j=0;j<7;j++){
          let theta=-.301+.291*j;
          let x=1.173+cos(theta)*(1.32+.172*sin(j*.5)),z=.026+sin(theta)*1.463;
          let u=1.173+cos(theta)*.42,v=.026+sin(theta)*.29;
          lance([u,.293,v],[x,.52+.134*cos(theta),z],.004,.217,j%3?mid:coat,0xffeb91,.713);
          hot.rod(u,.354,v,1.022,.312,.01,.013,.011,paper,4)
       }
    }else if(i===11){
       for(let j=0;j<6;j++){
          let tip=[1.119+.334*j,.313+.147*(j%2),1.366-j*.367];
          let base=[.106+.35*j,.151+.055*j,.273-j*.071];
          lance(base,tip,.084,.19,j%2===0?mid:coat,light,.358)
       }
       for(let j=0;j<6;j++){
          let theta=PI*j/3,x=1.67,z=.044;
          let p=x+cos(theta)*.41,q=z+sin(theta)*.41;
          hot.rod(x,.601,z,p,.654,q,.024,.013,paper,5);
          for(let k of [-1,1]){
             hot.rod(x+cos(theta)*.284,.645,z+sin(theta)*.284,p+sin(theta)*.119*k,.662,q-cos(theta)*.119*k,.012,.009,light,4)
          }
       }
    }
}
function motif(key){
   const b=new Batch(),pt=(x,z,y=0)=>[x,y,z],cream=0xffefce;
   if(key===23){
      for(let s of [-1,1]){
         b.face(pt(0,-.66),pt(.371*s,-.36,.16),pt(.158*s,.19,.045),pt(0,.47),cream);
         b.face(pt(.371*s,-.36,.16),pt(1.05*s,.056,-.14),pt(.864*s,.148,-.053),pt(.183*s,.014),0xfffef4);
         b.face(pt(.322*s,-.181,.148),pt(.864*s,.151,-.049),pt(.517*s,.153,.061),pt(.21*s,.045),0x01cabb);
         b.face(pt(0,.186),pt(.31*s,.597,-.07),pt(0,.46),null,cream)
      }
   }else if(key===22){
      // Perforated tram tickets in the slipstream.
      b.face(pt(-.786,-.388),pt(.786,-.388),pt(.786,.388),pt(-.786,.388),cream);
      b.face(pt(-.756,-.306,.029),pt(.478,-.306,.029),pt(.478,.308,.029),pt(-.756,.308,.029),0x048686);
      b.face(pt(-.693,-.128,.072),pt(.287,-.128,.072),pt(.287,-.031,.072),pt(-.693,-.031,.072),cream);
      b.face(pt(-.693,.062,.072),pt(-.286,.062,.072),pt(-.286,.154,.072),pt(-.693,.154,.072),0xffc262);
      b.face(pt(.512,-.328,.036),pt(.733,-.328,.036),pt(.733,.328,.036),pt(.512,.328,.036),0xf35a3f)
   }else if(key===20){
      const p=(u,v,h)=>pt(u,v,h||0);
      for(let s of [-1,1]){
         b.face(p(0,-.876),p(.136*s,-.751),p(.049*s,-.431),p(0,-.349),cream);
         b.face(p(0,-.552,.145),p(.434*s,-.293),p(.625*s,.264),p(0,.095,.328),s<0?0xe7355c:0xffac34);
         b.face(p(0,.095,.334),p(.625*s,.264),p(.659*s,.365),p(0,.283,.241),cream)
      }
      b.face(p(.045,.221),p(-.178,.526,.085),p(-.012,1.018),p(.127,.556,.084),0xfa2750)
   }else if(key===19){
      for(let j=0;j<7;j++){
         const a=2*PI*j/7;
         const p=(r,w,y)=>pt(r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),y);
         b.face(p(.04,0,.11),p(.622,.313,.038),p(1.034,0,.216),p(.473,-.227,.033),j%2?0xbaf6e7:0xfffee8);
         b.face(p(.03,0,.172),p(.17,.091,.117),p(.44,0,.108),p(.183,-.083,.183),j%2?0xffb729:0xffef9c)
      }
   }else if(key===18){
      b.face(pt(-.77,-.49),pt(.77,-.49),pt(.77,.49),pt(-.77,.49),cream);
      b.face(pt(-.77,-.49,.029),pt(.77,-.49,.029),pt(0,.073,.164),null,0xffbf49);
      for(let s of [-1,1]){
         b.face(pt(s*.77,.49,.022),pt(s*.77,-.49,.03),pt(0,.093,.178),null,s===1?0xffecd1:0xffdeb4);
         b.face(pt(s*.31,.021,.222),pt(0,.293,.216),pt(-s*.31,.021,.222),pt(0,-.223,.222),0xd13823)
      }
   }else if(key===17){
      for(let d of [-1,1]){
         const p=(x,z,y)=>pt(x*d,z,y);
         b.face(p(0,-.373),p(1.072,-.46,.201),p(.472,-.014,.056),p(0,.149,.077),0xffaf24);
         b.face(p(.073,-.3,.037),p(.489,-.099,.221),p(.254,.194,.133),p(0,.172,.083),cream);
         b.face(p(0,-.413,.14),p(.197,.0,.146),p(.633,.771,.211),p(0,.219,.085),d===1?0xff6643:0xffd856)
      }
   }else if(key===16){
      for(let j=0;j<4;j++){
         let s=j*2/3-1;
         let color=[0xff4268,0xffba16,0x77ffe2,0x1c85dc][j];
         b.face(pt(0,.308),pt(s*.353-.158,.106,.038),pt(s*.696,-.652-.198*cos(j),.104),pt(s*.313+.144,.002,.114),color)
      }
      for(let i=0;i<3;i++)b.face(pt(-.252,.29+i*.107),pt(.243,.29+i*.107),pt(.244,.426+i*.107),pt(-.262,.426+i*.107),i===1?0xde4423:cream)
   }else if(key===15){
      const surface=(x,z)=>pt(x,z,.052);
      b.face(pt(-.54,-.534),pt(-.54,.534),pt(.54,.534),pt(.54,-.534),0xe02719);
      const stroke=(x,z,u,v)=>b.face(surface(x,z),surface(x,v),surface(u,v),surface(u,z),cream);
      stroke(-.478,-.477,-.42,.46);stroke(.42,-.47,.47,.47);
      stroke(-.46,-.47,.47,-.411);stroke(-.46,.41,.47,.47);
      for(let y of [-.29,0,.282])stroke(-.238,y,.242,y+.063);
      stroke(-.266,-.27,-.19,.31);stroke(.211,-.27,.276,.32);stroke(-.049,-.376,.048,.371)
   }else if(key===14){
      const n=(x,z)=>pt(x,z,.132);
      const foot=(x,y,c)=>{
         let v=t=>n(x+.306*cos(t),y+.191*sin(t)-.07*cos(t));
         for(let j=0;j<9;j++)b.face(n(x,y),v(j*2*PI/9),v((j+1)*2*PI/9),null,c);
         b.face(n(x+.176,y),n(x+.286,y),n(x+.286,y-1.181),n(x+.176,y-1.122),cream)
      };
      foot(-.597,.7,0xff9444);foot(.257,.469,0x47fbed);
      b.face(n(-.421,-.318),n(.542,-.541),n(.542,-.712),n(-.421,-.481),cream)
   }else if(key===13){
      for(let s of [-1,1]){
         b.face(pt(0,0,.02),pt(s*.52,-.852,.362),pt(s*.99,-.617,.51),pt(s*.76,.063,.349),s>0?0x48f5ff:0x317bff);
         b.face(pt(0,0,.04),pt(s*.663,.058,.26),pt(s*.433,.69,.376),pt(s*.13,.4,.212),s>0?0x3673eb:0x88f9ff);
         b.face(pt(s*.73,-.819,.543),pt(s*1.06,-.628,.542),pt(s*.711,-.469,.523),null,cream)
      }
   }else if(key===12){
      for(let j=0;j<5;j++){
         let a=j*PI*.4;
         let s=(r,k,y)=>pt(r*cos(a)-k*sin(a),r*sin(a)+k*cos(a),y);
         for(let u of [-1,1])b.face(s(0,0,.153),s(.49,u*.345,.14),s(.917,u*.144,.307),s(.813,0,.26),u>0?0xff4a7c:0xffebbd)
      }
   }else if(key===11){
      let v=(i,r)=>pt(Math.sin(i*.283)*r,.6-Math.cos(i*.283)*r,i%2?.14:-.08);
      for(let i=-4;i<4;i++){
         b.face(pt(0,.63),v(i,.981),v(i+1,.981),null,i%2?0xfc391f:0xffb33f);
         b.face(v(i,.893),v(i,1.043),v(i+1,1.043),v(i+1,.893),0xffed88)
      }
   }else if(key>=7){
      let [color,glow]=[[0xff4841,0xffcf67],[0xff8d27,0xffed94],[0x30ecd3,0xf8ee8f],[0xb881ff,0x99bfff]][key-7];
      if(key===7){
         for(let s of [-1,1]){
            b.face(pt(0,-.596,.148),pt(s*.947,-.413,.22),pt(s*.357,.029),pt(0,.17,.18),s===1?color:glow);
            b.face(pt(0,-.08,.21),pt(s*.184,.1),pt(s*.43,.779,.28),null,color)
         }
      }else if(key===9){
         b.face(pt(0,-1),pt(.256,.059,.187),pt(0,.867),pt(-.292,.09),color);
         b.face(pt(0,-.83,.01),pt(.163,.011,.201),pt(0,.327,.193),pt(-.163,-.047,.041),glow)
      }else{
         b.face(pt(-.874,0),pt(-.167,.339,.19),pt(.476,0,.12),pt(-.229,-.324,.047),color);
         b.face(pt(.229,0,.159),pt(.827,.381),pt(.649,0,.182),pt(.874,-.331),glow);
         if(key===10)b.face(pt(-.29,.197,.03),pt(.26,.146,.168),pt(.32,.564),null,0x88d9ff)
      }
   }else if(key===0){
      b.face(pt(0,-.72),pt(.439,-.021),pt(.341,.492),pt(0,.329,.15),0xff6281);
      b.face(pt(.0,-.72),pt(0,.329,.15),pt(-.331,.47),pt(-.44,-.036),0xffc2dd)
   }else if(key===1){
      for(let i=0;i<5;i++){
         let u=i*2*PI/5,v=(i+1)*2*PI/5;
         const a=pt(cos(u)*.331,sin(u)*.331),m=pt(cos(v)*.331,sin(v)*.331);
         b.face(pt(0,0,.32),a,m,null,i%2?0x6bffb2:0xc8ff73);b.face(pt(0,0,-.32),a,m,null,0xfffc59)
      }
   }else if(key===2){
      for(let i=-4;i<4;i++){
         let k=i*.249,q=k+.249;
         let x=t=>pt(sin(t)*.866,.864*cos(t)-.186);
         b.face(pt(0,-.458,.231),x(k),x(q),null,i%3?0xffcb31:0xff8334)
      }
      b.face(pt(-.054,-.726),pt(.047,-.726),pt(0,-.364,.232),null,cream)
   }else if(key===5){
      let ring=(a,f)=>pt(cos(a)*(.835-f),sin(a)*(.835-f),.113);
      for(let i=0;i<10;i++){
          let a=-2.13+i*.426,c=a+.426;
          b.face(ring(a,0),ring(c,0),ring(c,sin((i+1)*PI/10)*.465),ring(a,sin(i*PI/10)*.465),i%3===0?0xffbbe2:0xffde87)
      }
      b.face(pt(-.19,-.17),pt(.21,.06),pt(-.24,.27),pt(-.527,.02),0xff94c2)
   }else if(key===6){
      const tip=k=>{let a=k*PI/4,r=k%2?.26:k%4?.83:1.06;return pt(r*cos(a),r*sin(a))};
      for(let i=0;i<8;i++){
         let c=i%2?0x86fff9:cream;
         b.face(pt(0,0,.214),tip(i),tip(i+1),null,c);
         b.face(pt(0,0,-.187),tip(i),tip(i+1),null,i%2?0x55c9ff:0xffdc83)
      }
   }else if(key===4){
      for(let s of [-1,1]){
         b.face(pt(0,-.644,.028),pt(s*.238,-.273,.137),pt(s*1.011,-.531,.411),pt(s*.219,.318,.032),s>0?0xffdd83:0xffebb6);
         b.face(pt(s*.219,.318,.032),pt(0,-.341,.316),pt(0,.746,.422),null,0xffab31)
      }
      b.face(pt(0,-.179),pt(.004,-.697,.535),pt(0,-1,.461),null,0xd54524)
   }else{
      for(let i=0;i<6;i++){
         let a=i*PI/3;
         let mk=(x,y)=>pt(cos(a)*x+sin(a)*y,sin(a)*x-cos(a)*y);
         b.face(pt(0,0,.144),mk(.24,.094),mk(.746,0),mk(.243,-.103),i%2?0x80dfff:0xfffaf0)
      }
   }
   return b.mesh(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),false).geometry
}
export function seasonWake(parent){
   let seed=random(6115),layer=null,ix=-1,budget=0,cur=0,prev=-2;
   const particles=[],node=new T.Object3D(),cache=[],shades=[.111,.15,.119,.087,.171,.144,.13,.122,.12,.134,.184,.165,.146,.148,.172,.097,.137,.143,.152,.141,.15,.15,.158,.151];
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.916,depthWrite:false});
   function pick(i){
      ix=i-8;clear();
      if(ix<0||ix===21||ix>23)return;
      if(!cache[ix])cache[ix]=motif(ix);
      if(!layer){
         layer=new T.InstancedMesh(cache[ix],mat,126);
         layer.frustumCulled=false;layer.userData.noMirror=true;layer.count=0;layer.renderOrder=3;
         layer.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(layer)
      }else layer.geometry=cache[ix];
      mat.blending=ix===1||ix===3||ix===6?T.AdditiveBlending:T.NormalBlending;
      mat.opacity=ix===1?1:.93
   }
   function clear(){
      cur=0;budget=0;particles.length=0;
      if(layer)layer.visible=false
   }
   function draw(p,t,dt,glide,cam){
      if(ix<0||ix===21||ix>23||!layer)return;
      if(U.fCalm.value>.5||U.fDetail.value<.5){clear();return}
      if(!Number.isFinite(t)||!Number.isFinite(p.y)||dt>.15||t<prev)clear();
      prev=t;
      const speed=Math.max(0,p.speed||0);
      if(p.air&&(!p.pounce||!p.pounce.state&&p.pounce.remaining>.369)&&(glide>.11||p.zip||p.burst>0||speed>9)){
         budget+=min(.07,dt)*(ix>14?.527:1)*(min(103,27+speed*1.77)+glide*34);
         while(budget>1){
            budget-=1;
            let sign=seed()>.5?1:-1;
            let off=sign*(.341+glide*(1.58+1.54*seed())*(sign>0?p.foldR??1:p.foldL??1));
            let j=seed(),r=seed(),n=particles[cur]||(particles[cur]={});cur=(cur+1)%126;
            Object.assign(n,{
              x:p.x+cos(p.a)*off,y:p.y+.715+glide*1.21-(p.bank||0)*off*.704,z:p.z+sin(p.a)*off,
              vx:cos(p.a)*sign*(1.05+2*j)+sin(p.a)*speed*.141,vy:(seed()-.49)*3.611+glide*1.024,
              vz:sin(p.a)*sign*(1.05+2*j)-cos(p.a)*speed*.14,size:shades[ix]*(.511+1.28*r),
              angle:j*2*PI,spin:(seed()-.56)*18.29,start:t,span:.576+seed()*.614
            })
         }
      }
      let count=0;
      for(let p of particles){
         let u=t-p.start,v=u/p.span;if(v<0||v>=1)continue;
         node.position.set(p.x+p.vx*u,p.y+p.vy*u-u*u*1.77+.183*sin(u*8+p.angle),p.z+p.vz*u);
         let a=node.position.distanceTo(cam.position);if(a<1.36)continue;
         node.scale.setScalar(p.size*(1.-v*v)*min(1,(a-1.34)*.511));
         if(ix>=14){
            node.quaternion.copy(cam.quaternion);node.rotateZ(.523*sin(p.angle+u*3.23));node.rotateX(1.52+.33*sin(u*6.9+p.angle))
         }else if(ix===5||ix===6){
            node.quaternion.copy(cam.quaternion);
            node.rotateZ(p.angle+p.spin*u*.353);node.rotateX(1.51+.47*sin(6*u+p.angle));
            node.scale.multiplyScalar(.85+.22*sin(11*u+p.angle))
         }else node.rotation.set(.861+p.spin*u,p.angle+p.spin*u*.861,v*4.);
         node.updateMatrix();layer.setMatrixAt(count++,node.matrix)
      }
      layer.visible=!!count;layer.count=count;if(count)layer.instanceMatrix.needsUpdate=true
   }
   return {draw,clear,pick}
}
