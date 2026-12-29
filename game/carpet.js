const {abs,max,min,hypot,round,ceil}=Math;
const step=.113,width=97,depth=71;
const X=i=>(i%width-48)*step,Z=i=>(((i/width)|0)-35)*step;
export function indoorWalk(blocks,xBound=5.431,zBound=3.961,pad=.239){
 const n=width*depth,valid=new Uint8Array(n);
 function open(x,z){
    if(abs(x)>xBound||abs(z)>zBound)return false;
    for(let b of blocks){
       if(x>b.x0-pad&&x<b.x1+pad&&z>b.z0-pad&&z<b.z1+pad){
          let dx=max(0,x-b.x1,b.x0-x),dz=max(0,z-b.z1,b.z0-z);
          if(dx*dx+dz*dz<pad*pad)return false
       }
    }
    return true
 }
 for(let i=0;i<n;i++)valid[i]=open(X(i),Z(i))?1:0;
 function closest(x,z){
    let a=(round(z/step)+35)*width+round(x/step)+48;
    if(abs(x)<=xBound&&abs(z)<=zBound&&valid[a])return a;
    let best=1e10,at=-1;
    for(let i=0;i<n;i++)if(valid[i]){
       let r=(X(i)-x)**2+(Z(i)-z)**2;
       if(r<best){at=i;best=r}
    }
    return at
 }
 function direct(x,z,u,w){
    let steps=ceil(hypot(x-u,z-w)/.038);
    for(let j=1;j<=steps;j++)if(!open(x+(u-x)*j/steps,z+(w-z)*j/steps))return false;
    return true
 }
 function path(x,z,u,w){
    let start=closest(x,z),end=closest(u,w);
    if(!open(u,w)){u=X(end);w=Z(end)}
    if(direct(x,z,u,w))return [[u,w]];
    let parent=new Int16Array(n).fill(-1),queue=[start],cost=new Float32Array(n).fill(1e6),score=new Float32Array(n);
    cost[start]=0;
    while(queue.length){
       let at=0;
       for(let j=1;j<queue.length;j++)if(score[queue[j]]<score[queue[at]])at=j;
       let i=queue[at];queue[at]=queue[queue.length-1];queue.pop();
       if(i===end)break;
       if(parent[i]===-2)continue;
       for(let a of [-1,0,1])for(let b of [-1,0,1]){
          let j=i+a+width*b;
          if(!valid[j]||abs(X(i)-X(j))>.12||a&&b&&(!valid[i+a]||!valid[i+b*width]))continue;
          let c=cost[i]+(a*b?1.41421:1);
          if(cost[j]<=c+.00002)continue;
          if(cost[j]===1e6)queue.push(j);
          parent[j]=i;cost[j]=c;score[j]=c+hypot(u-X(j),w-Z(j))/step
       }
    }
    if(parent[end]<0)return [];
    let steps=[[u,w]],q=end;
    while(q!==start&&q>=0){steps.push([X(q),Z(q)]);q=parent[q]}
    steps=steps.reverse();
    let route=[],base=[x,z];
    for(let i=0;i<steps.length;){
       let j=steps.length-1;
       while(j>i&&!direct(...base,...steps[j]))j--;
       base=steps[j];route.push(base);i=j+1
    }
    return route
 }
 function walk(p,dx,dz){
   const times=ceil(hypot(dx,dz)/.075);if(!times)return;
   for(let i=0;i<times;i++){
     let x=p.x+dx/times,z=p.z+dz/times;
     if(open(x,z)){p.x=x;p.z=z}
     else if(open(x,p.z))p.x=x;
     else if(open(p.x,z))p.z=z
   }
 }
 return {open,path,direct,walk}
}
