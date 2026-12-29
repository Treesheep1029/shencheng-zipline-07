import {marks} from './raceprint';
const blue='#123663',night='#131831',warm='#ff692a',cream='#fff3ca',sun='#ffc354',ocean='#14d4dc';
const paper=marks(1280,1024,({ink,path,box,c})=>{
    // Door roundels, side ribbons and the tide-table card on the spare.
    box(8,8,1256,440,night,48);box(15,15,1242,426,cream,41);
    box(32,32,1208,394,blue,38);
    path('M39 210 Q161 48 396 182 T799 206 T1232 85 L1236 255 Q994 143 841 293 T359 224 Q184 113 39 261Z',ocean);
    path('M40 261 Q214 120 332 227 T706 308 Q530 421 308 283 Q188 187 40 293Z',cream);
    path('M1235 99 L795 416 L654 416 L1171 41 L1232 41Z',sun);
    path('M1234 246 L991 414 L837 414 L1234 125Z',warm);
    box(98,57,372,279,cream,21);box(113,72,342,58,night,11);
    ink('SH  •  RALLY',284,103,46,cream,306,.162);
    ink('16',279,235,274,night,299,.182);
    ink('潮   汐',821,183,183,night,537,.228);
    ink('潮   汐',813,172,183,cream,537,.228);
    box(528,272,600,63,night,13);ink('T I D A L   M O T O R S',829,308,43,sun,544,.19);
    ink('E A S T    C O A S T     •    4 W D     •    S H A N G H A I',618,384,45,cream,1099,.147);
    box(10,471,566,136,night,23);box(16,477,554,124,sun,19);
    ink('沪 R · 0716',296,548,101,night,500);
    box(604,476,655,127,night,19);ink('R 1 6   /   4 W D',932,549,87,cream,585,.246);
    box(7,635,368,368,night,184);box(16,644,350,350,warm,175);
    box(25,653,332,332,cream,166);box(34,662,314,314,blue,157);
    c.save();c.beginPath();c.arc(191,819,156,0,Math.PI*2);c.clip();
    box(77,692,228,228,sun,114);
    for(let j=0;j<7;j++)box(42,791+19*j,289,9+j,warm);
    path('M10 869 Q75 781 155 831 T378 725 L378 980 L10 980Z',ocean);
    path('M9 914 Q68 802 163 863 T354 795 L354 1003 H9Z',night);
    path('M76 906 Q129 877 185 898 T287 888 Q258 947 124 927Z',blue);
    ink('16',193,816,144,night,168,.188);
    ink('16',192,809,144,cream,168,.188);
    ink('潮 汐',190,917,39,cream,126,.134);c.restore();
    box(396,634,876,163,cream,18);ink('浦 江 飞 越  •  1 6',833,726,101,night,809,.168);
    box(397,818,866,181,night,17);ink('R  A  L  L  Y',834,921,112,ocean,797,.183)
});
export function silk16(){
    const main=paper(),serial=paper();
    for(let s of [-1,1]){
       main.at([8,8,1256,440],1.086*s,.813,-.029,1.432,.502,s);
       serial.at([604,476,655,127],1.087*s,.499,-.187,.416,.087,s)
    }
    serial.at([10,471,566,136],0,.438,2.478,.521,.126);
    serial.at([7,635,368,368],0,1.318,2.519,.522,.522);
    serial.patch([396,634,876,163],[0,1.766,-.708],[-1.406,0,0],[0,.157,.19]);
    return [main.mesh(),serial.mesh()]
}
