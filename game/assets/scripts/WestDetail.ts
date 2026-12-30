import { Node } from 'cc';
import { Batch, Palette, V, group, tau, tint } from './Geometry';
import { WalkMap, height, westGround, westLevelEdge, gardenSlope, bank, clamp } from './WalkPhysics';

// Shared details for the west side. Coordinates are the two endpoints of
// the centreline, so a path, a kerb and its collision can use one survey.
export class WestDetail {
    private seed=8231;
    constructor(protected root:Node,protected color:Palette,protected map:WalkMap,protected labels:Node,protected shade:Batch) {}
    protected rand() {
        this.seed=(this.seed*1664525+1013904223)>>>0;
        return this.seed/4294967296;
    }
    protected batch(name:string) {return new Batch(group(this.root,name),this.color.solid);}
    protected block(x:number,z:number,w:number,d:number,h:number,ground=height(z,x)) {this.map.wall(x,z,w,d,ground+h);}
    protected barrier(x:number,z:number,a:number,q:number,width:number,high:number,low=-1) {
        this.map.wall((x+a)/2,(z+q)/2,Math.hypot(a-x,q-z),width,high,low,Math.atan2(q-z,a-x));
    }
    protected beam(b:Batch,x:number,y:number,z:number,a:number,h:number,q:number,w:number,d:number,c:number) {
        const k=w*.5/Math.hypot(a-x,q-z),u=(q-z)*k,v=(x-a)*k;
        const p:V=[x-u,y,z-v],s:V=[a-u,h,q-v],t:V=[a+u,h,q+v],r:V=[x+u,y,z+v];
        b.quad(p,s,t,r,c);
        if(!d)return;
        const base=([x,y,z]:V):V=>[x,y-d,z];
        const down=[p,s,t,r].map(base);
        b.quad(down[3],down[2],down[1],down[0],tint(c,.58));
        [p,s,t,r].forEach((v,i,top)=>{
            const j=(i+1)%4;
            b.quad(down[i],down[j],top[j],v,tint(c,i===0?.85:.71),tint(c,.91));
        });
    }
    protected path(b:Batch,points:number[][],width:number,c:number,dy=.028) {
        // Constant-height garden paths. The sloping avenue uses its own section.
        const y=height(points[0][1],points[0][0])+dy;
        for(let i=1;i<points.length;i++){
            const [x,z]=points[i-1],[a,q]=points[i];
            this.beam(b,x,y,z,a,y,q,width,0,c);
            if(i<points.length-1)b.disc(a,y,q,width/2,width/2,c,16);
        }
    }
    // Project each strip of shade onto the same two slopes as the paving.
    // Split at the tree line and the foot so the shadow never spans a hollow.
    private shadow(x:number,y:number,z:number,w:number,d:number,c:number,n:number,dy:number) {
        const {head,foot,ease,treeLine}=gardenSlope;
        if(x>=head || z+d>=bank.bridge || z+d<=westLevelEdge(x-w)) {
            this.shade.disc(x,y+dy,z,w,d,c,n);
            return;
        }
        const xs=Array.from({length:n+1},(_,i)=>x-w*Math.cos(Math.PI*i/n));
        for(const u of [foot,foot+ease,head-ease])if(u>x-w && u<x+w)xs.push(u);
        xs.sort((a,b)=>a-b);
        const section=(u:number)=>{
            const r=d*Math.sqrt(Math.max(0,1-((u-x)/w)**2));
            const p=(q:number):V=>[u,westGround(u,q)+dy,q];
            return [p(z+r),p(clamp(treeLine,z-r,z+r)),p(z-r)];
        };
        let prev=section(xs[0]);
        for(let i=1;i<xs.length;i++){
            const next=section(xs[i]);
            for(let j=0;j<2;j++)if(prev[j][2]!==prev[j+1][2] || next[j][2]!==next[j+1][2])
                this.shade.quad(prev[j],next[j],next[j+1],prev[j+1],c);
            prev=next;
        }
    }
    protected lamp(b:Batch,x:number,z:number,y=height(z,x)) {
        this.map.wall(x,z,.4,.4,y+3.83);
        b.lathe(x,y,z,[[-.07,.225,.225],[.39,.18,.18],[.52,.088,.088],[2.96,.065,.065],[3.12,.29,.29]],0x2c5752);
        b.lathe(x,y,z,[[3.12,.18,.18],[3.58,.235,.235]],0xffedbb,6);
        b.lathe(x,y,z,[[3.58,.344,.344],[3.67,.29,.29],[3.83,.045,.045]],0x2f615c,6);
        this.shadow(x-.24,y,z-.11,.5,.28,0x58414a,10,.072);
    }
    protected tree(b:Batch,x:number,z:number,r:number,c=0x528646,y=height(z,x),lift=0) {
        const h=r*1.12+1.31+lift;
        b.lathe(x,y,z,[[-.08,.241,.234],[.82,.181,.178],[1.12,.174,.177]],0xe8ddc3,7);
        b.lathe(x,y,z,[[1.11,.177,.18],[h,.084,.089]],0x785036,7);
        this.map.wall(x,z,.38,.38,y+h+r);
        const angle=this.rand()*tau;
        for(let i=0;i<3;i++){
            const a=angle+i*tau/3,u=Math.sin(a)*r*.48,v=Math.cos(a)*r*.48;
            const k=i===0?.86:.72;
            this.beam(b,x,y+h*.53,z,x+u,y+h,z+v,.114,.156,0x805331);
            if(lift){
                // Higher, spreading crowns over the two walks at Hanmo.
                const top=y+h+i*r*.126;
                b.oval(x+u,top,z+v,r*k,r*k*.954,r*k,tint(c,.94+i*.067),7,a);
                for(const j of [-1,1]){
                    const dx=u+Math.cos(a)*j*r*.495,dz=v-Math.sin(a)*j*r*.5;
                    this.beam(b,x+u*.45,y+h*.768,z+v*.45,x+dx,top,z+dz,.089,.111,0x684b37);
                    b.oval(x+dx,top+.128*j,z+dz,r*.454,r*.458,r*.529,tint(c,1.054+j*.092),6,a+.21*j);
                }
            }else b.oval(x+u,y+h+i*r*.126,z+v,r*k,r*k*1.24,r*k,tint(c,.95+i*.085),6,a);
        }
        b.oval(x,y+h+r*.66,z,r*.85,r*.78,r*.83,tint(c,1.18),7,angle);
        this.shadow(x-r*.46,y,z-r*.26,r*1.28,r*.92,0x313f47,14,.072);
        this.shadow(x-r*.14,y,z-r*.13,r*.71,r*.63,0x465141,10,.075);
    }
    protected hedge(b:Batch,x:number,z:number,w:number,d:number,h=.72) {
        const Y=height(z,x);
        b.box(x,Y+.115,z,w,.23,d,0xb9af96);
        b.box(x,Y+.19+h*.39,z,w-.07,h*.78,d-.07,0x557530);
        const n=Math.ceil(Math.max(w,d)/1.07);
        for(let i=0;i<n;i++){
            const f=(i+.5)/n-.5;
            b.oval(x+(w>d?w*f:0),Y+.15+h*.76,z+(w>d?0:d*f),w>d?.79:w*.62,h*.48,
                w>d?d*.62:.79,i%3===0?0x70993e:0x659242,6,i);
        }
        this.block(x,z,w,d,h+.25);
    }
    protected guide(b:Batch,x:number,z:number,y:number,text:string,yaw=0) {
        const w=.264*text.length+.39,a=yaw*Math.PI/180;
        const dx=Math.cos(a)*w/2,dz=-Math.sin(a)*w/2;
        b.box(x,y+.77,z,.13,1.54,.13,0x30514b);
        this.beam(b,x-dx,y+1.64,z-dz,x+dx,y+1.64,z+dz,.13,.475,0x255c52);
        this.beam(b,x-dx,y+1.69,z-dz,x+dx,y+1.69,z+dz,.18,.051,0xeedbb4);
        this.map.wall(x,z,w,.146,y+1.69,y-.02,-a);
        this.color.sign(this.labels,text,x+.079*Math.sin(a),y+1.399,z+.079*Math.cos(a),w-.292,.344,'#fff1bf',{yaw});
    }
}
