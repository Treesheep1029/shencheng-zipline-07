import {clockwork} from './swallowdata';
import {units} from './stormbook';
// The saddle is in the courier's frame. Dimensions below are in original model
// units so that the same mechanical creature can attend as a miniature.
export const birds=[
 // name / scale / y to saddle / half wingspan / floor gap / showcase scale / cruise / max / turn / climb
 ['falcon',.386,3.92,12.52,3.63,.207,42,65,1.56,30,'报时鸟','它把喙尖对准东方，等第一缕晨光落在翎毛上。'],
 ['manta',.367,2.09,14.54,3.25,.184,39,62,1.2,37,'夜航摆渡人','它总沿着黄浦江滑行。水下那片黑影，也许是另一个夜晚。'],
 ['drum',.443,4.66,7.36,4.76,.349,33,52,2.11,31,'铜铃守卫','它会自己绕开熟睡的居民楼。半夜不出声，舞步倒是一个没落。'],
 ['ray',1.066,1.53,3.26,3.4,.801,46,72,1.54,27,'雨中巡检机','轻巧的折光藏在云里，直到转弯时，蓝色的翼尖扫过雨幕。'],
 ['astra',.305,9.49,9.33,6.42,.217,36,61,1.44,45,'旧天文钟','指针每绕一圈，耳边就又多了一分钟风声。'],
 ['chime',1.034,2.11,2.53,5.16,.912,36,58,2.28,38,'高空气象员','有人在它的铜片上刻了三朵花。摇一摇，便有三个人应声。'],
 ['dawn',.338,9.39,15.91,7.09,.162,49,78,1.66,42,'最后的守夜者','卸掉了守塔的命令。天快亮时，它还会绕回旧塔，看你在不在。'],
 ['vault',1.24,1.76,2.62,4.87,.967,41,66,1.91,36,'耐力测试机','持久战飞回来的铁匣，肚子里装着每一支小队的呼号。']
].map(([kind,scale,seat,radius,space,view,speed,boost,turn,rise,role,story],i)=>({
 ...units[kind],kind,i,scale,seat:seat*scale,radius:radius*scale,space,view,speed,boost,turn,rise,role,story,via:'storm'+(i+1),
 unlock:i<7?'逆风行动 · 第 '+(i+1)+' 回':'逆风行动 · 持久战 3 轮'
}));
birds.push(clockwork,{
    i:9,kind:'lanternCarp',name:'追日',code:'HUANGPU 07',role:'渡口的灯鲤',via:'shoal',
    unlock:'灯鲤渡 · 集齐十六枚鎏金鳞',story:'它把水波留在天上。贴水飞行就能蓄满潮气，按滚转键跃出水面。按飞索从鞍座腾空。',
    scale:.915,seat:1.846*.915,radius:4.425,space:3.742,view:.703,speed:45,boost:74,turn:2.02,rise:35,tone:0xffad41
});
export const readyBird=(s,i)=>!!birds[i]&&(birds[i].kind==='lanternCarp'?s.yun?.tide?.scales?.length===16:!!s.records[birds[i].via]?.wins);
export const birdCount=s=>birds.reduce((n,q)=>n+(readyBird(s,q.i)?1:0),0);

