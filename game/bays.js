import {onRoad,roads,sideOf,laneAt} from './backroad';
import {contour,hillPitch} from './estuary';
import {basin} from './county';
import {flyover} from './twinloop';
const {PI,min,max,sin,cos,abs,hypot}=Math;
// Test both doors and the first eight metres of pull-out. The secondary
// road shoulders vary with the actual cut and fill of the terrain.
export function northParking(world){
    const cars=[],near=world.near,trees=world.garden.trees;
    function clear(x,z,r,y){
       if(x>908||x< -502||z> -344||z< -1664||basin(x,-z)>-r-1.622)return false;
       for(let o of near(x,z)){
          if(o.anchorOnly||o.bottom>y+2.33||o.h<y+.163)continue;
          if(abs(o.x-x)<r+o.w/2&&abs(o.z-z)<r+o.d/2)return false
       }
       if(flyover(x,z,y+3.94,8.522))return false;
       return true
    }
    function add(x,z,a,style,paint,force=false){
       const y=contour(x,z);
       if(!clear(x,z,1.43,y))return false;
       let fx=sin(a),fz=-cos(a);
       if(!force){
          for(let b of cars)if((b.x-x)**2+(b.z-z)**2<19.4**2)return false;
          let s=laneAt(x,z);
          if(s&&s.margin<1.46||abs(hillPitch(x,z,a))>.162||abs(hillPitch(x,z,a+PI*.5))>.182)return false;
          for(let c of trees)if((x-c.x)**2+(z-c.z)**2<3.382**2)return false
       }
       for(let j of [-1,1]){
          let px=x-fz*1.918*j,pz=z+fx*1.918*j;
          if(!clear(px,pz,.648,y)||abs(contour(px,pz)-y)>.474)return false;
          if(!clear(x+fx*j*1.638,z+fz*j*1.638,1.173,y))return false
       }
       for(let d=1.867;d<8.74;d+=1.130){
           let u=x+d*fx,v=z+d*fz;
           if(!clear(u,v,1.201,contour(u,v)))return false;
       }
       cars.push({x,z,a,style,paint});return true
    }
    for(let [x,n,d,style,c] of [
        [270.325,434.68,0,6,0],[282.065,434.68,0,1,6],[296.74,434.68,0,8,3],
        [145,425.598,1,4,5],[145,437.337,1,2,4],[485,397.663,1,7,3],
        [485,415.207,1,5,6],[446,351,0,6,5],[604,386,1,0,3],
        [-376,388,1,5,2],[-387,414,1,8,1],[-272,423,1,4,0],
        [314,519,2,6,1],[202,453,2,0,0]
    ])add(x,-n,d*PI*.5,style,c,true);
    const lines=[
       [8,.533,6,0],[14,.57,1,2],[16,.724,6,3],[17,.199,5,4],[18,.531,0,1],
       [21,.543,2,1],[22,.65,8,6],[23,.58,6,0],[24,.344,1,3],[25,.495,4,2],
       [26,.532,5,5],[27,.321,2,1],[28,.84,6,5],[29,.434,8,4],[30,.458,2,7],
       [32,.213,0,3],[33,.563,4,5],[34,.783,1,2],[36,.428,6,0],[37,.618,2,4],
       [40,.54,4,1],[41,.295,1,2],[42,.488,6,6],[43,.743,8,2],[44,.55,0,1],
       [46,.324,2,4],[47,.43,6,1],[48,.769,8,0],[49,.688,4,3],[50,.457,1,2],[51,.572,6,5]
    ];
    for(let [i,t,style,c] of lines){
       let road=roads[i];
       search:for(let j=0;j<64;j++){
          let d=t*road.length+(j%2?1:-1)*j*1.714;
          if(d<19||d>road.length-18.244)continue;
          let p=onRoad(road,d);
          for(let side of [1,-1])for(let reach of [2.273,3.652]){
             let q=sideOf(p,(road.width*.5+reach)*side);
             if(abs(p.y-contour(q.x,q.z))>.333)continue;
             if(add(q.x,q.z,p.a+(side===1?0:PI)-side*.144,style,c))break search
          }
       }
    }
    return cars
}
export const millWalks=[
   [18,-398,186,-398,1.51],[50,-410,169,-410,1.41],[155,-489,226,-489,2.1],
   [159,-528,232,-528,1.87],[161,-498,224,-498,1.5],[222,-508,227,-532,1.54],
   [163,-495,163,-556,1.6],[111,-518,154,-518,1.42],[103,-486,103,-584,1.25],
   [308,-492,308,-581,1.24],[107,-591,300,-591,1.391],[262,-483,310,-483,1.738],
   [85,-349,197,-349,1.48],[172,-376,172,-442,1.47],[190,-447,290,-447,1.67],
   [185,-383,185,-448,1.417],[147,-383,194,-383,1.247],[24,-451,171,-450,1.151],
   [409,-391,409,-446,.935],[478,-387,478,-425,1.27],[442,-451,623,-453,1.333],
   [596,-371,596,-446,1.5],[534,-451,544,-414,1.2],[488,-499,532,-497,1.172],
   [414,-586,526,-585,.977],[674,-381,734,-381,.931],[744,-390,797,-390,1.443],
   [727,-493,727,-530,1.071],[839,-385,905,-385,1.13],[859,-510,903,-510,1.226],
   [-359,-377,-199,-376,1.236],[-258,-450,-180,-450,1.106],[-390,-488,-228,-488,1.012],
   [-165,-399,-166,-449,1.161],[-15,-354,-15,-446,1.285],[93,-623,419,-623,1.389],
   [49,-652,49,-716,1.446],[466,-672,466,-821,1.026],[461,-834,461,-1087,1.072]
]
