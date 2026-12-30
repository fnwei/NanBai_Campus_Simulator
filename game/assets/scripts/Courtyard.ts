import { Node } from 'cc';
import { Batch, V, tau, tint } from './Geometry';
import { WestDetail } from './WestDetail';
import { academy, rockPool, plazaY } from './WalkPhysics';
import { teachingBlocks } from './Guide';

const H=plazaY+academy.rise, sides=[-1,1];
const ivory=0xe8ddc8,brick=0xaf5842,shadow=0x50414a;
const north=-174,south=-150;

export class Courtyard extends WestDetail {
    build(ripples:Node) {
        const b=this.batch('教学内庭 · 四楼连桥与一楼内廊');
        for(const s of sides) {
            this.gallery(b,s);
            this.cornerBeds(b,s);
        }
        this.bridge(b);
        b.flush();
        const stone=this.batch('教学内庭 · 假山池'),water=new Batch(ripples,this.color.solid);
        this.basin(stone,water);
        this.rockery(stone);
        stone.flush();
        water.flush();
    }

    // The inner edges of the galleries, not the (different width) building
    // centres, determine the two ends of the link. The tops of the floor
    // slabs on level four and the soffit span use the same elevation.
    private gallery(b:Batch,s:number) {
        const a=academy,edge=s*a.gallery;
        const wall=s<0?teachingBlocks[0].x+7:teachingBlocks[1].x-6;
        const middle=(wall+edge)/2,w=Math.abs(wall-edge),d=south-north,z=(south+north)/2;
        const pier=edge+s*.081;
        b.flat(middle,H+.026,z,w,d,0xd8c6af);
        b.flat(middle+.616*s,H+.03,z,.09,d,0xb29477);
        this.shade.flat(middle+.16,H+.048,z,w+.41,d,shadow);
        this.map.wall(middle,z,w+.24,d,H+17.49,H+3.934);
        for(let k=0;k<5;k++){
            const floor=H+(k?a.deck+(k-3)*3.28:0);
            const ceiling=H+a.deck+(k-2)*3.28;
            const panel=(front:number,back:number)=>{
                const length=front-back,q=(front+back)/2;
                b.box(pier,floor+.478,q,.216,.956,length,brick);
                b.box(pier,floor+.975,q,.253,.069,length,0xd38c6d);
                b.box(pier,floor+.063,q,.227,.113,length,0x934935);
                if(!k)this.block(pier,q,.26,length,1.01,H);
            };
            // Ground floor has side openings and open ends. Above it the
            // continuous brick balustrades meet the decorative high beam.
            if(k)panel(south,north);
            else {
                panel(-152,-157.95);
                panel(-160.09,-164.02);
                panel(-166.21,-171.87);
            }
            if(k)for(const q of [south-.083,north+.083])
                b.box(middle,floor+.492,q,w,.984,.172,brick);
            b.box(middle,ceiling-.117,z,w+.215,.234,d,ivory);
            b.box(pier,ceiling-.258,z,.288,.428,d,0xb5664a);
            b.box(middle,ceiling-.248,z,w-.21,.098,d-.24,0xc9bca5);
            for(let i=0;i<=6;i++){
                const q=south-.148-(d-.296)*i/6;
                b.box(pier,floor+(ceiling-floor)/2,q,.314,ceiling-floor,.298,ivory);
                if(!k){
                    this.block(pier,q,.316,.303,4.24,H);
                    b.box(pier,H+.173,q,.337,.346,.326,0x9c7964);
                }
                if(i===6)continue;
                b.box(middle,ceiling-.337,q,w,.319,.21,0xe3d6be);
                const u=q-1.969;
                const door=k===0 && (i===1 || i===4);
                const y=floor+(door?1.437:1.886);
                const glass=(v:number,dy:number,offset:number,width:number,h:number,c:number,top=c)=>{
                    const x=wall-s*offset,l=v-s*width/2,r=v+s*width/2;
                    b.quad([x,dy-h/2,l],[x,dy-h/2,r],[x,dy+h/2,r],[x,dy+h/2,l],c,top);
                };
                const width=door?2.14:3.28,h=door?2.823:1.756;
                glass(u,y,.131,width+.17,h+.17,0x573f37);
                glass(u,y,.14,width,h,0x203c46,i%2?0x527278:0x486772);
                for(let j=-1;j<=1;j++)glass(u+j*width/4,y,.147,.059,h,0xb0b8aa);
                glass(u,y+h*.233,.15,width,.075,0xc6ccbe);
                if(door)for(const side of sides)glass(u+side*.11,y-.268,.162,.044,.456,0xefcf91);
                else b.box(wall-.124*s,y-h/2-.066,u,.301,.135,width+.124,0xd3b591);
            }
        }
        for(let i=0;i<=3;i++){
            const q=south-.149-(d-.298)*i/3;
            b.box(edge-.11*s,H+8.63,q,.194,17.26,.249,0xd9d3c4);
            b.box(edge-.195*s,H+8.63,q,.065,17.26,.097,0x83908a);
        }
    }

    // C05, C06 and the uphill flight show paired piers, two short ties
    // between them, a pale soffit and a narrow blue-grey tiled fascia.
    // There is no lower crosswalk or playable surface on level four.
    private bridge(b:Batch) {
        const {gallery,bridge:z,deck,bridgeHalf:r,piers}=academy;
        const y=H+deck,span=2*gallery;
        b.box(0,y-.195,z,span,.39,2*r,ivory);
        b.box(0,y-.449,z,span-.28,.14,2*r-.49,0xc6bca9);
        b.flat(0,y+.012,z,span,2*r-.21,0xa6a094);
        this.map.wall(0,z,span,r*2,y+.53,y-.525);
        this.shade.flat(-.193,H+.044,z-.203,span+.28,2*r+.184,shadow);
        const [near,far]=piers,mid=(near+far)*.5;
        for(const s of sides) {
            const q=z+s*(r-.064);
            b.box(0,y+.154,q,span,.603,.162,0x425962);
            b.box(0,y+.478,q,span,.071,.193,0x8b9999);
            b.box(0,y-.174,q+s*.025,span,.084,.16,ivory);
            for(let j=0;j<4;j++)b.box(0,y-.096+j*.158,q+s*.084,span,.016,.012,0x617981);
            for(let j=-13;j<=13;j++)b.box(j*.578,y+.148,q+s*.087,.015,.594,.01,0x344c57);
            for(const off of [-.902,.902]){
                for(const u of piers) {
                    const x=s*u,p=z+off;
                    b.box(x,H+(deck-.401)/2,p,.38,deck-.401,.392,ivory);
                    b.box(x,H+.207,p,.419,.414,.45,0x957a67);
                    b.box(x,y-.591,p,.494,.39,.515,0xe1d6c1);
                    this.block(x,p,.433,.46,deck-.36,H);
                    this.shade.flat(x-.268,H+.053,p,.87,.526,shadow);
                }
                for(const v of [4.503,5.308])
                    b.box(s*mid,H+v,z+off,far-near,.42,.362,ivory);
                this.map.wall(s*mid,z+off,far-near,.37,H+5.521,H+4.29);
            }
            for(const u of piers) {
                b.box(s*u,y-.545,z,.414,.336,2.23,ivory);
                this.map.wall(s*u,z,.422,2.23,y-.369,y-.719);
            }
        }
    }

    private cornerBeds(b:Batch,s:number) {
        // Shrubs frame the approach. Keep the long sides and the cross
        // path at both ends of the basin clear, including the door gaps.
        for(const front of [true,false]) {
            const q=front?-154.37:-168.18,turn=front?-1:1;
            const ring:V[]=[];
            const w=front?3.032:1.827,d=front?3.041:1.976;
            const x=s*7.668;
            const point=(k:number,h:number):V=>{
                const t=Math.PI*k/16;
                return [x-s*w*Math.cos(t),H+h,q+turn*d*Math.sin(t)];
            };
            for(let i=0;i<=8;i++)ring.push(point(i,.217));
            ring.push([x,H+.217,q]);
            for(let i=0;i<ring.length;i++) {
                const [u,y,z]=ring[i],[v,,p]=ring[(i+1)%ring.length];
                this.beam(b,u,y,z,v,y,p,.136,.215,0xc9b59b);
                this.barrier(u,z,v,p,.14,H+.67);
                if(i>=8)continue;
                const a=ring[i],c=ring[i+1],m:V=[x,y,q];
                if(s===turn)b.quad(m,a,c,m,0x547036);
                else b.quad(m,c,a,m,0x547036);
                const [t,,r]=point(i+.5,.288);
                b.oval(t+s*.212,H+.422+this.rand()*.127,r-turn*.161,.561,.399,.58,
                    [0x4b7237,0x6f9237,0x587632][i%3],7,i);
                if(i%2)for(let k=0;k<4;k++){
                    const a=t+s*(k*.108-.283),p=r+.122*k;
                    b.lathe(a,H+.279,p,[[0,.028,.026],[.446,.011,.014]],0x657a37,4);
                    b.oval(a,H+.735+this.rand()*.176,p,.074,.046,.082,0xfff5dc,5,k);
                }
            }
            for(let i=0;i<5;i++){
                const u=(i+.5)/5;
                const width=w*Math.sqrt(1-u*u);
                this.block(x-s*width/2,q+turn*d*u,width,d/5,.59,H);
            }
            if(front) {
                const u=x-s*.934,v=q-.832;
                b.lathe(u,H,v,[[0,.163,.159],[3.859,.049,.063]],0x654a33,7);
                this.block(u,v,.374,.369,4.253,H);
                for(let j=0;j<4;j++)b.oval(u,H+1.218+j*.818,v,1.013-j*.174,1.298,1.208-j*.231,
                    [0x214938,0x2c5a3b,0x376c43,0x58874c][j],8,j);
            }
        }
    }

    private basin(b:Batch,ripples:Batch) {
        // Each pair of concentric arcs terminates exactly at the straight
        // sides. One contour supplies the kerb, water, and capsule barriers.
        const {z,radius,wing,half,rim}=rockPool,water=H+.045,top=H+.158;
        const outline=(inset:number)=>{
            const r=radius-inset,w=wing-inset,d=half-inset;
            const angle=Math.acos(d/r),ring:V[]=[];
            const arc=(a:number)=>{
                for(let j=-9;j<=9;j++){
                    const t=a+j*angle/9;
                    ring.push([r*Math.sin(t),top,z+r*Math.cos(t)]);
                }
            };
            arc(0);
            ring.push([w,top,z+d],[w,top,z-d]);
            arc(tau/2);
            ring.push([-w,top,z-d],[-w,top,z+d]);
            return ring;
        };
        const outer=outline(0),inner=outline(rim),shade=outline(rim+.145);
        const at=([x,,p]:V,y:number):V=>[x,y,p];
        const centre:V=[0,water,z];
        for(let i=0;i<outer.length;i++){
            const j=(i+1)%outer.length;
            const u=outer[i],v=outer[j],a=inner[i],c=inner[j],l=shade[i],m=shade[j];
            const color=tint(0xe0d4b9,.955+.073*this.rand());
            b.quad(at(u,H+.01),at(v,H+.01),v,u,0x91846f,0xc0b198);
            b.quad(u,v,c,a,color);
            b.quad(at(c,water),at(a,water),a,c,0x655c49,0xab9f86);
            b.quad(at(a,water),at(c,water),at(m,water),at(l,water),0x354328,0x4d603a);
            b.quad(at(l,water),at(m,water),centre,centre,0x4d603a,0x7b8555);
            this.barrier(u[0],u[2],v[0],v[2],.047,top);
            const seam=(p:V,q:V):V=>[p[0]+(q[0]-p[0])*.023,top+.002,p[2]+(q[2]-p[2])*.023];
            b.quad(u,seam(u,v),seam(a,c),a,0xaa9e8d);
        }
        this.block(0,z,2*wing,2*half,.18,H);
        for(const s of sides)for(let i=0;i<10;i++){
            const dz=(radius-half)/10,u=half+i*dz;
            const w=Math.sqrt(radius*radius-(u+dz*.51)**2);
            this.block(0,z+s*(u+dz/2),w*2,dz,.18,H);
        }
        // Olive shadows at the foot of the rock, reflected sky and leaves.
        // The moving batch travels ±.35 / ±.15 m, entirely within the rim.
        b.disc(-.15,water+.003,z-.102,1.97,1.38,0x455638,20);
        b.disc(.209,water+.006,z+.003,1.49,1.216,0x31422e,20);
        for(let i=0;i<145;i++){
            const q=this.rand()*4.931-2.465;
            const w=Math.abs(q)<.72?4.46:Math.sqrt(2.66*2.66-q*q)-.567;
            const u=w*(2*this.rand()-1);
            ripples.flat(u,water+.014,z+q,.08+this.rand()*.401,.012+this.rand()*.031,
                [0x919c6a,0x505f44,0x9ca993,0x728356,0x4b6242][i%5]);
        }
    }

    // An irregular limestone stack. Each ledge shears independently so
    // the two supports leave a real opening from both ends of the court.
    private stone(b:Batch,x:number,z:number,y:number,rx:number,rz:number,h:number,
        lean:number,color:number,slab=false) {
        const count=slab?7:9,seed=this.rand()*tau;
        const corners=Array.from({length:count},(_,i)=>{
            const a=seed+(i+this.rand()*.3)*tau/count;
            const r=.828+.259*this.rand();
            return {x:Math.sin(a)*r,z:Math.cos(a)*r,top:this.rand()*.096};
        });
        const cuts=slab?[[0,.78],[.167,.981],[.73,1.07],[.98,.794]]:
            [[0,1.048],[.229,.941],[.357,1.014],[.706,.844],[.827,.941],[.97,.669]];
        const base:V=[x,H+y,z],crown:V=[x+lean,H+y+h*1.014,z];
        let last:V[]=[];
        for(const [k,r] of cuts){
            const row:V[]=corners.map(p=>{
                const s=r*(.934+.122*this.rand());
                const rise=k===0?k:k>.95?k-p.top:k+.062*(this.rand()-.5);
                return [x+rx*s*p.x+lean*k,H+y+h*rise,z+rz*s*p.z];
            });
            for(let i=0;i<count;i++){
                const j=(i+1)%count,u=row[i],v=row[j];
                if(!last.length){
                    b.quad(v,u,base,base,tint(color,.53));
                    continue;
                }
                const l=last[i],m=last[j];
                const ux=m[0]-l[0],uz=m[2]-l[2],vx=u[0]-l[0],vz=u[2]-l[2],vy=u[1]-l[1];
                const nx=-uz*vy,nz=ux*vy,ny=uz*vx-ux*vz;
                const light=(.171*nx+.097*nz+.317*ny)/Math.hypot(nx,ny,nz);
                const vein=Math.sin(11.6*i+seed*3);
                const value=.789+light+.079*this.rand()+.057*vein;
                const foot=k<.25?.14:.041;
                const shade=tint(color,value-foot),peak=tint(color,value+.049);
                if(!slab && h>.41 && vein>-.54){
                    // Carve a narrow, irregular recess. Use matching edges
                    // between successive rings, including the crown.
                    const fissure=(a:V,c:V,along:number,depth:number):V=>{
                        const t=(a[1]-H-y)/h;
                        const u=.453+vein*.173+along+.071*Math.sin(8*t+i);
                        const inset=k>.95 && t>.87?0:depth*Math.sin(Math.PI*t);
                        const px=a[0]+u*(c[0]-a[0]),pz=a[2]+u*(c[2]-a[2]);
                        return [px+(x+lean*t-px)*inset,a[1]+u*(c[1]-a[1]),pz+(z-pz)*inset];
                    };
                    const a=fissure(l,m,-.054,0),d=fissure(u,v,-.054,0);
                    const e=fissure(l,m,.032,.201),g=fissure(u,v,.032,.201);
                    const c=fissure(l,m,.122,0),f=fissure(u,v,.122,0);
                    b.quad(l,a,d,u,shade,peak);
                    b.quad(a,e,g,d,tint(color,value*.617),tint(color,value*.718));
                    b.quad(e,c,f,g,tint(color,value*.544),tint(color,value*.926));
                    b.quad(c,m,v,f,tint(color,value-.131),tint(color,value-.021));
                } else {
                    b.quad(l,m,v,v,shade,tint(color,value+.021));
                    b.quad(l,v,u,u,tint(color,value-.035),peak);
                }
                if(k>.95)b.quad(u,v,crown,crown,tint(color,1.036+.112*this.rand()));
            }
            last=row;
        }
    }

    private rockery(b:Batch) {
        const z=rockPool.z;
        // x, z-offset, bottom, radii, height, lean, colour and slab flag
        const rocks=[
            [-1.046,.027,.021,.531,.65,1.38,.026,0x9a866c],
            [-1.361,.225,.025,.322,.386,.88,.026,0x857158],
            [-.961,-.205,1.046,.455,.534,.581,-.046,0xa79174],
            [.596,-.093,.015,.644,.636,1.532,.011,0x857758],
            [.233,.373,.076,.295,.322,1.699,.058,0xa69370],
            [.939,-.336,.025,.559,.444,1.736,-.198,0x988465],
            [-.393,.056,1.237,1.257,.579,.249,.031,0x786651,1],
            [-.461,.059,1.39,1.117,.631,.411,.142,0xa58e73,1],
            [.401,-.155,1.402,.531,.465,1.442,.109,0x938060],
            [.767,.239,1.129,.378,.452,1.356,.033,0x998460],
            [.574,.195,2.346,.391,.433,.59,-.141,0xab9777],
            [.195,-.358,1.659,.338,.363,.663,-.11,0x8a7558],
            [-.9,-.08,1.591,.376,.344,.461,.122,0x918263],
            [-.793,.174,1.898,.424,.263,.234,-.07,0xb19c74,1],
            [1.187,.301,.025,.462,.434,1.011,.07,0x967e61],
            [1.468,-.059,.014,.337,.314,.752,.049,0x8b7a5c],
            [.759,.728,.026,.68,.472,.383,.141,0x81735c,1],
            [-1.144,.568,.052,.392,.244,.354,.012,0x8f805f,1],
            [-.963,-.646,.02,.398,.327,.558,-.058,0x988368],
            [1.117,-.707,.03,.387,.338,.564,.141,0x977b5a],
            [.773,.678,.226,.384,.284,.736,-.093,0x8f7c65],
            [.549,.717,.838,.369,.264,.213,.041,0x756149,1],
            [.547,.636,.958,.237,.204,.547,.012,0xac9672],
            [.342,.247,1.48,.218,.338,.741,.084,0x7e6c54],
            [.683,.359,1.714,.53,.464,.218,-.065,0x827157,1],
            [-.892,.359,1.425,.659,.398,.227,-.116,0x776652,1],
            [-1.207,.354,.745,.403,.178,.201,.087,0x9c8058,1],
            [-1.486,.154,.839,.288,.456,.36,.053,0xbca78c],
            [-.131,.037,1.713,.59,.276,.182,.102,0x776553,1],
            [-1.224,-.364,.616,.422,.429,.261,-.042,0x9a8a68,1],
            [.32,-.599,.091,.246,.262,1.016,.023,0x75624d],
            [.47,-.596,1.049,.558,.469,.204,-.049,0xa89472,1],
            [1.28,-.215,.887,.442,.466,.111,.067,0x645840,1],
            [1.14,-.279,.975,.436,.446,.406,.051,0xa58c68,1]
        ];
        for(const [x,q,y,w,d,h,u,c,slab] of rocks)this.stone(b,x,z+q,y,w,d,h,u,c,!!slab);
        this.block(.711,z,1.345,1.223,2.93,H);
        this.block(-1.095,z,1.063,1.115,2.124,H);
        this.map.wall(-.31,z,1.576,1.074,H+1.885,H+1.26);
        for(const s of sides) {
            const x=3.794*s,q=z+.158*s;
            b.disc(x-.087,H+.052,q,.811,.516,0x365745,14);
            this.stone(b,x,q,.03,.538,.394,s<0?.91:.677,.111*s,0xae9871);
            this.stone(b,x-.396*s,q+.125,.023,.356,.287,.342,s*.128,0x948562,true);
            this.stone(b,x+.423*s,q-.119,.044,.242,.235,.407,-.114*s,0xc0a786);
            this.block(x,q,1.074,.784,.884,H);
        }
        for(const [x,q,y,w] of [[1.21,.392,.834,.45],[-1.149,.302,1.487,.362],
            [-.29,.03,1.866,.263],[.416,.556,1.677,.26],[.364,-.334,2.623,.223],
            [-1.272,-.621,.759,.293],[.979,.784,.362,.359],[1.147,-.619,.326,.334],
            [3.74,.064,.625,.238],[-3.985,-.136,.744,.237],[-1.482,.331,1.166,.209],[1.278,-.412,1.338,.226]]){
            for(let j=0;j<6;j++){
                const t=j*tau/6;
                b.oval(x+w*.627*Math.cos(t),H+y+.034*this.rand(),z+q+w*.44*Math.sin(t),
                    w*.51,w*(.156+this.rand()*.164),w*.434,[0x6a752d,0x87903b,0x748141][j%3],5,t);
            }
            // Paired blades growing out of the pockets between slabs.
            for(let j=0;j<10;j++){
                const t=tau*this.rand(),d=w*(.61+this.rand()*.493),h=w*(.45+this.rand()*.929);
                const v=(u:number,a:number,l:number):V=>[x+u*Math.cos(t)+l*Math.sin(t),
                    H+y+a,z+q+u*Math.sin(t)-l*Math.cos(t)];
                const l=v(d*.485,h,-.02),r=v(d*.485,h,.02);
                const root=v(0,-.052,0),tip=v(d,.697*h,0);
                b.quad(root,l,tip,r,0x42632d,j%2?0x9db044:0x759a39);
                b.quad(root,r,tip,l,0x405e2f,0x7c9936);
            }
        }
    }
}
