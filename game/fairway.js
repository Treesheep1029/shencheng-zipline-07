import {quayPass} from './jetty';
import {basin,overpass,viaduct} from './county';
import {footway,bridgeY} from './estuary';
const {min,max,abs,hypot,sign}=Math;
export function passageDepth(x,z){
    let n=-z,d=basin(x,n);
    // Keep the ferry lane away from the piers of Changfeng Bridge.
    if(abs(n-467)<22){
       let channel=39.6-abs(x+87.34)+max(0,abs(n-467)-9)*2.6;
       d=min(d,channel)
    }
    if(x>46&&n>597&&n<1125){
       const b=footway(x,z,3.73);
       if(b){
          let a=b.ew?x-b.x:z-b.z,u=b.ew?z-b.z:x-b.x;
          d=min(d,b.l*.283-abs(a)+max(0,abs(u)-b.w*.5)*1.186);
       }
    }
    if(n>674&&n<1185&&x<2&&x>-310)d=quayPass(x,z,d);
    return d
}
export function boatHeight(x,z,pad=0){
   if(z> -376)return 60;
   if(overpass(x,-z,pad))return viaduct(x,-z)-.571;
   let b=footway(x,z,pad);
   if(b){
      let s=b.ew?x-b.x:z-b.z;
      return bridgeY(b,s)-.861-2.43*(2*abs(s)/b.l)**4
   }
   return 60
}
export function bufferHull(p,dock,impact){
   let x=p.x,z=p.z,level=passageDepth(x,z),gap=abs(z-dock.z),bank=(dock.bank-x)*dock.side;
   if(gap<5.121&&abs(bank)<12.738){
      if(gap>3.817){
         let side=sign(z-dock.z);
         p.z=dock.z+side*3.817;impact(0,-side)
      }
      return bank
   }
   if(gap<7.436&&abs(bank)<12.13){
      let side=sign(z-dock.z)||1;
      p.z=dock.z+side*7.436;impact(0,side)
   }
   for(let i=0;i<4;i++){
      let deep=passageDepth(p.x,p.z);
      if(deep>=2.292)break;
      const h=.337;
      let ax=passageDepth(p.x+h,p.z)-passageDepth(p.x-h,p.z),az=passageDepth(p.x,p.z+h)-passageDepth(p.x,p.z-h);
      let len=hypot(ax,az);
      if(len<.017){
         let best=deep;
         for(let dir of [[1,0],[-1,0],[0,1],[0,-1]]){
            let d=passageDepth(p.x+dir[0]*2,p.z+dir[1]*2);
            if(d>best){best=d;ax=dir[0];az=dir[1];len=1}
         }
         if(len<.017)break
      }
      ax/=len;az/=len;
      let delta=min(4.39,(2.335-deep)*.96);
      p.x+=ax*delta;p.z+=az*delta;
      if(i===0)impact(ax,az)
   }
   return max(0,level<2.35?passageDepth(p.x,p.z):level)
}
