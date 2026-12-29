// Horizontal contact shapes in metres. Ground clearance deliberately excludes
// the mirrors, antenna tips and fabric. Lengths cover the fenders and diffuser.
// [front overhang from origin, rear, half-width, corner radius, solid roof]
const models=[
  [2.365,2.355,1.026,.44,1.291],[2.194,2.201,.971,.358,1.382],
  [2.431,2.384,1.019,.316,1.835],[2.436,2.437,1.009,.37,1.748],
  [2.282,2.344,.953,.39,1.453],[2.694,2.714,1.161,.289,2.456],
  [1.099,1.099,.374,.335,1.738],[2.534,2.525,1.111,.484,1.268],
  [2.565,2.511,1.182,.344,2.009],[2.476,2.474,1.079,.423,1.413],
  [2.491,2.491,1.025,.366,1.606],[2.414,2.456,1.035,.458,1.221]
];
const {sin,cos,sqrt,abs,max,min}=Math;
export const fleetIndex=[0,1,2,3,1,2,4,3,5,2,4,5,6,6];
export const fleetLen=[2.181,1.926,2.218,2.27,2.131,2.422,4.126];
const traffic=fleetLen.map((l,i)=>[l,l,[.934,.934,.934,.967,.967,.946,1.071][i],i>=5?.244:.385,
   [1.34,1.371,1.398,1.65,1.43,2.219,2.876][i]]);
const coach=[5.064,5.064,1.155,.246,3.037];
const walking=[.34,.34,.34,.34,1.68];
function dimensions(c,foot){
    if(foot)return walking;
    if(c.service)return coach;
    if(c.kind==='npc')return traffic[fleetIndex[c.type]??(c.bus?6:0)];
    return models[c.style]||models[0]
}
function closest(a,l){return max(-l,min(l,a))}
function body(){
   return {x:0,z:0,u:0,v:-1,h:0,w:0,l:0,r:0,bias:0,reach:0}
}
function transform(a,c,foot){
   const [f,r,w,R,h]=dimensions(c,foot);
   a.u=sin(c.a);a.v=-cos(c.a);a.r=R;
   a.l=.5*(f+r)-R;a.w=w-R;a.h=h;a.bias=.5*(f-r);
   a.reach=sqrt(a.l*a.l+a.w*a.w)+R;
   a.x=c.x+a.u*a.bias;a.z=c.z+a.v*a.bias;return a
}
const vertices=[-1,1];
// Rounded rectangles are the Minkowski sum of two oriented boxes with a
// disc. Four face directions cover all edge contacts. When the inner boxes
// are disjoint, also test the shortest line from each corner to the other
// box. The latter prevents a parked van from snagging a passing handlebar.
export function roadBody(){
    const a=body(),b=body();
    const contact={depth:0,x:0,z:0,front:0};
    const limits={front:0,rear:0,radius:0,top:0};
    let dx=0,dz=0,pad=0;
    function begin(c,foot=false){
        transform(a,c,foot);
        limits.radius=a.w+a.r;
        limits.front=a.bias+a.l-a.w;
        limits.rear=a.bias-a.l+a.w;
        limits.top=a.h;
        return limits
    }
    function center(c){
        a.x=c.x+a.u*a.bias;a.z=c.z+a.v*a.bias
    }
    function axis(x,z){
        const d=x*dx+z*dz;
        const depth=pad+abs(a.u*x+a.v*z)*a.l+abs(a.u*z-a.v*x)*a.w+
           abs(b.u*x+b.v*z)*b.l+abs(b.u*z-b.v*x)*b.w-abs(d);
        if(depth<=0)return false;
        if(depth<contact.depth){
            const sign=d<0?-1:1;
            contact.x=sign*x;contact.z=sign*z;contact.depth=depth
        }
        return true
    }
    function corners(p,q){
        for(let s of vertices)for(let t of vertices){
           let x=p.x+s*p.u*p.l-t*p.v*p.w-q.x;
           let z=p.z+s*p.v*p.l+t*p.u*p.w-q.z;
           let l=closest(q.u*x+q.v*z,q.l),w=closest(q.u*z-q.v*x,q.w);
           x-=l*q.u-w*q.v;z-=l*q.v+w*q.u;
           const size=x*x+z*z;
           if(size<=.00000001)continue;
           const inv=1/sqrt(size);
           if(!axis(x*inv,z*inv))return false
        }
        return true
    }
    function test(){
        dx=a.x-b.x;dz=a.z-b.z;pad=a.r+b.r;
        contact.depth=1e5;
        if(!axis(a.u,a.v)||!axis(-a.v,a.u)||!axis(b.u,b.v)||!axis(-b.v,b.u))return null;
        if(contact.depth<pad&&(!corners(a,b)||!corners(b,a)))return null;
        contact.front=abs(a.u*contact.x+a.v*contact.z);
        return contact
    }
    function wall(s,y){
        const w=s.w*.5,d=s.d*.5;
        const gap=s.roundWall?s.w/1.68:max(d,w);
        const rx=a.x-s.x,rz=a.z-s.z;
        if(abs(rx)>gap+a.reach||abs(rz)>gap+a.reach)return null;
        b.x=s.x;b.z=s.z;b.u=1;b.v=0;
        if(s.roundWall){
            // At the base of a twelve sided building the concrete plinth
            // is wider than the cheap rectangle in the street index.
            const bottom=s.bottom||0;
            b.l=b.w=0;
            b.r=gap*.987*(1-.102*min(1,max(0,(y-bottom)/(s.h-bottom||1))))
        }else{
            if(abs(rx)>w+a.reach||abs(rz)>d+a.reach)return null;
            b.w=d;b.l=w;b.r=0
        }
        return test()
    }
    function car(o,dy){
        if(dy>a.h-.072)return null;
        transform(b,o,false);
        const r=a.reach+b.reach,dx=a.x-b.x,dz=a.z-b.z;
        if(dx*dx+dz*dz>r*r||dy<.072-b.h)return null;
        return test()
    }
    return {begin,center,wall,car}
}
