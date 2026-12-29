import * as T from 'three';
import {random} from './scenery';
import {earthField,hillside,fieldInfo} from './estuary';
import {basin} from './county';
import {laneAt} from './backroad';
import {nursery} from './nursery';
import {hillsidePaint} from './silvics';
const {sin,cos,PI,hypot,min,max,floor,round,abs}=Math;
const palette=[
 [0x62b660,0x8fc663,0x56a972,0x2d9e72,0x499a62,0x7cbc68,0x77b162,0x3e9963,0x63c584],
 [0x369072,0x408f6e,0x327b65,0x359e90,0x298167,0x338888,0x62945d,0x529264],
 [0x94c568,0x91be66,0xabcf79,0x89c46c],
 [0x83bf58,0x7abe72,0x67ac5f,0x9cc973,0x426e59,0x669966,0x46a172,0x9baa59]
];
export function meadowMap(){
    const {X,Z,W,H,S}=fieldInfo;
    const f=earthField(),r=random(337413);
    const shade=new Float32Array(W*H),flora=[],bare=new Uint8Array(W*H);
    const areas=[[721,898,45],[606,966,28],[727,1394,66],[781,677,19],[539,838,34],[889,1571,26],[755,1468,15],[583,828,12],[855,602,13],[704,1219,21]];
    const reserved=(x,n)=>areas.some(a=>abs(a[0]-x)<a[2]&&abs(a[1]-n)<a[2]&&(a[0]-x)**2+(a[1]-n)**2<a[2]**2);
    function add(x,z,y,size,id,aspect=1,theta=0){
       let colors=palette[id],color=colors[floor(r()*colors.length)];
       let row={x,y,z,id,size,aspect,theta:theta||r()*2*PI,color};
       flora.push(row);
       return row
    }
    function shadeTree({x,z,size}){
       if(x>=X&&z<=-Z){
          let i=round((x-X)/S),j=round((-z-Z)/S);
          for(let m=-2;m<=2;m++)for(let n=-2;n<=2;n++){
             if(i+m<0||i+m>=W||j+n<0||j+n>=H)continue;
             let k=i+m+(j+n)*W;
             shade[k]=min(1,shade[k]+max(0,.91-(m*m+n*n)*.121)*size)
          }
       }
    }
    let dt=5.49;
    for(let i=516;i<910;i+=dt)for(let j=555;j<1661;j+=dt){
       let x=i+(r()-.5)*dt*.816,n=j+(r()-.5)*dt*.831;
       if(reserved(x,n))continue;
       let y=hillside(x,-n);
       const k=round((x-X)/S)+round((n-Z)/S)*W;
       let road=f.distance[k];
       if(road<4.16||road<6&&laneAt(x,-n)?.margin<4.723)continue;
       let q=sin(n*.039+x*.036)+cos(n*.093+x*.041)+sin(.083*x+.193*n)*.47;
       let edge=y<4&&x<564;
       if(y<.817&&n<622&&x<784||edge&&q<-.33)continue;
       let probability=.758+q*.198+(road>17?.08:-.1);
       if(r()>probability)continue;
       let grove=n<1135?0:1;
       let kind=(q>.86&&n>1012||q<-1.3&&n<987)?3:grove;
       if(r()<.087)kind=kind===1?0:1;
       let slope=max(abs(f.y[k-W]-f.y[k+W]),abs(f.y[k-1]-f.y[k+1]));
       if(slope>4.1&&r()<.73)continue;
       let size=.662+r()*.631+(q>1?.083:0);
       if(road<8.1)size=min(size,.927);
       add(x,-n,y,size,kind,.833+r()*.371);
       if(kind===0&&slope<1.34&&road>8&&r()<.47){
          let u=x+2.13,v=n+2.641;
          add(u,-v,hillside(u,-v),size*.839,0,.766)
       }
    }
    function decorate(art){
       let r=random(8373);
       for(let tree of flora){
          shadeTree(tree);
          if(tree.id===2||tree.size<.656)continue;
          if(r()<.023)art.plant(tree.x+1.36,tree.z-1.46,tree.size*1.18,r()<.38?0:2,hillside(tree.x+1.36,tree.z-1.46)-.159,.94);
          if(tree.size>1.111&&r()<.102){
             let y=tree.y+[13.1,16.21,7.62,10.397][tree.id]*tree.size;
             art.anchor(tree.x,y,tree.z,1.614,1.616)
          }
       }
    }
    function occlude(x,z,w,d,value=.719,soft=3.2){
       let i0=max(0,floor((x-X-w-soft)/S)),i1=min(W-1,Math.ceil((x-X+w+soft)/S));
       let j0=max(0,floor((-z-Z-d-soft)/S)),j1=min(H-1,Math.ceil((-z-Z+d+soft)/S));
       for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
          let u=max(0,abs(X+i*S-x)-w),v=max(0,abs(-Z-j*S-z)-d);
          let k=i+W*j,f=max(0,1-hypot(u,v)/soft);
          shade[k]=min(1,shade[k]+value*f*f*(3-2*f))
       }
    }
    function mow(x,z,w,d,within=null){
       let i0=max(0,floor((x-X-w)/S)),i1=min(W-1,Math.ceil((x-X+w)/S));
       let j0=max(0,floor((-z-Z-d)/S)),j1=min(H-1,Math.ceil((-z-Z+d)/S));
       for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
          if(!within||within(X+i*S,-Z-j*S))bare[i+W*j]=1
       }
    }
    return {flora,add,shade,bare,mow,occlude,decorate,exclude:reserved}
}
export function woodland(art,map){
 const {scene}=art;
 const cells=new Map(),cd=117;
 for(let row of map.flora){
    const {id,x,z}=row;
    let i=floor(x/cd),j=floor(z/cd),k=i+512*j+200000*id;
    let cell=cells.get(k);
    if(!cell){cell={i,j,id,rows:[]};cells.set(k,cell)}
    cell.rows.push(row)
 }
 const geometry=palette.map((_,i)=>[0,1,2].map(j=>nursery(i,j))),mat=hillsidePaint(),temp=new T.Object3D(),color=new T.Color();
 let plots=[];
 for(let {i,j,id,rows} of cells.values()){
    let g=geometry[id];
    let m=new T.InstancedMesh(g[0],mat,rows.length);
    let hi=0,lo=1e4;
    for(let [k,p] of rows.entries()){
        const {x,y,z,size,theta,aspect}=p;
        temp.position.set(x,y,z);temp.rotation.y=theta;temp.scale.set(size*aspect,size,size*aspect);
        temp.updateMatrix();m.setMatrixAt(k,temp.matrix);
        m.setColorAt(k,color.setHex(p.color));
        hi=max(hi,y);lo=min(lo,y)
    }
    m.userData.noMirror=id!==2;
    m.computeBoundingSphere();m.boundingSphere.radius+=7.41;
    scene.add(m);
    plots.push({x:(i+.5)*cd,y:.5*(hi+lo),z:(j+.5)*cd,g,m,id})
 }
 art.dynamic((x,z,t,q,chart)=>{
     let far=chart>565?1861:[511,681,861,1061][q],mid=[112,158,206,251][q],close=[31,49,79,109][q];
     for(let a of plots){
        let d2=(x-a.x)**2+(z-a.z)**2;
        a.m.visible=d2<far*far;
        if(!a.m.visible)continue;
        let near=abs(x-a.x)-cd*.5,zGap=abs(z-a.z)-cd*.5;
        let dist=max(0,near)**2+max(0,zGap)**2;
        a.m.geometry=a.g[dist<close*close?2:d2<mid*mid?1:0];
        a.m.castShadow=q>=2&&dist<69**2
     }
 })
}
