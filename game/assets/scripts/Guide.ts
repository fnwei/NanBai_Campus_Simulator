// Local, compressed coordinates with the gate below the school. The field
// faces the road and the basketball courts are behind its covered stand.
export const field={x:77,z:-32};
// D07 shows eleven continuous white boundaries across the bend.
export const track={lanes:10,inner:15,outer:22.2};
// Looking across the track from the street, the left flight is nearer the gate.
export const stand={left:57,right:97,aisles:[64,90],width:4.8,back:-66.5,walk:-68};
// Cross sections run from the first row to the last. Their order follows
// the track from the gate past the stand to the street at the opposite end.
export type TierSection=[number,number,number,number,number];
function bend(side:number,start:number,end:number,steps:number):TierSection[] {
    return Array.from({length:steps+1},(_,i):TierSection=>{
        const t=i/steps,a=start+(end-start)*t,x=field.x+16*side;
        const dx=side*Math.cos(a),dz=side*Math.sin(a);
        const h=side<0?.61+.39*t:.91-.34*t;
        return [x+23.75*dx,field.z+23.75*dz,x+31*dx,field.z+31*dz,h];
    });
}
const nearBend=bend(-1,-.424,.54,14),farBend=bend(1,-.78,.72,22);
export const stairEdges:TierSection[]=[[40.7,-54.8,39.8,-64.8,1],[45.3,-54.8,46.2,-64.8,1]];
const pinkEnd:TierSection=[52.2,-54.85,52.9,-63.8,1];
const greyEnd:TierSection=[102,-54.85,103.2,-63.8,1];
const nearJoin:TierSection=[40.5,-48,33.4,-54,1];
const yellowEnd:TierSection=[40.6,-52.5,37.9,-62,1];
const farJoin:TierSection=[108,-51,113.5,-57,.95];
export const terraces:{color:number;sections:TierSection[]}[]=[
    {color:0x719fc1,sections:[...nearBend,nearJoin]},
    {color:0xe5a036,sections:[nearJoin,[40.5,-50,35,-58.5,1],yellowEnd]},
    {color:0xe2dec9,sections:[yellowEnd,stairEdges[0]]},
    {color:0xe4888a,sections:[stairEdges[1],pinkEnd]},
    {color:0xabc3cd,sections:[pinkEnd,[stand.left,-54.85,stand.left,-62.5,1]]},
    {color:0xa7c4d2,sections:[[stand.right,-54.85,stand.right,-62.5,1],greyEnd]},
    {color:0xdf7d84,sections:[greyEnd,[105.8,-54.4,110,-63.5,1],farJoin]},
    {color:0x558fb5,sections:[farJoin,...farBend,[108,-13.9,111.6,-9,.48]]}
];
export const gym={x:116,z:-83,w:26,d:26,columns:100.5};
export const gymView={x:90,z:gym.z,yaw:Math.PI/2,pitch:-.28};
export const ballCourt={x:48,z:-83};
export const hoopZ=ballCourt.z-10.55;
// The new-student campus plan names the first two blocks on either side
// of Longfeng Square.
export const teachingBlocks=[
    {x:-17,name:'益趣楼'},{x:16,name:'尔雅楼'},
    {x:36,name:'善行楼'},{x:57,name:'实验楼'},{x:78,name:'思敏楼'},{x:99,name:'悟真楼'}
];
export const yiquX=teachingBlocks[0].x;
// The entrance looks back over the three parallel volleyball courts.
// Keep the separate east-side landing at its original alley coordinate.
export const hall={x:115,z:-130,w:22,d:27,sideDoor:-124,porch:5,run:1.44,rowSpacing:6.15};
export const hallView={x:79.11,z:hall.z,yaw:Math.PI/2,pitch:.09};

// ④ and ③ meet north of the tables. The lake road is a third crossing.
export const garden={x:-64,z:-18,r:7.8,pavilionX:-65,pavilionZ:-37,yellow:-57.5,mergeX:-75.75,mergeZ:-63,gap:-77.15,
    arc:{radius:8.21,start:-2.087,end:-.937},
    walk:{start:[-74,-33.51],end:[-56.4,-23.593]},
    kiosk:{x:-73.194,z:-41.48},light:{x:-56.926,z:-32.68},
    tables:{xs:[-66.41,-61.264,-56.118,-50.972],treeLine:-49.497,zs:[-47.473,-52.066]}
};
// The walk and the illustrated map share the same junctions.
export const gardenPaths=[
    [[-56,-7.21],[-58.42,-8],[-61.527,-10.59],[garden.x,garden.z]],
    [[garden.gap,-60],[garden.gap,-38.27],[-74,-33.51],[-70.64,-29.84],[-67.5,-24.53],[garden.x,garden.z]],
    [garden.walk.start,[-69,-30.35],[-61,-26.54],garden.walk.end,[-53.06,-19.93],[-52.81,-15.68]],
    [garden.walk.end,[garden.x,garden.z]],
    [[-61,-26.54],[-65,-33.5],[-65,-44.957]],
    [[-52.81,-15.68],[-52.81,-39.44],[-53.61,-46.316]],
    [[garden.gap,-38.27],[-69.82,-37],[-60,-37],[-52.81,-39.44]],
    [[-70.638,-14.8],[-76.84,-12.77],[garden.gap,-38.27]],
    [[-73.194,-37.67],[-73.194,-41.48],[-69.42,-45.478]],
    [garden.walk.end,[-56.926,-32.68],[-56.926,-38.01]]
];
export const lakeRoad={x:-40,z:-74.2,slope:10.4/24,width:3.8};
export const dorms={lower:[-97,-83.5],upper:[-94,-77,-60],width:8.4,
    street:{west:-87.351,east:-61.84,front:-8.312,back:-3.237},names:['舞凤楼','毓秀楼','凌海楼']};
export const westCourts={x:-87,z:[-109.6,-123.1],w:24,d:12.5};
export const places=[
    {id:'entrance',title:'南中校门',x:0,z:18,yaw:0,pitch:.032,note:'进门左转去花园，阶前右转去跑道'},
    {id:'steps',title:'花树台阶',x:0,z:-17,yaw:0,pitch:-.031,note:'右侧小路通往弯道，直行上两段台阶'},
    {id:'plaza',title:'麒麟广场',x:1.6,z:-49.6,yaw:0,pitch:-.148,note:'沿红阶绕过旗杆，左转去桂花桥，右转下操场'},
    {id:'garden',title:'科普园',x:garden.x,z:garden.z+2.6,yaw:-.05,pitch:-.065,note:'圆场与校门同高，往前经过蓝顶亭到球台，沿右侧水边走到桂花桥下'},
    {id:'lake',title:'桂花桥',x:-31,z:-63,yaw:-Math.PI/2,pitch:.048,note:'过桥后直行下缓坡去花园，右转沿湖上宽台阶去食堂'},
    {id:'canteen',title:'学生食堂',x:-73.3,z:-104,yaw:Math.PI+.301,pitch:-.205,note:'光洁食府门前是宽台阶，左侧临湖，身后过球场去三栋公寓'},
    {id:'court',title:'篮球场',...ballCourt,yaw:0,pitch:-.078,note:'按 E 开始投篮'},
    {id:'field',title:'田径场',x:field.x,z:field.z+18.6,yaw:0,pitch:-.033,note:'在白线旁按 E 计时'},
    {id:'gym',title:'体育馆',...gymView,note:'穿过看台，沿露天篮球场右行到白柱外廊'},
    {id:'dorm',title:'宿舍区',x:-90.25,z:-61.75,yaw:Math.PI,pitch:-.13,note:'蓝棚下通往宿舍一楼食堂，往回走接树间路'},
    {id:'apartments',title:'学生公寓',x:-81.9,z:-107.6,yaw:.171,pitch:-.277,note:'左起舞凤楼、毓秀楼、凌海楼。走共用石阶去一、二号公寓，走二、三号之间的坡道去三号公寓'},
    {id:'library',title:'文渊湖',x:-56.43,z:-87.59,yaw:1.069,pitch:-.136,note:'沿文渊湖到图书馆，过门廊后沿翰墨池去三号公寓和益趣楼'},
    {id:'waterfall',title:'龙洞湾瀑布',x:-43.18,z:-164.61,yaw:-.336,pitch:-.118,note:'三号公寓后方，沿水幕右侧弯阶上亭廊，沿横路往右去益趣楼'},
    {id:'office',title:'行政楼',x:17,z:-83,yaw:.43,pitch:-.24,note:'蓝顶楼前是 A，沿球场右行到长楼交接处是 B'},
    {id:'hall',title:'报告厅',...hallView,note:'正对楼间排球场，沿中场直行，上白柱廊前的低阶。走廊右端通往体育馆方向'},
    {id:'yard',title:'教学内院',x:0,z:-129.5,yaw:0,pitch:-.218,note:'龙凤广场 · 上宽阶穿过四楼连桥下方，左右都能绕假山池，桥上不通行'}
];

export const motifs=[
    {id:'entrance',text:'绿色门檐上，七个金色大字。'},
    {id:'steps',text:'花开的时候，两段台阶尽头有三面旗。'},
    {id:'lake',text:'垂柳之间，桂花桥通往对岸。'},
    {id:'garden',text:'科普园的圆场上，顺着花树间的小路望向蓝顶亭。'},
    {id:'field',text:'穿过草坪，跑道对面是一片蓝色顶棚。'}
];

export type Location = {x:number;z:number;belowBridge?:boolean};
export function distance(a:Location,b:Location) {
    return Math.hypot(a.x-b.x,a.z-b.z);
}
export function onBridge(p:Location) {
    return !p.belowBridge && p.x>=-50 && p.x<=-30 && Math.abs(p.z+63)<3;
}
export function zone(p:Location) {
    if(p.belowBridge)return '桂花桥下 · 过河通道';
    if(onBridge(p)) return '桂花桥';
    const {x,z}=p;
    if(x<=-29 && z>-60 && z<=-4){
        if(z>-11 && x>-56)return x<-35?'花园 · 沿街小路':'花园分岔口';
        if(z<=-55 && x>=-51)return x<=-47?'桂花桥下 · 花园出口':'花园 · 沿岸小路';
        if(x>=-47)return '花园 · 沿岸小路';
        if(x<=-79)return z<-42?'宿舍一楼食堂':'宿舍区 · 蓝棚通道';
        if(z<=-55)return '花园 · 乒乓球台旁';
        if(z<=-45 && x<-68.5)return '花园 · 羽毛球网';
        if(z<=-45)return '花园 · 乒乓球台';
        if(Math.hypot(x-garden.x,z-garden.z)<garden.r+.8)return '科普园 · 圆形铺地';
        if(Math.abs(x-garden.pavilionX)<6 && Math.abs(z-garden.pavilionZ)<3.54)return '科普园 · 蓝顶亭';
        if(Math.hypot(x-garden.kiosk.x,z-garden.kiosk.z)<2.74)return '科普园 · 八角亭';
        if(x>-75 && x<-55 && Math.abs(z+33.51-(x+74)*.564)<1.84)return '科普园 · 遮阳长廊';
        return '科普园 · 花间小径';
    }
    if(p.x<-10.8 && p.x>-29 && p.z<=-4 && p.z>=-10)return '门内左路 · 去花园';
    if(p.x>10.8 && p.x<39 && p.z<=-12 && p.z>=-18)return '门内右路 · 去弯道';
    if(p.x>=39.8 && p.x<=46.2 && p.z>=stairEdges[0][3] && p.z<=stairEdges[0][1])return '操场台阶';
    if(p.x<45 && p.x>=37 && p.z<-20 && p.z>-54)return '田径场 · 校门侧弯道';
    if(p.x>105 && p.z>-54 && p.z<-11)return '田径场 · 远端弯道';
    if(p.z>-42 && Math.abs(p.x)<29)
        return p.z>2?'遵南大道 · 校门外':p.z>-3?'南白中学 · 校门':p.z>-21?'林荫大道':'花树台阶';
    if(Math.abs(p.x)<6.2 && Math.abs(p.z+56)<=1.3)return '麒麟广场 · 升旗台';
    if(Math.abs(p.x)<2.05 && Math.abs(p.z+56)<3.6)return '麒麟广场 · 旗台踏步';
    if(x>=-70 && x<=-38.78 && z<=-164.2) {
        if(z<=-190)return '龙洞湾 · 石墙长廊';
        if(z<-170.6 && x>-45.1)return '龙洞湾 · 弯石阶';
        return z>=-170.6?'龙洞湾瀑布 · 楼后横路':'龙洞湾瀑布';
    }
    if(z<-174 && x>=-38.78)return '教学楼后路';
    if(x<-24.6 && x>=-54.5 && z<-160)return '翰墨池 · 楼后横路';
    if(x<-54.5 && x>=-65.5 && z>=-136.4 && z<-130)return '三号公寓 · 楼前';
    if(z<=-132.2 && z>=-162.9) {
        if(Math.abs(x+85.5)<4.5)return z>-140.8?'一、二号公寓 · 共用楼梯':
            z<-155?'一、二号公寓 · 连廊':x<-86.6?'一号公寓 · 门前':x>-84.4?'二号公寓 · 门前':'一、二号公寓 · 平台';
        if(Math.abs(x+68.5)<4.5)return z>-146.2?'二、三号公寓之间 · 上坡':'三号公寓 · 门前';
    }
    const ax=Math.abs(x);
    if(z<=-122 && z>-146 && ax>14.2 && ax<22.85 && Math.abs(ax-(17+(z+118)/16+3.9*Math.sin((-118-z)*Math.PI/32)))<2.3)
        return x<0?'龙凤广场 · 西侧斜廊':'龙凤广场 · 东侧斜廊';
    if(z<=-138 && z>-146 && ax<=6.4)return '龙凤广场 · 宽阶';
    if(z<=-146 && z>=-149.8 && (x<0?ax>20.1 && ax<=25.5:ax>22.6 && ax<=28))return x<0?'益趣楼 · 湖边侧阶':'尔雅楼 · 球场侧阶';
    if(z<=-146 && z>=-174 && ax<9.96) {
        if(z<=-168.4 && ax<=5.6)return '两楼后阶';
        if(z<-150 && ax>=8)return x<0?'益趣楼 · 一楼内廊':'尔雅楼 · 一楼内廊';
        if(Math.abs(z+152.8)<=1.4)return '四楼连桥下';
        return Math.abs(z+161.35)<5.7?'益趣楼与尔雅楼 · 假山池':'益趣楼与尔雅楼 · 内庭';
    }
    if(Math.hypot(x-garden.mergeX,z-garden.mergeZ)<1.56)return '桂花桥坡脚 · 花园路口';
    if(z>=-65.4 && z<=-60 && x<=-50 && x>=-75)
        return x>-54?'桂花桥 · 西桥头':'桂花桥西 · 花园缓坡';
    if(x<-79 && z>=-64.87 && z<=-60)return '宿舍一楼食堂 · 楼前';
    if(x<-54.5 && z<=-60){
        if(z<-163.5)return '宿舍区 · 楼后横路';
        if(z<-130)return '上方宿舍';
        if(z<-102 && z>=-130.5 && x>=-101 && x<=-74.2)return '生活区 · 篮球场';
        if(z<-122)return '学生公寓 · 楼前';
        if(z>-71.6)return x<-74?'宿舍区 · 树间路':'桂花桥西 · 花园路口';
        if(x<=-58 && x>=-64.4 && z<=-79.4 && z>=-92.7)return '学生食堂 · 临湖台阶';
        if(x<-61 && z>-105.3)return z>-81?'食堂后路':'学生食堂 · 光洁食府';
    }
    if(x<-28 && x>-52 && Math.abs(z-lakeRoad.z-(x-lakeRoad.x)*lakeRoad.slope)<2.15)return '文渊湖 · 湖中路';
    if(x<-20.5 && x>-45.2 && z<-118 && z>=-123.7)return '图书馆 · 湖边入口';
    if(z<=-123.7 && z>=-160 && x>=-54.5 && x<(z<-149.8?-24.6:-22.9))
        return x<-44?'翰墨池 · 三号公寓侧':'翰墨池 · 益趣楼侧';
    if(x<-39 || (x<=-29 && z<=-66 && z>-90))return '文渊湖畔';
    if(p.x>=-25.94 && p.x<=-20.35 && p.z<=-85.95 && p.z>=-103)
        return p.z<-99.65?'图书馆侧 · 坡顶平台':p.z<-96.6?'图书馆侧 · 坡道转角':
            p.z<-89.15?'图书馆侧 · 玻璃顶坡道':'图书馆侧 · 柱廊入口';
    if(Math.abs(p.x)<7.5 && p.z<=-96 && p.z>=-106)
        return p.z<=-101?'玻璃主楼 · 门前平台':'玻璃主楼 · 台阶';
    if(p.z<=-145) {
        const building=teachingBlocks.find(b=>Math.abs(p.x-b.x)<=7.5);
        return building?building.name:'教学楼走廊';
    }
    const wall=hall.x-hall.w/2,toe=wall-hall.porch,along=hall.d/2-Math.abs(z-hall.z);
    if(x>=toe && x<wall && along>=0)
        return Math.min(x-toe,along)<hall.run?'报告厅 · 门前台阶':'报告厅 · 白柱门廊';
    if(x>=100 && z<=-115)return '礼堂（报告厅）';
    if(x>=54.45 && x<=56.05 && z>=-143.5 && z<-115.92)return '楼间球场 · 分场台阶';
    if(x>=47 && x<=97 && z>=-115.92 && z<-113.95)return '综合楼 · 球场侧外廊';
    if(x>=47 && x<=97 && z>=-119.94 && z<-115.92)return '楼间球场 · 综合楼前';
    if(x>=97 && x<100 && z<=-112 && z>=-119.94)return '报告厅 · 球场入口';
    if(x>=78.7 && x<toe && Math.abs(z-hall.z)<=9.6)return '楼间球场 · 排球场';
    if(x>=44 && x<78.7 && Math.abs(z-hall.z)<=9.6)return '楼间球场 · 羽毛球场';
    if(x>=25 && x<=41.5 && Math.abs(z-hall.z)<=9.6)return '楼间球场 · 乒乓球台';
    if(p.x>=100 && p.z<=-98)return '礼堂与体育馆之间';
    if(p.z<=-118 && p.z>=-125.6 && Math.abs(p.x)<=10.16)return '教学内院 · 玻璃楼后平台';
    if(p.z<=-119)return Math.abs(p.x)<=22?'教学内院 · 龙凤广场':p.x>24?'楼间球场':'教学楼走廊';
    if(Math.abs(p.x)>=14 && Math.abs(p.x)<=20 && p.z<-100)
        return p.x<0?'钟塔侧通道':'球场侧通道';
    if(p.z<=-98 && p.x>=20 && p.x<28)return '行政楼 · A 入口';
    if(p.z<=-98 && p.x>=39 && p.x<=47)return '行政楼与长楼 · B 入口';
    if(p.z<=-97 && p.x>47)return '机房、舞蹈及实践课教室';
    if(p.x>=95 && Math.abs(p.z-gym.z)<=gym.d/2)
        return p.x>=gym.columns-.5?'体育馆 · 白柱外廊':'体育馆前';
    if(p.x>=gymView.x-1 && Math.abs(p.z-gym.z)<=6)return '露天篮球场 · 体育馆前';
    if(p.z<=stairEdges[0][1] && p.z>=stand.back && stand.aisles.some(x=>Math.abs(p.x-x)<stand.width/2))
        return p.x<field.x?'看台左侧 · 通往篮球场':'看台右侧 · 通往篮球场';
    if(p.x>=39 && p.z<stand.back && p.z>=-69.2)return '看台背后 · 环路';
    if(p.x>28 && p.z>-64) return '田径场';
    if(p.x>20 && p.z<-67 && p.z>-97) return '露天篮球场';
    if(p.x>=12 && p.x<=20 && p.z<=-78)return '行政楼前';
    if(p.x<=-14 && p.x>=-20 && p.z<=-78)return '钟塔前';
    if(p.z<-93) return p.x<-20?'图书馆':p.x>20?'行政楼':'主楼前';
    return '麒麟广场';
}

export function photoHint(id:string,p:Location & {yaw:number; pitch:number}) {
    const site=places.find(s=>s.id===id)!;
    const d=distance(p,site);
    const angle=Math.atan2(Math.sin(site.yaw-p.yaw),Math.cos(site.yaw-p.yaw));
    if(id==='lake' && (p.belowBridge || (p.x<=-29 && p.x>=-50 && p.z>-60)))return '沿球台边平走到坡脚，再上坡回桂花桥桥面';
    if(d>7) return '距离机位约 '+Math.round(d)+' 米';
    if(Math.abs(angle)>.51) return angle<0?'向左转动镜头':'向右转动镜头';
    if(Math.abs(p.pitch-site.pitch)>.31) return p.pitch<site.pitch?'稍微低头':'稍微抬头';
    return '';
}

export const lapMarks=[
    {x:field.x+34.6,z:field.z},{x:field.x,z:field.z-18.6},
    {x:field.x-34.6,z:field.z},{x:field.x,z:field.z+18.6}
];
export function trackRadius(p:Location) {
    return Math.hypot(Math.max(0,Math.abs(p.x-field.x)-16),p.z-field.z);
}
export function seconds(t:number) {
    return Math.floor(t/60)+'′'+(t%60<10?'0':'')+(t%60).toFixed(1)+'″';
}
export function direction(p:Location & {yaw:number},target:Location) {
    const a=Math.atan2(target.x-p.x,p.z-target.z)-p.yaw;
    return '↑↗→↘↓↙←↖'[(Math.round(a*4/Math.PI)%8+8)%8];
}
