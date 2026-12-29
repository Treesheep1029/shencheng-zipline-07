import {visitCorner,notePins} from './streetnotes';
import {roads,onRoad} from './backroad';
import {skySample,skyMiles} from './twinloop';
import {surface} from './topo';
const pi=Math.PI;
const hill=onRoad(roads[42],16.66),wind=onRoad(roads[23],21.717),bend=skySample(3.942),outer=skySample(skyMiles-4.532);
const road=(p)=>[p.x,p.z,p.a,p.y];
export const daytrips=[
 ['双虹高架 · 东环','car',road(bend),'盘绕双塔，穿过五段加速带。按住 W 前进，按 T 切换领航。桥顶可以停车下车，再用飞索跃向塔尖。','从东环出发'],
 ['机库穿环','car',[-393,-403,pi*.5,.241],'从七号机库穿到长风码头。按住 W 和 Shift 对准跳台冲出光环，落地后沿船台向前。海燕 77 可以直接入水。','驾驶当前座驾'],
 ['一线穿针','foot',[173,-457,0,.278],'面向左环起步，按住 W 和左键。身体向上摆时松索，穿环时再按住左键抓住后面的烟囱。','去左环起跳'],
 ['双虹高架 · 西环','car',[outer.x,outer.z,outer.a+pi,outer.y],'从水乡一侧反向上桥，越过棉纺路上方的连环弯。按 T 可切换领航，沿灯带加速。','从西环出发'],
 ['七号机库 · 海鸥吊臂','board',[-170,-365,0],'货箱上升时按 F 远跳，离开吊臂后按住左键接上飞索。','搭上货箱','gantry0'],
 ['朱家角 · 青衣鱼灯','board',[258,-834,0],'乘着一盏游鱼越过白墙黛瓦，按 F 借风跃出。收藏里的「足迹」可以挑选七盏不同的鱼灯。','搭乘青衣','fish1'],
 ['淀山湖 · 浮玉风','board',[-183,-857,0],'穿过灯塔与白鹭群，乘满十五秒，收集这条航线的帆船票。可以随时从桅杆旁跃起。','扬帆出发','sloop0'],
 ['水巷 · 一河灯影','board',[257,-826,0],'摇橹船钻进石拱桥下，绕街一周。不碰方向键，镜头会自动转到船侧，乘满十五秒留下船票。','登上摇橹船','skiff0'],
 ['云中来信 · 橘子船长','board',[-258,-1505,0],'用升高和降低控制气球，在两个指定的高度松手悬停。完成后去收藏里读信，保存自己的明信片。','登上热气球','airmail0'],
 ['摘星线缆车','board',[699,-1232,0],'搭最后一段山间索道直上观测台。抵达前按 F 跃出吊厢，按 E 展翼滑向白色穹顶。','登上缆车','lift4'],
 ['九曲上山','car',road(hill),'沿山体连续上坡。入急弯前按 S 减速，再用方向控制出弯。打开地图可导航去竹林、茶院和山顶。','上山兜风'],
 ['风车路','car',road(wind),'沿湖堤向花田开去。找一台叶尖亮金光的风机，停车后按 F 下车，靠近风机即可借力起飞。','沿湖出发'],
 ['银梭塔顶','foot',[412.156,-539.31,-.962,96.033],'从银梭塔冠俯看高架。跑向塔边，按 E 跳起，再按 E 展翼。黄昏来这里能看到整座城亮灯。','登上塔顶'],
 ['长风桥 · 夕照','foot',[-86,-467,1.595,6.19],'沿着江面看货箱和红砖钟楼。按 P 打开相机，可调节光线与时间，保存照片。','走上桥面']
].map(([name,mode,[x,z,a,y],guide,label,ride],index)=>({id:'day'+index,kind:'day',detail:true,index,mode,name,x,z,a,y:y??surface({x,z})+.116,guide,label,ride}));
// The travel brochure keeps its two extra indices for the wind farm and dome.
export const cityStops=[...daytrips,...notePins];
export function takeTrip(g,i){
    const o=cityStops[i],d=g.d;
    if(!o)return;
    if(o.corner!=null)return visitCorner(g,o.corner);
    if(o.mode==='board'){
       d.openWorld('port');d.hopOn(o.ride);return
    }
    d.openWorld('port',o);
    if(o.mode==='car'){
       g.gotoCar(o.x,o.y,o.z,o.a);
       if(g.p.deck?.loop&&!d.pilot)d.toggleGuide();
       g.snap();d.refresh(0,true);d.savePoint();g.book.persist()
    }
    if(o.index===2){g.gaze(.322,2.87);g.toast('按住前进和飞索，跳向左边的光环',2.73)}
    if(o.index===1)g.toast('对准光环，沿跑道加速起跳',2.567)
}
