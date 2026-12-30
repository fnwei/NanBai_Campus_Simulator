// Metres. The entrance faces +Z. Walking into the school decreases Z.
export const startZ = 18;
export const flagZ = -56;
// B08 and H03: a central flight at each end, between the stone parapets.
// All distances along the short axis are measured out from the three poles.
export const flagDeck = {half:6.2, edge:1.30, foot:3.60, opening:2.05, rise:.82, steps:6};
export const stairs = [{ top: -26, bottom: -21 }, { top: -42, bottom: -37 }];
export const rise = 1.8;
export const plazaY = rise * stairs.length;
export const bedEdge = 29;
// Openings between the gate and the foot of the first flight, in metres.
export const gatePaths = [
    { side: -1, near: -4, far: -10 },
    { side: 1, near: -12, far: -18 }
];
// The outer lane ends at z = -54.2. Keep the treads, stair rails and
// change in height beyond the full width of a walker's footprint.
export const fieldSteps = { top: -64.8, bottom: -54.8 };

// In D14 and D17 a transverse flight separates the table-tennis end from
// the upper courts. The margins taper back into the existing level lanes.
export const eastCourt = {foot:54.45,top:56.05,rise:.52,steps:4,back:-145.5,north:-143.5,
    south:-113.95,front:-111.35,east:104,end:106.6};
export function courtRise(x:number,z:number) {
    const c=eastCourt;
    return c.rise*clamp(Math.min((x-c.foot)/(c.top-c.foot),(c.end-x)/(c.end-c.east),
        (z-c.back)/(c.north-c.back),(c.front-z)/(c.front-c.south)),0,1);
}
export const hallPorch = {foot:99, wall:104, centre:-130, half:13.5, run:1.44, rise:.45, steps:3};
// One continuous gallery spans both playing levels. Each break in the
// parapet has its own flight, matched by the return at that end.
export const wingPorch = {deck:-115.92, wall:eastCourt.south, centre:72, half:25, rise:.42, opening:2.25,
    entries:[{x:52.2,run:2.68,steps:6,base:0},{x:83.7,run:1.32,steps:3,base:eastCourt.rise}]};
function wingRise(x:number,z:number) {
    const p=wingPorch,high=eastCourt.rise+p.rise;
    for(const entry of p.entries) {
        if(z<p.deck && Math.abs(x-entry.x)>p.opening)continue;
        const gap=z<p.deck?p.deck-z:Math.sign(entry.x-p.centre)*(x-p.centre)-p.half+entry.run;
        if(gap>=0)return high-(high-entry.base)*clamp(gap/entry.run,0,1);
    }
    return z>=p.deck?high:courtRise(x,z);
}
// Gate, garden and the path out of the underpass share one level. The
// upper bridge has a level landing for the turn towards the lake.
export const bank = {
    west:-47,east:-35,near:-11,far:-58.6,bridge:-60,back:-64.2,deckEnd:-50,turn:-55
};
export const gardenSlope = {head:-54,foot:-75,ease:2,treeLine:-71};
// The school plan places the falls behind apartment 3. The two runs
// bend in towards the inscription, with a level turn between them (H14).
export const falls = {
    x:-40.4,half:1.62,bend:2.58,start:-170.6,run:9,landing:1.4,rise:3.15,steps:18,
    top:-190,left:-70,back:-194.3,road:-167.4,wallEnd:-45.1,poolEdge:-185.4
};
export const homes = {
    shared:-85.5,ramp:-68.5,half:2.62,rampHalf:2.82,front:-132.2,back:-162.9,thirdFront:-136.4,thirdBack:-164,
    flight:3.5,landing:1.6,steps:7,rise:2.1,rampRun:14
};
export const academy = {
    rampStart:-122,front:-138,top:-146,half:22.6,stepsHalf:6.4,rise:1.68,
    steps:14,sideRun:5.4,westLip:20.1,westHalf:24.6,sideBack:-149.8,back:-174,rearRun:5.6,rearHalf:5.6,
    walkHalf:2.28,bridge:-152.8,bridgeHalf:1.31,deck:10.78,gallery:8,piers:[3.36,5.28]
};
// Dimensions shared by the pool mesh, the map and saved positions.
// The straight ends of the water feature stop short of the open galleries.
export const rockPool = {z:-161.35,radius:3.18,wing:5.42,half:1.28,rim:.194};
// Sections run from the library towards the mountain. The dormitory bank
// stays straight after the first bend, the garden bank curves back in.
export const hanmo = [
    [-124.35,-50.75,-43.24],[-125.62,-50.22,-39.49],[-128.46,-48.92,-36.95],
    [-132.24,-48.35,-36.17],[-137.62,-48.35,-36.35],[-141.34,-48.35,-37.17],
    [-144.72,-48.35,-38.88],[-148.11,-48.35,-41.64],[-151.22,-48.35,-43.17],
    [-154.6,-48.35,-43.91],[-159.15,-48.35,-44.02]
];
// The two-storey reading rooms curve past the taller clock wing (H12,
// A01). Share stations [z, facade, lake] with the path, saves and map.
export const libraryLine = [
    [-92.84,-38.5,-41.5],[-96.28,-38.5,-41.5],[-99.66,-38.68,-41.79],
    [-103.04,-39.36,-42.54],[-106.8,-40.97,-44.22],[-110.47,-42.86,-46.11],
    [-114.2,-44.27,-47.52],[-118,-44.81,-48.06]
];
export function librarySection(z:number,edge:1|2) {
    for(let i=1;i<libraryLine.length;i++){
        const a=libraryLine[i-1],b=libraryLine[i];
        if(z>=b[0])return a[edge]+(b[edge]-a[edge])*Math.max(0,(z-a[0])/(b[0]-a[0]));
    }
    return libraryLine[libraryLine.length-1][edge];
}
export const libraryShore = [[-82,-41.5],...libraryLine.slice(0,-1).map(([z,,x])=>[z,x]),
    [-115,librarySection(-115,2)]];
export const libraryEnd = librarySection(-118,1);
export const dining = {
    x:-79,z:-85.65,angle:Math.PI/12,half:16.48,base:14.16,terrace:11.52,rise:.75,
    turnU:11.25,turnV:4.74,shore:-2.16,skew:.188,tiers:5,
    divider:9,rampFoot:14.6,second:3.96,top:2.16,step:.48,
    wing:{west:-101.4,east:-91.1,front:-101.16,back:-78.5}
};
const cos=Math.cos(dining.angle),sin=Math.sin(dining.angle);
// Looking at F01, u increases to the left and v comes out of the entrance.
export function diningPoint(u:number,v:number) {
    return {x:dining.x+cos*u+sin*v,z:dining.z+sin*u-cos*v};
}
export function diningLocal(x:number,z:number) {
    const dx=x-dining.x,dz=z-dining.z;
    return {u:dx*cos+dz*sin,v:dx*sin-dz*cos};
}
// The outdoor steps continue from the front paving around the lake corner.
// Offsets are measured outward from the top edge. The same arcs generate the
// visible nosings, their map outline and the walking surface.
export function apronEdge(offset:number) {
    const d=dining,r=d.terrace-d.turnV+offset,v=d.terrace+offset;
    const line=[[-d.half,v-d.half*d.skew],[0,v],[d.turnU,v]];
    for(let k=1;k<=16;k++) {
        const a=k*Math.PI/32;
        line.push([d.turnU+r*Math.sin(a),d.turnV+r*Math.cos(a)]);
    }
    line.push([d.turnU+r,d.shore]);
    return line;
}
export function apronDistance(u:number,v:number) {
    const d=dining;
    if(u<=d.turnU)return v-d.terrace-d.skew*Math.min(u,0);
    return Math.hypot(u-d.turnU,Math.max(v-d.turnV,0))-(d.terrace-d.turnV);
}
export function diningRise(u:number,v:number) {
    const d=dining;
    if(u< -d.half || v<d.shore || v>d.base)return 0;
    const landing=d.rise*clamp(1-apronDistance(u,v)/(d.base-d.terrace),0,1);
    if(Math.abs(u)<=d.divider)return landing+d.step*clamp((d.second-v)/(d.second-d.top),0,1);
    if(u>d.divider && v<=d.top)return landing+d.step*clamp((d.rampFoot-u)/(d.rampFoot-d.divider),0,1);
    return landing;
}
export function underDeck(x:number,z:number) {
    return x>=bank.deckEnd && x<=-bedEdge && z<=bank.bridge && z>=bank.back;
}
// The plaza stays level on either side. Only the area between the kerbs
// climbs to the glazed doors, with a flat landing at the top.
export const mainSteps = {half:7.45, near:-96, top:-101, back:-106, rise:1.6, count:10};
// C01 / C02. The low platform on the courtyard side meets the base of
// the facade. Three exposed edges can be approached from the yard.
export const courtPlatform = {wall:mainSteps.back-12, edge:-125.6, half:10.16, run:1.44, rise:.48, steps:4};
// The covered ramp is entered from the plaza on the east. Its last short
// run heads back east, separated from the lower landing by a low rail.
export const libraryRamp = {
    west:-25.94,east:-20.35,front:-85.95,start:-89.15,end:-96.6,split:-99.65,back:-103,
    turn:-24.05,level:-22.05,rise:1.02,finalRise:.245
};
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

// Smooth the two grade changes over short, shallower paving bays. The
// mesh, parapet, tree pits, ground shadows and walking use the same datum.
export function bridgeApproach(x:number) {
    const {head,foot,ease}=gardenSlope;
    const length=head-foot,t=x-foot;
    if(t<=0)return 0;
    if(t>=length)return plazaY;
    const grade=plazaY/(length-ease);
    if(t<ease)return t*grade/2;
    if(t>length-ease)return plazaY-(length-t)*grade/2;
    return (t-ease/2)*grade;
}

// Behind the low tree-lined lane the terrain meets the upper dining
// forecourt along a line parallel to its rotated facade, clear of its stairs.
export function westLevelEdge(x:number) {
    return dining.z+2.4+(x-dining.x)*Math.tan(dining.angle);
}
export function westGround(x:number,z:number) {
    const y=bridgeApproach(x);
    if(y===plazaY || z>=gardenSlope.treeLine)return y;
    const edge=westLevelEdge(x);
    return z<=edge ? plazaY : y+(plazaY-y)*(gardenSlope.treeLine-z)/(gardenSlope.treeLine-edge);
}

// Both arcades are built out of the same two-metre bays used by height().
// Keep the first bay beyond the main building level for crossing the yard.
const arcadeLine=Array.from({length:17},(_,i)=>{
    const t=i/16;
    return {x:17-2*t+3.9*Math.sin(Math.PI*t),z:-118-32*t};
});
export function arcade(side:number) {
    return arcadeLine.map(p=>({x:side*p.x,z:p.z}));
}
export function arcadeRise(z:number) {
    const a=academy;
    return a.rise*clamp((a.rampStart-z)/(a.rampStart-a.top),0,1);
}
function flights(distance:number,run:number,landing:number,rise:number) {
    return rise*.5*(clamp(distance/run,0,1)+clamp((distance-run-landing)/run,0,1));
}
function academyRise(x:number,z:number) {
    const a=academy,r=Math.abs(x);
    if(z>a.top){
        const t=(-118-z)/2,i=Math.floor(t);
        const u=arcadeLine[i].x+(arcadeLine[i+1].x-arcadeLine[i].x)*(t-i);
        if(Math.abs(r-u)<=a.walkHalf)return arcadeRise(z);
        return r<=a.stepsHalf?a.rise*clamp((a.front-z)/(a.front-a.top),0,1):0;
    }
    const lip=x<0?(z>=a.sideBack?a.westLip:a.westHalf):a.half;
    if(r>lip)return z>=a.sideBack?a.rise*clamp(1-(r-lip)/a.sideRun,0,1):0;
    if(r<=a.rearHalf)return a.rise*clamp((z-a.back)/a.rearRun,0,1);
    return a.rise;
}

// Cross-sections stay perpendicular to the curved walk. The first and
// last risers are parallel to the street and the gallery respectively.
export type StoneSection = {x:number;z:number;nx:number;nz:number;h:number};
export const stoneSections:StoneSection[]=[];
for(let leg=0;leg<2;leg++){
    const f=falls;
    for(let i=0;i<=f.steps;i++){
        const t=i/f.steps,s=t*t*(3-2*t),k=(leg?1:-1)*6*f.bend*t*(1-t)/f.run;
        const nx=1/Math.hypot(1,k);
        stoneSections.push({x:f.x-f.bend*(leg?1-s:s),z:f.start-leg*(f.run+f.landing)-t*f.run,
            nx,nz:k*nx,h:f.rise*(leg+t)});
    }
}
function stoneRise(x:number,z:number) {
    const f=falls;
    if(z<=f.top)return f.rise*2;
    if(x<f.x-f.bend-f.half)return 0;
    // Signed distance along each tangent. Binary search avoids scanning the
    // entire staircase on every camera sample. At each tread the rise
    // interpolates continuously between the two actual stone edges.
    const along=(s:StoneSection)=>(x-s.x)*s.nz-(z-s.z)*s.nx;
    let i=0,j=stoneSections.length-1;
    while(j-i>1){
        const m=(i+j)>>1;
        if(along(stoneSections[m])>=0)i=m;
        else j=m;
    }
    const a=stoneSections[i],b=stoneSections[j];
    const dx=b.x-a.x,dz=b.z-a.z;
    const u=along(a)/(dx*a.nz-dz*a.nx),v=-along(b)/(dx*b.nz-dz*b.nx);
    const t=clamp(u/(u+v),0,1);
    const lateral=(s:StoneSection)=>(x-s.x)*s.nx+(z-s.z)*s.nz;
    if(Math.abs((1-t)*lateral(a)+t*lateral(b))>f.half)return 0;
    return a.h+(b.h-a.h)*t;
}

export function height(z: number, x = 0, belowBridge=false) {
    if(x<=-bedEdge){
        if(z>bank.bridge || (belowBridge && underDeck(x,z)))return 0;
        if(x<gardenSlope.head && z>westLevelEdge(x))return westGround(x,z);
    }
    if(x<-56 && x>-99 && z<-76 && z>-103) {
        const {u,v}=diningLocal(x,z);
        return plazaY+diningRise(u,v);
    }
    if(z<=homes.front && z>=homes.back) {
        const d=homes;
        if(Math.abs(x-d.shared)<=d.half || (z<=d.front-2*d.flight-d.landing && Math.abs(x-d.shared)<=4.5))
            return plazaY+flights(d.front-z,d.flight,d.landing,d.rise);
        if(Math.abs(x-d.ramp)<=d.rampHalf || (z<=d.front-d.rampRun && Math.abs(x-d.ramp)<=4.5))
            return plazaY+d.rise*clamp((d.front-z)/d.rampRun,0,1);
    }
    if(z<=academy.rampStart && z>=academy.back && Math.abs(x)<=academy.half+academy.sideRun &&
        (z<=courtPlatform.edge || Math.abs(x)>courtPlatform.half))
        return plazaY+academyRise(x,z);
    if(z<=falls.start && x>=falls.left && x<=falls.x+falls.half)
        return plazaY+stoneRise(x,z);
    const f=flagDeck, depth=Math.abs(z-flagZ);
    if(depth<=f.foot && Math.abs(x)<=(depth<=f.edge?f.half:f.opening))
        return plazaY+f.rise*Math.min(1,(f.foot-depth)/(f.foot-f.edge));
    const m=mainSteps;
    if (z<=m.near && z>=m.back && Math.abs(x)<=m.half)
        return plazaY+m.rise*clamp((m.near-z)/(m.near-m.top),0,1);
    const podium=courtPlatform;
    if(z<=podium.wall && z>=podium.edge && Math.abs(x)<=podium.half)
        return plazaY+podium.rise*Math.min(1,(podium.half-Math.abs(x))/podium.run,(z-podium.edge)/podium.run);
    const porch=hallPorch,p=wingPorch,c=eastCourt;
    if(x>=porch.foot && x<=porch.wall && Math.abs(z-porch.centre)<=porch.half)
        return plazaY+c.rise+porch.rise*Math.min(1,(x-porch.foot)/porch.run,(porch.half-Math.abs(z-porch.centre))/porch.run);
    if(z>=p.deck-p.entries[0].run && z<=p.wall && Math.abs(x-p.centre)<=p.half)
        return plazaY+wingRise(x,z);
    if(x>=c.foot && x<=c.end && z>=c.back && z<=c.front)
        return plazaY+courtRise(x,z);
    const r=libraryRamp;
    if (x>=r.west && x<=r.east && z<=r.front && z>=r.back) {
        const first=r.rise*clamp((r.start-z)/(r.start-r.end),0,1);
        const last=z<r.split ? r.finalRise*clamp((x-r.turn)/(r.level-r.turn),0,1) : 0;
        return plazaY+first+last;
    }
    if (x >= bedEdge) {
        const { bottom, top } = fieldSteps;
        return plazaY * clamp((bottom - z) / (bottom - top), 0, 1);
    }
    if (x <= -bedEdge) return plazaY;
    let h = 0;
    for (const s of stairs) h += rise * clamp((s.bottom - z) / (s.bottom - s.top), 0, 1);
    return h;
}

export type Obstacle = { x:number; z:number; w:number; d:number; low:number; high:number; cos:number; sin:number };
export type Point = { x:number; z:number; belowBridge?:boolean };
function rearLimit(x:number) {
    return x>=falls.left && x<=falls.x+falls.half ? falls.back : -181;
}
export const radius = 0.34;
export const walkSpeed = 1.65, runSpeed = 4.2;

export class WalkMap {
    readonly walls:Obstacle[]=[];
    private nearby:Obstacle[]=[];
    private centreX=Infinity;
    private centreZ=Infinity;
    // All campus obstacles are static. Share this list between the camera
    // and the walker's substeps. The normal camera boom is at most 12.6 m.
    private around(x:number,z:number,reach=1) {
        if(reach>14)return this.walls;
        if(Math.abs(x-this.centreX)>4 || Math.abs(z-this.centreZ)>4) {
            this.centreX=x;this.centreZ=z;
            this.nearby=this.walls.filter(b=>{
                const c=Math.abs(b.cos),s=Math.abs(b.sin);
                return Math.abs(x-b.x)<=18+(c*b.w+s*b.d)/2 && Math.abs(z-b.z)<=18+(s*b.w+c*b.d)/2;
            });
        }
        return this.nearby;
    }

    // The same dimensions are used to place the geometry and register its collision.
    // Angle follows the local X axis in the XZ plane. The dining hall, its
    // steps and the diagonal lake path use the same rotation as their meshes.
    wall(x:number,z:number,w:number,d:number,high:number,low=-1,angle=0) {
        this.walls.push({x,z,w,d,low,high,cos:Math.cos(angle),sin:Math.sin(angle)});
        this.centreX=Infinity;
    }

    canStand(x:number,z:number,belowBridge=false) {
        if(!Number.isFinite(x)||!Number.isFinite(z)||x < -107||x > 134||z < rearLimit(x)||z > 24) return false;
        if((z > -4 && Math.abs(x)>30)||(belowBridge && !underDeck(x,z)))return false;
        const y=height(z,x,belowBridge);
        return !this.around(x,z).some(b=>{
            if(y+1.76<=b.low || y>=b.high) return false;
            const dx=x-b.x,dz=z-b.z;
            const rx=Math.max(0,Math.abs(dx*b.cos+dz*b.sin)-b.w/2);
            const rz=Math.max(0,Math.abs(dz*b.cos-dx*b.sin)-b.d/2);
            return rx*rx+rz*rz<(radius-.001)**2;
        });
    }
    // Resolve a capsule footprint against each rectangle. Substeps keep the thinnest
    // fence solid even when a browser resumes after missing a frame.
    move(p: Point, dx: number, dz: number) {
        const count = Math.ceil(Math.hypot(dx, dz) / 0.14);
        for (let step = 0; step < count; step++) {
            const x=p.x,z=p.z,oldY=height(z,x,p.belowBridge);
            p.x=clamp(x+dx/count,-107,134);
            p.z=clamp(z+dz/count,rearLimit(p.x),24);
            // Approach determines the layer. Re-evaluate after sliding around
            // a corner so a rejected move never switches floors.
            const low=oldY<.2 && underDeck(p.x,p.z);
            const y=height(p.z,p.x,low);
            for(const b of this.around(p.x,p.z)) {
                if (y + 1.76 <= b.low || y >= b.high) continue;
                const px=p.x-b.x,pz=p.z-b.z;
                const rx=px*b.cos+pz*b.sin,rz=pz*b.cos-px*b.sin;
                if (Math.abs(rx) >= b.w/2+radius || Math.abs(rz) >= b.d/2+radius) continue;
                const ax = rx - clamp(rx, -b.w/2, b.w/2);
                const az = rz - clamp(rz, -b.d/2, b.d/2);
                const length = Math.hypot(ax, az);
                if (length > 0 && length < radius) {
                    p.x += (ax*b.cos-az*b.sin)*(radius/length-1);
                    p.z += (az*b.cos+ax*b.sin)*(radius/length-1);
                }
            }
            const below=oldY<.2 && underDeck(p.x,p.z);
            // A push from the second of two close obstacles can put the
            // capsule back inside the first. Keep the last safe substep so
            // a saved position can always be restored, even in a tight V.
            if(Math.abs(height(p.z,p.x,below)-oldY)>.09 || !this.canStand(p.x,p.z,below)) {
                p.x=x;p.z=z;
            } else p.belowBridge=below;
        }
    }

    // Intersect a camera boom with padded boxes on all three axes. Test steps
    // separately so a low camera cannot dip below the ramp when walking down.
    clearance(p: Point, y: number, dx: number, dy: number, dz: number, distance: number) {
        let end = distance;
        const reach=Math.max(Math.abs(dx),Math.abs(dz))*distance+.23;
        for(const b of this.around(p.x,p.z,reach)) {
            let lo = 0, hi = end;
            const slab = (v: number, dir: number, min: number, max: number) => {
                if (Math.abs(dir) < 1e-7) return v >= min && v <= max;
                const a = (min-v) / dir, c = (max-v) / dir;
                lo = Math.max(lo, Math.min(a,c));
                hi = Math.min(hi, Math.max(a,c));
                return lo <= hi;
            };
            const x=p.x-b.x,z=p.z-b.z;
            if (slab(x*b.cos+z*b.sin,dx*b.cos+dz*b.sin,-b.w/2-.15,b.w/2+.15)
                && slab(z*b.cos-x*b.sin,dz*b.cos-dx*b.sin,-b.d/2-.15,b.d/2+.15)
                && slab(y, dy, b.low-.15, b.high+.15)) end = lo;
        }
        const low=height(p.z,p.x,p.belowBridge)<.2;
        for (let t = 0.12; t < end + 0.12; t += .12) {
            if (y+dy*t < height(p.z+dz*t,p.x+dx*t,low)+.32) return Math.max(.1,t-.12);
        }
        return Math.max(.1, end);
    }
}

export class Walker {
    x = 0;
    z = startZ;
    belowBridge = false;
    yaw = 0;
    pitch = .032;
    zoom = 6.4;
    facing = 0;
    stride = 0;
    walked = 0;
    reached = false;
    returned = false;

    advance(map: WalkMap, side: number, forward: number, run: boolean, dt: number) {
        const length = Math.hypot(forward, side);
        if (!length) return 0;
        const d = (run ? runSpeed : walkSpeed) * dt / length;
        const x = this.x, z = this.z, s = Math.sin(this.yaw), c = Math.cos(this.yaw);
        map.move(this, d*(side*c + forward*s), d*(side*s - forward*c));
        const dx = this.x-x, dz = this.z-z, moved = Math.hypot(dx,dz);
        if (moved > .0001) {
            const angle = Math.atan2(-dx,-dz) - this.facing;
            this.facing += Math.atan2(Math.sin(angle), Math.cos(angle)) * (1-Math.exp(-17*dt));
            this.stride += moved * (run ? 3.3 : 4.75);
            this.walked += moved;
        }
        if (Math.abs(this.x) < 9 && Math.abs(this.z-flagZ) < 6) this.reached = true;
        if (this.reached && this.z >= startZ-2) this.returned = true;
        return moved;
    }
}
