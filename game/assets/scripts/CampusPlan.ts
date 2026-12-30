import { Walker, flagZ, flagDeck, gatePaths, fieldSteps, mainSteps, libraryRamp, courtPlatform, bank, falls, dining, apronEdge, gardenSlope, stoneSections, academy, arcade, homes, hanmo, rockPool, libraryShore, libraryLine, eastCourt } from './WalkPhysics';
import { places, teachingBlocks, yiquX, hall, gym, stand, terraces, stairEdges, garden, gardenPaths, dorms, westCourts, lakeRoad } from './Guide';
import { gameName } from './GameInfo';

// All shapes and the player marker use the same local axes as the walkable map.
// Labels sit over the landmark rather than over the visitor's starting position.
const mapBox={left:-120,top:-198,width:268,height:228};
const gardenBox={left:-109,top:-71,width:100,height:77};
const diningBox={left:-109,top:-169,width:100,height:114};
const bridgeLabel=[-21.8,-70.8];
const coords:Record<string,number[]>={
    entrance:[0,11],steps:[0,-31],plaza:[0,-70],garden:[-54.1,-4.56],lake:[-22.7,-51],
    canteen:[-81.2,-81.07],court:[61,-83],field:[77,-32],gym:[gym.x,gym.z],
    dorm:[-90,-27.15],apartments:[-85.5,-155.8],library:[-49.1,-102.3],waterfall:[-59.9,-183.2],office:[29,-114],yard:[0,-133],hall:[hall.x,hall.z]
};
const mapPosition=(x:number,z:number,box=mapBox)=>
    'left:'+(x-box.left)*100/box.width+'%;top:'+(z-box.top)*100/box.height+'%';
const curvePoints=stoneSections.map(p=>p.x.toFixed(2)+','+p.z.toFixed(2)).join(' ');
const hanmoOutline=hanmo.map(([z,x])=>x+','+z).concat(hanmo.slice().reverse().map(([z,,x])=>x+','+z)).join(' ');
// The illustrated paths and the height sampler use the same measured
// edges. In the turned entrance frame, positive v is up on the map.
const apronLine=(n:number)=>apronEdge((dining.base-dining.terrace)*n/dining.tiers)
    .map(([u,v])=>u.toFixed(2)+','+(-v).toFixed(2)).join(' ');
const rect=(r:{west:number;east:number;front:number;back:number})=>
    '<rect x="'+r.west+'" y="'+r.front+'" width="'+(r.east-r.west)+'" height="'+(r.back-r.front)+'" rx=".52"/>';
const arcPoints=Array.from({length:17},(_,i)=>{
    const {radius,start,end}=garden.arc,a=start+(end-start)*i/16;
    return (garden.x+radius*Math.sin(a)).toFixed(2)+','+(garden.z+radius*Math.cos(a)).toFixed(2);
}).join(' ');
const trees=(spots:number[][],r:number)=>spots.map(([x,z],i)=>
    '<circle cx="'+x+'" cy="'+z+'" r="'+r+'" fill="'+(i%2?'#5b9257':'#568450')+'" stroke="#deebbf" stroke-width=".29"/>').join('');

const westMap=`<g>
<rect x="-70" y="-194.3" width="31.3" height="10.5" rx="2" fill="#b8aa92"/>
<path d="M-104 -68H-77V-63H-29M-90.25 -68V-56M-52.33 -63V-79.54H-57.32V-118M-104 -117H-56M-40 -88L${libraryLine.map(([z,x])=>(x-1.6)+','+z).join(' ')}V-120M-65 -120H-24M-52 -119V-167H-26V-123M-104 -167.4H-34Q-29 -167.5 -26 -174L-22 -177H106" fill="none" stroke="#fcf8e8" stroke-width="4.5"/>
<path d="M-64 -96L-69 -112L-70 -130M-104 -125V-165" stroke="#b1c58d" stroke-width="4"/>
<path d="M-47 ${bank.near}H-35V${bank.far}H-47ZM-31-66H-49V-82H-54.5V-115L${libraryShore.slice().reverse().map(([z,x])=>x+','+z).join(' ')}H-31ZM-69.8-185.4H-45.3V-190H-69.8Z" fill="#6eb7b1"/>
<polygon points="${hanmoOutline}" fill="#4d948b" stroke="#336861" stroke-width=".55"/>
<path d="M-35 -126H-28.6V-146H-36L-32-137L-33-130ZM-38-150H-28.6V-159H-40Z" fill="#92b273"/>
<polyline points="${hanmo.map(([z,,x])=>(x+1.66)+','+z).join(' ')}" stroke="#fffbed" fill="none" stroke-width="1.83"/>
<path d="M-37 -148H-25" stroke="#fffbed" stroke-width="2.08"/>
<path d="M-69 -192H-41" fill="none" stroke="#845d44" stroke-width="2.3"/>
<polyline points="${curvePoints}" fill="none" stroke="#928574" stroke-width="${falls.half*2+.67}"/>
<polyline points="${curvePoints}" fill="none" stroke="#fcf3dc" stroke-dasharray=".69 .86" stroke-width="${falls.half*2}"/>
<path d="M-88 -145.5H-82M-85.5 -132.2V-145.6M-68.5 -132.2V-150.2H-64" fill="none" stroke="#ccaf82" stroke-width="4.8"/>
<path d="M${homes.shared} ${homes.front}v-8.6" stroke="#fffbe4" stroke-dasharray=".73 .96" stroke-width="4.75"/>
<path d="M-70.3 -138l1.8 -2.3 1.8 2.3M-70.3 -142l1.8 -2.3 1.8 2.3" stroke="#745631" fill="none" stroke-width="1.12"/>
<path d="M-52 -79.4L-28 -69" stroke="#a06d44" stroke-width="${lakeRoad.width+.65}"/>
<path d="M-52 -79.4L-28 -69" stroke="#f0c792" stroke-width="${lakeRoad.width-.66}"/>
<path d="M-49 -63H-30" stroke="#d4a56c" stroke-width="6.7"/>
<path d="M-49 -63H-30" stroke="#f5deba" stroke-width="5.1"/>
<path d="M-79 -55H-47V-10L-56 -6H-79Z" fill="#a4bf78"/>
${trees([[-75,-19],[-75,-24],[-72,-27.46],[-72,-35.64],[-68.6,-33],[-57,-41.18],[-54.65,-28.1],[-54,-13.8],[-50,-43.4],[-69,-43.1],[-67.7,-10],[-50,-24]],1.55)}
<path d="M-32 -7H-56" stroke="#fff6dc" stroke-width="3.55"/>
${gardenPaths.map((path,i)=>'<polyline points="'+path.map(p=>p.join(',')).join(' ')+'" stroke="#fff6df" fill="none" stroke-width="'+(i<2?3.43:2.27)+'" stroke-linejoin="round" stroke-linecap="round"/>').join('')}
<g transform="translate(${garden.x} ${garden.z})" fill="#fbebcf">
 <circle r="${garden.r}" stroke="#ac7652" stroke-width=".81"/>
 <circle r="5.8" stroke="#d2aa82" stroke-width=".45"/>
 ${[0,45,90,135].map((a,i)=>'<path transform="rotate('+a+')" d="M0 -'+(i%2?4:5.46)+'L.89 0L0 '+(i%2?4:5.46)+'L-.89 0Z" fill="#a36f4c"/>').join('')}
 <circle r="1.14" fill="#347888" stroke="#f7d8a0" stroke-width=".36"/>
</g>
<polyline points="${arcPoints}" stroke="#317da6" stroke-width="2.94" fill="none"/>
<polyline points="${arcPoints}" stroke="#8fc1d4" stroke-width=".57" fill="none"/>
<path d="M${garden.walk.start.join(' ')}L${garden.walk.end.join(' ')}" stroke="#619db9" stroke-width="2.7" fill="none"/>
<path d="M${garden.walk.start.join(' ')}L${garden.walk.end.join(' ')}" stroke="#c1e1e4" stroke-width="2.6" stroke-dasharray=".34 3.66" fill="none"/>
<g transform="translate(${garden.pavilionX} ${garden.pavilionZ})">
 <rect x="-5.75" y="-3.35" width="11.5" height="6.7" fill="#286697"/>
 <path d="M-5.75 -3.35L-2.6 0H2.6L5.75 -3.35Z" fill="#5798be"/>
 <path d="M-5.75 3.35L-2.6 0H2.6L5.75 3.35" fill="#3885b1" stroke="#97bdc3" stroke-width=".35"/>
</g>
<circle cx="${garden.kiosk.x}" cy="${garden.kiosk.z}" r="2.7" fill="#2e77a5" stroke="#acd3d9" stroke-width=".55"/>
<path transform="translate(${garden.light.x} ${garden.light.z})" d="M-2.35-2.21h4.7v4.42h-4.7zM-2-2l4 4M-2 2l4-4" fill="#fff4d8" stroke="#bca981" stroke-width=".38"/>
<rect x="-75.8" y="-55" width="27.5" height="10.75" rx="1" fill="#d6bc94"/>
<path d="M-72.87-52.22v5.14" stroke="#8b4f40" stroke-width=".8"/>
${garden.tables.zs.map(z=>garden.tables.xs.map(x=>'<g transform="translate('+x+' '+z+')"><rect x="-1.47" y="-.91" width="2.94" height="1.82" fill="#197a83"/><path d="M0-1v2" stroke="#f5eee4" stroke-width=".22"/></g>').join('')).join('')}
${trees(garden.tables.xs.map(x=>[x,garden.tables.treeLine]),.85)}
<path d="M-32 -58V-62H-48.5V${garden.yellow}H${garden.mergeX}V${garden.mergeZ}" stroke="#955531" fill="none" stroke-width="1.43" stroke-dasharray="2 1"/>
<path d="M${gardenSlope.head} ${garden.mergeZ}H${gardenSlope.foot}" stroke="#d9c295" stroke-width="3.5"/>
<circle cx="${garden.mergeX}" cy="${garden.mergeZ}" r="1.62" stroke="#fffbeb" stroke-width=".53" fill="#195843"/>
<path d="M-58-64.4l-2 1.4 2 1.4M-64-64.4l-2 1.4 2 1.4M-70-64.4l-2 1.4 2 1.4" fill="none" stroke="#835725" stroke-width="1.04"/>
<path d="M-101 -70.7H-63M-101 -65.7H-94M-87 -65.7H-81M-74 -65.7H-64" stroke="#75965a" stroke-width="3.3" stroke-linecap="round" stroke-dasharray=".4 4.38"/>
<g fill="#be6f4e" stroke="#fff4d6" stroke-width=".89">
${dorms.lower.map(x=>'<rect x="'+(x-dorms.width/2)+'" y="-57" width="'+dorms.width+'" height="49" rx="1"/>').join('')}
${rect(dorms.street)}
${dorms.upper.map((x,i)=>{
    const rear=i===2?homes.thirdBack:homes.back;
    return '<rect x="'+(x-dorms.width/2)+'" y="'+rear+'" width="'+dorms.width+'" height="'+((i===2?homes.thirdFront:homes.front)-rear)+'" rx="1"/>';
}).join('')}
<rect x="-90.6" y="-162.8" width="10.2" height="4.6" fill="#9b5a43"/>
</g>
<rect x="-102" y="-102.6" width="46" height="11.4" fill="#e1d6bb" rx=".95"/>
<g transform="translate(${dining.x} ${dining.z}) rotate(${dining.angle*180/Math.PI})">
 <polygon points="${apronLine(dining.tiers)} -16.48,2.16" fill="#f6e5c6" stroke="#b08e6f" stroke-width=".34"/>
 ${Array.from({length:dining.tiers},(_,i)=>'<polyline points="'+apronLine(i)+'" stroke="#b49069" stroke-width=".25" fill="none"/>').join('')}
 <path d="M-9 -3.96H9M-9 -3.36H9M-9 -2.76H9M9 -2.16h5.6" stroke="#aa8565" fill="none" stroke-width=".32"/>
 <path d="M-17.5 9.8V.3H-10.6Q0 -3.7 10.6 .3H16.48V9.8Z" stroke="#fff6dd" stroke-width=".73" fill="#bf7050"/>
 <path d="M-10.6 .3Q0 -3.7 10.6 .3" stroke="#225e70" stroke-width="1.43" fill="none"/>
 <path d="M-10 1L-7 .45H7L10 1V7H-10Z" fill="#508ba8"/>
</g>
<g fill="#b5674a" stroke="#fffaeb" stroke-width=".78">${rect(dining.wing)}</g>
<path d="M-90 -97.5V-87.5" stroke="#3f6f8a" stroke-width="2.24"/>
<path d="M-52.35 -63V-79.54H-57.32V-119" stroke="#fff8e5" stroke-width="2.16" fill="none"/>
${trees([[-60.23,-97.41],[-64.72,-99.58],[-60.68,-100.71],[-62.8,-109],[-62.8,-115.5],[-62.8,-122.84],[-55.02,-94.3],[-55.4,-104.7],[-55.31,-112.3],[-56.56,-74.65]],1.59)}
<rect x="-92.7" y="-56.2" width="4.9" height="35" fill="#4482aa"/>
<g class="westText" fill="#214b43" font-size="4.55" font-weight="bold" text-anchor="middle" stroke="#faf4e1" stroke-width="1.2" paint-order="stroke">
<text x="-68" y="-114">球场</text>
${dorms.upper.map((x,i)=>'<text x="'+x+'" y="-142" font-size="4.8" fill="#fdf2cf" stroke="#844130">'+(i+1)+'</text>').join('')}
<text x="-42.3" y="-137.62" font-size="4.24">翰墨池</text>
${dorms.lower.map((x,i)=>'<text x="'+x+'" y="-38.7" font-size="4.54" fill="#fff4d3" stroke="#874832">'+(5-i)+'</text>').join('')}
<text x="-62.6" y="-41.91">球台</text>
<text x="-65" y="-32.57">蓝顶亭</text><text x="-42" y="-74.43">湖中路</text>
<text x="-41" y="-34.73" fill="#195963" stroke="#d6f3e4">通湖</text>
<g class="insetOnly" fill="#194f42" font-size="3.24">
 <text x="-68.54" y="-22.97">圆场</text>
 <text x="-63" y="-58.93">桥下</text>
 <text x="-64" y="-67.1">缓坡</text>
 <text x="-66.38" y="-92.8">宽台阶</text>
 <text x="-76.6" y="-99.84">石坪</text>
 <text x="-85.5" y="-133.56" font-size="2.91">共用台阶</text>
 <text x="-68.55" y="-133.56" font-size="2.91">坡道</text>
</g>
</g>
<text x="-90.25" y="-48" text-anchor="middle" font-size="4.7" font-weight="bold" fill="#fff3d8" stroke="#793a2c" paint-order="stroke" stroke-width="1.15">一楼食堂</text>
${westCourts.z.map(z=>'<g transform="translate('+westCourts.x+' '+z+')" stroke="#fcf7dc" stroke-width=".61"><rect x="-12" y="-6.25" width="24" height="12.5" fill="#459c88"/><circle r="1.7" fill="#cb7953"/><path d="M0 -6V6M-12 -2h5v4h-5M12 -2h-5v4h5" fill="none"/></g>').join('')}
</g>`;
const cartography=(box:typeof mapBox)=>`<svg viewBox="${box.left} ${box.top} ${box.width} ${box.height}" preserveAspectRatio="none" role="img" aria-label="校门在下，主楼后为教学区，左侧临湖，右侧是操场和篮球场">
<rect x="-120" y="-198" width="268" height="228" fill="#bed2a3"/>
<rect x="-108" y="-182" width="243" height="182" rx="10" fill="#e8edd9"/>
<path fill="none" stroke="#fdfbf1" stroke-width="6" d="M-29 -63H24V-66H49M-17 -130H17M43 -98V-120M-17 -97V-120M17 -97V-120M17 -100H131V-140M-23 -146H104"/>
<path fill="#f1d9ae" d="M-30-102H19V-44H10V9H-10V-44H-30Z"/>
<path d="M-10-21H10M-10-24H10M-10-37H10M-10-40H10" stroke="#b99679"/>
${westMap}
<rect x="${-academy.westHalf}" y="-174" width="${academy.westHalf+academy.half}" height="28" fill="#d6bea3"/>
<path d="M0 -138V-146M0 -168.4V-174M-20.1 -147.9h-5.4M22.6 -147.9h5.4" stroke="#b49476" stroke-width="4"/>
<path d="M0 ${academy.front}V${academy.top}M0 -168.4V-174" stroke="#fffae6" stroke-dasharray=".73 .97" stroke-width="11.3"/>
<g fill="#b96b4d" stroke="#fff5db" stroke-width="1">
<path d="M-27.51-92.84L${libraryLine.map(([z,x])=>x+','+z).join(' ')}V-122H-20V-103H-27.51Z"/>
<rect x="47" y="-118" width="50" height="12"/>

${teachingBlocks.map(({x})=>{
    const h=x===yiquX?7:6;
    return '<rect x="'+(x-h)+'" y="-174" width="'+2*h+'" height="24" rx="1"/>';
}).join('')}
</g>
<g font-size="5.2" font-weight="bold" text-anchor="middle" fill="#234d47">
${teachingBlocks.map(({x,name})=>'<text x="'+x+'" y="-179">'+name+'</text>').join('')}
</g>
<text x="-29.5" y="-112.9" text-anchor="middle" font-weight="bold" font-size="4.55" fill="#fffbea" stroke="#783c25" stroke-width="1" paint-order="stroke">图书馆</text>
<rect x="${-courtPlatform.half}" y="${courtPlatform.edge}" width="${courtPlatform.half*2}" height="${courtPlatform.wall-courtPlatform.edge}" fill="#ccc4b5" stroke="#ac7e68" stroke-width=".71"/>
<rect x="-14" y="-118" width="28" height="12" rx="1" fill="#418e85"/>
<rect x="${-mainSteps.half}" y="${mainSteps.back}" width="${2*mainSteps.half}" height="${mainSteps.near-mainSteps.back}" fill="#e1d7c4"/>
<path d="M-7 -101H7M-7 -99H7M-7 -97H7" stroke="#8d847b" stroke-width=".95"/>
${[-1,1].map(s=>'<rect x="'+(11.33*s-3.6)+'" y="-102.7" width="7.2" height="5.9" rx="1" fill="#698653"/>'+
    '<path d="M'+17*s+' -119v20" stroke="#fff9ea" stroke-width="4.1"/>').join('')}
<rect x="${libraryRamp.west}" y="${libraryRamp.back}" width="${libraryRamp.east-libraryRamp.west}" height="${libraryRamp.front-libraryRamp.back}" fill="#9bc9c8" stroke="#477e7d" stroke-width=".5"/>
<path d="M-18.4 ${(libraryRamp.start+libraryRamp.front)/2}H-22.5V-98H-25V-101.35H-21.5" fill="none" stroke="#285e61" stroke-width="1" stroke-linejoin="round"/>
<rect x="20" y="-118" width="19" height="15" rx="1" fill="#397aab"/>
<rect x="${hall.x-hall.w/2}" y="${hall.z-hall.d/2}" width="${hall.w}" height="${hall.d}" rx="1" fill="#a7cddc" stroke="#5484a1"/>
<rect x="${gym.x-gym.w/2}" y="${gym.z-gym.d/2}" width="${gym.w}" height="${gym.d}" rx="1" fill="#4f92ab"/>
<path d="M${gym.columns} ${gym.z-gym.d/2}v${gym.d}" stroke="#ba6951" stroke-width="4"/>
<path d="M${gym.columns} -96v26" stroke="white" stroke-width="2.5" stroke-dasharray="1.5 2"/>
<path d="M15 -147H99" stroke="#ac8967" stroke-width="2.6"/>
<path d="M-9 -150V-174M9 -150V-174" stroke="#c68864" stroke-width="2.05"/>
<path d="M${-academy.gallery} ${academy.bridge}h${2*academy.gallery}" stroke="#3c555a" stroke-width="${2*academy.bridgeHalf}"/>
<g transform="translate(0 ${rockPool.z})" fill="#478e80">
<rect x="${-rockPool.wing}" y="${-rockPool.half}" width="${2*rockPool.wing}" height="${2*rockPool.half}"/>
<circle r="${rockPool.radius}"/><path d="M-2 1l.6-2 1.2.6.8-1.6 1.35 3Z" fill="#ffe3b2"/>
</g>
<text x="0" y="-166.78" text-anchor="middle" font-size="4" font-weight="bold" fill="#295449" stroke="#faf4dc" stroke-width="1.13" paint-order="stroke">假山池</text>
<text x="0" y="-151.41" text-anchor="middle" font-size="4.15" font-weight="bold" fill="#365453" stroke="#faf4dc" stroke-width="1.26" paint-order="stroke">四楼连桥</text>
${[-1,1].map(s=>'<polyline fill="none" stroke="#ac8967" stroke-width="3.3" points="'+arcade(s).map(p=>p.x+','+p.z).join(' ')+'"/>').join('')}
<rect x="25" y="-139.65" width="70.2" height="19.3" rx="1" fill="#57917d"/>
<path d="M${eastCourt.foot} -140v20M${eastCourt.top} -140v20" stroke="#dbe4ca" stroke-width=".73"/>
${[28,33.4,38.8].map(a=>[-136.5,-132,-127.5,-123].map(q=>'<rect x="'+(a-1.37)+'" y="'+(q-.76)+'" width="2.74" height="1.52" fill="#67b1e3" stroke="#eff7eb" stroke-width=".25"/>').join('')).join('')}
${[-1,0,1].map(i=>'<rect x="79" y="'+(hall.z+i*hall.rowSpacing-2.82)+'" width="15.2" height="5.64" fill="#b65a4a" stroke="#fff4da" stroke-width=".38"/>').join('')}
<path d="M101.5 -143v26" stroke="#bfafa1" stroke-width="3.4"/>
<path d="M101.5 -142v24" stroke="#fff8e3" stroke-width="2.1" stroke-dasharray="1.4 2"/>
<g fill="#fffbea" font-size="5.4" text-anchor="middle" font-weight="bold">
 <text x="66.9" y="-128" font-size="4.84">楼间球场</text>
 <text x="72" y="-110" font-size="4.35">综合楼 · 专用教室</text>
 <circle cx="24" cy="-101" r="3.6" fill="#923449"/><text x="24" y="-99">A</text>
 <circle cx="43" cy="-102" r="3.6" fill="#923449"/><text x="43" y="-100">B</text>
</g>
<path d="M49 -100H99.5V-114L96 -120V-130H103" fill="none" stroke="#b15a27" stroke-width="1.22" stroke-linejoin="round"/>
<path d="M99.5 -100H131V${hall.sideDoor}H127" fill="none" stroke="#a06749" stroke-width=".96" stroke-dasharray="2 1"/>
<path d="M105 -130l-5 -2.2v4.4zM87 -100l-4 -2v4z" fill="#b15a27"/>
${[29,48,67,86].map(x=>'<g fill="#57a7a0" stroke="#faf9ea" stroke-width=".6"><rect x="'+(x-9.5)+'" y="-97" width="19" height="28"/><path d="M'+(x-9)+'-83h18"/><circle cx="'+x+'" cy="-83" r="2.5" fill="#d47a55"/></g>').join('')}
<rect x="39" y="-54" width="76" height="44" rx="22" fill="#c96c52"/>
<rect x="42" y="-51" width="70" height="38" rx="19" fill="none" stroke="#ffe6c9" stroke-width=".6"/>
<rect x="46" y="-47" width="62" height="30" rx="15" fill="#95ba68" stroke="#ffe6c9" stroke-width=".7"/>
<path stroke="#f6f9dc" d="M55-44H99V-20H55ZM77-44V-20" fill="none" stroke-width=".6"/>
<circle cx="77" cy="-32" r="4" fill="none" stroke="#f6f9dc" stroke-width=".6"/>
<path d="M43 -66L49 ${stand.walk}H104" stroke="#fff9dc" stroke-width="2.7" fill="none"/>
<rect x="${stand.left}" y="${stand.back}" width="${stand.right-stand.left}" height="${fieldSteps.bottom-stand.back}" rx="1" fill="#38789a"/>
${stand.aisles.map(x=>'<path d="M'+x+' -68V'+fieldSteps.bottom+'" stroke="#fffae7" stroke-width="'+stand.width+'"/>'+
    '<path d="M'+x+' '+fieldSteps.top+'V'+fieldSteps.bottom+'" stroke="#b79e78" stroke-width="'+stand.width+'" stroke-dasharray=".8 2.1"/>'+
    '<path d="M'+x+' -69l-2 3h4z" fill="#30564c"/>').join('')}
<path d="M45 -7H66V-6H88V-7H109V-3H45Z" fill="#af5c43"/>
<rect x="66" y="-6" width="22" height="3" fill="#d38b65"/>
<path stroke="#688f55" stroke-width="7" stroke-dasharray="1 8" stroke-linecap="round" d="M-16-46V-13M16-46V-21M16-8v1M-54-112V-75"/>
<path stroke="#688f55" stroke-width="2.5" stroke-dasharray="1 4" stroke-linecap="round" d="M51 -103H92"/>
${terraces.map(({color,sections})=>{
    const edge=sections.map(([x,z])=>[x,z]).concat(sections.slice().reverse().map(a=>[a[2],a[3]]));
    return '<polygon points="'+edge.map(p=>p.join(',')).join(' ')+'" fill="#'+color.toString(16)+'"/>';
}).join('')}
<path d="M-32 -7V-58" fill="none" stroke="#c3aa7e" stroke-width="5.4"/>
<g fill="none" stroke="#fff9dc">
  ${gatePaths.map(({side,near,far})=>{
      const path='M'+side*10+' '+(near+far)/2+'H'+side*45;
      return '<path stroke="#c3aa7e" stroke-width="'+(near-far+1.4)+'" d="'+path+'"/>'+
          '<path stroke-width="'+(near-far)+'" d="'+path+'"/>';
  }).join('')}
  <path d="M-32 -7V-58" stroke-width="4"/>
  <path d="M43 -66V${fieldSteps.bottom}" stroke-width="${stairEdges[1][0]-stairEdges[0][0]}"/>
</g>
<path stroke="#a88764" d="M40.7 -55h4.6M40.4 -58h5.2M40.1 -61h5.8M39.8 -64h6.4"/>
<circle cx="-32" cy="-7" r="2.6" fill="#bd8151"/>
<path d="M-38 -64.3H-32L${(box===diningBox?bridgeLabel:coords.lake).join(' ')}" fill="none" stroke="#516955" stroke-width=".66"/>
<circle cx="-38" cy="-64.3" r="1.05" fill="#365f55"/>
<rect x="-7.4" y="${flagZ-3.1}" width="14.8" height="6.2" rx=".5" fill="#749853"/>
<rect x="${-flagDeck.half}" y="${flagZ-flagDeck.edge}" width="${2*flagDeck.half}" height="${2*flagDeck.edge}" fill="#c6b396" stroke="#fffae7" stroke-width=".78"/>
<rect x="${-flagDeck.opening}" y="${flagZ-flagDeck.foot}" width="${2*flagDeck.opening}" height="${2*flagDeck.foot}" fill="#a85942"/>
${[-1,0,1].map(i=>'<circle cx="'+3.7*i+'" cy="'+flagZ+'" r=".882" fill="#fff4dd"/>').join('')}
<path d="M-27 0H27" stroke="#37765c" stroke-width="4"/>
<path d="M-120 20H148" stroke="#91a19a" stroke-width="13"/>
<path d="M-120 20H148" stroke="#fff" stroke-dasharray="5 4" stroke-width=".8"/>
</svg>`;

const views=[
    {title:'全校',box:mapBox,ids:[] as string[],walks:[] as string[][]},
    {title:'科普园',box:gardenBox,ids:['garden','dorm','lake'],walks:[
        ['从校门过来','进门左转，沿街平走到圆场。穿过遮阳棚，往蓝顶亭和乒乓球台走。'],
        ['从桥下过河','沿通湖走到桂花桥下，按棕色虚线绕过球台，在绿点与桥面下来的路会合。'],
        ['从桥面下来','过桥直行，沿箭头下缓坡到绿点。再沿树间路走，可到四、五号公寓的一楼食堂。']
    ]},
    {title:'食堂与公寓',box:diningBox,ids:['canteen','apartments','library','lake'],walks:[
        ['从桂花桥出发','背对麒麟广场过桥，右转沿文渊湖走，左手的弧形宽台阶通往光洁食府。继续沿水边走可到图书馆。'],
        ['走到食堂门口','上到石坪，正中是门前短阶，面向玻璃门的左侧还有一条短坡。'],
        ['去一、二、三号公寓','背对食堂穿过球场。舞凤楼和毓秀楼共用中间的石阶，去凌海楼，沿二号和三号楼之间的坡道上行。']
    ]}
];
function currentTip(p:Walker) {
    return p.z<=-160 && p.x<-23?'瀑布在三号公寓后方。面向水幕，右边弯阶通亭廊，沿横路向右绕过池岸去益趣楼。':
        p.z<-118 && p.x<-24 && p.x>=-54.5?'在图书馆门廊背对校门，沿翰墨池左岸往三号公寓走。右岸的小径通往益趣楼侧阶和楼后横路。':
        p.z<-100 && p.x<-51?'背对食堂穿过球场，走共用台阶到一、二号公寓。二、三号公寓之间的坡道通往三号公寓。':
        !p.belowBridge && p.z<=-60 && p.x<-28 && p.x>-74?'桂花桥西端右转，沿湖上宽台阶去学生食堂。过桥直行则下缓坡去科普园。':
        p.x>27 && p.z<-97?'报告厅正门朝向楼间排球场。沿实线在综合楼尽头转弯，走到白柱廊。虚线通向一楼侧门。':
        p.z<-118 && Math.abs(p.x)<29?'上宽阶，穿过四楼连桥下方。假山池两边都可以绕行，左侧是益趣楼，右侧是尔雅楼。':
        p.x<=-28||p.z>0?'进门左转平走到科普园。从桥下沿球台边平走，或过桥后直行下缓坡，两条路在绿点会合。':
        '主楼两侧通内院。去报告厅可穿过 B 旁通道，再沿楼间球场向右走到白柱门廊。';
}

// Each detail is a window onto the same plan, including the player and
// destination anchors. Only the on-screen labels shift to keep paths clear.
export function showPlan(card:HTMLElement,p:Walker,close:string,record:string,index=0) {
    const {box,ids,walks}=views[index];
    const here=p.x>=box.left && p.x<=box.left+box.width && p.z>=box.top && p.z<=box.top+box.height;
    const marker=here?'<span aria-label="当前朝向" class="marker" style="'+mapPosition(p.x,p.z,box)+
        ';transform:translate(-50%,-50%) rotate('+p.yaw+'rad)">▲</span>':'';
    const pins=places.filter(l=>!index || ids.indexOf(l.id)>=0).map(l=>{
        const [x,z]=l.id==='lake' && box===diningBox?bridgeLabel:coords[l.id];
        return '<button data-cmd="visit-'+l.id+'" style="'+mapPosition(x,z,box)+'" title="'+l.note+'">'+l.title+'</button>';
    }).join('');
    const tabs=views.map(({title},i)=>'<button data-region="'+i+'" aria-pressed="'+(i===index)+'">'+title+'</button>').join('');
    const notes=walks.map(([title,body])=>'<div><b>'+title+'</b><p>'+body+'</p></div>').join('');
    const label=here?(p.belowBridge?'红箭头在桥下':'红箭头为当前位置'):'当前位置在详图外';
    const svg=cartography(box);
    const caption=index===1?'蓝色为棚亭 · 棕色虚线走桥下':index===2?'浅色细线为台阶 · 双箭头为坡道':'四楼连桥仅作外景';
    const frame='<div class="map">'+svg+pins+marker+'</div>';
    card.innerHTML=`<div class="row between planHeading"><div><div class="eyebrow">${gameName}　/　CAMPUS</div><h2>校园漫游图</h2></div>
        <div class="planViews" role="group" aria-label="地图范围">${tabs}</div>${close}</div>
        ${index?'<div class="localPlan region'+index+'">'+frame+'<aside><small>点击白色地名直达</small>'+notes+'</aside></div>':
            '<p class="tip">点击白色地名直达。'+currentTip(p)+'</p>'+frame}
        <div class="row between"><small>校门在下 · ${label} · 数字为公寓楼号 · ${caption}</small><small>${record}</small></div>`;
    card.querySelectorAll<HTMLButtonElement>('[data-region]').forEach(el=>{
        el.onclick=()=>{
            const next=Number(el.dataset.region);
            if(next===index)return;
            showPlan(card,p,close,record,next);
            card.scrollTop=0;
            card.querySelector<HTMLButtonElement>('[aria-pressed="true"]')!.focus({preventScroll:true});
        };
    });
}
