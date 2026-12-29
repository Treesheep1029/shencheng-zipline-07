// The bedside radio, jukebox, record stall and settings share one catalogue.
// Stable song IDs are serialized, never an index or a data URL.
export const songs=[
 {id:'moon',title:'午夜不熄灯',station:'FM 107.7',genre:'午夜电台',cover:'B6',tone:'#ffc354'},
 {id:'paper',title:'弄堂里的风',station:'FM 88.1',genre:'弄堂散步',cover:'B10',tone:'#ff896b'},
 {id:'speed',title:'兜风到外滩',station:'FM 99.6',genre:'城市律动',cover:'W7',tone:'#6ce9db'},
 {id:'chase',title:'比霓虹更快',station:'FM 103.5',genre:'高速追逐',cover:'B8',tone:'#fd6d90'},
 {id:'radio',title:'沿江公路',station:'FM 93.7',genre:'复古夜航',cover:'B3',tone:'#b89eff'},
 {id:'sunrise',title:'江面第一束光',station:'FM 90.2',genre:'晨光纪事',cover:'B5',tone:'#f0bd84'},
 {id:'cloudride',title:'轨道上的晴天',station:'FM 96.3',genre:'云端节拍',cover:'W2',tone:'#7af4ff'},
 {id:'squall',title:'风眼以外',station:'FM 105.1',genre:'逆风行动',cover:'W3',tone:'#fe7882'},
 {id:'warmglass',title:'窗上的小夜灯',station:'FM 101.9',genre:'深夜会客室',cover:'B11',tone:'#ecb98f'},
 {id:'bluewake',title:'江风正好',station:'FM 97.4',genre:'破浪巡航',cover:'W4',tone:'#6ce4ff'},
 {id:'claypot',title:'热气上桌',station:'FM 94.2',genre:'弄堂小馆',cover:'B17',tone:'#ffb86a'},
 {id:'redwheel',title:'醒狮过桥',station:'FM 91.1',genre:'灯会巡游',cover:'B19',tone:'#ff9261'},
 {id:'flicker',title:'借我一盏灯',station:'FM 92.8',genre:'影戏夜巡',cover:'V0',tone:'#ff8269'},
 {id:'aeroplay',title:'窗外有一片云海',station:'FM 104.6',genre:'云帆飞行队',cover:'A0',tone:'#80e9fb'},
 {id:'rosebay',title:'旋转的海棠花',station:'FM 98.3',genre:'海棠号',cover:'M1',tone:'#ffadb6'},
 {id:'duocast',title:'下一秒同频',station:'FM 89.6',genre:'双声道',cover:'D0',tone:'#45e4ce'},
 {id:'footbeat',title:'鞋尖上的风',station:'FM 102.3',genre:'弄堂花毽',cover:'L0',tone:'#ff9056'},
 {id:'nightcab',title:'天亮再收车',station:'FM 95.5',genre:'梧桐夜班',cover:'L2',tone:'#75ffcc'},
 {id:'catwalk',title:'猫步过江',station:'FM 96.7',genre:'追光片场',cover:'L8',tone:'#ffb652'},
 {id:'blossoms',title:'花期未晚',station:'FM 100.4',genre:'花信赛',cover:'L10',tone:'#ff90ae'},
 {id:'minuets',title:'慢三分钟',station:'FM 101.7',genre:'十七路快车',cover:'L14',tone:'#ffdc80'},
 {id:'skymins',title:'借我七分钟',station:'FM 87.7',genre:'云海线',cover:'L18',tone:'#80ecdc'}
];
export const channels=['auto',...songs.map(q=>q.id),'off'];
const banks={P:'PIER07',X:'STREET07',L:'LANEART',R:'PRINTS',D:'DUOART',W:'WAVE',T:'TRIPS',S:'SOLAR',M:'MART',G:'GRIDS',A:'IBIS',B:'SCENES',C:'COACHES',K:'POSTAL',O:'CROWNS',V:'STAGES'};
export const programArt=key=>window[banks[key[0]]]?.[+key.slice(1)];
export const sleeve=index=>programArt(songs[index].cover);
