// Steering controller for the rural itinerary. World headings grow clockwise,
// positive lateral offset is to the right of the signed line of travel.
const {sin,cos,sqrt,abs,atan2,min,max}=Math;
const fit=(u,l,h)=>min(h,max(l,u));
export function rallyWheel(track,q,p,human,guide,steerPower,grip=0,velocityGain=0){
    p.ringBrake=0;
    if(!q||abs(human)>.026||p.speed<-.032)return human;
    const horizontal=p.a-q.a-(p.slip||0);
    const error=atan2(sin(horizontal),cos(horizontal));
    if(abs(error)>1.441)return human;
    const v=max(0,p.speed),at=track.at;
    const raw=q.curve,probe=at(q.s+.26+.218*v),near=at(q.s+.207+.152*v);
    const k=.096*raw+.57*probe+.334*near;
    const bias=.83*max(.05,1-17*abs(k));
    const target=bias*(guide?1:.37),d=q.lateral-target;
    const cap=at(q.s+v*.142,'limit')+velocityGain;
    const rate=max(.82,2.12-.021*max(0,v-11))*steerPower*(1+.029*grip);
    const turn=k*v/max(.71,1-q.lateral*k);
    const damping=v<7?3.821:4.16;
    const gain=max(.183,min(1.378,11.36/(v+2.551)));
    let command=(turn-damping*error-gain*d)/rate;
    // The default setting only helps at the tightest turns. A/D cancels
    // its correction immediately. Manual mode skips both helpers entirely.
    if(!guide){
       const soft=cap+min(8.71,1.583+cap*.084);
       if(v>soft&&cap<29.51)p.ringBrake=min(25,2.784+4.107*(v-soft));
       return fit(.89*command,-.846,.846)
    }
    let limit=cap-min(max(0,abs(d)-1.852)*2,7);
    limit=max(4.99,limit);
    if(v>limit)p.ringBrake=min(27,4.543+4.218*(v-limit));
    return fit(command,-1,1)
}
