import * as T from 'three';
import {stoneColor,stoneNormal} from './staticpack';
import {fit,calm} from './county';
import {earthField,fieldInfo,hillside} from './estuary';
import {random,lit} from './scenery';
import {style,U,lumGL,noiseGL} from './look';
const {min,max,cos,sin,floor,abs,sqrt,hypot}=Math;
const {X,Z,W,H,S}=fieldInfo,X1=X+S*(W-1),Z1=Z+S*(H-1);
function mask(){
   let f=earthField(),depth=new Uint8Array(W*H);
   for(let k=0;k<depth.length;k++)depth[k]=fit((f.bank[k]+3.25)*11,0,255);
   let t=new T.DataTexture(depth,W,H,T.RedFormat);
   t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
   return {value:t}
}
function border(scene){
   let earth=earthField(),vertices=[],colors=[],idx=[];
   const r=random(52564);
   let seq=[];
   for(let j=0;j<H;j++)seq.push([X,Z+S*j,-1,0,earth.y[j*W]]);
   for(let i=0;i<W;i++)seq.push([X+S*i,Z1,0,1,earth.y[(H-1)*W+i]]);
   for(let j=H-1;j>=0;j--)seq.push([X1,Z+S*j,1,0,earth.y[j*W+W-1]]);
   const shades=[0x718878,0x81925f,0x636c66,0x876655,0x94876d,0x495468,0x709767].map(n=>new T.Color(n));
   const rings=[0,2.1,6.6,13,21.5,31.1,39.3,48.3,57.4,69.3,84,113];
   for(let [k,[x,n,a,b,ht]] of seq.entries()){
      let edge=46+12*cos(.042*x+.023*n)+6.3*sin(.083*x+.138*n)+2.722*sin(.432*n+.596*x);
      let sh=sin(.049*x+.021*n)+.557*cos(.081*x+.093*n);
      let shallow=ht<2;
      for(let [j,l] of rings.entries()){
         let u=x+l*a,w=n+l*b;
         const y=ht+(sh*(shallow?.71:2.41)+1.299*(r()-.5))*calm(l/18);
         let terrain=y+calm((l-edge*.344)/(.944*edge))*(-4.618-y);
         let c=j===0?shallow?0:6:l<edge*.465?1:l<edge*.846?(sh>.4?2:4):l<edge*1.09?3:5;
         let light=.76+.254*r()+.063*sh;
         vertices.push(u,terrain,-w);
         colors.push(...shades[c].toArray().map(q=>light*q));
         if(k&&j){
            let t=k*rings.length+j,m=t-rings.length;
            idx.push(t-1,m-1,m,m,t,t-1)
         }
      }
   }
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.setIndex(idx);g.computeVertexNormals();stoneNormal(g,true);g.computeBoundingSphere();
   let mesh=new T.Mesh(g,style(lit.clone(),'grassland'));
   mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;
   scene.add(mesh)
}
// Ranges of folded rock recede beyond the reachable shore. Near mountains have
// engraved strata and individual ridge trees, far mountains fade into the mist.
function ridge(){
   let r=random(3732629),offsets=Float32Array.from({length:4096},r);
   function noise(u,v){
      const i=floor(u),j=floor(v),x=calm(u-i),z=calm(v-j),h=(a,b)=>offsets[(i+a+91*(j+b))&4095];
      return (1-z)*((1-x)*h(0,0)+x*h(1,0))+z*((1-x)*h(0,1)+x*h(1,1))
   }
   return function sample(x,n){
      let east=max(x-X1,X-x,0),west=max(0,X-x),dist=hypot(east,max(0,n-Z1));
      if(dist<84||n<548)return -14;
      let p=x+.178*n,q=n-.044*x;
      let spine=.48*noise(p*.0061,q*.0049)+.265*noise(p*.0121,q*.0115)+.168*noise(p*.0221,q*.0323)+.061*noise(p*.0527,q*.0831)+.026*noise(p*.16,q*.14);
      let natural=.918+.067*sin(q*.021-p*.0113)+.161*sin(p*.00784);
      let mass=(.547+.479*calm((dist-148)/344))*(.479+.543*calm((x+1170)/1780));
      let terrain=365*(spine-.343)*natural*mass+43*calm((dist-179)/354);
      terrain+=36*Math.pow(max(0,sin(.022*p+.019*q)),4)*spine;
      let k=calm((dist-97)/98)*calm((n-548)/295);
      return max(-15,k*terrain-10-(1-k)*24)
   }
}
const rangeVS=lumGL+`
 varying vec3 p;
 varying vec3 stone;
 void main(){
    p=position;
    vec3 n=normalize(normal);
    if(n.y<.0)n*=-1.;
    stone=vec3(n.y,dot(n,fSun)*.5+.5,color.r);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }
`;
const rangeFS=lumGL+noiseGL+`
 varying vec3 p;
 varying vec3 stone;
 void main(){
    float range=distance(p,cameraPosition)*fChart;
    float r=stone.z;
    float high=smoothstep(4.,148.,p.y);
    float facing=max(.0,.62*stone.y+.38*stone.x);
    float clump=snoise(p.xz*.097+p.y*.027);
    float stratum=fract(2.097*clump+p.y*.111);
    float cel=.56*smoothstep(.51,.556,facing+.03*clump)+.42*smoothstep(.697,.741,facing);
    vec3 dark=vec3(.019,.061,.138),light=vec3(.117,.262,.266);
    if(fSeason>1.5&&fSeason<2.5)light=mix(light,vec3(.362,.161,.125),clump);
    vec3 col=mix(dark,light,.179+.767*cel+.089*clump);
    col*=.72+.32*r+.16*step(.777,stratum);
    if(fSeason>2.5)col=mix(col,mix(vec3(.303,.471,.624),vec3(.912,.935,1.),cel),smoothstep(.45,.71,facing+.15*clump));
    col=mix(col,col*vec3(1.46,.471,.513)+vec3(.057,.016,.051),fSunset);
    col=mix(col,col*vec3(.161,.278,.527)+vec3(.014,.019,.046),fNight);
    float d=clamp(.043+.96*smoothstep(12.,1042.,range)+.25*fRain,.0,1.);
    float valley=1.-smoothstep(-5.,91.,p.y+22.*clump);
    float fog=clamp(d+(1.-d)*(.11+.542*valley),0.,1.);
    col=mix(col,fMist,fog);
    col=mix(col,fHorizon*(1.-.468*fRain),smoothstep(747.,1120.,range)*.59);
    gl_FragColor=vec4(col,1.);
 }
`;
function relief(scene){
   let r=random(321419),height=ridge();
   const material=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexColors:true,vertexShader:rangeVS,fragmentShader:rangeFS});
   const step=12,w=36;
   for(let sx=-1680;sx<1944;sx+=step*w)for(let sn=546;sn<2718;sn+=step*w){
      if(sx>=X-84&&sx+step*w<=X1+84&&sn+step*w<=Z1+84)continue;
      let xyz=[],cols=[],idx=[];
      for(let j=0;j<=w;j++)for(let i=0;i<=w;i++){
          let x=sx+step*i,n=sn+step*j,y=height(x,n);
          xyz.push(x,y,-n);cols.push(.666+.334*r(),1,1)
      }
      for(let j=0;j<w;j++)for(let i=0;i<w;i++){
          let a=i+j*(w+1),b=a+1,c=a+w+1,d=c+1;
          let y=xyz[a*3+1],y1=xyz[b*3+1],y2=xyz[c*3+1],y3=xyz[d*3+1];
          if(max(y,y1,y2,y3)<-1)continue;
          idx.push(a,b,c,c,b,d);
          if(y>3&&r()>.23){
             const x=xyz[a*3],z=xyz[a*3+2];
             let s=2+3*r(),h=1.38*s+3,j=xyz.length/3;
             xyz.push(x-s,y-4,z,x+s,y-4,z,x,y+h,z,x,y-3,z-s,x,y-3,z+s);
             for(let q=0;q<5;q++)cols.push(.174+.097*r(),1,1);
             idx.push(j,j+1,j+2,j+3,j+2,j+4)
          }
      }
      if(!idx.length)continue;
      let g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',stoneColor(cols));
      g.setIndex(idx);g.computeVertexNormals();stoneNormal(g,true);g.computeBoundingSphere();
      let m=new T.Mesh(g,material);m.matrixAutoUpdate=false;
      scene.add(m)
   }
}
export function headland(scene){
   U.fShore=mask();border(scene);relief(scene)
}

