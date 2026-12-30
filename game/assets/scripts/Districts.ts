import { field, track, stand, gym, ballCourt, teachingBlocks, yiquX, terraces, stairEdges, TierSection } from './Guide';
import { Node } from 'cc';
import { WestCampus } from './WestCampus';
import { Waterside } from './Waterside';
import { Terraces } from './Terraces';
import { Courtyard } from './Courtyard';
import { Auditorium } from './Auditorium';
import { Batch, Palette, V, group, tau, tint } from './Geometry';
import { WalkMap, plazaY, height, fieldSteps, bedEdge, bank, stairs, libraryRamp, gardenSlope, westGround, westLevelEdge, falls, academy, libraryLine, libraryEnd, eastCourt } from './WalkPhysics';

const Y=plazaY;
const cream=0xffe6ba, white=0xfdf6dd, blue=0x356e99, red=0xbb6447;
const wood=0xa96943, ink=0x294951;
const both=[-1,1];

export class Districts {
    private seed=612;
    readonly ripples:Node;
    readonly cascade:Node;
    readonly ball:Node;
    private rand() {
        this.seed=(this.seed*1664525+1013904223)>>>0;
        return this.seed/4294967296;
    }
    private batch(name:string) {return new Batch(group(this.root,name),this.color.solid);}
    constructor(private root:Node,private color:Palette,private map:WalkMap,private labels:Node,private shade:Batch) {
        this.ripples=group(root,'湖面 · 波光');
        this.cascade=group(root,'龙洞湾 · 落水');
        this.ball=group(root,'篮球',ballCourt.x,Y+.16,ballCourt.z);
        const ball=new Batch(this.ball,color.solid);
        ball.oval(0,0,0,.154,.154,.154,0xed782d,10);
        ball.lathe(0,0,0,[[-.014,.157,.157],[.014,.157,.157]],0x713827,10);
        ball.flush();
        this.avenue();
        this.stadium();
        this.courts();
        new Waterside(root,color,map,labels,shade).build(this.ripples,this.cascade);
        new WestCampus(root,color,map,labels,shade).build();
        this.library();
        new Terraces(root,color,map,labels,shade).build();
        new Courtyard(root,color,map,labels,shade).build(this.ripples);
        this.buildings();
    }
    private wall(x:number,z:number,w:number,d:number,h=4) {
        this.map.wall(x,z,w,d,Y+h);
    }
    private avenue() {
        const b=this.batch('麒麟广场与校园步道');
        // Split the old full-height slabs at the riverbank and track descent.
        const slab=(left:number,right:number,far:number,near:number,y:number)=>{
            const w=right-left,d=near-far;
            b.box((left+right)/2,y-2,(near+far)/2,w,4,d,0xbab8a2);
            for(let i=0;i<Math.floor(w/3);i++) for(let j=0;j<Math.floor(d/3);j++)
                b.flat(left+i*3+1.5,y+.006,far+j*3+1.5,2.978,2.978,tint(0xd4c7ac,.955+.07*this.rand()));
        };
        // One floor from the gate to the garden. Recess the pond rather
        // than raising either bank above the street. The low floor extends
        // under the bridge only as far as its abutments.
        const {west,east,near,far,deckEnd,back,bridge}=bank;
        slab(-110,-bedEdge,near,-3,0);
        slab(-110,west,far,near,0);
        slab(east,-bedEdge,far,near,0);
        slab(-110,-bedEdge,bridge,far,0);
        slab(deckEnd,-bedEdge,back,bridge,0);
        slab(deckEnd,-bedEdge,-183,back,Y);
        slab(gardenSlope.head,deckEnd,-183,bridge,Y);
        slab(-110,gardenSlope.head,-183,-94,Y);
        this.westTerrain(b);
        slab(falls.left,falls.x+falls.half,falls.back,-183,Y);
        slab(-bedEdge,bedEdge,-183,-106,Y);
        slab(bedEdge,138,-183,fieldSteps.top,Y);
        slab(bedEdge,138,fieldSteps.top,-3,0);
        for(const [x,z,w,d,y] of [[135,-93,2,181,Y],[-89.5,-182,39,2,Y],[48.6,-182,174.8,2,Y],
            [-69.5,-3,81,2,0],[83.5,-3,109,2,0]]) {
            this.map.wall(x,z,w,d,y+1.1);
            b.box(x,(y+1.1)/2,z,w,y+1.1,d,0x55753e);
        }
        // Keep the campus edge hedge waist-high on both levels.
        this.map.wall(-108,-93,2,181,Y+1.1);
        for(let j=0;j<181;j++){
            const z=-3-j,h=height(z,-108)+1.1;
            b.box(-108,h/2-.15,z,2,h+.3,1.01,0x55753e);
        }
        // Paved upper route behind the flag, clear of the lower bank.
        for(let x=-29;x<49;x++) {
            const z=-63-Math.min(3,Math.max(0,(x-12)*.3));
            for(let j=-1;j<=1;j++) {
                const near=x>=bedEdge?Math.min(fieldSteps.top,z+1.5*j+.745):z+1.5*j+.745;
                const far=z+1.5*j-.745;
                if(near>far)b.flat(x+.5,Y+.023,(near+far)/2,.985,near-far,0xe3d5bc);
            }
        }
        for (const s of both) {
            this.wall(s*31,11.6,1,26,2);
            // Only the raised part of the plaza needs a retaining edge.
            const end=s<0?bank.bridge:fieldSteps.top;
            const start=stairs[1].top, z=(start+end)/2, depth=start-end;
            const edge=s*bedEdge;
            b.box(edge,Y/2,z,.4,Y,depth,0xb8a890);
            b.box(edge,Y+.24,z,.52,.48,depth,cream);
            b.box(edge,Y+.68,z,.48,.44,depth,0x618e46);
            this.map.wall(edge,z,.52,depth,Y+.9);
            for(const z of [-60,-66]) b.flat(s*18,Y+.014,z,22,.16,0xac987a);
            // Keep the central flag sightline clear. The two low wayfinding
            // signs follow the edge of the upper routes to bridge and court.
            const x=21.5*s;
            this.wall(x,-58.82,.29,.29,1.08);
            b.box(x,Y+.56,-58.82,.14,1.12,.148,ink);
            b.box(x,Y+1.219,-58.82,3.26,.646,.156,0x246353);
            this.map.wall(x,-58.82,3.26,.156,Y+1.57,Y+.893);
            b.box(x,Y+1.576,-58.82,3.34,.077,.253,cream);
            this.color.sign(this.labels,s<0?'← 桂花桥  食堂':'篮球场  下操场 →',x,Y+1.222,-58.716,3.024,.417,'#fff0c9');
        }
        this.libraryPorch(b);
        b.flush();
    }

    private westTerrain(b:Batch) {
        // Grid lines coincide with the changes of grade. The back edge
        // follows the rotated hall, so no high slab protrudes into the lane.
        const {head,treeLine}=gardenSlope;
        for(let x=-110;x<head;x++) {
            const strip=(z:number,r:number,q:number,s:number,c:number)=>{
                const a:V=[x,westGround(x,z),z],u:V=[x+1,westGround(x+1,r),r];
                const v:V=[x+1,westGround(x+1,s),s],w:V=[x,westGround(x,q),q];
                b.quad(a,u,v,w,c);
            };
            strip(bank.bridge,bank.bridge,treeLine,treeLine,0xd2c6b1);
            const left=westLevelEdge(x),right=westLevelEdge(x+1);
            for(let k=0;k<12;k++){
                const a=(left-treeLine)/12,q=(right-treeLine)/12;
                strip(treeLine+a*k,treeLine+q*k,treeLine+a*(k+1),treeLine+q*(k+1),
                    (x+k)%2===0?0xd8cbb2:0xd4c7ac);
            }
            strip(left,right,-94,-94,0xd6c8ad);
        }
    }

    private libraryPorch(b:Batch) {
        const r=libraryRamp;
        const {west,east,front,start,end,split,back,turn,level,rise,finalRise}=r;
        const w=east-west,x=(east+west)/2,d=front-back,z=(front+back)/2;
        const landing=Y+rise,high=landing+finalRise,cap=Y+5.02;
        const glass=new Batch(group(this.root,'图书馆坡道 · 玻璃顶'),this.color.shadow,.43);
        const rows=[front,start,start+(end-start)/3,start+(end-start)*2/3,end,split,back+.17];
        const trim=0xe4e4d6,metal=0x47534f;
        // Enter to the left from the square. Follow the long incline, turn
        // left around the divider and climb the short return on the right.
        b.flat(x,Y+.024,(front+start)/2,w,front-start,0xa59f94);
        b.flat(x,Y+.024,(start+end)/2,w,start-end,0x918d86,landing+.024);
        b.flat(x,landing+.024,(end+split)/2,w,end-split,0xaca79b);
        for(let j=0;j<4;j++) for(let i=0;i<5;i++){
            const a=west+(i+.5)*w/5;
            b.flat(a,Y+.027,front-(j+.5)*(front-start)/4,w/5-.013,(front-start)/4-.013,(i+j)%3?0xc2bfb5:0xc8c4b9);
            b.flat(a,landing+.027,end-(j+.5)*(end-split)/4,w/5-.013,(end-split)/4-.013,(i+j)%2?0xbab9ac:0xc2bdae);
        }
        const finish=(a:number,h:number,c:number,k:number,color:number)=>{
            b.quad([a,h+.027,split],[c,k+.027,split],[c,k+.027,back],[a,h+.027,back],color);
        };
        finish(west,landing,turn,landing,0xbab5aa);
        finish(turn,landing,level,high,0xa7a297);
        finish(level,high,east,high,0xc9c4b8);
        for(let i=0;i<10;i++){
            const a=turn+(level-turn)*(i+.5)/10;
            b.flat(a,height(split-.6,a)+.036,(split+back)/2,.023,split-back-.42,0x8c8579);
        }
        // Follow the same grade as WalkPhysics right up to both landings.
        const rampStrip=(a:number,q:number,u:number,len:number,dy:number,c:number)=>{
            b.flat(a,height(q,x)+dy,q-len/2,u,len,c,height(q-len,x)+dy);
        };
        for(let i=0;i<12;i++){
            const len=(start-end)/12,q=start-i*len;
            for(const side of both)
                rampStrip(x+side*1.09,q,2.163,len-.018,.028,i%3?0xb3afa7:0xbcb8ad);
            for(let k=0;k<4;k++)rampStrip(x,q-len*(k+.48)/4,4.37,.026,.031,0x979389);
        }
        for(const side of both) {
            rampStrip(x+side*(w/2-.63),start,.385,start-end,.029,0x797b76);
            rampStrip(x+side*(w/2-.835),start,.055,start-end,.035,0xe1d6b6);
        }
        const barrier=(a:number,s:number,n:number,f:number,h0:number,h1:number)=>{
            // A sloping coping, rather than horizontal ledges at each bay.
            for(const dir of both){
                const u=a+.126*dir;
                const p:V=[u,Y,n],q:V=[u,Y,f],r:V=[u,h1,f],v:V=[u,h0,n];
                if(dir>0)b.quad(p,q,r,v,0x844f3f,0xb36a4d);
                else b.quad(q,p,v,r,0x804b3e,0xaf684d);
            }
            b.flat(a,h0,(n+f)/2,.361,n-f,0xdcd9c7,h1);
            const u=a+s*.16,mid=(n+f)/2,cy=(h0+h1)/2;
            b.box(u,cy-.369,mid,.119,.706,n-f-.68,0x553732);
            b.box(u+s*.073,cy-.353,mid,.027,.614,n-f-.758,0xa03b34);
            for(const k of both)b.box(u+s*.092,cy-.353+k*.275,mid,.021,.031,n-f-.85,0xe3b46e);
            for(let i=0;i<18;i++)b.box(u+s*.096,cy-.359,f+.5+(n-f-1)*i/17,.02,.382,.032,0xc65c49);
        };
        for(const a of [west,east]) {
            const s=a===east?1:-1, near=s>0?start:front;
            this.wall(a,(near+back)/2,.32,near-back,3.02);
            for(let j=s>0?1:0;j<rows.length-1;j++){
                const n=rows[j],f=rows[j+1];
                const h0=height(n,a)+.742+(n===split && s>0?finalRise:0),h1=height(f,a)+.742;
                barrier(a,s,n,f,h0,h1);
            }
            // The handrail follows the inclined floor. Extend each end over
            // level paving to keep the change in direction visible.
            const rail=a-s*.316;
            for(const h of [.72,1.024]){
                b.flat(rail,Y+h,(start+end)/2,.089,start-end,0xc9d1c8,landing+h);
                for(const edge of both) {
                    const px=rail+.044*edge;
                    const p:V=[px,Y+h-.068,start], q:V=[px,Y+h,start];
                    const u:V=[px,landing+h,end], v:V=[px,landing+h-.068,end];
                    if(edge>0)b.quad(q,p,v,u,0x556762,0x8d9e98);
                    else b.quad(p,q,u,v,0x556762,0x8d9e98);
                }
                b.box(rail,Y+h-.032,start+.153,.089,.068,.306,0xb7c4be);
                b.box(rail,landing+h-.032,end-.173,.089,.068,.346,0xb7c4be);
            }
            for(let i=0;i<=9;i++){
                const q=start+(end-start)*i/9;
                b.box(rail,height(q,x)+.511,q,.053,1.012,.055,0x586a66);
            }
            // B05: deep brick piers with a pale edge strip, under two white
            // beams. Keep the east side of the first bay fully open.
            for(const q of rows){
                b.box(a,Y+2.651,q,.514,5.302,.978,0xa95d43);
                b.box(a+s*.257,Y+2.65,q+.419,.084,5.3,.146,trim);
                b.box(a-s*.247,Y+2.65,q-.428,.067,5.3,.122,0xd5cfc0);
                b.box(a,Y+.178,q,.571,.356,1.01,0x654c42);
                b.box(a,cap-.338,q,.56,.176,1.018,0x814938);
                this.wall(a,q,.551,.976,5.49);
                if(q<=start && q>back+.25) {
                    const cy=height(q,a)+1.886,px=a+s*.276;
                    b.box(px,cy,q,.058,.741,.52,0x823e34);
                    b.box(px+s*.04,cy,q,.026,.671,.46,0xf1ecdc);
                    b.oval(px+s*.063,cy+.145,q,.02,.103,.099,0x943d36,8);
                    for(let j=0;j<3;j++)b.box(px+s*.069,cy-.041-j*.088,q,.02,.036,.323,0x837b68);
                }
            }
            b.box(a,cap-.103,z,.361,.334,d+.69,trim);
            b.box(a,cap+.56,z,.164,.139,d+.714,0xc9d2cc);
            glass.box(a,cap+.254,z,.042,.481,d,0x639da0);
        }
        // The near end is a framed screen. Looking along the incline one
        // can still see the trees and the open space on the other side.
        b.box(x,Y+.254,front,w,.508,.345,0x935539);
        b.box(x,Y+.53,front,w,.088,.411,trim);
        this.wall(x,front,w,.34,.59);
        this.wall(x+.51,front,w-1.934,.167,5.07);
        // End pier visible in H03 beside the open first bay.
        b.box(west+.594,Y+2.402,front,1.107,4.803,.486,0xaa6246);
        b.box(west+1.134,Y+2.402,front,.098,4.804,.529,trim);
        this.wall(west+.594,front,1.107,.49,5.1);
        for(const a of [west+1.48,x+.73,east-.49]){
            b.box(a,Y+2.717,front,.133,4.341,.164,metal);
            b.box(a,Y+.644,front,.221,.187,.223,metal);
        }
        for(let i=-5;i<=10;i++)b.box(x+i*.211,Y+2.854,front,.035,4.618,.053,metal);
        for(const h of [.67,1.35,4.44,4.89])b.box(x+.51,Y+h,front,w-1.934,.076,.112,metal);
        for(const s of both){
            b.box(x+.55+s*.872,Y+4.647,front,1.421,.216,.092,0x58665e);
            b.box(x+.55+s*.872,Y+4.647,front,1.267,.124,.111,0xc4ac81);
        }
        // End of the long climb and the raised return beside the glass doors.
        const divider=(east+turn)/2;
        b.box(divider,landing+.264,split,east-turn,.528,.206,0x985e46);
        b.box(divider,landing+.546,split,east-turn+.057,.083,.246,0xd9d4c2);
        for(let i=0;i<=12;i++){
            const a=turn+(east-turn)*i/12;
            b.box(a,landing+.915,split,.043,.731,.053,metal);
        }
        for(const h of [.678,.95,1.266])b.box(divider,landing+h,split,east-turn+.1,.062,.071,0x718781);
        b.box(turn,landing+.667,split,.13,1.335,.157,metal);
        this.wall(divider,split,east-turn,.217,rise+1.36);
        b.box(x,Y+.82,back+.04,w,1.64,.22,red);
        this.wall(x,back+.09,w,.2,5.6);
        b.box(x,high+1.724,back+.37,w,3.51,.28,0x5d675f);
        for(let j=0;j<5;j++){
            const a=west+(j+.5)*w/5;
            b.panel(a,high+1.36,back+.532,w/5-.036,2.68,0x1d3937,0x86a296);
            b.panel(a,high+3.046,back+.532,w/5-.036,.619,0x5e8179,0x365453);
            b.box(a,high+2.703,back+.545,w/5,.077,.068,trim);
        }
        for(const a of [-22.65,-21.63]){
            b.box(a,high+1.32,back+.65,.99,2.64,.12,0x344544);
            b.panel(a,high+1.52,back+.72,.922,2.148,0x2b4645,0x75968c);
            b.box(a,high+1,back+.75,.94,.075,.058,trim);
            b.box(a+(a<-22?.38:-.38),high+1.292,back+.79,.045,.58,.062,0xd4b888);
        }
        this.wall(-22.14,back+.65,2.08,.17,4.32);
        b.box(-22.14,high+2.78,back+.661,2.207,.239,.201,0x5a5345);
        b.box(-22.14,high+2.698,back+.78,1.774,.05,.112,0xfee1a2);
        // Each glass panel has a narrow rebate and a reflected edge. The
        // two faces let the same roof read from the ground and from above.
        for(const q of rows) {
            b.box(x,cap-.102,q,w+.69,.297,.201,trim);
            b.box(x,cap+.273,q,w+.65,.543,.099,0xc8d2cb);
            b.box(x,cap-.268,q,1.177,.049,.162,0xfff2ce);
            const u=q-.47,v=q===rows[rows.length-1]?back:q-.698;
            if(u>back && v>back && q!==front && q!==end)this.shade.flat(x,height(u,x)+.051,(u+v)/2,w-.28,u-v,
                0x514d54,height(v,x)+.051);
        }
        for(let i=0;i<=4;i++)b.box(west+i*w/4,cap+.49,z,.082,.142,d,0xd1ded9);
        for(let j=0;j<rows.length-1;j++) {
            const n=rows[j],f=rows[j+1],mid=(n+f)/2;
            b.box(x,cap+.49,mid,w,.117,.079,0xbacad0);
            for(let k=0;k<4;k++)for(const dir of both){
                const a=west+(k+.5)*w/4;
                glass.flat(a,cap+.464,mid,w/4-.063,(n-f-.086)*dir,(j+k)%3?0x7fb5b2:0x6aa9ad);
                glass.flat(a-w/8+.079,cap+.466,mid,.053,(n-f-.182)*dir,0xe0f3e9);
            }
        }
        this.map.wall(x,z,w+.56,d+.4,cap+.63,cap-.306);
        glass.flush();
    }

    private arc(b:Batch,x:number,z:number,inner:number,outer:number,a:number,end:number,y:number,c:number,n=32) {
        const point=(i:number,r:number):V=>{
            const t=a+(end-a)*i/n;
            return [x+Math.cos(t)*r,y,z+Math.sin(t)*r];
        };
        for(let i=0;i<n;i++) b.quad(point(i,outer),point(i,inner),point(i+1,inner),point(i+1,outer),c);
    }
    // Moulded bucket seats in D01 and D08 have a low curled back and a
    // shadow under the front lip. Local +u runs along the row, +v uphill.
    private seat(b:Batch,x:number,y:number,z:number,dx:number,dz:number,c:number) {
        const p=(u:number,v:number,h:number):V=>[x+dx*u+dz*v,y+h,z+dz*u-dx*v];
        const l=p(-.21,-.205,.124),r=p(.21,-.205,.124);
        const a=p(-.236,.088,.094),d=p(.236,.088,.094);
        const f=p(-.209,.199,.219),g=p(.209,.199,.219);
        b.quad(l,r,d,a,tint(c,1.16),tint(c,.84));
        b.quad(a,d,g,f,tint(c,.79),tint(c,1.1));
        b.quad(p(-.185,-.169,0),p(.185,-.169,0),r,l,tint(c,.38),tint(c,.78));
        b.quad(f,g,p(.19,.15,0),p(-.19,.15,0),tint(c,.83),tint(c,.54));
        for(const s of both) {
            const front=s>0?r:l, rear=s>0?g:f,mid=s>0?d:a;
            const low=p(s*.188,.152,0),foot=p(s*.185,-.169,0);
            if(s>0)b.quad(foot,low,mid,front,tint(c,.65));
            else b.quad(low,foot,front,mid,tint(c,.65));
            if(s>0)b.quad(low,rear,mid,mid,tint(c,.78));
            else b.quad(low,mid,rear,rear,tint(c,.78));
        }
    }
    private openSeating(b:Batch) {
        // Adjacent blocks share their end sections. Interpolate each riser
        // separately to fan the seats out around the two different bends.
        const rows=12;
        const at=(a:TierSection,t:number,level:number):V=>
            [a[0]+t*(a[2]-a[0]),Y*a[4]*level,a[1]+t*(a[3]-a[1])];
        const first=terraces[0].sections[0],endBank=terraces[terraces.length-1].sections;
        const last=endBank[endBank.length-1];
        for(const {color,sections} of terraces)for(let i=1;i<sections.length;i++){
            const a=sections[i-1],d=sections[i];
            for(let j=1;j<=rows;j++){
                const lo=(j-1)/rows,hi=j/rows;
                const l=at(a,lo,hi),r=at(d,lo,hi),u=at(a,hi,hi),v=at(d,hi,hi);
                b.quad(at(a,lo,lo),at(d,lo,lo),r,l,0x776e65,0x908679);
                b.quad(l,r,v,u,0xc4b8a3,0xb1a492);
                b.quad([l[0],l[1]+.006,l[2]],[r[0],r[1]+.006,r[2]],
                    at(d,lo+.009,hi+.002),at(a,lo+.009,hi+.002),0xe1d8c5);
                if(j===rows)b.quad(at(d,1,0),at(a,1,0),u,v,0x958977);
                if(a===first||a===stairEdges[1])
                    b.quad(at(a,hi,0),at(a,lo,0),l,u,0x998e80);
                if(d===last||d===stairEdges[0])
                    b.quad(at(d,lo,0),at(d,hi,0),v,r,0x998e80);
                const p=at(a,(lo+hi)/2,hi),q=at(d,(lo+hi)/2,hi);
                const dx=q[0]-p[0],dz=q[2]-p[2],len=Math.hypot(dx,dz);
                const count=Math.max(1,Math.floor(len/.528));
                for(let k=0;k<count;k++) {
                    const t=(k+.5)/count;
                    const shade=.94+((k*17+j*13+i*7)%9)*.014;
                    this.seat(b,p[0]+dx*t,p[1]+(q[1]-p[1])*t,p[2]+dz*t,dx/len,dz/len,tint(color,shade));
                }
            }
            // Short steps along each edge keep the capsule out of the rows
            // without leaving a rectangular obstacle across the outer lane.
            for(let row=0;row<rows;row+=3) {
                const p=at(a,row/rows,0),q=at(d,row/rows,0);
                const u=at(a,(row+3)/rows,1),v=at(d,(row+3)/rows,1);
                const n=Math.ceil(Math.hypot(p[0]-q[0],p[2]-q[2])/1.35);
                for(let k=0;k<n;k++){
                    const bounds=(axis:number)=>{
                        const span=(l:V,r:V,t:number)=>l[axis]+(r[axis]-l[axis])*t/n;
                        const values=[span(p,q,k),span(p,q,k+1),span(u,v,k),span(u,v,k+1)];
                        const l=Math.min(...values),r=Math.max(...values);
                        return [(l+r)/2,r-l];
                    };
                    const [x,w]=bounds(0),[z,depth]=bounds(2);
                    this.map.wall(x,z,w,depth,(row+3)/rows*Math.max(u[1],v[1])+.22);
                }
            }
        }
    }
    private trackPlanting(b:Batch) {
        // D02/D08: foliage sits just above the last blue row. Keep the
        // gate path, stair landing, outside walk and the gym porch clear.
        const tree=(x:number,z:number,r:number,i:number)=>{
            const y=height(z,x),c=[0x467845,0x51813b,0x377155,0x647f38,0x4b803e][i%5];
            b.lathe(x,y,z,[[0,.32,.32],[1,.28,.28]],0xddd7bc,7);
            b.lathe(x,y,z,[[1,.28,.28],[r+.5,.19,.19],[r*1.6,.1,.1]],wood,7);
            for(let j=0;j<6;j++){
                const a=i*2.72+j*tau/5,span=j===5?0:r*.54;
                const h=y+1.56+r*(j===5?2.28:1.62+.1*(j%3));
                b.oval(x+span*Math.cos(a),h,z+span*Math.sin(a),r*.76,r*.86,r*.71,
                    tint(c,j===5?1.17:.86+.07*j),8,a);
            }
            this.map.wall(x,z,.66,.66,y+r*3.2);
            if(y===0)this.shade.disc(x-1.12,.052+i*.0002,z,r*1.38,r*.85,0x314c42);
        };
        // Plant on the outside of the two banks, leaving the last rows
        // unobstructed. The east side has a longer continuous tree line.
        for(const [x,z,r,i] of [[31.4,-23.8,3.95,1],[29.95,-31,4.15,2],[31.3,-40.2,3.65,3],
            [31,-47,3.9,4],[31,-56.7,3.15,1],[36,-64.9,2.8,2],[49.7,-65.2,2.85,5],
            [55,-65,2.7,1],[99.8,-65,2.65,2],[107,-65,3.85,4],[114,-62.5,4.1,3],
            [118,-56.5,3.85,5],[109,-8.3,3.4,3]])tree(x,z,r,i);
        for(let i=0;i<=10;i++){
            const angle=-.67+.145*i;
            tree(93+33.8*Math.cos(angle),field.z+33.8*Math.sin(angle),3.95+.41*(i%4),i);
        }
        for(const {sections} of terraces)for(let i=1;i<sections.length;i++){
            const a=sections[i-1],d=sections[i];
            const edge=(p:TierSection,out:number,up:number):V=>{
                const dx=p[2]-p[0],dz=p[3]-p[1],s=out/Math.hypot(dx,dz);
                return [p[2]+dx*s,Y*p[4]+up,p[3]+dz*s];
            };
            // Concrete coping and the trimmed hedge seen above the outside rows.
            for(const [lo,hi,w,c] of [[0,.26,.38,0xdacdb1],[.26,.83,.71,0x618a3d]]){
                b.quad(edge(a,0,lo),edge(d,0,lo),edge(d,0,hi),edge(a,0,hi),tint(c,.76),c);
                b.quad(edge(a,0,hi),edge(d,0,hi),edge(d,w,hi),edge(a,w,hi),tint(c,1.12));
                b.quad(edge(d,w,lo),edge(a,w,lo),edge(a,w,hi),edge(d,w,hi),tint(c,.8));
                b.quad(edge(a,w,lo),edge(a,0,lo),edge(a,0,hi),edge(a,w,hi),c);
                b.quad(edge(d,0,lo),edge(d,w,lo),edge(d,w,hi),edge(d,0,hi),c);
            }
            const l=edge(a,.34,0),r=edge(d,.34,0);
            this.map.wall((l[0]+r[0])/2,(l[2]+r[2])/2,Math.abs(l[0]-r[0])+.68,
                Math.abs(l[2]-r[2])+.68,Math.max(l[1],r[1])+.83);
        }
    }
    private trackAccess(b:Batch) {
        this.openSeating(b);
        this.trackPlanting(b);
        // H05: the descent opens out towards the plaza between the short
        // white/yellow wedge and the long pink block.
        const {top,bottom}=fieldSteps,count=24,depth=(bottom-top)/count;
        const edge=(side:number,t:number)=>stairEdges[side][0]+(stairEdges[side][2]-stairEdges[side][0])*t;
        for(let i=0;i<count;i++) {
            const z=bottom-i*depth,y=Y*(i+1)/count;
            const l=edge(0,i/count),r=edge(1,i/count);
            b.quad([l,y-Y/count,z],[r,y-Y/count,z],[r,y,z],[l,y,z],0x8b8178);
            b.quad([l,y,z],[r,y,z],[edge(1,(i+1)/count),y,z-depth],[edge(0,(i+1)/count),y,z-depth],0xc1b5a2);
            b.flat(43,y+.005,z-.04,r-l,.072,0xe9dbbe);
        }
        for(const [l,r] of [[bedEdge,39.8],[46.2,stand.left],[stand.right,138]])
            b.flat((l+r)/2,.012,(top+bottom)/2,r-l,bottom-top,0xb0a289,Y+.012);
        // Close the small triangular returns under the two stair edges.
        for(const s of both) {
            const x=43+3.2*s;
            b.quad([x,0,bottom],[x-.9*s,0,bottom],[x,Y,top],[x,Y,top],0xb0a289);
        }
        for(let x=49;x<104;x++) for(const s of both)
            b.flat(x+.5,Y+.026,stand.walk+s*.61,.987,1.20,0xe5d7bf);
        for(const s of both)b.flat(76.5,Y+.029,stand.walk+s*1.22,55,.078,0xaa9577);
    }
    private grandstand(b:Batch) {
        // D12: both flights continue through the brickwork. Use the same
        // height profile as the descent further west, including the landings.
        const {top,bottom}=fieldSteps, {left,right,aisles,width,back}=stand;
        const x=field.x, half=width/2, run=bottom-top, depth=run/24;
        const steel=0x638087, brick=0x9c4f3e, stone=0xb6aca0;
        for(const a of aisles) {
            for(let i=0;i<24;i++){
                const z=bottom-(i+.5)*depth,y=height(z,a)+.045;
                b.box(a,y/2,z,width,y,depth,0x928f89);
                b.flat(a,y+.006,z+depth*.39,width-.36,.072,0xe1d6bb);
                for(const s of both)b.box(a+s*(half-.11),y/2+.09,z,.22,y+.18,depth,brick);
            }
            // Low brick edges and two continuous handrails.
            for(const s of both) {
                const t=a+s*(half-.11);
                this.map.wall(t,(top+bottom)/2,.22,run,Y+1);
                for(let i=0;i<=6;i++) {
                    const z=bottom-.24-(run-.48)*i/6;
                    b.box(t,height(z,t)+.58,z,.068,.84,.068,steel);
                }
                b.flat(t,1.03,(top+bottom)/2,.11,run,0xdbe0d7,Y+1.03);
                for(const k of both) {
                    const u=t+k*.055, lo=k>0?bottom:top, hi=k>0?top:bottom;
                    const y=height(lo,t)+1.03,h=height(hi,t)+1.03;
                    b.quad([u,y-.086,lo],[u,h-.086,hi],[u,h,hi],[u,y,lo],steel);
                }
            }
            b.flat(a,Y+.03,(top+back)/2,width,top-back,0x998e7e);
            for(const s of both) {
                b.box(a+s*(half+.19),4.67,-62.36,.4,6,.53,cream);
                b.box(a+s*(half+.68),6.08,-62.02,.64,1.5,.56,0x23323d);
            }
        }
        // Each block stops at an aisle. Keep the track-side collision low
        // enough for the chase camera to look down over the rows.
        const block=(l:number,r:number,centre:boolean)=>{
            const w=r-l,c=(l+r)/2;
            const rows=centre?8:12,step=7.65/rows;
            for(let i=0;i<rows;i++) {
                const z=bottom-.05-(i+.5)*step,y=Y*(i+1)/rows;
                b.box(c,y/2,z,w,y,step,0x9e968e);
                b.flat(c,y+.007,z+step*.44,w,.071,0xd2c5b3);
                this.map.wall(c,z,w,step,y+.22);
                if(centre && i>=5)continue;
                const n=Math.floor(w/.54);
                for(let j=0;j<n;j++) {
                    const u=l+(j+.5)*w/n;
                    const color=centre?(i%2?0xcf5345:0xdf7664):(i%2?0xf4b33e:0xe99d36);
                    this.seat(b,u,y,z,1,0,color);
                }
            }
            if(centre) {
                b.box(c,Y-.67,-61,w,1.34,3,0xb1a590);
                this.map.wall(c,-61,w,3,Y+1);
                for(let i=0;i<=36;i++)b.box(l+i*w/36,Y+.48,-59.51,.055,.96,.061,steel);
                for(const h of [.32,.68,.99])b.box(c,Y+h,-59.51,w,.065,.08,white);
            }
        };
        block(left,aisles[0]-half,false);
        block(aisles[0]+half,aisles[1]-half,true);
        block(aisles[1]+half,right,false);
        // D09 central recess is visible beyond the podium rail. It is
        // separate from the two confirmed public passages.
        const face=-62.5, mid=(face+back)/2;
        for(const [l,r] of [[left,aisles[0]-half],[aisles[0]+half,x-1.55],
            [x+1.55,aisles[1]-half],[aisles[1]+half,right]]) {
            const w=r-l,c=(l+r)/2;
            b.box(c,3.96,mid,w,7.92,face-back,red);
            this.map.wall(c,mid,w,face-back,7.92);
            for(const s of both) {
                const z=s>0?face:back;
                b.box(c,5.57,z+s*.052,w-.38,1.48,.13,0x294852);
                for(let i=1;i<12;i++)b.box(l+i*w/12,5.57,z+s*.125,.063,1.5,.053,steel);
                b.box(c,4.82,z+s*.15,w-.36,.085,.22,cream);
                for(const u of [l+.16,c,r-.16])b.box(u,5.72,z+s*.12,.29,4.31,.26,0xe1c9aa);
            }
        }
        b.box(x,Y-.39,mid,3.1,.78,face-back,stone);
        for(const h of [.38,.76,1.03])b.box(x,Y+h,back,3.1,.06,.066,steel);
        this.map.wall(x,mid,3.1,face-back,Y+1.05);
        // Coloured sporting figures along the low wall in D10. Keep them
        // tight to the brickwork rather than in the walking passages.
        for(const s of both)for(const k of [8,18.55]){
            const cx=x+k*s, c=k===8?0x1c547b:0xe7aa32;
            const limb=(x0:number,y0:number,x1:number,y1:number,w:number)=>{
                const len=Math.hypot(x1-x0,y1-y0);
                const dx=w*(y1-y0)/len,dy=w*(x0-x1)/len;
                const p=(u:number,h:number):V=>[cx+s*u,3.61+h,face+.31];
                const a=p(x0+dx,y0+dy),b0=p(x1+dx,y1+dy),d=p(x0-dx,y0-dy),e=p(x1-dx,y1-dy);
                if(s>0)b.quad(a,b0,e,d,c);else b.quad(d,e,b0,a,c);
            };
            b.oval(cx+s*.25,4.65,face+.31,.103,.11,.068,c,7);
            limb(0,.5,.17,.86,.104);
            limb(.17,.85,.43,.7,.048);limb(.43,.7,.57,.88,.04);
            limb(.14,.84,-.17,.85,.045);limb(-.17,.85,-.35,.67,.043);
            limb(0,.5,.36,.55,.07);limb(.36,.55,.46,.17,.05);
            limb(0,.52,-.24,.2,.064);limb(-.24,.2,-.59,.14,.05);
        }
        b.box(x,7.82,mid,right-left,.9,face-back,brick);
        this.map.wall(x,mid,right-left,face-back,8.27,7.37);
        b.box(x,7.2,face+.22,13,.9,.25,0x24363e);
        b.panel(x,7.2,face+.36,12.8,.72,0x12272d);
        // Blue sheet canopy, pale fascia and open steel trusses.
        const span=right-left+1.6;
        b.box(x,9.3,-59.55,span,.32,15.1,0x277bb5);
        b.box(x,9.09,-52.02,span,.24,.22,white);
        this.map.wall(x,-59.55,span,15.1,9.46,8.12);
        for(let j=0;j<=9;j++)b.box(x,9.07,-52.5-1.55*j,span,.11,.12,steel);
        for(const k of [-19.8,-15.6,-10.4,-1.7,1.7,10.4,15.6,19.8]){
            const u=x+k;
            b.box(u,8.26,-59.55,.13,.13,14.34,ink);
            b.box(u,9.02,-59.55,.15,.14,14.34,steel);
            for(let j=0;j<14;j++){
                const z=-52.43-j*1.02,y=j%2?8.26:9.02,h=17.28-y;
                for(const s of both) {
                    const a=s>0?z:z-1.02,c=s>0?z-1.02:z,v=s>0?y:h,t=s>0?h:y;
                    b.quad([u,v-.054,a],[u,t-.054,c],[u,t+.054,c],[u,v+.054,a],steel);
                }
            }
        }
    }
    private sprintStart(b:Batch,lane:number) {
        // D07: the straight markings continue across the curve nearest the
        // tall apartment blocks. Numbers are painted flat, facing the start.
        const start=field.x+24.7,z=field.z-track.inner;
        const digit=(n:number,x:number,u:number,w:number)=>{
            const bars=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'][n];
            const h=.24;
            for(const [i,k] of ['a','g','d'].entries())
                if(bars.includes(k))b.flat(x+(i-1)*h,.063,u,.046,w+.039,white);
            for(const [i,k] of ['b','c','f','e'].entries())
                if(bars.includes(k))b.flat(x+(i%2-.5)*h,.063,u+(i<2?-1:1)*w/2,h,.04,white);
        };
        b.flat(start,.055,field.z-18.6,.078,7.2,white);
        b.flat(start-3.25,.055,field.z-18.6,.055,7.2,white);
        for(let i=0;i<=track.lanes;i++) {
            const q=z-i*lane;
            for(let j=0;j<11;j++)b.flat(start-.19-.78*j,.05,q,.35,.035,0xf1e7cd);
            if(!i)continue;
            if(i===10) {
                digit(1,start+.495,q+lane*.5+.22,.155);
                digit(0,start+.495,q+lane*.5-.11,.204);
            } else digit(i,start+.495,q+lane*.5,.29);
        }
    }
    private stadium() {
        const b=this.batch('运动区 · 跑道和看台');
        const {x,z}=field;
        this.trackAccess(b);
        // D07: red aprons continue past the lane lines to the seats. Keep the
        // paving at the gate above this layer, and both approaches level.
        const apron=0xb96a57, outer=23.75,lane=(track.outer-track.inner)/track.lanes;
        b.flat(x,.015,z,32,outer*2,apron);
        b.flat(50,.018,-48.43,22,12.86,apron);
        b.flat(77,.019,-54.56,56,.59,apron);
        for(let i=0;i<16;i++) b.flat(x+(i-7.5)*2.9,.021,z,2.9,26,i%2?0x81ad4a:0x739f41);
        for(const s of both) {
            const a=s===1?-tau/4:tau/4;
            this.arc(b,x+s*16,z,0,outer,a,a+tau/2,.017,apron,64);
            // Two triangular patches inside the bend furthest from the gate.
            const corner=(u:number,v:number):V=>[x+u,.023,z+s*v];
            const verts=[corner(23.83,1.34),corner(23.83,10.2),corner(24.28,10.52),
                corner(27.12,7.18),corner(29.73,1.62),corner(29.45,1.12),corner(24.21,.95)];
            if(s<0)verts.reverse();
            const centre=corner(25.67,4.3);
            const inset=(v:V):V=>[v[0]*.93+centre[0]*.07,.023,v[2]*.93+centre[2]*.07];
            for(let j=0;j<verts.length;j++){
                const p=verts[j],q=verts[(j+1)%verts.length];
                b.quad(p,q,inset(q),inset(p),0xb39768);
                b.quad(inset(p),inset(q),centre,centre,0x96904e,0x8da346);
            }
            this.arc(b,x+s*16,z,track.inner,track.outer,a,a+tau/2,.026,0xba5248,64);
            b.flat(x,.026,z+s*18.6,32,7.2,0xba5248);
            this.arc(b,x+s*16,z,22.32,22.52,a,a+tau/2,.03,0xdcb9a2,64);
            b.flat(x,.03,z+s*22.42,32,.2,0xdcb9a2);
            for(let i=0;i<24;i++){
                const t=a+(i+.5)*tau/48;
                this.arc(b,x+s*16,z,22.37,22.46,t-.008,t+.008,.036,0x785d54,1);
            }
            for(let i=0;i<track.lanes;i++){
                const t=a+.66+i*.068,r=track.inner+i*lane;
                this.arc(b,x+s*16,z,r,r+lane,t,t+.004,.043,white,1);
                this.arc(b,x+s*16,z,r+.21,r+lane-.21,t+.019,t+.024,.043,0xf4bd63,1);
            }
            for(let j=0;j<=track.lanes;j++) {
                const r=track.inner+j*lane;
                this.arc(b,x+s*16,z,r-.021,r+.021,a,a+tau/2,.037,white,64);
                b.flat(x,.037,z+s*r,32,.042,white);
            }
            b.flat(x+s*22,.034,z,.095,24,white);
            b.flat(x,.034,z+s*12,44,.095,white);
            for(const u of both) {
                b.flat(x+s*19.5,.036,z+u*6,5,.095,white);
                b.box(x+s*22,1.18,z+u*3,.11,2.36,.11,white);
                this.map.wall(x+s*22,z+u*3,.14,.14,2.38);
            }
            b.flat(x+s*17,.035,z,.1,12,white);
            b.box(x+s*22,2.38,z,.11,.105,6.12,white);
            for(let j=0;j<=18;j++) b.box(x+s*23,1.18,z-3+j/3,.025,2.36,.025,white);
            for(let j=0;j<=7;j++) b.box(x+s*23,.13+.3*j,z,.02,.024,6,white);
            this.map.wall(x+22.92*s,z,.2,6,2.4);
            b.box(x+s*22.5,2.32,z,1.1,.06,6.12,0xb1c8be);
        }
        b.flat(x,.037,z,.095,24,white);
        this.arc(b,x,z,3.97,4.04,0,tau,.04,white,48);
        b.disc(x,.041,z,.13,.13,white);
        b.flat(x,.046,z+18.6,.38,7.2,white);
        for(let i=0;i<track.lanes;i++) {
            b.flat(x-1.1,.046,z+track.inner+(i+.5)*lane,1.2,.15,0xffc462);
        }
        this.sprintStart(b,lane);
        this.grandstand(b);
        for (const [a,d] of [[35,-10.6],[50,-65.8],[119,-60],[119,-9.7]]) {
            const base=height(d,a),h=18;
            b.lathe(a,base,d,[[0,.24,.24],[h,.12,.12]],0xf4f0df,8);
            b.lathe(a,base,d,[[h-.48,.22,.22],[h,1.08,1.08]],0x899494,8);
            for(let i=0;i<8;i++){
                const t=i*tau/8,u=a+Math.cos(t)*.94,v=d+Math.sin(t)*.94;
                b.box(u,base+h+.27,v,.56,.64,.56,0x52636b);
                b.box(u,base+h+.12,v,.58,.3,.58,0xffedc5);
            }
            this.map.wall(a,d,.46,.46,base+h+.6);
        }
        b.flush();
    }
    private courts() {
        const b=this.batch('露天球场与体育馆');
        const z=ballCourt.z;
        for(const offset of [-19,0,19,38]) {
            const x=ballCourt.x+offset;
            b.flat(x,Y+.02,z,18.96,27.6,0x398983);
            b.flat(x,Y+.028,z,14,.083,white);
            b.disc(x,Y+.032,z,1.86,1.86,0xb0574a,32);
            this.arc(b,x,z,1.82,1.91,0,tau,Y+.04,white);
            for (const s of both) {
                b.flat(x,Y+.026,z+s*9.56,4.92,5,0xb95643);
                b.flat(x+s*7,Y+.034,z,.085,24,white);
                b.flat(x,Y+.034,z+s*12,14,.08,white);
                b.flat(x,Y+.034,z+s*7,4.95,.09,white);
                for(const k of both) b.flat(x+k*2.47,Y+.034,z+s*9.5,.075,5,white);
                this.arc(b,x,z+s*7,1.74,1.81,0,tau,Y+.038,white);
                this.arc(b,x,z+s*12,6.07,6.16,s===1?-Math.PI:0,s===1?0:Math.PI,Y+.036,white);
                const end=z+s*12.45;
                b.box(x,Y+1.78,end,.19,3.55,.22,0x136657);
                b.box(x,Y+3.55,end-s*.74,.13,.13,1.6,0x136657);
                this.wall(x,end,.28,.29,3.6);
                b.box(x,Y+3.51,end-s*1.52,1.93,1.24,.089,0x72adac);
                for(const k of both) {
                    b.box(x,Y+3.51+k*.58,end-s*1.52,1.93,.076,.11,white);
                    b.box(x+.92*k,Y+3.51,end-s*1.52,.072,1.19,.11,white);
                }
                this.arc(b,x,end-s*1.9,.26,.32,0,tau,Y+3.05,0xed502d,20);
                for(let i=0;i<10;i++) b.box(x+Math.sin(i*tau/10)*.23,Y+2.86,end-s*1.9+Math.cos(i*tau/10)*.23,.026,.34,.026,white);
            }
        }
        // D19: the colonnade runs along the courts, perpendicular to the
        // stand. Leave a clear walk along the glass doors and behind the hall.
        const {x,z:centre,w,d,columns}=gym, face=x-w/2;
        b.box(x,Y+6.53,centre,w,13.06,d,0xc87658);
        this.wall(x-.15,centre,w+.3,d,13.55);
        b.box(x,Y+13.28,centre,w+2,.36,d+1.1,0x526e81);
        b.box(x,Y+13.5,centre,w+2.3,.13,d+1.4,0x88b3c1);
        for(let j=-6;j<=6;j++)b.box(face-.72,Y+13.05,centre+j*2.18,1.61,.14,.13,ink);
        // Long upper windows, divided into five glazed bays, and sun louvres.
        for(let j=-2;j<=2;j++) {
            const q=centre+j*5.08;
            b.quad([face-.09,Y+6,q-2.54],[face-.09,Y+6,q+2.54],
                [face-.09,Y+10.95,q+2.54],[face-.09,Y+10.95,q-2.54],0x376a79,0x9cc7d1);
            for(let i=-2;i<=2;i++)b.box(face-.15,Y+8.45,q+i*1.016,.092,4.94,.068,0xc6e1db);
            for(const h of [7.68,9.32])b.box(face-.16,Y+h,q,.08,.065,5.08,0xbad1c9);
            const door=j%2===0;
            b.box(face-.09,Y+(door?1.66:2.23),q,.19,door?3.32:1.96,4.66,0x305564);
            for(let i=-2;i<=2;i++)b.box(face-.23,Y+(door?1.66:2.23),q+i*1.13,.1,door?3.32:1.96,.082,0xa3bbb6);
            if(door) {
                b.box(face-.23,Y+2.53,q,.11,.079,4.66,cream);
                for(const s of both)b.box(face-.31,Y+1.3,q+s*.15,.075,.56,.051,cream);
            } else b.box(face-.23,Y+1.22,q,.36,.11,4.88,cream);
        }
        for(let j=0;j<=5;j++)b.box(face-.2,Y+8.45,centre+(j-2.5)*5.08,.36,4.94,.32,white);
        for(let i=0;i<9;i++)b.box(face-.2,Y+11.02+i*.24,centre,.39,.155,d-.35,0xbb977f);
        // Set the first column back from the ring road. Leave a gap across
        // the central doors so the player can enter the gallery head-on.
        for(let i=0;i<8;i++){
            const q=centre+(i-3.5)*3.58;
            b.box(columns,Y+2.89,q,.52,5.78,.55,white);
            b.box(columns,Y+.17,q,.61,.34,.64,0xd6c4ac);
            this.wall(columns,q,.61,.64,5.8);
            b.box((face+columns)/2,Y+5.56,q,face-columns,.36,.32,cream);
        }
        b.box(face-1.73,Y+5.93,centre,3.63,.46,d+1.17,0xde906c);
        b.box(face-1.73,Y+6.2,centre,3.68,.12,d+1.21,cream);
        this.map.wall(face-1.73,centre,3.63,d+1.17,Y+6.26,Y+5.38);
        b.flat(face-1.83,Y+.028,centre,3.66,d+1.15,0xad9f8d);
        b.flat(face-3.68,Y+.03,centre,.22,d+1.15,cream);
        // Return the clerestory around the sides facing the alley and track.
        for(const s of both)for(let j=-2;j<=2;j++){
            const q=centre+s*(d/2+.06),u=x+j*4.87;
            b.box(u,Y+8.46,q,4.38,4.38,.14,0x538599);
            for(let k=-1;k<=1;k++)b.box(u+k*1.07,Y+8.46,q+s*.09,.077,4.4,.081,cream);
            b.box(u,Y+6.25,q,4.58,.12,.34,cream);
        }
        this.color.sign(this.labels,'体育馆',face-.48,Y+8.73,centre,10.8,2.28,'#ffeaa9',{yaw:-90,script:true});
        b.flush();
    }

    private library() {
        const b=this.batch('图书馆 · 临湖转角');
        // H12 has a solid base towards the square, but windows on both
        // floors beside the lake. The upper storeys step back under the
        // clock roof. Keep all the white piers on the curved outer edge.
        b.box(-33,Y+5.17,-98.01,10.98,10.34,10.34,0xb5654d);
        this.wall(-33,-98.01,10.98,10.34,10.34);
        b.box(-30.22,Y+10.372,-98.01,5.56,.104,10.46,0x987461);
        b.box(-33,Y+.234,-92.786,11,.468,.157,0x835749);
        for(const front of [true,false]){
            const span=front?10.94:14.79,count=front?16:20;
            const detail=(u:number,h:number,width:number,ht:number,offset:number,thick:number,c:number)=>{
                if(front)b.box(-38.5+u,Y+h,-92.84+offset,width,ht,thick,c);
                else b.box(-35.7-offset,Y+h,-103.16-u,thick,ht,width,c);
            };
            for(const h of front?[7.44]:[11.62,15.04]){
                const pane=front?2.42:1.93;
                detail(span/2,h,span,pane+.154,.059,.118,0x2e4043);
                for(let i=0;i<count;i++){
                    const u=(i+.5)*span/count;
                    const warm=front && (i+1)%6<4;
                    detail(u,h,span/count-.033,pane,.122,.048,warm?0xcab486:0x43595a);
                    for(const dir of both)
                        detail(u+dir*.173,h,.047,pane,.152,.025,warm?0xaf9566:0x546c68);
                    if(!front)detail(u,h+.637,span/count-.04,.416,.172,.041,0x798b8a);
                }
                for(const k of both)detail(span/2,h+k*(pane/2+.09),span+.062,.101,.141,.151,k<0?0xccc8b9:0x794b40);
            }
            const bays=front?4:5;
            for(let i=0;i<=bays;i++)detail(i*span/bays,front?5.17:14.09,.274,front?10.38:7.71,.132,.207,0xe7decb);
        }
        for(let j=1;j<libraryLine.length;j++){
            const [z,x]=libraryLine[j-1],[q,u]=libraryLine[j];
            const at=(t:number,h:number,d=0):V=>[x+(u-x)*t-d,Y+h,z+(q-z)*t];
            const panel=(a:number,c:number,h:number,r:number,d:number,col:number)=>
                b.quad(at(c,h,d),at(a,h,d),at(a,r,d),at(c,r,d),col);
            panel(0,1,0,10.415,0,0xb8634c);
            panel(0,1,.015,.477,.036,0x835749);
            panel(0,1,10.288,10.435,.036,0x8d5044);
            b.quad(at(0,10.435,.037),[-33,Y+10.435,z],[-33,Y+10.435,q],at(1,10.435,.037),0x987461);
            for(const h of [3.06,7.44]){
                panel(0,1,h-1.31,h+1.31,.047,0x2a3635);
                for(let i=0;i<5;i++){
                    const a=i/5,t=a+.1;
                    const warm=(i+j*5+(h>4?3:0))%9<6;
                    panel(a+.006,a+.194,h-1.216,h+1.216,.068,warm?0xcbb480:0x405559);
                    for(const dir of both)panel(t+dir*.047-.006,t+dir*.047+.006,h-1.212,h+1.212,.084,warm?0xaf976b:0x657470);
                }
                panel(0,1,h-1.362,h-1.238,.135,0xddd7c3);
                b.quad(at(0,h-1.238,.135),at(0,h-1.238),at(1,h-1.238),at(1,h-1.238,.135),0xe3d8c7);
            }
            b.box(x-.091,Y+5.217,z,.287,10.438,.267,0xe8dfcd);
            // Continuous angled collision, backed by short blocks for saves
            // inside the old wall. Leave the whole three-metre quay outside.
            this.map.wall((x+u)/2,(z+q)/2,Math.hypot(u-x,q-z),.104,Y+10.44,-1,Math.atan2(q-z,u-x));
            const n=Math.max(1,Math.ceil(Math.abs(x-u)/.29));
            for(let i=0;i<n;i++){
                const a=x+(u-x)*i/n;
                this.wall((a-33)/2,z+(q-z)*(i+.5)/n,-33-a,(z-q)/n,10.44);
            }
        }
        b.box(libraryEnd-.091,Y+5.217,-118,.287,10.438,.267,0xe8dfcd);
        const tail=-35.7-libraryEnd;
        b.box(libraryEnd+tail/2,Y+5.212,-117.973,tail,10.424,.103,0xb5654d);
        b.box(libraryEnd+tail/2,Y+9.996,-118.044,tail,.16,.172,0xbfae95);
        // A narrow planted strip follows the solid plinth, leaving the
        // entrance to the covered ramp and the west-bank walk unobstructed.
        b.box(-33,Y+.127,-92.32,10.49,.254,.994,0xb7ad9e);
        b.box(-33,Y+.318,-92.32,10.4,.145,.908,0x6a8237);
        this.wall(-33,-92.32,10.49,.994,.84);
        for(let i=0;i<15;i++)
            b.oval(-37.77+.68*i,Y+.432,-92.3,.517,.212+i%3*.054,.436,i%2?0x5b813b:0x77963f,7);
        for(const a of [-37.3,-29.78]) {
            b.box(a,Y+1.527,-92.16,.161,2.83,.156,0x694433);
            b.oval(a,Y+3.2,-92.15,1.028,1.22,.95,0x407442,8);
            b.oval(a-.36,Y+3.87,-92.09,.71,.89,.709,0x59833e,7);
            this.wall(a,-92.16,.177,.177,4.81);
        }
        // Blue rooftop shelter on slender uprights at the corner nearest the water.
        for(const x of [-38.39,-33.62])for(const q of [-92.97,-96.03])
            b.box(x,Y+11.515,q,.231,2.297,.236,0xe1ddcc);
        b.box(-36,Y+12.713,-94.44,5.74,.328,4.156,blue);
        b.box(-36,Y+12.566,-94.44,5.81,.101,4.202,0x27517a);
        for(let i=0;i<19;i++)b.box(-38.705+i*.30,Y+12.732,-92.35,.048,.289,.037,0x26659b);
        b.box(-30.23,Y+10.558,-95.92,5.03,.42,5.86,0xb6694f);
        b.flush();
    }



    private courtyard(b:Batch) {
        // Only the blocks east of Erya share a low transverse gallery.
        // Across the first two buildings the single span is on floor four.
        const last=teachingBlocks[5].x;
        const edge=academy.half,end=edge+academy.sideRun;
        for(const [a,q] of [[teachingBlocks[1].x,edge],[edge,end],[end,last]]) {
            const lo=height(-147.5,a),hi=height(-147.5,q);
            for(const [z,w,h,v,c] of [[-147.8,4.4,.36,4.58,cream],[-145.71,.26,.96,5.52,0xb35a42],
                [-145.71,.35,.09,5.59,cream]]) {
                const top:V[]=[[a,lo+v,z+w/2],[q,hi+v,z+w/2],[q,hi+v,z-w/2],[a,lo+v,z-w/2]];
                const base:V[]=top.map(([x,y,z])=>[x,y-h,z] as V);
                b.quad(top[0],top[1],top[2],top[3],c);
                b.quad(base[3],base[2],base[1],base[0],tint(c,.69));
                for(let k=0;k<4;k++){
                    const j=(k+1)%4;
                    b.quad(base[k],base[j],top[j],top[k],tint(c,k%2?.82:.953));
                }
            }
            this.map.wall((a+q)/2,-147.8,q-a,4.4,lo+5.59,hi+4.22);
        }
        for(const block of teachingBlocks.slice(2))for(const s of both) {
            const a=block.x+s*5.7;
            b.box(a,Y+2.12,-145.9,.44,4.24,.44,cream);
            this.wall(a,-145.9,.44,.44,4.24);
        }
        b.flat((last+5+end)/2,Y+.02,-147.5,last+5-end,4.95,0xe1d3b9);
        this.shade.flat((last+end)/2,Y+.044,-147.6,last-end,4.65,0x504256);
        for(const side of both) {
            // Planting follows the inside of the arc, leaving a clear crossing
            // through the middle of the yard and the classmates' walking line.
            for(const z of [-125]) {
                const a=side*12.6;
                b.box(a,Y+.24,z,3.4,.48,5.5,0xc29e85);
                b.box(a,Y+.64,z,3.25,.47,5.36,0x79904b);
                b.box(a,Y+2.26,z,.37,3.63,.37,wood);
                for(let i=0;i<3;i++)b.oval(a,Y+3.4+i*1.5,z,2.16-i*.48,1.96,2.45-i*.6,i%2?0x44805b:0x396c52);
                this.wall(a,z,3.4,5.5,.93);
                this.wall(a,z,.4,.4,7);
                this.shade.disc(a-.5,Y+.04,z,2.66,3.6,0x3c4643);
            }
        }
        // C01 / C02 show square paving with red stone strips across the yard.
        // End the rows at the inner edges of the galleries.
        for(let j=0;j<10;j++){
            const q=-119.5-3*j;
            const extent=15+.53*Math.min(j,9-j);
            b.flat(0,Y+.012,q,extent*2,3,0xb49384);
            for(let i=-5;i<=5;i++){
                const left=Math.max(-extent+.05,3*i-1.44), right=Math.min(extent-.05,3*i+1.44);
                b.flat((left+right)/2,Y+.017,q,right-left,2.884,(i+j)%3?0xd7cfc2:0xdddad2);
            }
        }
    }

    private eastWalk(b:Batch) {
        // A opens towards the plaza. B is recessed on the long-building
        // side of the link. The ground-level passage at x=43 stays open.
        const door=23.6;
        b.box(door,Y+1.69,-102.82,6.4,3.38,.26,ink);
        for(let i=0;i<6;i++) {
            const x=door+(i-2.5)*1.025;
            b.panel(x,Y+1.46,-102.669,.978,2.82,0x233b3c,0x708e89);
            b.box(x,Y+1.069,-102.61,1.02,.102,.086,0xbbc5bc);
            b.box(x,Y+.135,-102.609,1.02,.233,.081,0x56635e);
            b.box(x-.503,Y+1.39,-102.621,.05,2.74,.108,0x99a79e);
        }
        for(const s of both) {
            b.box(door+s*.112,Y+1.27,-102.55,.051,.594,.082,0xd5c5a3);
            b.box(door+s*3.168,Y+1.759,-102.55,.173,3.518,.484,0xcbbdac);
        }
        b.box(door,Y+3.74,-101.6,6.86,.34,3.52,0x527892);
        b.box(door,Y+3.58,-99.8,6.92,.28,.18,0xdddcd1);
        b.box(door,Y+3.739,-99.77,6.94,.066,.22,0x375574);
        for(const s of both)b.box(door+s*3.21,Y+3.49,-101.41,.17,.16,3.04,0xc0bfb6);
        this.map.wall(door,-101.6,6.92,3.8,Y+3.92,Y+3.38);
        this.wall(door,-102.749,6.54,.546,3.5);
        b.box(door,Y+3.01,-102.42,4.66,.74,.14,0x843a35);
        this.color.sign(this.labels,'A  行政楼',door,Y+3.01,-102.32,3.54,.53,'#ffe4a2');
        this.shade.flat(door,Y+.047,-101.48,6.92,3.7,0x483c51);

        b.box(43,Y+6.4,-112,8,1.6,5,cream);
        this.map.wall(43,-112,8,5,Y+7.2,Y+5.6);
        b.box(43,Y+6.39,-109.4,7.9,1.16,.16,0x416978);
        for(let i=-3;i<=3;i++)b.box(43+i*1.06,Y+6.39,-109.3,.09,1.18,.08,white);
        b.box(43,Y+5.25,-109.58,5.1,.88,.25,0x873e3a);
        this.color.sign(this.labels,'B  入口  →',43,Y+5.26,-109.4,3.9,.66,'#ffdf98');
        for(const s of both) {
            b.box(46.83,Y+1.7,-112+s*1.1,.32,3.4,2.14,0x315361);
            b.box(46.64,Y+2.09,-112+s*1.1,.1,1.72,1.78,0x72a3aa);
            b.box(46.57,Y+1.26,-112+s*.32,.09,.65,.08,cream);
        }
        this.wall(46.82,-112,.46,4.4,3.42);
        b.box(46.81,Y+3.84,-112,.46,.91,4.66,0x873e3a);
        this.color.sign(this.labels,'B  专用教室',46.52,Y+3.84,-112,3.84,.56,'#ffe6b4',{yaw:-90});
        b.box(72,Y+eastCourt.rise+13.18,-105.91,29,1.34,.38,0x914c39);
        this.color.sign(this.labels,'电脑机房 · 舞蹈教室 · 实践课教室',72,Y+eastCourt.rise+13.18,-105.68,28,.98,'#ffe5af');
        b.flat(43,Y+.019,-110.2,6.9,20.19,0xe5d9c3);
        this.shade.flat(43,Y+.046,-112,8,5.27,0x483c51);
        // Continue past B, between the basketball courts and the long wing.
        // Bend into the separate alley on the east side of the hall.
        for(let i=0;i<57;i++) {
            const a=19+i*2;
            b.flat(a,Y+.026,-100,1.97,4.8,0xe9d9bf);
        }
        for(const z of [-98,-102])b.flat(75,Y+.029,z,114,.13,0xb39674);
        b.flat(114,Y+.018,-103.3,31,12.84,0xd7c7ad);
        for(let i=0;i<19;i++)b.flat(130.5,Y+.027,-103.3-2*i,5.18,1.96,0xe8d9be);
        for(const a of [128.4,132.6])b.flat(a,Y+.032,-121,.12,37.8,0xad967b);
        for(const a of [103,122]){
            b.box(a,Y+.26,-106,4.8,.52,1.8,0xba9875);
            b.box(a,Y+.69,-106,4.64,.52,1.7,0x76994e);
            this.wall(a,-106,4.8,1.8,.95);
        }
        b.box(101.18,Y+1.51,-102.64,.17,3.02,.18,ink);
        this.wall(101.18,-102.64,.2,.2,3.12);
        b.box(101.18,Y+2.73,-102.64,.16,.88,4.62,0x245d60);
        this.color.sign(this.labels,'← 报告厅正门',101.07,Y+2.73,-102.64,3.78,.59,'#ffefbe',{yaw:-90});
        // Face the walker coming along the courts. The alley is on the left.
        b.box(133.6,Y+1.51,-100,.17,3.02,.18,ink);
        this.wall(133.6,-100,.2,.2,3.12);
        b.box(133.6,Y+2.73,-100,.16,.88,4.62,0x245d60);
        this.color.sign(this.labels,'← 报告厅侧门',133.49,Y+2.73,-100,3.78,.59,'#ffefbe',{yaw:-90});
    }


    private buildings() {
        const b=this.batch('教学楼群 · 连廊与临街长楼');
        const wing=(x:number,z:number,w:number,d:number,floors:number)=>{
            const offset=(x===yiquX || x===teachingBlocks[1].x) ? .94 : 0;
            const h=floors*3.28+offset, base=height(z,x);
            b.box(x,base+h/2,z,w,h,d,0xb96b50);
            this.map.wall(x,z,w,d,base+h+.4);
            b.box(x,base+h+.15,z,w+.62,.39,d+.66,0x746e68);
            for(const s of both) {
                const a=x+s*(w/2+.04),q=z+s*(d/2+.04);
                const gardenFace=x===yiquX && s<0;
                for(let k=0;k<floors;k++) {
                    const y=base+1.87+k*3.28+(k?offset:0);
                    if(!gardenFace)b.box(a,y,z,.1,1.65,d-1,0x456474);
                    b.box(x,y,q,w-1,1.65,.1,0x456474);
                    if(!gardenFace)b.box(a,y-1,z,.56,.23,d,cream);
                }
                if(!gardenFace)for(let i=-d/2+.8;i<d/2;i+=3.7)b.box(a,base+h/2,z+i,.44,h,.32,cream);
                for(let i=-w/2+.54;i<w/2;i+=2.36)b.box(x+i,base+h/2,q,.28,h,.24,0xdc9e7a);
            }
        };
        // Keep the rear cross street clear all the way to the east perimeter.
        for(const block of teachingBlocks) {
            const {x,name}=block;
            const raised=x===yiquX || x===teachingBlocks[1].x,Y=plazaY+(raised?academy.rise:0),roof=Y+(raised?.94:0);
            const width=x===yiquX?14:12;
            wing(x,-162,width,24,5);
            b.box(x,roof+16.64,-162,width+.58,.4,24.6,0x7a7976);
            for(const s of both)b.box(x+s*width/2,roof+17,-162,.25,.65,24.36,0xbd7057);
            b.box(x,roof+17,-150,width+.22,.73,.42,red);
            b.box(x,roof+16.62,-149.79,width+.38,.14,.4,cream);
            b.box(x,roof+17.12,-165,4,.96,5,0xbd7864);
            b.box(x,roof+17.67,-165,4.23,.15,5.2,0xb8a999);
            const plaque=x+(x===teachingBlocks[1].x?4.8:-4.8),signY=Y+(raised?13.52:12);
            b.box(plaque,signY,-149.7,1.68,raised?6.12:6.7,.48,0xa25239);
            this.color.sign(this.labels,name,plaque,signY,-149.41,1.1,raised?4.35:4.76,'#ffdc93',{vertical:true,script:true});
            for(const s of both)b.box(x+s*2.92,Y+1.66,-149.85,.32,3.32,.41,cream);
            b.box(x,Y+1.64,-149.8,5.46,3.28,.32,0x315860);
            for(let j=-2;j<=2;j++)b.box(x+j*1.1,Y+1.65,-149.61,.072,3.3,.1,cream);
            this.map.wall(x,-149.8,6,.4,Y+3.3);
        }
        this.courtyard(b);
        this.eastWalk(b);
        new Auditorium(this.root,this.color,this.map,this.labels,this.shade).build();

        // D07 / D11: a low middle section between taller red brick wings.
        for(const s of [-1,0,1]){
            const x=field.x+s*21, h=s?9.42:6.45, front=s?-6.87:-6.52;
            b.box(x,h/2,front+1.8,21,h,3.6,red);
            this.map.wall(x,front+1.8,21,3.6,h+.24);
            b.box(x,h+.08,front+1.8,21.12,.22,4.27,0x827e77);
            b.box(x,h+.2,front-.29,21.16,.086,.21,cream);
            for(const y of [1.56,4.39]){
                b.box(x,y,front,20.65,1.89,.24,0x365768);
                for(let i=-9;i<=9;i++)b.box(x+i*1.04,y,front-.16,.064,1.92,.083,0x92aaa6);
                b.box(x,y-.96,front-.16,20.77,.098,.29,cream);
            }
            for(let j=0;j<=5;j++)b.box(x-10.34+j*4.136,2.84,front-.22,.26,5.68,.25,cream);
            if(s)for(let j=-2;j<=2;j++) {
                const u=x+4.13*j;
                b.box(u,7.97,front,2.14,1.86,.25,0x355260);
                b.box(u,7.97,front-.16,.087,1.88,.082,0xa2bdb8);
                b.box(u,7,front-.13,2.32,.12,.41,cream);
                b.box(u+1.45,7.28,front-.21,.62,.52,.39,0xece3d1);
                for(let k=0;k<4;k++)b.box(u+1.45,7.14+.084*k,front-.42,.45,.035,.041,0x778288);
            }
            b.box(x,5.82,front-.42,21,.18,1.03,0xde9b78);
        }
        b.box(field.x,2.97,-7.22,63.1,1.24,.24,0xb6654b);
        b.box(field.x,3.61,-7.22,63.1,.076,.34,cream);
        ['富强 民主 文明 和谐','自由 平等 公正 法治','爱国 敬业 诚信 友善'].forEach((words,i)=>
            this.color.sign(this.labels,words,field.x+(1-i)*17.6,2.94,-7.37,16.4,1.18,'#ffda85',{back:true,script:true}));
        for(const [x,z,n] of [[51,-103,9],[112,-155,4]]) {
            for(let i=0;i<n;i++){
                const a=x+i*5;
                b.box(a,Y+2,z,.39,4,.39,wood);
                b.oval(a,Y+5.2,z,3.5,3.5,3.3,i%2?0x5a8b43:0x427c4c,7,i);
                this.wall(a,z,.42,.42,7);
                this.shade.disc(a-1,Y+.035,z,2.9,1.8,0x435644);
            }
        }
        b.flush();
    }
}
