import { Batch, V, tint } from './Geometry';
import { WestDetail } from './WestDetail';
import { academy, arcade, arcadeRise, homes, plazaY } from './WalkPhysics';
import { dorms } from './Guide';

const Y=plazaY, stone=0xd8cbb5,cap=0xf1e5cc,shadow=0x59474c;
const brick=0xb26045, tile=0x805340, metal=0x54696a,blue=0x2878ac;
const both=[-1,1];

// Architecture shared by the raised approaches. Heights are relative to
// the lake walk. The closed storeys and the high bridge never supply floors.
export class Terraces extends WestDetail {
    build() {
        this.apartments();
        this.academyCourt();
    }
    private stairs(b:Batch,x:number,z:number,dx:number,dz:number,w:number,run:number,rise:number,n:number,h=0) {
        const pitch=run/n;
        for(let j=0;j<n;j++){
            const dist=(j+.5)*pitch,k=h+(j+1)*rise/n;
            const a=x+dx*dist,q=z+dz*dist,hue=j%2?0xb6aa9e:0xb0a69d;
            const tread=(size:number,t:number,y:number,d:number,c:number)=>
                b.box(a-dx*t,Y+y,q-dz*t,dx?size:w,d,dz?size:w,c);
            tread(pitch+.001,0,k/2,k,hue);
            tread(pitch-.018,0,k+.005,.015,0xcabfac);
            tread(.06,pitch/2-.026,k+.009,.023,0xe2d8c4);
        }
    }
    private handrail(b:Batch,x:number,z:number,a:number,q:number,y:number,h:number,w=.215) {
        this.beam(b,x,y+.162,z,a,h+.162,q,w,.302,0xcbbda6);
        this.barrier(x,z,a,q,w,Math.max(y,h)+1.1);
        const n=Math.ceil(Math.hypot(a-x,q-z)/1.9);
        for(let i=0;i<=n;i++){
            const t=i/n;
            b.box(x+(a-x)*t,y+.598+(h-y)*t,z+(q-z)*t,.078,.892,.078,metal);
        }
        for(const k of [.446,.72,1.065])
            this.beam(b,x,y+k,z,a,h+k,q,k>1?.103:.047,k>1?.077:.044,k>1?0x869491:metal);
    }
    private terraceFloor(b:Batch,x:number,front:number,back:number,w:number,y:number) {
        const z=(front+back)*.5,d=front-back;
        b.box(x,Y+(y-Y)/2,z,w,y-Y,d,0xb5a795);
        b.flat(x,y+.013,z,w,d,0xbaad9d);
        const rows=Math.ceil(d/2),n=Math.ceil(w/2);
        for(let i=0;i<n;i++)for(let j=0;j<rows;j++) {
            const u=x-w/2+(i+.5)*w/n,q=front-(j+.5)*d/rows;
            b.flat(u,y+.018,q,w/n-.024,d/rows-.024,tint(0xdad2c1,.974+.046*this.rand()));
        }
    }
    private apartments() {
        const b=this.batch('上方公寓 · 共用楼梯和楼侧坡道');
        const {shared,ramp,half,rampHalf,front,back,flight,landing,steps,rise,rampRun}=homes;
        const H=Y+rise,mid=Y+rise*.5,lower=front-flight,upper=lower-landing;
        // The end walls face the ball courts. The usable doors are on the
        // long faces around the upper landings, not at court level.
        for(const [i,x] of dorms.upper.entries()){
            const end=i===2?homes.thirdFront:front,far=i===2?homes.thirdBack:back;
            const depth=end-far,centre=(end+far)/2;
            const w=dorms.width+.144;
            b.box(x,Y+rise/2,centre,w,rise,depth+.06,0x917460);
            for(let j=0;j<4;j++){
                for(let k=0;k<6;k++){
                    b.box(x+(k-2.5)*w/6,Y+(j+.5)*rise/4,end+.027,w/6-.02,rise/4-.022,.084,
                        tint(0xb8a591,.954+.089*this.rand()));
                }
            }
            b.box(x,H-.076,end+.104,w+.193,.181,.37,cap);
            // The plan gives the names, the oblique view shows a narrow
            // brick spine with light returns. Letter heights are approximate.
            b.box(x,H+9.465,end+.135,1.632,18.856,.27,0xac5038);
            b.box(x,H+18.87,end+.177,1.813,.137,.388,tile);
            this.color.sign(this.labels,dorms.names[i],x,H+14.221,end+.298,1.487,5.255,'#ffdc90',
                {vertical:true,script:true});
            for(const s of both){
                const a=x+s*(w/2+.016);
                for(let j=0;j<4;j++)b.box(a,Y+(j+1)*rise/4-.036,centre,.079,.054,depth-.06,0xac9783);
            }
        }
        // The third gable steps back towards the hill. The lane and the
        // start of the shared access ramp stay level with the ball courts.
        const third=dorms.upper[2],doorZ=(homes.thirdFront+homes.thirdBack)/2;
        const verge=(homes.thirdFront+front)*.5;
        this.hedge(b,third+1.49,homes.thirdFront+1.196,4.52,1.64,.55);
        this.tree(b,third+2.36,homes.thirdFront+1.254,1.93,0x497e4c);
        b.box(ramp+4.198,Y+.191,verge,.24,.396,front-homes.thirdFront,0xb59d80);
        b.box(ramp+4.198,Y+.427,verge,.338,.098,front-homes.thirdFront,cap);
        this.block(ramp+4.198,verge,.338,front-homes.thirdFront,.471);
        this.stairs(b,shared,front,0,-1,half*2,flight,rise/2,steps);
        this.terraceFloor(b,shared,lower,upper,half*2,mid);
        this.stairs(b,shared,upper,0,-1,half*2,flight,rise/2,steps,rise/2);
        const summit=upper-flight;
        this.terraceFloor(b,shared,summit,back,8.65,H);
        this.terraceFloor(b,ramp,front-rampRun,back,8.65,H);
        // The two strips are separate approaches. The ramp's grade and
        // kerbs continue to the same level as the third building's door.
        b.flat(ramp,Y+.018,front-rampRun/2,rampHalf*2,rampRun,0xd8cdbb,H+.018);
        for(let j=0;j<28;j++){
            const d=j*rampRun/28,k=rise*d/rampRun;
            b.flat(ramp,Y+k+.024,front-d-.007,rampHalf*2,.014,0xb5a48c,Y+k+.026);
        }
        for(const side of both){
            const u=ramp+side*(rampHalf-.43);
            this.beam(b,u,Y+.029,front,u,H+.029,front-rampRun,.103,0,0xb19574);
        }
        for(const [x,w,zs,ys] of [
            [shared,half,[front,lower,upper,summit],[Y,mid,mid,H]],
            [ramp,rampHalf,[front,front-rampRun],[Y,H]]
        ] as [number,number,number[],number[]][]) {
            for(const s of both){
                const v=x+s*w,a=x+s*(4.3+w)/2;
                for(let i=1;i<zs.length;i++){
                    const z=zs[i-1],q=zs[i],y=ys[i-1],h=ys[i];
                    this.handrail(b,v,z,v,q,y,h);
                    this.beam(b,a,y+.28,z,a,h+.28,q,4.32-w,.33,0x688f3e);
                    const n=Math.ceil((z-q)/.74);
                    for(let j=0;j<n;j++){
                        const t=(j+.5)/n;
                        b.oval(a,y+.386+(h-y)*t,z+(q-z)*t,.68,.335,.559,j%3?0x7b9f41:0x9aba52,6,j);
                    }
                }
                const end=zs[zs.length-1];
                this.handrail(b,v,end,x+s*4.28,end,H,H);
                this.block(a,(end+front)/2,4.28-w,front-end,rise+.63,Y);
            }
        }
        // After the shared landing, split into the two facing entries.
        for(const s of both)this.door(b,shared+s*4.3,-145.62,-s,H,s<0?'一号公寓':'二号公寓');
        this.door(b,ramp+4.3,doorZ,-1,H,'三号公寓');
        for(const s of both) {
            b.flat(shared+s*2.24,H+.025,-145.6,3.95,.153,0xb6936d);
            b.flat(shared+s*2.24,H+.026,-145.6+s*1.75,3.95,.087,0xc2aa86);
        }
        b.flat(shared,H+.024,-143.28,.152,4.83,0xb6936d);
        b.flat(ramp,H+.026,(front-rampRun+doorZ)/2,.129,front-rampRun-doorZ,0xb6936d);
        b.flat(ramp+2.11,H+.028,doorZ,4.31,.129,0xb6936d);
        // Back link visible in both orientations of the campus plan.
        const bz=-160.52;
        b.box(shared,H+8.014,bz,8.81,16.072,4.61,brick);
        b.box(shared,H+16.166,bz,9.26,.284,4.989,tile);
        this.block(shared,bz,8.77,4.63,16.38,H);
        for(let j=0;j<5;j++){
            const y=H+1.596+j*3.145;
            for(const s of both){
                b.box(shared,y,bz+2.312*s,7.97,2.008,.086,0x324d56);
                for(let i=-4;i<=4;i++)b.box(shared+.943*i,y,bz+2.381*s,.083,2.047,.076,0xadbeb9);
                b.box(shared,y+.448,bz+2.389*s,7.955,.063,.079,0xbfc9bf);
                b.box(shared,y-1.042,bz+2.416*s,8.23,.149,.307,cap);
            }
        }
        for(const s of both){
            b.box(shared+3.116*s,H+1.529,-156.7,.294,3.067,.294,cap);
            this.block(shared+3.116*s,-156.7,.3,.3,3.17,H);
        }
        b.box(shared,H+3.14,-157.49,8.81,.215,2.313,blue);
        this.map.wall(shared,-157.49,8.81,2.313,H+3.35,H+3.01);
        this.shade.flat(shared,H+.061,-157.14,8.58,2.12,shadow);
        for(const [x,z] of [[shared,-152.9],[ramp,-157.3]]){
            this.hedge(b,x,z,1.68,3.92,.46);
            this.tree(b,x,z,1.866,0x458052);
        }
        this.hedge(b,ramp,back+.515,8.662,.99,.68);
        this.handrail(b,ramp-4.25,back+.247,ramp+4.25,back+.247,H,H);
        b.box(ramp,Y+rise*.5,back,8.69,rise,.21,0x988e81);
        b.flush();
    }
    private door(b:Batch,x:number,z:number,s:number,h:number,name:string) {
        const edge=x+s*.424;
        b.box(edge,h+1.416,z,.267,2.855,3.28,0x26434d);
        for(let i=-2;i<=2;i++)b.box(edge+s*.146,h+1.439,z+i*.735,.072,2.823,.059,0xced7ce);
        b.box(edge+s*.164,h+2.257,z,.072,.071,3.127,0xced7ce);
        for(const k of [-.125,.125])b.box(edge+s*.237,h+1.192,z+k,.107,.57,.048,0xe3c07f);
        b.box(x+s*1.206,h+2.978,z,2.682,.136,3.552,0x1d5277);
        b.box(x+s*1.183,h+3.096,z,2.731,.115,3.592,blue);
        for(let j=-7;j<=7;j++)b.box(x+s*1.19,h+3.168,z+j*.235,2.758,.052,.044,0x4f99c1);
        b.box(x+s*2.57,h+2.917,z,.095,.419,2.104,0x234456);
        this.color.sign(this.labels,name,x+s*2.633,h+2.922,z,1.842,.364,'#fff2d3',{yaw:s*90});
        this.map.wall(x+s*1.22,z,2.74,3.6,h+3.2,h+2.895);
        this.block(edge,z,.341,3.33,2.95,h);
        this.shade.flat(x+s*1.27,h+.043,z,2.575,3.8,shadow);
    }
    private academyCourt() {
        const b=this.batch('龙凤广场 · 斜廊与教学楼台阶');
        const a=academy,H=Y+a.rise;
        const half=a.stepsHalf,front=a.front,top=a.top;
        const rear=a.back+a.rearRun;
        // Recess the western landing so the lakeside route stays level.
        this.terraceFloor(b,(a.half-a.westLip)/2,top,a.sideBack,a.half+a.westLip,H);
        this.terraceFloor(b,(a.half-a.westHalf)/2,a.sideBack,rear,a.half+a.westHalf,H);
        // In the uphill FPV pass the broad shallow treads run continuously.
        this.stairs(b,0,front,0,-1,half*2,front-top,a.rise,a.steps);
        this.stairs(b,0,a.back,0,1,a.rearHalf*2,a.rearRun,a.rise,12);
        for(const s of both) {
            this.arcadeWalk(b,s);
            // A retaining strip on the sides guards the high level. The
            // opening at the cross walk lines up with the sloping deck.
            const extent=s<0?a.westHalf:a.half,outer=s*extent,lip=s<0?-a.westLip:outer,foot=lip+s*a.sideRun;
            const sideZ=(top+a.sideBack)/2,sideD=top-a.sideBack;
            this.stairs(b,foot,sideZ,-s,0,sideD,a.sideRun,a.rise,12);
            for(const q of [top,a.sideBack])this.handrail(b,foot,q,lip,q,Y,H);
            this.handrail(b,outer,a.sideBack,outer,a.back,H,H);
            this.handrail(b,lip,top,s*19.01,top,H,H);
            this.handrail(b,a.rearHalf*s,rear,s*a.rearHalf,a.back,H,Y);
            this.handrail(b,a.rearHalf*s,a.back,outer,a.back,H,H);
            const u=(extent+a.rearHalf)/2;
            this.terraceFloor(b,s*u,rear,a.back,extent-a.rearHalf,H);
            // Wide red-edged planter wings either side of the main stairs.
            const at=s*half,edge=s*14.38;
            this.beam(b,at,Y+.195,front,at,H+.195,top,.407,.436,stone);
            this.beam(b,at,Y+.237,front,at,H+.237,top,.436,.068,cap);
            this.barrier(at,front,at,top,.41,H+.5);
            b.box(s*10.4,Y+.743,-142.006,7.65,1.481,7.981,0xb0735a);
            b.box(s*10.4,Y+1.488,-142,7.74,.148,8,0xe3cead);
            b.box(s*10.4,Y+1.578,-142,7.478,.078,7.756,0x658544);
            for(let i=0;i<8;i++)b.box(s*(7.05+i*.966),Y+.762,-137.995,.927,1.257,.062,0xc48367);
            this.block(s*10.414,-142,7.918,8.04,2.11,Y);
            this.barrier(at,top,edge,top,.294,H+.62);
            // Fill the small wedge right up to the inner rail at the top.
            this.barrier(edge,top,s*14.631,top,.39,H+.62);
            for(let i=0;i<10;i++)for(const near of [true,false]) {
                const x=s*(near?7.057+i*.737:7.16),z=near?-138.65:-138.492-i*.758;
                b.oval(x,H+.082,z,.64,.398,.556,i%3?0x75973d:0x96b344,7,i);
                if(i%2===0)for(let k=0;k<3;k++)b.oval(x+.381*(k-1),H+.397-k*.047,z-.163,.218,.221,.239,
                    k?0xf0be60:0xe78255,6,i);
            }
            // C07: taller cedars shade the two outer edges of the flight.
            // Keep the inside plantings low, with the bridge opening clear.
            this.cedar(b,s*11.16,-141.2,H);
            for(const [x,z,h] of [[12.75,-143.46,4.58],[8.92,-143.91,3.91]]){
                b.lathe(s*x,H-.127,z,[[0,.204,.204],[h,.081,.081]],0x794936,7);
                for(let j=0;j<4;j++)b.oval(s*x,H+h*(.39+.202*j),z,2.29-.413*j,h*.418,2.11-.36*j,
                    [0x255440,0x31674a,0x418258,0x619258][j],8,j);
            }
        }
        b.flush();
    }
    private cedar(b:Batch,x:number,z:number,y:number) {
        b.lathe(x,y-.123,z,[[0,.219,.217],[2.13,.154,.163],[8.92,.042,.044]],0x60473a,7);
        for(let j=0;j<8;j++) {
            const r=2.566-j*.24,h=1.494+j*.947,rot=j*1.318+x;
            const c=tint(0x2c6550,.804+.049*j);
            b.lathe(x,y+h,z,[[-.33,0,0],[-.189,r,r*.886],[.214,.773*r,.71*r],
                [j===7?1.297:1.672,0,0]],c,9,rot);
            for(let i=0;i<5;i++) {
                const a=rot+i*1.2566;
                b.oval(x+Math.sin(a)*r*.812,y+h+.033*(i-2),z+Math.cos(a)*r*.726,
                    .336*r,.251+.06*(i%3),.288*r,tint(c,1.096-.064*(i%3)),6,a);
            }
        }
    }

    private arcadeWalk(b:Batch,s:number) {
        const line=arcade(s),half=academy.walkHalf;
        for(let i=0;i<line.length-1;i++){
            const a=line[i],c=line[i+1],y=Y+arcadeRise(a.z),h=Y+arcadeRise(c.z);
            const at=(v:typeof a,u:number,r:number):V=>[v.x+u,Y+arcadeRise(v.z)+r,v.z];
            const surface=(l:number,r:number,v:number,color:number,batch=b)=>
                batch.quad(at(a,l,v),at(a,r,v),at(c,r,v),at(c,l,v),color);
            const side=(u:number,lo:number,hi:number,color:number)=>{
                const p=u>0?a:c,q=u>0?c:a;
                b.quad(at(p,u,lo),at(q,u,lo),at(q,u,hi),at(p,u,hi),color);
            };
            const deck=(w:number,low:number,high:number,color:number)=>{
                surface(-w,w,high,color);surface(w,-w,low,tint(color,.764));
                for(const sign of both)side(sign*w,low,high,tint(color,.89));
                if(!i)b.quad(at(a,-w,low),at(a,w,low),at(a,w,high),at(a,-w,high),color);
            };
            deck(2.14,4.13,4.52,cap);deck(2.24,8.02,8.36,stone);
            const width=4.48+Math.abs(a.x-c.x);
            // Both slabs rise, including the clearance used by the camera.
            for(const [lo,hi] of [[4.13,4.52],[8.02,8.36]])
                this.map.wall((a.x+c.x)/2,(a.z+c.z)/2,width,a.z-c.z,h+hi,y+lo);
            if(a.z>academy.top) {
                surface(-half,half,.027,i%2?0xe0d4bc:0xe4d7c1);
                surface(-2.124,1.86,.041,shadow,this.shade);
            }
            for(const t of both) {
                const offset=t*1.92;
                if(a.z<=academy.rampStart && a.z>academy.top) {
                    const u=t*half;
                    side(u,0,.14,0xb37b5b);
                    // Both bottom corners sit on the actual plaza, even on
                    // the final bay where the full retaining wall is visible.
                    const p=t>0?a:c,q=t>0?c:a;
                    b.quad([p.x+u,Y-.01,p.z],[q.x+u,Y-.01,q.z],at(q,u,0),at(p,u,0),0xb67a60);
                    surface(t<0?-half:half-.24,t<0?-half+.24:half,.141,cap);
                    this.barrier(a.x+u,a.z,c.x+u,c.z,.183,h+1.13);
                    surface(t<0?-1.593:1.481,t<0?-1.481:1.593,.03,0xa88c73);
                    for(const k of [.33,.614,.871,1.098])
                        this.beam(b,a.x+offset,y+k,a.z,c.x+offset,h+k,c.z,.077,.058,0x9ca9a8);
                    b.box(a.x+offset,y+.526,a.z,.079,1.086,.079,0xadb8b4);
                }
                if(i%2===0) {
                    b.box(a.x+offset,y+4.02,a.z,.343,8.04,.384,cap);
                    b.box(a.x+offset,y+.253,a.z,.44,.54,.46,0x976a56);
                    this.block(a.x+offset,a.z,.44,.46,8.05,y);
                }
                for(const k of [4.79,5.063,5.328,5.62])
                    this.beam(b,a.x+offset,y+k,a.z,c.x+offset,h+k,c.z,.078,.063,0x97a5a4);
                b.box(a.x+offset,y+5.065,a.z,.066,1.086,.065,0xa9b4b2);
            }
        }
    }
}
