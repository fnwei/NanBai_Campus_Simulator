// Exercise the full geometry's collision registrations without starting WebGL.
// Keep Cocos' rendering API out of the test, including generated sign textures.
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as physics from '../game/assets/scripts/WalkPhysics.ts';
import * as guide from '../game/assets/scripts/Guide.ts';
import {lakeside,terraceRoutes} from './lakeside-routes.mjs';
import {hallRoutes} from './auditorium-routes.mjs';

// Keep just the exposed ground faces on the walk from the gate to the
// garden. This catches visual shelves even if the collision map is correct.
const hallBoxes=[],hallLabels=[],yardRects=[],apronFaces=[],refectoryFaces=[];
const skyFaces=[],groundFaces=[],terraceFaces=[],courtRings=[],courtBoxes=[],poolFaces=[],stoneProfiles=[];
function facesUp([a,b,c]){
    return (b[2]-a[2])*(c[0]-a[0])>(b[0]-a[0])*(c[2]-a[2]);
}
class Batch {
    constructor(node) {
        this.hall=node.name==='报告厅 · 排球场正面与白柱廊';
        this.yard=node.name==='楼间球场 · 球网与树带';
        this.sky=node.name==='晚霞与山城';
        this.court=node.name==='生活区 · 两个全场';
        this.refectory=node.name==='光洁食府 · 沿湖弧形台阶';
        this.bridge=node.name==='教学内庭 · 四楼连桥与一楼内廊';
        this.pool=node.name==='教学内庭 · 假山池';
        this.terrace=/^(上方公寓 · 共用楼梯|龙凤广场 · 斜廊|龙洞湾 · 楼后横路)/.test(node.name);
        this.limit=physics.plazaY+(node.name.startsWith('龙洞湾')?6.4:2.2);
        this.terrain=/^(麒麟广场与校园步道|桂花桥西缓坡|校门至花园平路|花园 · 圆形铺地)/.test(node.name);
    }
    box(x,y,z,w,h,d){
        if(this.hall)hallBoxes.push({x,y,z,w,h,d});
        if(this.bridge)courtBoxes.push({x,y,z,w,h,d});
        if(this.terrain || this.terrace)this.flat(x,y+h/2,z,w,d);
    }
    flat(x,y,z,w,d,c,far=y){
        if(this.yard)yardRects.push({x,y,z,w,d,c});
        if(this.terrain || this.terrace)this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,far,z-d/2],[x-w/2,far,z-d/2]);
    }
    quad(a,b,c,d,color) {
        if(![a,b,c,d].every(p=>p && p.length===3 && p.every(Number.isFinite)))throw Error('invalid mesh vertex '+JSON.stringify([a,b,c,d]));
        if(this.hall && [a,b,c,d].every(p=>p[1]<=4.15))for(const t of [[a,b,c],[a,c,d]])if(facesUp(t))apronFaces.push(t);
        if(this.refectory)for(const t of [[a,b,c],[a,c,d]])if(facesUp(t))refectoryFaces.push(t);
        if(this.sky && c[1]>200)for(const tri of [[a,b,c],[a,c,d]])
            if(!facesUp(tri))skyFaces.push(tri);
        if(this.pool)for(const tri of [[a,b,c],[a,c,d]]){
            if(facesUp(tri))poolFaces.push(tri);
            stoneProfiles.push(tri.map(([x,y,z])=>[x,z,y]));
        }
        if(this.court && (color===0xe7652b || color===0xe5eedb))courtRings.push({color,points:[a,b,c,d]});
        if(this.terrace && [a,b,c,d].every(p=>p[1]<=this.limit))
            for(const tri of [[a,b,c],[a,c,d]])if(facesUp(tri))terraceFaces.push(tri);
        if(!this.terrain || [a,b,c,d].every(([x,,z])=>x>-29 || z<-95 || z>-3))return;
        // Match the renderer's back-face culling as seen from above.
        for(const tri of [[a,b,c],[a,c,d]])if(facesUp(tri))groundFaces.push(tri);
    }
    panel(){} lathe(){} disc(){} oval(){} flush(){}
}
const geometry={Batch,group:(_,name)=>({name,setRotationFromEuler(){}}),tint:c=>c,tau:2*Math.PI};
function surfaceAt(x,z,faces=groundFaces) {
    let top=-Infinity;
    for(const [[a,h,p],[b,k,q],[c,m,r]] of faces) {
        if(x<Math.min(a,b,c)||x>Math.max(a,b,c)||z<Math.min(p,q,r)||z>Math.max(p,q,r))continue;
        const dx=b-a,dz=q-p,ex=c-a,ez=r-p,det=dx*ez-ex*dz;
        if(Math.abs(det)<1e-10)continue;
        const u=((x-a)*ez-(z-p)*ex)/det,v=(dx*(z-p)-dz*(x-a))/det;
        if(u>=-1e-8 && v>=-1e-8 && u+v<=1+1e-8)top=Math.max(top,h+u*(k-h)+v*(m-h));
    }
    return top;
}
function model(name, deps) {
    const file=new URL('../game/assets/scripts/'+name+'.ts',import.meta.url);
    const code=stripTypeScriptTypes(readFileSync(file,'utf8'),{mode:'transform'})
        .replace(/^import .*;$/gm,'').replace('export class','class');
    const modules={...geometry,...physics,...guide,...deps};
    return Function(...Object.keys(modules),code+'\nreturn '+name)(...Object.values(modules));
}
const WestDetail=model('WestDetail',{});
const Refectory=model('Refectory',{WestDetail});
const GardenShelters=model('GardenShelters',{WestDetail});
const WestCampus=model('WestCampus',{WestDetail,Refectory,GardenShelters});
const Waterside=model('Waterside',{WestDetail});
const Terraces=model('Terraces',{WestDetail});
const Courtyard=model('Courtyard',{WestDetail});
const Auditorium=model('Auditorium',{});
const Districts=model('Districts',{WestCampus,Waterside,Terraces,Courtyard,Auditorium});
const CampusMap=model('CampusMap',{Districts});
const map=new CampusMap({}, {sign(node,text,x,y,z,w,h,ink,options){hallLabels.push({text,x,y,z,w,h,options});}});
const {places,field,trackRadius,lapMarks}=guide;

test('looking up at the fourth-floor bridge from behind the rockery never clips the sky',()=>{
    const scene=JSON.parse(readFileSync(new URL('../game/assets/scenes/CampusWalk.scene',import.meta.url),'utf8'));
    const camera=scene.find(q=>q.__type__==='cc.Camera');
    // Cover the space over the court and all azimuths up to the skyline.
    for(let i=0;i<64;i++)for(const r of [0,54,140,238,272]){
        const a=i*Math.PI/32;
        const y=surfaceAt(r*Math.cos(a),r*Math.sin(a)-30,skyFaces);
        assert.ok(y>180,'open sky at '+[i,r]);
    }
    for(const [x,y,z] of skyFaces.flat()){
        for(const [u,h,q] of [[-3.13,6.94,-167.856],[-52,11.56,-192.15],[134,1.66,-181],[-107,1.66,-181]])
            assert.ok(Math.hypot(u-x,h-y,q-z)+9.2<camera._far,'sky clipped near '+[u,q]);
    }
});

test('all destinations are clear and connected by walking from the entrance',()=>{
    // Flood fill at half-metre spacing. Mark only walls that reach the walker.
    const size=500;
    const pass=new Uint8Array(size*420);
    const index=(x,z)=>Math.round((x+108)*2)+size*Math.round((z+182)*2);
    for(let z=-181;z<=24;z+=.5)for(let x=-107;x<=134;x+=.5)
        if(z<=-4||Math.abs(x)<=30)pass[index(x,z)]=1;
    for(const wall of map.walls){
        const w=Math.abs(wall.cos)*wall.w+Math.abs(wall.sin)*wall.d;
        const d=Math.abs(wall.cos)*wall.d+Math.abs(wall.sin)*wall.w;
        const x0=wall.x-w/2-physics.radius,x1=wall.x+w/2+physics.radius;
        const z0=wall.z-d/2-physics.radius,z1=wall.z+d/2+physics.radius;
        for(let z=Math.max(-181,Math.ceil(z0*2)/2);z<=z1;z+=.5)
            for(let x=Math.ceil(x0*2)/2;x<=x1;x+=.5) {
                const y=physics.height(z,x),dx=x-wall.x,dz=z-wall.z;
                if(Math.abs(dx*wall.cos+dz*wall.sin)>wall.w/2+physics.radius ||
                    Math.abs(dz*wall.cos-dx*wall.sin)>wall.d/2+physics.radius)continue;
                if(x>=-107&&x<=134&&y+1.76>wall.low&&y<wall.high)pass[index(x,z)]=0;
            }
    }
    const queue=[index(0,physics.startZ)];
    pass[queue[0]]=2;
    for(const i of queue)for(const j of [i-1,i+1,i-size,i+size]){
        if(pass[j]===1){pass[j]=2;queue.push(j);}
    }
    for(const p of places){
        assert.ok(map.canStand(p.x,p.z),p.title+' inside obstacle');
        assert.equal(pass[index(p.x,p.z)],2,p.title+' unreachable');
    }
});
test('the upper bridge crosses the lake and the fourth postcard is now outdoors',()=>{
    const p={...places.find(p=>p.id==='lake')};
    map.move(p,-23,0);
    assert.ok(Math.abs(p.x+54)<1e-6);
    assert.ok(!map.canStand(-40,-71));
    const q=places.find(p=>p.id==='garden');
    assert.ok(map.canStand(q.x,q.z) && physics.height(q.z,q.x)===0);
    assert.equal(guide.photoHint('garden',q),'');
    assert.equal(guide.motifs[3].id,'garden');
    assert.ok(!places.some(p=>p.id==='class') && !guide.motifs.some(m=>m.id==='class'));
});
test('both bends, straights and all four timed marks stay clear',()=>{
    for(const p of lapMarks)assert.ok(Math.abs(trackRadius(p)-18.6)<1e-5);
    for(let i=0;i<=100;i++)for(const s of [-1,1]){
        const a=Math.PI*(i/100-.5);
        for(const p of [
            {x:field.x+s*(16+18.6*Math.cos(a)),z:field.z+18.6*Math.sin(a)},
            {x:field.x-16+32*i/100,z:field.z+s*18.6}
        ]){
            assert.ok(map.canStand(p.x,p.z));
            assert.equal(physics.height(p.z,p.x),0,'track must stay level with the gate path');
        }
    }
});

// Walk the prescribed segments with the actual collision registry. A flood
// fill alone can pass via the plaza even when both low entrances are sealed.
function roundTrip(points) {
    const [x,z]=points[0], p={x,z};
    assert.ok(map.canStand(x,z),'blocked start '+[x,z]);
    let y=physics.height(z,x);
    for(const [tx,tz,ty] of [...points.slice(1),...points.slice(0,-1).reverse()]) {
        const dx=tx-p.x, dz=tz-p.z, n=Math.ceil(Math.hypot(dx,dz)/.1);
        const startY=y;
        for(let i=0;i<n;i++){
            map.move(p,dx/n,dz/n);
            const h=physics.height(p.z,p.x,p.belowBridge);
            assert.ok(Math.abs(h-y)<=.036001,'height jump at '+JSON.stringify(p));
            const expected=startY+(ty-startY)*(i+1)/n;
            assert.ok(Math.abs(h-expected)<1e-6,'off profile at '+JSON.stringify(p));
            y=h;
        }
        assert.ok(Math.hypot(p.x-tx,p.z-tz)<1e-5,'blocked before '+[tx,tz]+' at '+JSON.stringify(p));
        assert.ok(Math.abs(y-ty)<1e-6,'unexpected elevation at '+[tx,tz]);
        assert.ok(map.canStand(p.x,p.z,p.belowBridge),'invalid stop '+[tx,tz]);
    }
}
const gate=[0,physics.startZ,0];
const {top:fieldTop,bottom:fieldFoot}=physics.fieldSteps;
const fieldMid=(fieldTop+fieldFoot)/2;
test('① cross the pale path straight to the near bend without climbing',()=>{
    roundTrip([gate,[0,-16,0],[29,-16,0],[45,-16,0],[48,-16,0]]);
    assert.ok(guide.trackRadius({x:48,z:-16})<22.2);
    assert.ok(!map.canStand(36,-32),'gate-side blue seats are solid');
});
test('both ends have solid terraces outside all ten lanes including the outer line',()=>{
    const {lanes,inner,outer}=guide.track;
    assert.equal(lanes,10);
    const radii=Array.from({length:lanes},(_,i)=>inner+(i+.5)*(outer-inner)/lanes);
    for(const edge of guide.stairEdges)assert.deepEqual([edge[1],edge[3]],[physics.fieldSteps.bottom,physics.fieldSteps.top]);
    for(const s of [-1,1]){
        const cx=field.x+s*16;
        const p={x:cx+s*18.6,z:field.z};
        map.move(p,s*14,0);
        assert.ok(Math.abs(p.x-cx)>22.2 && Math.abs(p.x-cx)<24);
        for(let i=0;i<=120;i++){
            const a=Math.PI*(i/120-.5);
            for(const r of [...radii,outer]){
                const x=cx+s*r*Math.cos(a),z=field.z+r*Math.sin(a);
                assert.ok(map.canStand(x,z),'obstruction on bend at '+[x,z]);
                assert.equal(physics.height(z,x),0,'bend rises into a bank');
                assert.equal(physics.height(field.z+s*r,field.x),0,'straight rises into steps');
                assert.ok(map.canStand(field.x-16+32*i/120,field.z+s*r),'obstruction beside stand');
            }
        }
    }
    for(const {sections} of guide.terraces) {
        for(const [x,z,bx,bz] of sections){
            assert.ok(!map.canStand((x+bx)/2,(z+bz)/2),'gap in seating at '+[x,z]);
        }
    }
});
test('the corner stair between the yellow and pink sections permits both edges and diagonals',()=>{
    for(const s of [-1,1])for(const t of [-1,1]){
        const x=43+1.7*s,u=43+2.4*t;
        roundTrip([[x,-45,0],[x,fieldFoot,0],[u,fieldTop,3.6],[u,-66,3.6]]);
    }
    for(const z of [-13,-16.9])roundTrip([gate,[0,z,0],[49,z,0]]);
});
test('④ reach the fork, then turn towards either the river or the street',()=>{
    const fork=[gate,[0,-7,0],[-29,-7,0],[-32,-7,0]];
    roundTrip([...fork,[-32,-39,0],[-32,-58,0]]);
    roundTrip([...fork,[-43,-7,0]]);
    for(const [x,z] of [[-37,-23],[-29,-48],[29,-48],[-32,-60]])
        assert.ok(!map.canStand(x,z),'unguarded level change at '+[x,z]);
});
test('old obstruction samples open only on the intended side, with solid beds and lamps',()=>{
    for(const [z,side] of [[-5,-1],[-17,1]]) {
        roundTrip([[0,z,0],[side*31,z,0]]);
        const p={x:0,z};
        map.move(p,-side*31,0);
        assert.ok(Math.abs(p.x+side*10.46)<1e-5);
        for(const x of [28.99,29,29.01])assert.equal(physics.height(z,side*x),0);
    }
    for(const s of [-1,1]) {
        assert.ok(!map.canStand(s*19,-30));
        assert.ok(!map.canStand(s*10.23,-31));
    }
});
test('two flights, landing and flag platform stay clear diagonally and on the return',()=>{
    for(const s of [-1,0,1])roundTrip([gate,[0,-21,0],[5*s,-26,1.8],
        [5*s,-37,1.8],[0,-42,3.6],[0,-51,3.6]]);
    assert.ok(!map.canStand(0,physics.flagZ));
});
test('② descend from the plaza to the track, ③ cross the bridge on the upper deck',()=>{
    const plaza=[gate,[0,-21,0],[0,-26,1.8],[0,-37,1.8],[0,-42,3.6],[0,-51,3.6]];
    roundTrip([...plaza,[12,-51,3.6],[12,-66,3.6],[43,-66,3.6],[43,fieldTop,3.6],
        [43,fieldMid,1.8],[43,fieldFoot,0],[43,-43,0]]);
    roundTrip([...plaza,[-12,-51,3.6],[-12,-63,3.6],[-31,-63,3.6],[-54,-63,3.6]]);
});

const upper=(x,z)=>[x,z,physics.plazaY];
test('each grandstand flight links the straight to the upper walk, courts and west porch',()=>{
    const {stand,gym,gymView}=guide;
    for(const [i,x] of stand.aisles.entries()){
        const approach=i===0?[gate,[0,-16,0],[48,-16,0]]:
            [gate,[0,-21,0],[0,-26,1.8],[0,-37,1.8],upper(0,-42),upper(0,-51),upper(12,-51),
                upper(12,-66),upper(43,-66),upper(43,fieldTop),[43,fieldFoot,0],[43,-43,0],[48,-43,0]];
        roundTrip([...approach,[48,-50.6,0],[x,-50.6,0],[x,fieldFoot,0],[x,fieldMid,1.8],
            upper(x,fieldTop),upper(x,stand.walk),upper(x,-76),upper(gymView.x,-76),
            upper(gymView.x,gymView.z),upper(gym.columns-1,gym.z)]);
        for(const u of [x-1.5,x+1.5])roundTrip([[u,fieldFoot,0],upper(u,fieldTop),upper(u,-76)]);
        roundTrip([[x-1.5,fieldFoot,0],upper(x+1.5,fieldTop),upper(x+1.5,stand.walk)]);
        assert.match(guide.zone({x,z:-58}),i?/右侧/:/左侧/);
        assert.ok(map.clearance({x,z:-65},physics.plazaY+1.65,0,1,0,8)>1.8);
    }
    roundTrip([upper(43,stand.walk),upper(102,stand.walk)]);
    for(const x of [58,77,96]){
        const p={x,z:-50.6};map.move(p,0,-26);
        assert.ok(p.z>-55,'walked through seating at '+x);
        assert.ok(!map.canStand(x,-65),'unconfirmed opening at '+x);
    }
});
test('gym pin faces the columns across the court, with an open gallery and closed doors',()=>{
    const pin=places.find(p=>p.id==='gym');
    assert.equal(pin.yaw,Math.PI/2);
    assert.equal(pin.z,guide.gym.z);
    assert.ok(pin.x<guide.gym.columns);
    assert.match(guide.zone(pin),/体育馆前/);
    assert.ok(map.clearance(pin,physics.plazaY+1.66,1,0,0,14)>12);
    roundTrip([upper(48,-83),upper(pin.x,pin.z),upper(99,-83),upper(102,-83),
        upper(102,-95),upper(102,-100)]);
    assert.ok(!map.canStand(guide.gym.columns,-81.21));
    assert.ok(!map.canStand(103,-82));
    assert.ok(!map.canStand(116,-71));
    assert.match(guide.zone({x:102,z:-82}),/白柱/);
});
test('both red stairways reach the flag deck, with a clear view past the three poles',()=>{
    const {flagZ:z,flagDeck:f,plazaY}=physics;
    const deck=(x,q)=>[x,q,plazaY+f.rise];
    for(const s of [-1,1]){
        roundTrip([upper(s,-51),upper(s,z+f.foot),deck(s,z+f.edge),deck(s,z-f.edge),
            upper(s,z-f.foot),upper(s,-60),upper(s,-76)]);
        const p={x:s*4.9,z};
        map.move(p,s*5,0);
        assert.ok(Math.abs(p.x)<f.half);
        for(const dir of [-1,1]){
            assert.ok(!map.canStand(3*s,z+dir*f.edge));
            assert.ok(!map.canStand(f.opening*s,z+dir*(f.edge+.6)));
            assert.ok(!map.canStand(s*3.7,z));
            assert.ok(Math.abs(physics.height(z+dir*(f.edge+f.foot)/2,s)-plazaY-f.rise/2)<1e-6);
        }
    }
    roundTrip([upper(-17,-60),upper(17,-60)]);
});
const square=upper(0,-76);
test('cross the courtyard through both ground-level passages, in both directions',()=>{
    const {half,run,rise,edge}=physics.courtPlatform;
    const stage=(x,z)=>[x,z,physics.plazaY+rise];
    // Same route through z=-121. Ascend one side, go out to the yard,
    // return across the platform and descend the opposite side.
    roundTrip([square,upper(-17,-76),upper(-17,-121),upper(-half,-121),stage(run-half,-121),
        stage(0,-121),stage(0,edge+run),upper(0,edge),upper(0,-134),upper(0,edge),
        stage(0,edge+run),stage(0,-121),stage(half-run,-121),upper(half,-121),
        upper(17,-121),upper(17,-76),square]);
    for(const side of [-1,1]){
        for(const x of [16,17,18])roundTrip([upper(side*x,-76),upper(side*x,-121)]);
        const p={x:side*17,z:-112};
        assert.ok(map.clearance(p,physics.plazaY+1.65,0,1,0,12)>2);
        assert.equal(map.clearance(p,physics.plazaY+1.65,0,0,1,6),6);
    }
    assert.ok(!map.canStand(0,-112),'centre of the glass building stays closed');
});
test('rear platform meets the two side stairs, with a level crossing around it',()=>{
    const {wall,edge,run,half,rise}=physics.courtPlatform;
    const top=physics.plazaY+rise;
    for(const s of [-1,1]){
        roundTrip([upper(s*half,edge),[s*(half-run),edge+run,top],[s*7,edge+2,top]]);
        assert.ok(!map.canStand(s*7.46,wall-1.23),'planter');
        assert.ok(!map.canStand(s*3.18,wall-1.596),'bay support');
        assert.ok(map.canStand(s*6.52,wall-1.23));
        assert.equal(physics.height(edge+run/2,s*3.1),physics.plazaY+rise/2);
    }
    roundTrip([upper(-17,-121),upper(-15.2,-121),upper(-15.2,-129),upper(15.2,-129),
        upper(15.2,-121),upper(17,-121)]);
    assert.ok(map.clearance({x:1.5,z:wall-1},top+1.66,0,1,0,8)>1.3);
});
test('both curved upper galleries meet the same-side blocks above a clear walkway',()=>{
    for(const side of [-1,1]){
        const line=physics.arcade(side);
        assert.equal(line[0].x,side*17);
        assert.equal(line.at(-1).x,side*15);
        assert.ok(side*line[8].x>19);
        const floor=line.slice(0,-1);
        roundTrip([upper(side*17,-76),...floor.map(p=>[p.x,p.z,physics.plazaY+.07*Math.min(24,Math.max(0,-122-p.z))]),
            [side*15,-148,physics.plazaY+1.68]]);
        for(const p of floor){
            const clearance=map.clearance(p,physics.height(p.z,p.x)+1.65,0,1,0,12);
            assert.ok(clearance>2 && clearance<3,'missing or low deck at '+JSON.stringify(p));
        }
    }
});
test('six rear blocks have reachable fronts, a clear cross street and closed ground floors',()=>{
    assert.deepEqual(guide.teachingBlocks.map(b=>b.name),['益趣楼','尔雅楼','善行楼','实验楼','思敏楼','悟真楼']);
    assert.equal(guide.zone({x:-15,z:-148}),'益趣楼');
    assert.equal(guide.zone({x:15,z:-148}),'尔雅楼');
    const centers=[-17,16,36,57,78,99];
    const high=x=>[x,-147.5,physics.plazaY+1.68];
    roundTrip([upper(-28,-147.5),upper(-25.5,-147.5),high(-20.1),high(-17),high(16),high(22.6),upper(28,-147.5),...centers.slice(2).map(x=>upper(x,-147.5))]);
    roundTrip([upper(-20,-177),upper(115,-177)]);
    for(const x of centers){
        assert.ok(!map.canStand(x,-168),'missing rear block at '+x);
        assert.ok(map.canStand(x,-148));
    }
    const p={x:guide.yiquX,z:-148};
    map.move(p,0,-8);
    assert.ok(p.z>=-149.4 && p.z<-148.6,'stop outside the glazed doors');
    for(let x=-23;x<=-11;x+=.5)for(let z=-150;z>=-162;z--)
        assert.ok(!map.canStand(x,z),'former room must be solid');
    assert.ok(!('seats' in map.districts));
    assert.ok(!hallLabels.some(({text})=>/高一|班级/.test(text)));
});
test('A and B are distinct from the right passage, B still passes under the link',()=>{
    roundTrip([square,upper(17,-76),upper(17,-100),upper(23.6,-100),upper(23.6,-102),
        upper(23.6,-100),upper(43,-100),upper(43,-112),upper(46,-112)]);
    roundTrip([upper(43,-100),upper(43,-121)]);
    assert.ok(!map.canStand(23.6,-103)&&!map.canStand(47,-112));
    assert.match(guide.zone({x:23.6,z:-102}),/A 入口/);
    assert.match(guide.zone({x:46,z:-112}),/B 入口/);
});
test('walk past the courts and turn into the separate alley with the auditorium on the left',()=>{
    roundTrip([square,upper(17,-76),upper(17,-100),upper(43,-100),upper(98,-100),
        upper(131,-100),upper(131,-124),upper(127.25,-124)]);
    assert.ok(!map.canStand(126,-124),'walked through auditorium doors');
    assert.ok(map.canStand(114,-102),'no gap between hall and gym');
    assert.ok(!map.canStand(114,-91),'missing gym');
    assert.equal(guide.zone({x:127.25,z:-124}),'礼堂（报告厅）');
    assert.equal(places.length,16);
});
for(const [name,route] of Object.entries(hallRoutes)){
    test('east courts and auditorium, there and back: '+name,()=>roundTrip(route));
}
test('the main door and its lettering face the three volleyball courts, not the gym',()=>{
    const {hall:h,hallView:v}=guide,p=physics.hallPorch;
    assert.deepEqual([p.wall,p.centre,p.half,p.wall-p.foot,p.run],[h.x-h.w/2,h.z,h.d/2,h.porch,h.run]);
    const label=hallLabels.filter(l=>l.text==='报告厅');
    assert.equal(label.length,1);
    const [door]=label;
    assert.equal(door.options.yaw,-90);
    assert.equal(door.z,h.z);
    assert.ok(door.x<p.wall && door.x>p.foot+p.run);
    assert.ok(hallLabels.some(l=>l.text==='报告厅侧门' && l.z===h.sideDoor && l.options.yaw===90));
    const pin=places.find(p=>p.id==='hall');
    assert.deepEqual([pin.x,pin.z,pin.yaw,pin.pitch],[v.x,v.z,Math.PI/2,v.pitch]);
    assert.ok(v.x<p.foot && v.z===door.z);
    assert.match(guide.zone({x:102.2,z:door.z}),/报告厅.*门廊/);
    assert.match(guide.zone({x:99.5,z:door.z}),/报告厅.*台阶/);
    assert.match(guide.zone({x:86,z:door.z}),/排球/);
    assert.match(guide.zone({x:61,z:door.z}),/羽毛球/);
    assert.match(guide.zone({x:55,z:door.z}),/分场台阶/);
    assert.match(guide.zone({x:31,z:door.z}),/乒乓球/);
    assert.match(guide.zone({x:83.7,z:-115.36}),/综合楼/);
    const volley=yardRects.filter(r=>r.w===15.2 && r.d===5.691);
    assert.equal(volley.length,3);
    for(const r of volley){
        assert.ok(r.x>pin.x && r.x+r.w/2<p.foot);
        assert.ok(Math.abs(r.z-h.z)+r.d/2<h.d/2);
    }
    assert.equal(yardRects.filter(r=>r.w===10.943 && r.d===5.631).length,9);
    for(const z of [pin.z-.56,pin.z,pin.z+.56]){
        const point={x:pin.x,z};
        for(const eye of [1.66,1.86]){
            assert.ok(map.clearance(point,physics.height(z,point.x)+eye,1,0,0,32)>p.wall-v.x-1.1,'column or net hides front door');
            assert.equal(map.clearance(point,physics.height(z,point.x)+eye,-1,0,0,6.4),6.4);
        }
        map.move(point,33,0);
        assert.ok(point.x>103 && point.x<103.3,'walked into hall or stopped below landing');
        assert.equal(physics.height(point.z,point.x),physics.plazaY+physics.eastCourt.rise+p.rise);
    }
});
test('porch nosings and both playing levels follow the collision height',()=>{
    // Check the high and low entry stairs, their end returns and the
    // three fronts of the hall landing independently of the model data.
    const lines=[
        [99,-130,100.44,-130,4.12,4.57],[102,-143.5,102,-142.06,4.12,4.57],
        [102,-116.5,102,-117.94,4.12,4.57],[47,-114.87,49.68,-114.87,3.6,4.54],
        [97,-114.87,95.68,-114.87,4.12,4.54],[52.2,-118.6,52.2,-115.92,3.6,4.54],
        [83.7,-117.24,83.7,-115.92,4.12,4.54],
        ...[-142.6,-136.15,-130,-123.85,-119.4].map(z=>[54.45,z,56.05,z,3.6,4.12])
    ];
    for(const [a,q,end,back,base,high] of lines)for(let i=0;i<=60;i++){
        const x=a+(end-a)*i/60,z=q+(back-q)*i/60,y=physics.height(z,x);
        assert.ok(Math.abs(y-base-(high-base)*i/60)<1e-6,'wrong slope at '+[x,z]);
        const tops=hallBoxes.filter(b=>Math.abs(b.x-x)<b.w/2+.001 && Math.abs(b.z-z)<b.d/2+.001 &&
            b.y+b.h/2<=high+.02).map(b=>b.y+b.h/2);
        assert.ok(Math.abs(Math.max(base,...tops)-y)<.099,'misaligned tread at '+[x,z]);
    }
    for(const [x,z] of [[102.22,-130],[102.22,-140],[83.7,-114.87]]){
        const c=map.clearance({x,z},physics.height(z,x)+1.66,0,1,0,10);
        assert.ok(c>1 && c<2.4,'missing or low canopy at '+[x,z]);
    }
    for(const [x,z] of [[100.97,-128.33],[100.97,-131.67],[86.6,-136.15],[86.6,-123.85],[48.88,-136.15],
        [65.1,-118.5],[100.98,-122.34],[62,-141.92],[83.7,-113.95],[116,-130]])
        assert.ok(!map.canStand(x,z),'missing solid at '+[x,z]);
});
test('no floating markings and no visual drop at the three sloping returns',()=>{
    const courts=yardRects.filter(r=>r.w===15.2 || r.w===10.943);
    assert.equal(courts.length,12);
    for(const {x,y,z,w,d} of courts)for(const u of [-.5,0,.5])for(const v of [-.5,0,.5]){
        const diff=y-physics.height(z+v*d,x+u*w);
        assert.ok(diff>.015 && diff<.032,'court straddles flight '+[x,z,u,v,diff]);
    }
    const tables=yardRects.filter(r=>r.w===2.728 && r.d===1.519);
    assert.equal(tables.length,12);
    for(const {x,y,z} of tables){
        assert.ok(Math.abs(y-physics.height(z,x)-.812)<.001);
        assert.equal(map.canStand(x,z),false);
    }
    for(const [a,q,w,d] of [[54.45,-145.5,52.15,2],[104,-143.5,2.6,29.55],[97.3,-113.95,9.3,2.6]]){
        for(let i=0;i<40;i++)for(let j=0;j<32;j++){
            const x=a+(i+.5)*w/40,z=q+(j+.5)*d/32;
            if(!map.canStand(x,z))continue;
            const top=surfaceAt(x,z,apronFaces);
            assert.ok(Math.abs(top-physics.height(z,x))<.025,'uncovered apron '+[x,z,top]);
        }
    }
});
test('the wing lawn stays level except for the two entrances',()=>{
    for(const [a,toe,Y] of [[52.2,-118.6,3.6],[83.7,-117.24,4.12]]){
        for(const dx of [-1.71,0,1.71])roundTrip([
            [a+dx,-120.255,Y],[a+dx,toe,Y],[a+dx,-115.92,4.54],[a+dx,-114.77,4.54]
        ]);
        for(const dx of [-3.32,3.32]) {
            const point={x:a+dx,z:-117.25};
            map.move(point,0,2.92);
            assert.ok(point.z<-115.92 && point.z>toe,'parapet open at '+point.x);
            assert.ok(Math.abs(physics.height(point.z,point.x)-3.6-physics.courtRise(point.x,point.z))<1e-6);
        }
    }
    for(const x of [57,69,74,78,90,94])for(let i=0;i<12;i++){
        const z=-117.24+i*.088,Y=4.12;
        assert.equal(physics.height(z,x),Y);
        assert.ok(map.canStand(x,z));
        assert.ok(!hallBoxes.some(b=>b.y-b.h/2<Y+.4 && b.y+b.h/2>Y+.06 &&
            Math.abs(x-b.x)<b.w/2 && Math.abs(z-b.z)<b.d/2),'stair in lawn '+[x,z]);
    }
});
test('right hand door stays clear of the bins and the canopy links still clear both exits',()=>{
    const p=physics.hallPorch;
    for(const z of [p.centre,p.centre+10.625]){
        const q={x:p.foot+2.9,z};
        map.move(q,4,0);
        assert.ok(q.x>103.12 && q.x<103.25,'closed doors must stop a player at the reveal');
        assert.equal(guide.zone(q),'报告厅 · 白柱门廊');
        assert.equal(physics.height(q.z,q.x),physics.plazaY+physics.eastCourt.rise+p.rise);
    }
    for(const z of [-144.52,-115.24]){
        assert.ok(map.canStand(102.22,z));
        const ceiling=map.clearance({x:102.22,z},physics.height(z,102.22)+1.66,0,1,0,12);
        assert.ok(ceiling>2.3 && ceiling<3.28,'no gallery above exit '+z);
    }
    for(const z of [-143.22,-116.81])assert.match(guide.zone({x:102.22,z}),/门前台阶/);
});
test('both camera positions can see the front plaque from the courts',()=>{
    const v=guide.hallView,sign=hallLabels.find(t=>t.text==='报告厅');
    assert.match(guide.zone(v),/排球场/);
    for(const p of [v,{x:73.33,z:-134.969,yaw:1.695,pitch:-.0225}]){
        for(const length of [0,6.4]){
            const c={x:p.x-length*Math.sin(p.yaw)*Math.cos(p.pitch),z:p.z+length*Math.cos(p.yaw)*Math.cos(p.pitch)};
            const y=physics.height(p.z,p.x)+1.66+length*Math.sin(p.pitch);
            assert.ok(map.canStand(p.x,p.z));
            for(const dz of [-.893,0,.893]){
                const dx=sign.x-c.x,dy=sign.y-y,d=sign.z+dz-c.z,r=Math.hypot(dx,dy,d);
                assert.ok(map.clearance(c,y,dx/r,dy/r,d/r,r)>r-.5,'blocked sightline '+JSON.stringify({p,length,dz}));
            }
        }
    }
});
test('adjacent walkable points at both galleries and the court returns have no exposed drops',()=>{
    // Sample the full edges, including diagonals around a pier. A route on
    // the centre line cannot catch a drop on the lawn next to the stairs.
    const step=.082;
    for(const [a,q,w,d] of [[45,-119.31,53.56,6.219],[98,-146.47,9.24,37.51],
        [53,-145.88,55,3.76],[53,-140,5,20]]){
        for(let i=0;i<w;i+=step)for(let j=0;j<d;j+=step){
            const x=a+i,z=q+j;
            if(!map.canStand(x,z))continue;
            const y=physics.height(z,x);
            for(const [u,v] of [[x+step,z],[x,z+step],[x+step,z+step],[x-step,z+step]]){
                const diff=Math.abs(physics.height(v,u)-y);
                if(diff>.36*Math.hypot(u-x,v-z)+1e-6)
                    assert.ok(!map.canStand(u,v),'open ledge between '+[x,z,u,v]);
            }
        }
    }
});
test('the office sign and the covered turn at Wuzhen are visible from the court side',()=>{
    const title=hallLabels.filter(l=>l.options?.back && l.z<-119 && l.z>-120 && l.x>20 && l.x<39);
    assert.equal(title.sort((a,b)=>b.x-a.x).map(l=>l.text).join(''),'办公楼');
    assert.ok(map.canStand(99,-147.5) && !map.canStand(99,-145.9));
    const up=map.clearance({x:99,z:-147.5},physics.plazaY+1.66,0,1,0,9);
    assert.ok(up>1.7 && up<2.4);
    assert.ok(!map.canStand(90.15,-140.25) && !map.canStand(94.32,-145.85));
});
test('old saves on added obstacles move to nearby ground only once, without losing progress',()=>{
    const storage=new Map();
    const Journal=model('Journal',{localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
    for(const [x,z,valid] of [[73.33,-134.969,true],[100.97,-131.67,false],[100.3,-130,true],
        [86.6,-123.85,false],[111,-141,false],[88.17,-117.28,false],[127.25,-124,true],
        [98.94,-145.97,false],[94.32,-145.85,false],[52.2,-117.28,true],
        [54.45,-116.6,false],[55.28,-130,true],[44.74,-140.25,false]]){
        const key='nanbai.walk.v1',p=new physics.Walker();
        storage.set(key,JSON.stringify({x,z,yaw:1.69,pitch:-.02,zoom:6.4,courtyard:true,terraces:true,
            classroomX:guide.yiquX,best:78,stamps:['class'],baskets:5,tries:7,firstPerson:true}));
        const j=new Journal();
        assert.ok(j.restore(map,p));
        const d=Math.hypot(p.x-x,p.z-z);
        assert.ok(valid?d===0:d>0 && d<6,'bad relocation '+[x,z,p.x,p.z]);
        assert.ok(map.canStand(p.x,p.z));
        assert.deepEqual([j.best,j.stamps.has('garden'),j.baskets,j.tries,j.firstPerson],[78,true,5,7,true]);
        j.save(p);
        assert.equal(JSON.parse(storage.get(key)).auditorium,true);
        const q=new physics.Walker();
        new Journal().restore(map,q);
        assert.deepEqual([q.x,q.z,q.yaw,q.pitch],[p.x,p.z,1.69,-.02]);
    }
});
test('legacy classroom and gym saves follow their pins, blocked positions retain progress',()=>{
    const store=new Map();
    const Journal=model('Journal',{localStorage:{
        getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)
    }});
    const key='nanbai.walk.v1';
    for(const [x,z,expectedX,expectedZ] of [
        [0,-148,guide.yiquX,-148], [0,-153,guide.yiquX,-148],
        [17,-110,17,-110], [114,-124,0,physics.startZ],
        [116,-71,guide.gymView.x,guide.gymView.z], [99,-82,99,-82]
    ]){
        store.set(key,JSON.stringify({x,z,yaw:0,pitch:0,zoom:6,best:98,baskets:2,stamps:['steps']}));
        const journal=new Journal(),p=new physics.Walker();
        journal.restore(map,p);
        assert.deepEqual([p.x,p.z],[expectedX,expectedZ]);
        if(x===116)assert.deepEqual([p.yaw,p.pitch],[guide.gymView.yaw,guide.gymView.pitch]);
        assert.ok(map.canStand(p.x,p.z));
        assert.equal(journal.best,98);
        assert.equal(journal.baskets,2);
        assert.ok(journal.stamps.has('steps'));
    }
    // A current save on the former room site must remain on the open path.
    const p=new physics.Walker();
    p.x=0;p.z=-153;
    new Journal().save(p);
    const next=new physics.Walker();
    new Journal().restore(map,next);
    assert.deepEqual([next.x,next.z],[0,-153]);
});
test('main entrance stairs reach a level landing without opening a shortcut to the yard',()=>{
    const {near,top,rise,half}=physics.mainSteps;
    const landing=(x,z)=>[x,z,physics.plazaY+rise];
    for(const s of [-1,0,1]) {
        roundTrip([square,upper(s*5,near),landing(s*2,top),landing(s*2,-104.5)]);
        assert.equal(physics.height((near+top)/2,s*3),physics.plazaY+rise/2);
    }
    for(const s of [-1,1]){
        const p={x:0,z:-99};
        map.move(p,s*12,0);
        assert.ok(Math.abs(p.x)<half && Math.abs(p.x)>half-1);
        assert.equal(physics.height(-99,s*9),physics.plazaY);
    }
    assert.ok(!map.canStand(0,-105.5));
    assert.match(guide.zone({x:0,z:-104}),/门前平台/);
});
test('library ramp enters from the east, rises northward and doubles back to the right',()=>{
    const r=physics.libraryRamp,h=physics.plazaY+r.rise;
    const entry=(r.front+r.start)/2;
    roundTrip([square,upper(-17,-76),upper(-17,entry),upper(-22.5,entry),upper(-22.5,r.start),
        [-22.5,r.end,h],[-22.5,-98,h],[-25.1,-98,h],[-25.1,-101.35,h],
        [r.turn,-101.35,h],[r.level,-101.35,h+r.finalRise],[-21.6,-101.35,h+r.finalRise]]);
    const p={x:-22.5,z:-98};
    map.move(p,0,-4);
    assert.ok(p.z>r.split && p.z< -99,'cannot skip the turn through the centre rail');
    for(const x of [-25.1,-22.5])for(const z of [entry,-91,-98,-101.35]){
        const clearance=map.clearance({x,z},physics.height(z,x)+1.66,0,1,0,8);
        assert.ok(clearance>1.3 && clearance<4,'canopy clearance '+[x,z]);
    }
    roundTrip([upper(-27,-76),upper(-27,-89),upper(-33,-89)]);
});
test('the lakeside window bands and planting leave the library paths open',()=>{
    roundTrip(lakeside.libraryE);
    assert.ok(map.canStand(-38.9,-93.1));
    assert.ok(!map.canStand(-33,-92.1));
    assert.ok(!map.canStand(-41.68,-95));
    assert.match(guide.zone({x:-40,z:-96}),/文渊湖/);
    assert.match(guide.zone({x:3,z:-121}),/玻璃楼后平台/);
});
test('the low wing bends towards the lake and leaves a continuous quay between glass and rail',()=>{
    assert.ok(physics.libraryEnd<-44 && physics.librarySection(-95,1)>-39);
    for(let z=-94;z>=-115;z-=.17){
        const wall=physics.librarySection(z,1),edge=physics.librarySection(z,2);
        assert.ok(wall-edge>=2.99);
        for(const x of [wall-.81,wall-1.6,edge+.81,-57.32])assert.ok(map.canStand(x,z),'quay '+[x,z]);
        for(const x of [edge-.35,edge,(edge-54.5)/2,wall,wall+1.24,-37])assert.ok(!map.canStand(x,z),'water/wall '+[x,z]);
    }
    assert.match(guide.zone({x:-43.61,z:-119.4}),/图书馆/);
    roundTrip([upper(-46.41,-119.4),upper(-39.38,-119.4),upper(-32.88,-119.4)]);
});
test('the library entrance opens laterally, without a shortcut past its brick end',()=>{
    const r=physics.libraryRamp;
    // The former entrance is now open square. The foot of the ramp stays level.
    roundTrip([upper(-28,-83.5),upper(-17,-83.5)]);
    for(const z of [r.front-1,r.start+1])roundTrip([upper(-17,z),upper(-23.5,z)]);
    const p={x:-23.5,z:-83.5};
    map.move(p,0,-9);
    assert.ok(p.z>r.front && p.z<r.front+1);
    for(const [z,label] of [[-83.5,/麒麟广场/],[-87.55,/柱廊入口/],[-91,/玻璃顶坡道/],
        [-98,/坡道转角/],[-101.35,/坡顶平台/]]){
        assert.match(guide.zone({x:-22.5,z}),label);
    }
    assert.ok(map.canStand(-23.5,-87.55));
    assert.ok(!map.canStand(-23.5,r.split));
});
test('the replanted beds frame the stairs without obstructing either path',()=>{
    for(const s of [-1,1]){
        assert.ok(!map.canStand(s*12,-101));
        assert.ok(!map.canStand(s*8.5,-97.5));
        roundTrip([upper(0,-95.5),upper(s*17,-95.5),upper(s*17,-121)]);
        assert.match(guide.zone({x:s*17,z:-107}),s<0?/钟塔侧/:/球场侧/);
    }
    // The library occupies x=-28 from z=-92.84 onwards. Use the gap
    // between its eastern wall and the west face of the ramp.
    assert.ok(!map.canStand(-28,-101));
    roundTrip([upper(-28,-86),upper(-27,-89),upper(-27,-101)]);
});
test('a walker cannot step sideways off the new landings onto level paving',()=>{
    const r=physics.libraryRamp,m=physics.mainSteps;
    const probe=(x,z,dx,dz)=>{
        if(map.canStand(x,z)&&map.canStand(x+dx,z+dz))
            assert.ok(Math.abs(physics.height(z,x)-physics.height(z+dz,x+dx))<.09,'ledge at '+[x,z]);
    };
    for(let z=-106.5;z< -81;z+=.1)
        for(const x of [r.west,r.east,-m.half,m.half])probe(x-.1,z,.2,0);
    for(let x=-27;x<=8;x+=.1)
        for(const z of [r.split,r.back,m.back])probe(x,z-.1,0,.2);
});

// Gate-to-destination routes. A point on top of the bridge and the point
// directly beneath it have identical X,Z, but completely different exits.
for(const [title,ids] of [
    ['④ level street, compass paving and both paths around the blue roofs',['circle','park','twin','gardenWest']],
    ['④ lower crossing and ③ bridge descent meet on level ground by the tables',['under','bridge']],
    ['③ across the slope diagonally and back to the gate through the circle',['diagonalSlope','gardenReturn']],
    ['the tree-lined gap leads to both ground-floor dining entrances',['lowerLeft','lowerRight']],
    ['the diagonal path is independent of both bridge levels',['mid','lake']],
    ['both banks reach the same library doorway',['libraryE','libraryW']],
    ['both banks connect to the road, the stone stairs and the upper gallery',['stair','fromEast','front']],
    ['the F01 forecourt reaches the glass doors by stairs and a lateral ramp',['door','ramp']],
    ['Guihua Bridge reaches both food entrances over the broad lakeside steps',['bridgeDoor','bridgeRamp']],
    ['two full courts and the open space before the three upper dorms',['courts','upper']],
    ['the outer lane remains clear to the rear of the classrooms',['forest']]
])test(title,()=>{
    for(const id of ids)roundTrip(lakeside[id]);
});

test('the F01 terrace wraps around to the bridge without a rail across the steps',()=>{
    const {dining:d,diningPoint:P,plazaY:Y}=physics;
    const inner=d.terrace-d.turnV,outer=d.base-d.turnV;
    assert.equal(d.tiers,5);
    // Traverse all 16 fan sectors and both tangents, entering from level ground.
    for(let i=0;i<=32;i++){
        const a=i*Math.PI/64;
        const section=r=>P(d.turnU+r*Math.sin(a),d.turnV+r*Math.cos(a));
        const p=(r,y)=>{const {x,z}=section(r);return [x,z,y];};
        roundTrip([p(outer+.15,Y),p(outer,Y),p(inner,Y+d.rise),p(inner-.25,Y+d.rise)]);
    }
    for(let u=-8;u<=11;u+=.5){
        const path=[d.base,d.terrace].map((v,i)=>{
            const {x,z}=P(u,v+Math.min(0,u)*d.skew);
            return [x,z,Y+i*d.rise];
        });
        roundTrip(path);
    }
});
test('all five curved treads, the plaza and the lake return have real upward-facing tops',()=>{
    const {dining:d,diningPoint:P,plazaY:Y}=physics;
    const sample=(u,v,expected)=>{
        const {x,z}=P(u,v);
        const y=surfaceAt(x,z,refectoryFaces);
        assert.ok(Number.isFinite(y) && Math.abs(y-expected)<.031,'missing surface at '+[u,v,y,expected]);
        assert.ok(Math.abs(y-physics.height(z,x))<.031,'grade at '+[x,z]);
    };
    for(let j=0;j<=d.tiers;j++){
        const v=d.terrace+j*(d.base-d.terrace)/d.tiers,y=Y+d.rise*(1-j/d.tiers);
        for(let k=0;k<16;k++){
            const a=k*Math.PI/32,r=v-d.turnV;
            sample(d.turnU+r*Math.sin(a),d.turnV+r*Math.cos(a),y);
        }
        for(const u of [-9,-6,0,4,10])sample(u,v+Math.min(0,u)*d.skew,y);
        for(const z of [-1,2,4])sample(d.turnU+v-d.turnV,z,y);
    }
    for(const u of [-8,0,9,12.5,15.5])for(const v of [4.2,6.7,8.5])sample(u,v,Y+d.rise);
});
test('apartment names sit vertically on the upper end walls and numbers stay by the doors',()=>{
    for(let i=0;i<3;i++){
        const {names,upper}=guide.dorms;
        const signs=hallLabels.filter(p=>p.text===names[i]);
        assert.equal(signs.length,1);
        const {x,y,z,h,w}=signs[0];
        assert.equal(x,upper[i]);
        assert.ok(y-h/2>physics.plazaY+physics.homes.rise+9.39 && h>w*3);
        const end=i===2?physics.homes.thirdFront:physics.homes.front;
        assert.ok(z>end && z<end+.4);
        assert.ok(hallLabels.some(p=>p.text==='一二三'[i]+'号公寓' && p.y<physics.plazaY+physics.homes.rise+3.1));
    }
});

test('the shared flight divides at the two apartment doors and a separate incline serves the third',()=>{
    for(const id of ['apartmentOne','apartmentTwo','apartmentLink','apartmentThree'])roundTrip(terraceRoutes[id]);
    const {shared,ramp}=physics.homes;
    for(const [x,label] of [[shared,/共用楼梯/],[ramp,/上坡/]]) {
        assert.match(guide.zone({x,z:-134.2}),label);
        assert.ok(map.canStand(x,-134.2));
        assert.ok(!map.canStand(x+3.43,-134.2),'retaining edge at '+x);
        assert.ok(!map.canStand(x,-161.73),'solid rear connection or hedge at '+x);
    }
    assert.equal(physics.height(-136.7,shared),physics.plazaY+1.05);
    assert.equal(physics.height(-150,ramp),physics.plazaY+2.1);
});
test('Longfeng Square has a raised court, two side exits, and a high visual link with a clear path below',()=>{
    for(const id of ['longfeng','yiquDoor','eastDoor','sideStairs','yiquFalls','behindYiqu'])roundTrip(terraceRoutes[id]);
    const {height,plazaY,academy}=physics,p={x:0,z:academy.bridge};
    assert.equal(height(-132,0),plazaY);
    for(const x of [-15,0,15])assert.equal(height(-148,x),plazaY+1.68);
    const distance=map.clearance(p,height(p.z,p.x)+1.65,0,1,0,20);
    assert.ok(distance>8 && distance<9,'upper bridge is on level four');
    assert.equal(height(p.z,p.x),plazaY+1.68,'no actor on upper bridge');
    assert.ok(map.canStand(0,p.z));
    for(const s of [-1,1]){
        assert.ok(map.canStand(s*5.31,-148.628),'former pier position is open');
        for(const x of academy.piers)for(const q of [-.902,.902])
            assert.ok(!map.canStand(s*x,academy.bridge+q),'missing pier');
    }
    assert.equal(height(-148.83,guide.yiquX),plazaY+1.68);
});
test('the floor-four span terminates at both gallery edges inside the front bay',()=>{
    const {bridge:z,bridgeHalf:r,gallery:g,deck,piers}=physics.academy;
    const h=physics.plazaY+physics.academy.rise;
    const span=courtBoxes.find(o=>o.z===z && o.x===0 && o.w===2*g && o.d===2*r && o.h>.3);
    assert.ok(span && z+r<-150 && z-r>-155);
    assert.ok(Math.abs(span.y+span.h/2-h-deck)<1e-6,'bridge top on fourth slab');
    assert.ok(Math.abs(guide.yiquX+7)+1e-6>g);
    assert.equal(guide.yiquX+7,6-guide.teachingBlocks[1].x);
    for(const s of [-1,1]){
        const slabs=courtBoxes.filter(o=>o.d>=23 && o.w>1.8 && Math.abs(o.y+o.h/2-h-deck)<1e-6 && Math.sign(o.x)===s);
        assert.equal(slabs.length,1);
        const [slab]=slabs;
        assert.ok(Math.abs(slab.x)-slab.w/2<=g && Math.abs(slab.x)+slab.w/2>=10,'wall to beam');
        assert.ok(slab.z+slab.d/2>=z+r && slab.z-slab.d/2<=z-r,'full bearing at end of span');
        for(const x of piers)assert.ok(x<g-.5);
        const p={x:s*8.97,z};
        assert.match(guide.zone(p),/一楼内廊/);
        assert.ok(map.clearance(p,h+1.66,0,1,0,8)>1.96);
    }
    assert.equal(guide.zone({x:0,z}),'四楼连桥下');
    for(let q=-149;q>=-156;q-=.09) {
        const p={x:0,z:q};
        assert.ok(map.canStand(0,q),'clear centre line to rockery');
        const headroom=map.clearance(p,h+1.66,0,1,0,15);
        if(Math.abs(q-z)<r)assert.ok(headroom>8 && headroom<9);
        if(Math.abs(q-z)>r+.17)assert.equal(headroom,15);
    }
});

test('a round pond with two straight wings, a low rim, a true aperture and walkable ends',()=>{
    const {z,radius:r,half:d,wing:w}=physics.rockPool,H=physics.plazaY+physics.academy.rise;
    for(const side of [-1,1]){
        for(let q=-r+.035;q<r;q+=.093) {
            const size=Math.abs(q)<d?w:Math.sqrt(r*r-q*q);
            for(let u=0;u<size;u+=.129)assert.ok(!map.canStand(side*u,z+q),'inside the basin '+[u,q]);
        }
        for(const p of [{x:side*6.39,z},{x:0,z:z+side*(r+.61)}]){
            assert.ok(map.canStand(p.x,p.z));
            assert.match(guide.zone(p),/假山池/);
            const fromEnd=p.x!==0;
            map.move(p,-p.x,z-p.z);
            assert.ok(fromEnd?Math.abs(p.x)>w+.31:Math.abs(p.z-z)>r+.31,'stopped at '+[p.x,p.z]);
        }
        for(const off of [-.64,0,.64]) {
            const y=surfaceAt(side*(w-.11),z+off,poolFaces);
            assert.ok(y>H+.131 && y<H+.196,'low stone rim');
        }
    }
    for(const x of [-2.49,2.5,4.68,-4.67]){
        const y=surfaceAt(x,z,poolFaces);
        assert.ok(y>H+.024 && y<H+.081,'water between coping and rocks');
    }
    // Project all triangles onto the elevation, including vertical faces.
    for(let u=-.34;u<=-.14;u+=.02)for(let y=.42;y<=1.05;y+=.078)
        assert.equal(surfaceAt(u,H+y,stoneProfiles),-Infinity,'rock opening at '+[u,y]);
    assert.ok(surfaceAt(-.32,z,poolFaces)>H+1.4);
    assert.ok(Math.max(...poolFaces.map(tri=>Math.max(...tri.map(p=>p[1]))))>H+2.7);
});

test('Hanmo follows the third dorm, with a dry path between the library, garden and side steps',()=>{
    const h=physics.hanmo,{front,thirdFront,thirdBack,back}=physics.homes;
    assert.ok(thirdFront<front-3 && thirdBack<back);
    assert.ok(map.canStand(-60,-133.66) && !map.canStand(-60,-137));
    assert.ok(h[3][2]-h[3][1]>2*(h.at(-1)[2]-h.at(-1)[1]));
    for(let i=1;i<h.length;i++)for(let k=0;k<=10;k++){
        const [q,l,r]=h[i].map((v,j)=>h[i-1][j]*(1-k/10)+v*k/10);
        for(let x=l+.17;x<=r;x+=.188)assert.ok(!map.canStand(x,q),'open water '+[x,q]);
        const p={x:-52.48,z:q};
        assert.ok(map.canStand(p.x,q) && map.canStand(r+1.654,q),'two banks at '+q);
        assert.match(guide.zone(p),/三号公寓侧/);
        assert.match(guide.zone({x:r+1.654,z:q}),/益趣楼侧/);
        map.move(p,l+.12-p.x,0);
        assert.ok(p.x<l-.16,'crossed the western rail at '+q+' to '+[p.x,p.z]);
    }
    for(const x of [-22.4,-26,-31,-36,-38.32]){
        const p={x,z:-120.04},clearance=map.clearance(p,physics.plazaY+1.68,0,1,0,10);
        assert.ok(map.canStand(x,p.z) && clearance>1.73 && clearance<2.516,'return wing '+x);
    }
    roundTrip([upper(-52.46,-122.78),upper(-21.95,-122.78),upper(-21.95,-120.37),upper(-17,-120.37)]);
});

test('the Hanmo walk keeps its bearings at the library, dorm setback and rear crossing',()=>{
    for(const [x,z,name] of [
        [-32.88,-122.78,/图书馆/],[-60,-133.66,/三号公寓/],
        [-52.48,-161.6,/翰墨池.*横路/],[-52.48,-167.4,/龙洞湾/],
        [-26,-147.86,/翰墨池/],[-23.37,-147.86,/益趣楼.*侧阶/],
        [-23.46,-176.91,/教学楼后路/],[-17,-147.86,/益趣楼/]
    ]){
        assert.ok(map.canStand(x,z),'waypoint '+[x,z]);
        assert.match(guide.zone({x,z}),name);
    }
});

test('courtyard saves avoid water and bridge piers, retain progress, and relocate at most once',()=>{
    const data=new Map(),key='nanbai.walk.v1';
    const Journal=model('Journal',{localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
    data.set('nanbai.photos.v1',JSON.stringify([{src:'data:image/jpeg;base64,AA==',place:'内庭',at:104}]));
    for(const [x,z,tx,tz] of [
        [-15,-148,-17,-148],[-15,-153,-17,-148],[0,-161.35,0,-157.33],[-5.2,-161.35,-6.47,-161.35],
        [-46,-139,-52.41,-139],[-32,-138,-34.77376344,-138],[3.36,-151.898,6.47,-151.898],[0,-149.5,0,-149.5],
        [-40,-110.47,-44.46,-110.47],[-40,-99.66,-40,-99.66]
    ]){
        data.set(key,JSON.stringify({x,z,yaw:-.43,pitch:.1,zoom:5.2,belowBridge:false,classroomX:-15,terraces:true,
            reached:true,returned:true,best:91,baskets:6,tries:8,firstPerson:true,stamps:['lake','steps']}));
        for(let j=0;j<2;j++){
            const journal=new Journal(),p=new physics.Walker();
            assert.ok(journal.restore(map,p));
            assert.ok(Math.hypot(p.x-tx,p.z-tz)<1e-6,'restored '+[x,z]+' to '+[p.x,p.z]);
            assert.ok(map.canStand(p.x,p.z) && p.reached && p.returned && journal.firstPerson);
            assert.equal(p.yaw,-.43);
            assert.deepEqual([journal.best,journal.baskets,journal.tries,journal.stamps.size,journal.photos.length],[91,6,8,2,1]);
            journal.save(p);
            assert.ok(JSON.parse(data.get(key)).courtyard);
        }
    }
});

test('both inner arcades, the curved bank and the gap at the western stair connect in both directions',()=>{
    for(const id of ['westGallery','eastGallery','hanmo','hanmoYiqu'])roundTrip(terraceRoutes[id]);
});
test('the falls sit behind apartment three with a landing, two bends, and a level street towards Yiqu',()=>{
    const {stoneSections:path,falls:f,plazaY}=physics;
    assert.equal(path.length,38);
    assert.ok(path[0].x-path[18].x>2 && path[37].x-path[19].x>2);
    assert.ok(path[18].z-path[19].z>1);
    assert.equal(path[18].h,path[19].h);
    assert.ok(f.x<guide.teachingBlocks[0].x-18);
    assert.ok(guide.dorms.upper[2]>f.left && guide.dorms.upper[2]<f.wallEnd);
    for(const k of path)for(const u of [-.88,0,.88]){
        const p={x:k.x+k.nx*u,z:k.z+k.nz*u};
        assert.ok(Math.abs(physics.height(p.z,p.x)-plazaY-k.h)<1e-6,'stone level '+JSON.stringify(p));
        assert.ok(map.canStand(p.x,p.z),'stone clearance '+JSON.stringify(p));
    }
    roundTrip([upper(-103,-167.4),upper(-60,-167.4),upper(-40,-167.4),upper(-26,-167.4),upper(-26,-177),upper(0,-177)]);
    assert.ok(map.canStand(-27.8,-175),'old stairs now open onto the corner of the road');
    assert.equal(physics.height(-175,-27.8),plazaY);
});

test('finished paving tracks the ramps and steps up to the three landings',()=>{
    const onGrade=(x,z,limit=.057)=>{
        assert.ok(map.canStand(x,z),'clear paving at '+[x,z]);
        const y=physics.height(z,x),surface=surfaceAt(x,z,terraceFaces);
        assert.ok(surface>=y-.005 && surface<=y+limit,'finished floor at '+[x,z]+' is '+surface+', walking height '+y);
    };
    for(const off of [-1.5,0,1.5]){
        for(let z=-132.28;z>=-149;z-=.19){
            onGrade(-85.5+off,z,.18);
            onGrade(-68.5+off,z);
        }
        for(let z=-138.02;z>=-173.98;z-=.213){
            if(Math.abs(z-physics.rockPool.z)>3.6)onGrade(off,z,.177);
            else for(const s of [-1,1])onGrade(s*(6.47+off*.304),z);
        }
        for(const side of [-1,1]){
            const path=physics.arcade(side);
            for(let i=2;i<path.length-1 && path[i].z>-148;i++){
                const a=path[i],b=path[i+1];
                for(const t of [.12,.5,.88])onGrade(a.x+(b.x-a.x)*t+off*.56,a.z+(b.z-a.z)*t);
            }
            for(let t=.07;t<5.4;t+=.17)onGrade(side*((side<0?20.1:22.6)+t),-147.9+.5*off,.177);
        }
    }
    const rows=physics.stoneSections;
    for(let i=1;i<rows.length;i++){
        const a=rows[i-1],b=rows[i];
        for(const u of [-.85,0,.85])for(const t of [.07,.53,.94]){
            const at=k=>[k.x+k.nx*u,k.z+k.nz*u], [x,z]=at(a),[q,v]=at(b);
            onGrade(x+(q-x)*t,z+(v-z)*t,.2);
        }
    }
    for(const [x,z] of [[-65,-167.4],[-37,-167.4],[-29,-169.26],[-25,-175],[-4,-177]])onGrade(x,z);
});

test('old saves follow the moved staircase only once and keep their album and progress',()=>{
    const data=new Map(),key='nanbai.walk.v1';
    const Journal=model('Journal',{localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
    const waterfall=places.find(p=>p.id==='waterfall');
    data.set('nanbai.photos.v1',JSON.stringify([{src:'data:image/jpeg;base64,AQ==',place:'龙洞湾',at:123}]));
    for(const [x,z,tx,tz] of [
        [-35.65,-163.5,waterfall.x,waterfall.z],[-27.8,-175.5,-42.98,-179.6],
        [-33,-187,-45.6,-192.15],[-45,-180,waterfall.x,waterfall.z],
        [-88.94,-136,-85.5,-130.93],[-65.14,-133,-68.5,-130.93],
        [-5.31,-148.628,-5.31,-148.628],[-17,-153,-17,-148]
    ]){
        data.set(key,JSON.stringify({x,z,yaw:0,pitch:0,zoom:6,belowBridge:false,classroomX:guide.yiquX,
            firstPerson:true,best:85,baskets:2,tries:6,stamps:['lake']}));
        for(let i=0;i<2;i++){
            const j=new Journal(),p=new physics.Walker();
            assert.ok(j.restore(map,p),'old save '+[x,z]);
            assert.ok(Math.hypot(p.x-tx,p.z-tz)<1e-6,[x,z]+' restored to '+[p.x,p.z]);
            assert.ok(j.firstPerson && j.stamps.has('lake') && j.best===85 && j.baskets===2 && j.tries===6);
            assert.equal(j.photos[0].place,'龙洞湾');
            j.save(p);
            assert.ok(JSON.parse(data.get(key)).terraces);
        }
    }
    // The old staircase footprint is a flat and usable road today.
    for(const [x,z] of [[-27.8,-175.5],[-35.65,-163.5],[-85.5,-136.7],[-68.5,-139.2],[-42.98,-180.3],[0,-149.5]]){
        new Journal().save(Object.assign(new physics.Walker(),{x,z}));
        const p=new physics.Walker();
        assert.ok(new Journal().restore(map,p));
        assert.deepEqual([p.x,p.z],[x,z]);
    }
});

test('short steps across the edges of both terraces cannot bypass the height changes',()=>{
    // These include diagonal approaches to the corners of each landing.
    const step=.131;
    for(const [left,right,far,near] of [[-99,-55,-164,-131],[-71,-33,-195,-166],[-29,29,-175,-121]]){
        for(let x=left;x<right;x+=.163)for(let z=far;z<near;z+=.173){
            const y=physics.height(z,x);
            for(const [u,v] of [[x+step,z],[x,z+step],[x+.094,z+.094],[x-.094,z+.094]]){
                if(Math.abs(physics.height(v,u)-y)<.072)continue;
                assert.ok(!map.canStand(x,z) || !map.canStand(u,v),'exposed height change at '+[x,z,u,v]);
            }
        }
    }
});

test('paving tracks the walking surface through both transitions and the lower lane',()=>{
    const onPaving=(x,z)=>{
        const y=physics.height(z,x),surface=surfaceAt(x,z);
        assert.ok(surface>=y-.006 && surface<=y+.075,'paving at '+[x,z]+' is '+surface+', feet at '+y);
    };
    for(let x=-76.85;x<=-51;x+=.37) {
        onPaving(x,-63.1);
        onPaving(x,-68.2);
        onPaving(x,-57.5);
    }
    for(let x=-55.8;x<=-36;x+=.56)onPaving(x,-7.17);
    for(let z=-90.9;z<=-68;z+=.46)onPaving(-104,z);
    onPaving(-64,-18);
});
test('garden and uphill courts draw rings relative to their own surface',()=>{
    const {x,z}=guide.garden;
    // Sample the ring halfway between the raised radial markings.
    const angle=Math.PI/32;
    assert.ok(Math.abs(surfaceAt(x+6.99*Math.cos(angle),z-6.99*Math.sin(angle))-.058)<1e-6);
    assert.ok(courtRings.every(({points:[a,b,c,d]})=>facesUp([a,b,c]) && facesUp([a,c,d])));
    for(const q of guide.westCourts.z){
        const rings=courtRings.filter(r=>Math.abs(r.points[0][2]-q)<6);
        const paint=rings.filter(r=>r.color===0xe5eedb);
        const rims=rings.filter(r=>r.color===0xe7652b);
        assert.ok(paint.length && paint.every(r=>r.points.every(([,y])=>y>physics.plazaY+.04 && y<physics.plazaY+.05)));
        for(const side of [-1,1]){
            const rim=rims.filter(r=>side*(r.points[0][0]-guide.westCourts.x)>0);
            assert.ok(rim.length && rim.every(r=>r.points.every(([,y])=>Math.abs(y-physics.plazaY-3.069)<1e-6)));
        }
    }
});
test('the entry lawn clears the street paving and pond, with visible water from bank to bank',()=>{
    const scene=JSON.parse(readFileSync(new URL('../game/assets/scenes/CampusWalk.scene',import.meta.url),'utf8'));
    const lawn=scene.find(n=>n._name==='Ground'),{west,east,near,far}=physics.bank;
    // The main lawn must not lie on top of the street slab at z=-3.
    assert.equal(lawn._lpos.z-lawn._lscale.z/2,-3);
    assert.equal(lawn._lpos.z+lawn._lscale.z/2,75);
    for(const x of [west+.76,(west+east)/2,east-.72])for(const z of [near-.65,-35,-48.33,far+.66]){
        const level=surfaceAt(x,z);
        assert.ok(level<-.15 && level>-.4,'water at '+[x,z]+' has surface '+level);
        assert.ok(!map.canStand(x,z));
    }
});
for(const [i,path] of guide.gardenPaths.entries()){
    test('the mapped garden path '+(i+1)+' can be walked in both directions',()=>{
        roundTrip(path.map(([x,z])=>[x,z,0]));
    });
}
test('the full garden is level with the gate, including both street and underpass exits',()=>{
    const {height}=physics;
    const gateY=height(physics.startZ,0);
    for(let x=-105;x<=-30;x+=.5)for(let z=-59.5;z<=-4;z+=.5)
        assert.equal(height(z,x),gateY,'garden slab at '+[x,z]);
    for(const [x,z] of [[-64,-18],[-65,-37],[-64,-50.37],[-90.25,-61.75],[-75.75,-63],[-90.25,-68]]) {
        assert.ok(map.canStand(x,z),'blocked garden point '+[x,z]);
        assert.equal(height(z,x),gateY);
    }
    const p={x:-32,z:-7};
    map.move(p,-24,0);
    assert.ok(Math.abs(p.x+56)<1e-6 && !p.belowBridge);
    assert.equal(height(p.z,p.x),gateY);
    assert.doesNotMatch(guide.zone({x:-53,z:-57.5}),/坡/);
});
test('the bridge stays level over the pond before a continuous descent towards the tables',()=>{
    const {height,plazaY}=physics;
    for(const z of [-61.3,-63,-64.45]) {
        const p={x:-31,z},start=height(z,p.x);
        assert.equal(start,plazaY);
        let h=start;
        for(let i=1;i<=460;i++){
            map.move(p,-.1,0);
            const x=-31-i*.1,newY=height(z,p.x);
            assert.ok(Math.abs(p.x-x)<1e-5 && !p.belowBridge,'drift '+[x,z,p.x]);
            if(x>=-54)assert.ok(Math.abs(newY-start)<1e-9);
            if(x<-54 && x>=-75)assert.ok(h>newY && h-newY<.02001,'grade '+[x,z,h,newY]);
            if(x<-75)assert.equal(newY,0);
            h=newY;
        }
        map.move(p,46,0);
        assert.ok(Math.abs(p.x+31)<1e-6 && height(z,p.x)===start && !p.belowBridge);
    }
    assert.match(guide.zone({x:-63,z:-63}),/缓坡/);
    assert.ok(!guide.onBridge({x:-63,z:-63}));
});
test('the lower lane goes past the old yellow marker and meets the upper route at the slope foot',()=>{
    const {mergeX,mergeZ,yellow,gap}=guide.garden;
    const follow=(path)=>{
        const i=path.findIndex(([x,z])=>x===mergeX && z===mergeZ);
        assert.ok(i>0);
        assert.deepEqual(path[i],[mergeX,mergeZ,0]);
        assert.deepEqual(path[i+1],[gap,mergeZ,0]);
        return path.slice(0,i);
    };
    const low=follow(lakeside.under),high=follow(lakeside.bridge);
    const marker=low.findIndex(([x,z])=>x===-62 && z===yellow);
    assert.ok(marker>=0 && low[marker+1][0]===mergeX);
    assert.ok(low.slice(marker).every(([,z,y])=>z===yellow && y===0));
    assert.deepEqual(high.at(-1),[physics.gardenSlope.foot,mergeZ,0]);
    assert.match(guide.zone({x:mergeX,z:mergeZ}),/坡脚/);
});
test('the pond and planted slope edge block shortcuts without closing the level return',()=>{
    for(const x of [-52,-58,-63,-70,-73.5]) {
        const p={x,z:-57.5},q={x,z:-63};
        map.move(p,0,-8);map.move(q,0,8);
        assert.ok(p.z>-60 && q.z<-60 && !p.belowBridge && !q.belowBridge);
        assert.equal(physics.height(p.z,p.x),0);
        assert.ok(physics.height(q.z,q.x)>0);
    }
    roundTrip([[-75.75,-57.5,0],[-75.75,-63,0]]);
    const p={x:-52.81,z:-32};
    map.move(p,13,0);
    assert.ok(p.x<-47 && map.canStand(p.x,p.z));
});
test('lower passage is distinct for movement, location, photography and camera clearance',()=>{
    const below={x:-32,z:-53};
    map.move(below,0,-8.76);
    assert.equal(below.belowBridge,true);
    assert.match(guide.zone(below),/桥下/);
    const shot={...places.find(p=>p.id==='lake'),...below};
    assert.match(guide.photoHint('lake',shot),/桥面/);
    assert.equal(guide.photoHint('lake',{...shot,belowBridge:false}),'');
    map.move(below,-9,0);
    const {x,z}=below,above={x,z};
    for(const low of [false,true]){
        assert.ok(map.canStand(x,z,low));
        assert.equal(physics.height(z,x,low),low?0:physics.plazaY);
    }
    assert.equal(guide.onBridge(below),false);
    assert.equal(guide.onBridge(above),true);
    assert.ok(map.clearance(below,1.66,0,1,0,7)>1.2);
    assert.ok(map.clearance(below,1.66,0,1,0,7)<1.6);
    assert.equal(map.clearance(above,physics.plazaY+1.66,0,1,0,7),7);
    assert.equal(map.clearance(below,1.66,1,0,0,7),7);
    assert.equal(map.clearance({x:-32,z:-58},1.66,0,0,-1,4),4);
    assert.ok(!map.canStand(-32,-55,true));
    map.move(below,0,-18);
    assert.ok(below.z>-64.2 && below.belowBridge,'rear abutment');
    map.move(below,0,18);
    assert.ok(below.z<-58.6 && !below.belowBridge,'low waterside railing');
    for(const s of [-1,1]){
        const p={x:-41,z:-63};
        map.move(p,0,16*s);
        assert.ok(p.z<-60 && p.z>-66 && !p.belowBridge,'upper parapet');
    }
});
test('the water, trees, net, tables, both dorm groups and all four baskets stay solid',()=>{
    for(const [x,z] of [[-39,-20],[-40,-69],[-40,-78],[-52,-90],[-45,-149],[-57,-188],
        [-83.5,-35],[-97,-22],[-72.872,-50],[-66.41,-47.473],[-80.976,-65.649]])
        assert.ok(!map.canStand(x,z),'walked into '+[x,z]);
    for(const x of guide.dorms.upper)assert.ok(!map.canStand(x,-151));
    for(const z of guide.westCourts.z){
        assert.ok(map.canStand(guide.westCourts.x,z));
        for(const s of [-1,1])assert.ok(!map.canStand(guide.westCourts.x+s*12.782,z));
    }
    for(const [x,z] of [[-64,-18],[-65,-37],[-90.25,-36],[-62,-63],[-77.15,-66],[-104,-90]])
        assert.ok(map.canStand(x,z));
    for(const [x,z] of [[-65,-37],[-90.25,-36],[-34,-119.6],[-56,-192.15]]){
        const y=physics.height(z,x)+1.66,h=map.clearance({x,z},y,0,1,0,6);
        assert.ok(h>.85 && h<3,'missing overhang or blocked headroom '+[x,z,h]);
    }
    for(const s of [-1,1]){
        const p={x:-40,z:-74.2};
        const k=guide.lakeRoad.slope;
        map.move(p,-k*s*12,s*12);
        assert.ok(Math.abs((p.z+74.2)-k*(p.x+40))<2,'crossed the railing');
    }
});
test('rotated F01 ramp, retaining walls and stone steps cannot be bypassed sideways',()=>{
    const {dining:d,diningPoint:point}=physics;
    const {cos,sin}=Math;
    for(const [u,v,du,dv] of [[0,.68,0,-5],[0,5.416,8,0],[12,.759,0,4],[-7,1.71,-7,0]]) {
        const p=point(u,v);
        assert.ok(map.canStand(p.x,p.z),'invalid start '+[u,v]);
        map.move(p,du*cos(d.angle)+dv*sin(d.angle),du*sin(d.angle)-dv*cos(d.angle));
        const local=physics.diningLocal(p.x,p.z);
        assert.ok(Math.hypot(local.u-u,local.v-v)<Math.hypot(du,dv)-.2,'escaped '+[u,v]);
        assert.ok(map.canStand(p.x,p.z));
    }
    for(const i of [2,10,18,23,31,36]){
        const k=physics.stoneSections[i];
        for(const s of [-1,1]){
            const p={x:k.x,z:k.z};
            map.move(p,s*4*k.nx,s*4*k.nz);
            // A curved rail can slide the feet a little along the bend.
            assert.ok(Math.abs((p.x-k.x)*k.nx+(p.z-k.z)*k.nz)<physics.falls.half);
            assert.ok(Math.abs(physics.height(p.z,p.x)-physics.plazaY-k.h)<.184);
            assert.ok(map.canStand(p.x,p.z));
        }
    }
});

// Observe the geometry emitted by Student, including the moving portions of
// both sleeves. Testing the stored option alone would miss a reversed outfit.
function studentFixture() {
    const group=(_,name)=>({name,panels:[],setPosition(){},setRotationFromEuler(){}});
    class Clothing extends Batch {
        constructor(node) {super(node);this.node=node;}
        lathe(x,y,z,profile,color) {
            const rows=profile.map(row=>row[0]);
            this.node.panels.push({size:Math.max(...rows)-Math.min(...rows),color});
        }
    }
    const Student=model('Student',{group,Batch:Clothing});
    const SchoolLife=model('SchoolLife',{group,Student});
    return {Student,SchoolLife};
}
test('autumn uniforms reverse the body and both sleeves, including moving cuffs',()=>{
    const {Student}=studentFixture();
    const primary=node=>node.panels.reduce((a,b)=>a.size>b.size?a:b).color;
    const grey=new Student({},{}),green=new Student({}, {},'green');
    const stone=primary(grey.chest),pine=primary(green.chest);
    const rgb=c=>[c>>16,c>>8&255,c&255];
    const [r,g,b]=rgb(pine);
    assert.ok(g>r && g>b && g<Math.min(...rgb(stone)));
    assert.ok(Math.max(...rgb(stone))-Math.min(...rgb(stone))<25);
    for(const [actor,sleeve] of [[grey,pine],[green,stone]]){
        assert.deepEqual(actor.arms.map(primary),[sleeve,sleeve]);
        assert.deepEqual(actor.elbows.map(primary),[sleeve,sleeve]);
        for(const joint of actor.elbows){
            const trim=joint.panels.filter(p=>p.size<.03).map(p=>rgb(p.color));
            assert.ok(trim.some(([r,g,b])=>r>g*2 && r>b*2));
            assert.ok(trim.some(color=>Math.min(...color)>200));
        }
    }
});
test('switching jackets and first person hides the unused shadow along with its owner',()=>{
    const {Student}=studentFixture();
    const p=new physics.Walker(),actors=['grey','green'].map(id=>new Student({}, {},id));
    const visible=i=>{
        const states=actors.map((_,j)=>i===j);
        assert.deepEqual(actors.map(a=>a.visible),states);
        assert.deepEqual(actors.map(a=>a.shade.active),states);
    };
    visible(-1);
    for(const i of [0,1,0]){
        actors[1-i].hide();
        actors[i].pose(p,2,.05,1,true);
        visible(i);
        actors[i].pose(p,0,.05,2,false);
        visible(-1);
        actors[i].pose(p,0,.05,3,true);
    }
});
test('both autumn styles appear on campus and the former classroom offers no seat interaction',()=>{
    const {SchoolLife}=studentFixture(),events=[];
    const life=new SchoolLife({}, {},map,{}, {},m=>events.push(m));
    const colors=new Set(life.friends.map(f=>f.actor.chest.panels[0].color));
    assert.equal(colors.size,2);
    const p=new physics.Walker();
    p.x=guide.yiquX;p.z=-148;
    for(const f of life.friends)f.update(p,0,.016);
    assert.ok(map.canStand(p.x,p.z));
    assert.equal(life.promptFor(p),'');
    life.interact(p);
    assert.deepEqual(events,[]);
    assert.equal(life.locked,false);
    // Outdoor conversations still use the same interaction key.
    Object.assign(p,life.friends[0].location);
    life.interact(p);
    assert.equal(events.length,1);
});

test('1.2.8 western pins and displaced saves migrate once, retaining the album and autumn jacket',()=>{
    const data=new Map(),key='nanbai.walk.v1',photos='nanbai.photos.v1';
    const Journal=model('Journal',{localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
    const album=[{at:1234,src:'data:image/jpeg;base64,abcd',place:'旧教室',motif:'class'}];
    data.set(photos,JSON.stringify(album));
    const keep={terraces:true,courtyard:true,auditorium:true,belowBridge:false,classroomX:-17,
        zoom:6.4,yaw:.72,pitch:-.17,stamps:['entrance','steps','lake','class'],best:71,baskets:4,tries:6};
    for(const [x,z,id] of [[-85.5,-123.1,'apartments'],[-74.2,-100.6,'canteen'],
        [-95.8,-95.64],[-60.23,-97.41],[-61.264,-49.497],[-17.24,-155.82,'old']]){
        const p=new physics.Walker(),j=new Journal();
        data.set(key,JSON.stringify({...keep,x,z,uniform:'invalid'}));
        assert.ok(j.restore(map,p));
        assert.ok(map.canStand(p.x,p.z));
        if(id==='old')assert.deepEqual([p.x,p.z],[-17,-148]);
        else if(id){
            const site=places.find(s=>s.id===id);
            assert.deepEqual([p.x,p.z,p.yaw,p.pitch],[site.x,site.z,site.yaw,site.pitch]);
        } else {
            assert.ok(!map.canStand(x,z));
            assert.ok(Math.hypot(p.x-x,p.z-z)<7.22,'sent to the gate from '+[x,z]);
            assert.deepEqual([p.yaw,p.pitch],[.72,-.17]);
        }
        assert.equal(j.uniform,'grey');
        assert.deepEqual(j.photos,album);
        assert.equal(j.stamps.has('class'),false);
        assert.ok(j.stamps.has('garden'));
        assert.equal(j.mission?.id,'field');
        j.uniform='green';j.save(p);
        const q=new physics.Walker(),k=new Journal();
        assert.ok(k.restore(map,q));
        assert.deepEqual([q.x,q.z,k.uniform,k.best,k.tries,k.baskets],[p.x,p.z,'green',71,6,4]);
        assert.equal(JSON.parse(data.get(key)).westGarden,true);
        assert.equal(data.get(photos),JSON.stringify(album));
    }
    // A partial legacy backup can lack classroomX, yet still identify the
    // era of the footprint. Keep the open courtyard at x=0 in newer ones.
    for(const [x,courtyard,endX,endZ] of [[-15,false,-17,-148],[-17,true,-17,-148],[0,true,0,-153]]){
        const p=new physics.Walker();
        data.set(key,JSON.stringify({...keep,classroomX:undefined,x,z:-153,courtyard}));
        assert.ok(new Journal().restore(map,p));
        assert.deepEqual([p.x,p.z],[endX,endZ]);
    }
    for(const [x,z] of [[0,-153],[-85.5,-123.1],[-74.2,-100.6]]){
        const p=new physics.Walker();
        data.set(key,JSON.stringify({...keep,westGarden:true,x,z}));
        assert.ok(new Journal().restore(map,p));
        assert.deepEqual([p.x,p.z],[x,z]);
    }
});
test('a save on either bridge level and each old western marker restores to the intended layer',()=>{
    const data=new Map();
    const Journal=model('Journal',{localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
    const key='nanbai.walk.v1';
    for(const [x,z,id] of [[-65,-25,'dorm'],[-83,-67,'canteen'],[-59,-87,'library'],[-46,-146,'waterfall']]){
        const site=places.find(p=>p.id===id);
        data.set(key,JSON.stringify({x,z,yaw:0,pitch:0,zoom:6,best:94,baskets:2,tries:6,stamps:['lake']}));
        const j=new Journal(),p=new physics.Walker();
        assert.ok(j.restore(map,p));
        assert.deepEqual([p.x,p.z,p.yaw,p.pitch],[site.x,site.z,site.yaw,site.pitch]);
        assert.ok(j.stamps.has('lake') && j.best===94 && j.baskets===2 && j.tries===6);
    }
    for(const [x,z,belowBridge] of [[-41,-61.76,true],[-41,-61.76,false],[-63,-63,false],[-66,-57.5,false],[-64,-18,false],[-59,-87,false],[-40.4,-192.15,false]]){
        const p=Object.assign(new physics.Walker(),{x,z,belowBridge});
        new Journal().save(p);
        const q=new physics.Walker();
        assert.ok(new Journal().restore(map,q));
        assert.deepEqual([q.x,q.z,q.belowBridge],[x,z,belowBridge]);
    }
    data.set(key,JSON.stringify({x:6,z:-48,belowBridge:true,yaw:0,pitch:0,zoom:6,best:91}));
    const j=new Journal(),p=new physics.Walker();
    assert.equal(j.restore(map,p),false);
    assert.deepEqual([p.x,p.z,p.belowBridge,j.best],[0,physics.startZ,false,91]);
});

test('the ends of the stairs, bridge descent and underpass have no exposed height jump',()=>{
    const {dining:d,bank,falls:f,diningPoint}=physics;
    const check=(x,z,dx,dz,lower=false,toLower=lower)=>{
        if(!map.canStand(x,z,lower)||!map.canStand(x+dx,z+dz,toLower))return;
        const dy=physics.height(z+dz,x+dx,toLower)-physics.height(z,x,lower);
        assert.ok(Math.abs(dy)<=Math.hypot(dx,dz)*.37+1e-5,'unguarded edge '+[x,z,dx,dz]);
    };
    for(let x=physics.gardenSlope.foot-4;x< -28.8;x+=.08){
        for(const z of [bank.near,bank.bridge,bank.turn,bank.back])check(x,z-.09,0,.18);
        check(x,bank.bridge-.09,0,.18,true,false);
        check(x,bank.back-.09,0,.18,false,true);
    }
    for(let z=bank.back-1;z<-4;z+=.075)for(const x of [-29,bank.west,bank.deckEnd]){
        check(x-.09,z,.18,0);
        if(z<=bank.bridge)check(x-.09,z,.18,0,x!==bank.deckEnd,x!==-29);
    }
    const edge=(u,v,du,dv)=>{
        const a=diningPoint(u,v),b=diningPoint(u+du,v+dv);
        check(a.x,a.z,b.x-a.x,b.z-a.z);
    };
    for(let u=-18;u<18;u+=.06)for(const v of [-2,d.top,d.second,d.terrace,d.base])edge(u,v-.09,0,.18);
    for(let v=-2;v<11;v+=.06)for(const u of [-d.half,-d.divider,d.divider,d.half])edge(u-.09,v,.18,0);
    for(let x=f.left-1;x<f.x+f.half+1;x+=.06)check(x,f.top-.1,0,.2);
    for(let z=f.back;z<f.start;z+=.06)for(const x of [f.x-f.half,f.x+f.half])check(x-.09,z,.18,0);
});

test('movement near planting and rail corners never leaves a save inside an obstacle',()=>{
    // Repeatable oblique approaches, including glancing contact with two
    // walls in a single substep. Also exercise the local obstacle cache.
    let seed=42;
    const random=()=>{seed=(seed*22695477+1)>>>0;return seed/4294967296;};
    for(let j=0;j<205;j++){
        let p;
        do {p={x:-107+random()*83,z:-189.8+random()*185,belowBridge:false};}
        while(!map.canStand(p.x,p.z));
        for(let i=0;i<40;i++){
            map.move(p,random()*6-3,random()*6-3);
            assert.ok(map.canStand(p.x,p.z,p.belowBridge),'blocked after sliding '+JSON.stringify(p));
        }
    }
});
