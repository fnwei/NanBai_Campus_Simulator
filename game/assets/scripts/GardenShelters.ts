import { Batch, V, tau, tint } from './Geometry';
import { garden } from './Guide';
import { WestDetail } from './WestDetail';

const both=[-1,1],white=0xf0ede0,rim=0x37698c,base=0xb4a896;

// A01, S01 and the 01:36–01:48 pass show separate roofs: a blue
// crescent, the rippling shade on the fork and tiled garden pavilions.
export class GardenShelters extends WestDetail {
    build() {
        const b=this.batch('科普园 · 弧棚、廊架与蓝顶亭');
        this.crescent(b);
        this.shadeWalk(b);
        this.pavilion(b);
        this.kiosk(b);
        this.pergola(b);
        b.flush();
    }
    private post(b:Batch,x:number,z:number,h:number,r=.107) {
        b.lathe(x,0,z,[[.016,r*1.62,r*1.62],[.375,r*1.62,r*1.62],[.434,r,r],[h-.22,r,r],[h-.17,r*1.52,r*1.52],[h,r*1.52,r*1.52]],white);
        b.box(x,.119,z,3.57*r,.228,3.57*r,base);
        this.block(x,z,r*3.52,r*3.52,h);
    }
    private crescent(b:Batch) {
        const {x,z,arc}=garden;
        const point=(i:number,r:number,h:number):V=>{
            const a=arc.start+(arc.end-arc.start)*i/16;
            return [x+r*Math.sin(a),h,z+r*Math.cos(a)];
        };
        const beam=(a:V,q:V,w:number,h:number,color:number)=>this.beam(b,...a,...q,w,h,color);
        for(let i=0;i<16;i++){
            const run=(r:number,y:number,w:number,h:number,c:number)=>beam(point(i,r,y),point(i+1,r,y),w,h,c);
            for(let k=0;k<6;k++){
                const at=(i:number,j:number)=>point(i,arc.radius+(3-j)*.493,3.28+.278*Math.sin(j*Math.PI/6));
                const p=at(i,k),q=at(i+1,k),r=at(i+1,k+1),s=at(i,k+1);
                b.quad(p,q,r,s,i%2?0x3292bd:0x3099c8);
                const lower=([u,h,v]:V):V=>[u,h-.091,v];
                b.quad(lower(s),lower(r),lower(q),lower(p),0x246790);
                if(i%2===0 || i===15)beam(p,s,.062,.109,rim);
                if(i===15)beam(q,r,.079,.116,rim);
            }
            for(const s of both)run(arc.radius+s*1.46,3.32,.119,.222,rim);
            const a=point(i,arc.radius,0),q=point(i+1,arc.radius,0);
            this.barrier(a[0],a[2],q[0],q[2],2.94,3.65,3.03);
            this.beam(this.shade,a[0]-.23,.084,a[2],q[0]-.23,.084,q[2],2.86,0,0x35384c);
            // Slab bench under the outer edge leaves the footpath open.
            if(i>=12)continue; // gap to the dorm-side branch
            run(8.53,.534,.625,.141,0xd5cab7);
            run(8.53,.403,.517,.299,0x948777);
            const p=point(i,8.53,0),s=point(i+1,8.53,0);
            this.barrier(p[0],p[2],s[0],s[2],.637,.54);
        }
        for(let i=0;i<=16;i+=4){
            const [u,,v]=point(i,8.996,0);
            this.post(b,u,v,3.285);
            beam(point(i,9.44,3.26),point(i,6.831,3.246),.118,.131,white);
            beam(point(i,8.991,2.439),point(i,7.716,3.189),.102,.121,white);
        }
    }

    // Single-sided supports keep both diagonal crossings walkable.
    private shadeWalk(b:Batch) {
        const {start:[x,z],end:[a,q]}=garden.walk;
        const dx=a-x,dz=q-z,length=Math.hypot(dx,dz);
        const at=(t:number,w:number,h:number):V=>[x+t*dx-w*dz/length,h,z+t*dz+w*dx/length];
        const span=(i:number,j:number,offset:number,y:number,h:number,w:number,d:number,c:number)=>
            this.beam(b,...at(i,offset,y),...at(j,offset,h),w,d,c);
        const roof=(t:number)=>3.504-.24*Math.cos(10*Math.PI*t);
        for(let i=0;i<50;i++){
            const t=i/50,u=(i+1)/50,y=roof(t),h=roof(u);
            span(t,u,0,y,h,3.164,.094,i%2?0x75b6cd:0x7ab8d2);
            for(const s of both)span(t,u,1.561*s,y+.026,h+.026,.07,.18,0xc2dad9);
            if(i%2===0)this.beam(b,...at(t,-1.57,y+.03),...at(t,1.57,y+.03),.041,.145,0xabced6);
        }
        this.barrier(x,z,a,q,3.19,3.794,3.047);
        span(0,1,-1.322,3.199,3.199,.128,.15,white);
        span(0,1,1.341,3.199,3.199,.128,.15,white);
        for(const k of [0,.198,.397,.517,.798,.991]) {
            const [u,,v]=at(k,-1.298,0);
            this.post(b,u,v,3.207,.089);
            this.beam(b,...at(k,-1.54,3.15),...at(k,1.54,3.15),.117,.129,white);
            this.beam(b,...at(k,-1.298,2.237),...at(k,.541,3.118),.097,.126,white);
        }
        for(let j=0;j<=10;j++){
            const t=j/10;
            for(const s of both){
                const [u,,v]=at(t,1.333*s,0);
                b.box(u,(roof(t)+3.112)/2,v,.077,roof(t)-3.053,.075,0xd7ded1);
            }
        }
        this.beam(this.shade,x-.296,.083,z-.2,a-.296,.083,q-.2,3.16,0,0x30344c);
        // Red border and stone benches stop short of the fork into the pavilion.
        for(const [i,j] of [[.012,.181],[.209,.382],[.409,.508],[.813,.894]]){
            span(i,j,-1.317,.153,.153,.917,.17,0xaf493b);
            span(i,j,-1.222,.527,.527,.61,.109,0xcfc6b6);
            for(const k of [i+.019,j-.019])span(k-.006,k+.006,-1.215,.433,.433,.491,.364,0x908775);
            const [u,,v]=at(i,-1.317,0),[p,,l]=at(j,-1.317,0);
            this.barrier(u,v,p,l,.93,.543);
        }
    }

    private pavilion(b:Batch) {
        const {pavilionX:x,pavilionZ:z}=garden;
        b.flat(x,.041,z,11.47,6.6,0xbbac97);
        for(let i=-3;i<=3;i++)b.flat(x+i*1.624,.044,z,1.591,6.38,0xdacbb4);
        for(const s of both) {
            const q=z+s*2.168;
            for(const a of [x-4.743,x-1.28,x+1.28,x+4.743]){
                this.post(b,a,q,3.427,.123);
                b.box(a,3.178,q,.463,.353,.47,white);
                for(const t of both)this.beam(b,a,2.626,q,a+t*.585,3.313,q,.141,.129,white);
            }
            b.box(x,3.35,q,10.34,.244,.295,white);
            b.box(x+4.72*s,3.35,z,.255,.244,4.58,white);
            // Border the four corners, leaving both crossing paths open.
            for(const t of both){
                const centre=x+t*3.038;
                for(let k=-2;k<=2;k++)b.box(centre,.498,q+k*.11,2.927,.104,.099,0x994435);
                this.block(centre,q,2.927,.536,.56);
                for(const a of both)b.box(centre+a*1.203,.241,q,.19,.466,.43,0x9d9182);
            }
        }
        b.box(x,3.515,z,11.36,.177,6.623,0x234762);
        b.box(x,3.65,z,11.46,.094,6.692,white);
        // Continuous hipped roof with a pale ridge, contrasting rows
        // of glazed tiles and slightly upturned corners (F02, K01).
        const corner=(i:number,t:number):V=>[x+(i%4<2?1:-1)*(5.77-t*3.245),
            3.674+.992*t+.768*t*t,z+(i%4===0||i%4===3?1:-1)*(1-t)*3.379];
        for(let i=0;i<4;i++){
            const p=(t:number,u:number):V=>{
                const [a,h,q]=corner(i,t),[m,,n]=corner(i+1,t);
                return [a+(m-a)*u,h+.163*(1-t)*(2*u-1)**8,q+(n-q)*u];
            };
            for(let k=0;k<6;k++){
                const lo=k/6,hi=(k+1)/6,count=i%2?36:21;
                for(let j=0;j<count;j++){
                    const u=j/count,v=(j+1)/count;
                    const c=tint(i%2?0x327fb8:0x2e689b,.968+.042*(j%2)+k*.022);
                    b.quad(p(lo,u),p(lo,v),p(hi,v),p(hi,u),c);
                    if(j%2===0){
                        const a=p(lo,u),b1=p(hi,u);
                        this.beam(b,a[0],a[1]+.032,a[2],b1[0],b1[1]+.032,b1[2],.048,.052,0x508fbf);
                    }
                }
                const a=p(lo,0),v=p(hi,0);
                this.beam(b,a[0],a[1]+.082,a[2],v[0],v[1]+.082,v[2],.147,.132,0xa4c3cd);
            }
        }
        b.box(x,5.477,z,5.341,.15,.216,0xc5d5d0);
        for(const s of both)b.oval(x+s*2.61,5.586,z,.131,.195,.122,rim,7);
        this.map.wall(x,z,11.56,6.78,5.773,3.228);
        this.shade.flat(x-.43,.058,z-.383,11.414,6.65,0x302e49);
    }

    private kiosk(b:Batch) {
        const {x,z}=garden.kiosk;
        const polar=(i:number,r:number,h:number):V=>
            [x+r*Math.sin(tau*(i+.5)/8),h,z+r*Math.cos(tau*(i+.5)/8)];
        b.disc(x,.054,z,2.557,2.557,0xe0d3bf,8);
        this.shade.disc(x-.246,.067,z-.21,2.893,2.893,0x353646,8);
        for(let i=0;i<8;i++){
            const [u,,v]=polar(i,2.117,0);
            this.post(b,u,v,3.04,.094);
            this.beam(b,...polar(i,2.17,3.057),...polar(i+1,2.17,3.057),.163,.217,white);
            this.beam(b,...polar(i,2.829,3.148),...polar(i+1,2.829,3.148),.1,.143,rim);
            if(i===1 || i===2 || i===5 || i===7)continue;
            const [a,,q]=polar(i+1,2.117,0);
            this.beam(b,u,.478,v,a,.478,q,.42,.143,0xb66243);
            this.barrier(u,v,a,q,.424,.49);
        }
        this.map.wall(x,z,4.96,4.96,4.724,2.816);
        b.lathe(x,0,z,[[3.128,0,0],[3.128,2.87,2.87],[3.319,2.414,2.414],
            [3.877,1.523,1.523],[4.188,.616,.616],[4.325,0,0]],0x287cb0,8);
        for(let j=0;j<8;j++){
            for(const [r,y,q,h] of [[2.883,3.182,2.435,3.378],[2.435,3.378,1.536,3.925],[1.536,3.925,.632,4.241],[.632,4.241,0,4.381]])
                this.beam(b,...polar(j,r,y),...polar(j,q,h),.092,.099,0xa9c6d1);
        }
        b.lathe(x,0,z,[[4.27,.251,.251],[4.41,.179,.179],[4.724,0,0]],rim,8);
    }
    private pergola(b:Batch) {
        // Light square roof on the waterside fork, separate from the blue hip.
        const {x,z}=garden.light;
        b.flat(x,.046,z,5.07,4.416,0xd4c8b2);
        for(const s of both){
            for(const t of both)this.post(b,x+s*1.933,z+t*1.674,2.963,.087);
            b.box(x,2.932,z+s*1.67,4.66,.183,.168,white);
        }
        for(let i=-5;i<=5;i++)b.box(x+i*.439,3.057,z,.136,.173,4.277,0xdcd9c6);
        b.box(x,3.139,z,4.684,.026,4.228,0xe4e1d3);
        const corner=(i:number):V=>[x+(i%4<2?1:-1)*2.342,3.152,z+(i%4===0||i%4===3?1:-1)*2.114];
        for(let i=0;i<4;i++){
            const tip:V=[x,3.989,z];
            b.quad(corner(i),corner(i+1),tip,tip,i%2?0xf3eee2:0xdedfd6);
            this.beam(b,...corner(i),x,4.035,z,.067,.079,0xb2bab4);
        }
        this.map.wall(x,z,4.711,4.275,4.043,2.823);
        this.shade.flat(x-.21,.063,z-.247,4.693,4.278,0x384452);
    }
}
