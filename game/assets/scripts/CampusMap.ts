import { Node } from 'cc';
import { Districts } from './Districts';
import { field } from './Guide';
import { Batch, Palette, V, group, tau, tint } from './Geometry';
import { WalkMap, flagZ, flagDeck, height, stairs, rise, plazaY, gatePaths, bedEdge, mainSteps, courtPlatform } from './WalkPhysics';

const stone=0xf3dfbc, gold=0xf9c96a, dark=0x2d4b50, tile=0xe0d4c5;
const sides=[-1,1];
const upper=plazaY;

export class CampusMap extends WalkMap {
    labels: Node;
    districts: Districts;
    flags: Node[]=[];
    private seed=1938;
    private shadows:Batch;
    private random() {
        this.seed=(this.seed*1664525+1013904223)>>>0;
        return this.seed/4294967296;
    }
    private layer(name:string) {
        return new Batch(group(this.root,name),this.paint.solid);
    }
    constructor(private root:Node, private paint:Palette) {
        super();
        this.labels=group(root,'校名');
        this.shadows=new Batch(group(root,'投影'),paint.shadow,.24);
        this.sky();
        this.paving();
        this.gate();
        this.garden();
        this.plaza();
        this.mainBuilding();
        this.districts=new Districts(root,paint,this,this.labels,this.shadows);
        this.shadows.flush();
    }
    private sky() {
        const b=this.layer('晚霞与山城');
        // The bridge is viewed looking back up from the rockery. The old
        // vertical cylinder was open at the top and its far rim clipped on
        // that sightline. Close the sky inside the camera's 550 m far plane.
        // Each row holds height, horizontal radius and colour.
        const sky=[
            [-230,266,0xffdfac],[0,320,0xffd1a6],[34,320,0xffcea8],[72,320,0xffddbc],
            [152,302,0x96cce0],[245,254,0x669ed7],[332,177,0x568fd5],
            [396,100,0x518ad3],[423,0,0x5089d2]
        ];
        const pos=(k:number,j:number):V=>{
            const [y,r]=sky[j],a=k*tau/48;
            return [Math.sin(a)*r,y,Math.cos(a)*r-30];
        };
        for(let i=0;i<48;i++)for(let j=0;j<sky.length-1;j++)
            b.quad(pos(i+1,j),pos(i,j),pos(i,j+1),pos(i+1,j+1),sky[j][2],sky[j+1][2]);
        for(let i=0;i<20;i++) {
            const a=i*2.4,x=Math.sin(a)*205,z=Math.cos(a)*205-40,y=31+this.random()*112;
            for(let j=-3;j<=3;j++)
                b.oval(x+j*5,y+this.random()*2,z,7+this.random()*9,
                    (4-Math.abs(j))*1.45,7,0xfff1db,7,j);
        }
        // Scattered bands of bright cirrus above the entryway.
        for(const [x,y,w] of [[-99,64,24],[81,77,36],[64,51,29],[-16,96,19]]) {
            for(let i=-4;i<=4;i++) {
                const k=i/4;
                const a=x+k*w, h=y+Math.sin(k*8)*1.5;
                const wid=(1.18-Math.abs(k))*w*.52;
                b.quad([a-wid,h,-161],[a+wid,h,-161],[a+wid*.7,h+1.2,-161],[a-wid*.24,h+2.43,-161],0xffead1,0xfff2db);
            }
        }
        for(let i=0;i<6;i++) {
            const x=-50+i*3.4, y=43+Math.abs(i-2)*1.52;
            for (const s of sides) {
                const a=x+s*(.96+Math.sin(i)*.18);
                b.quad([x,y,-60],[a,y+.48,-60],[x+s*.55,y+.48,-60],[x,y+.11,-60],0x52616a);
                b.quad([x,y,-60],[x,y+.11,-60],[x+s*.55,y+.48,-60],[a,y+.48,-60],0x52616a);
            }
        }
        // Layers of distant hills, housing along the street and the sports grounds.
        for(let i=0;i<60;i++) {
            const a=i*2.4, far=i<26;
            const r=far?264:231;
            b.oval(Math.sin(a)*r,-6,Math.cos(a)*r-28,40,26+this.random()*(far?50:28),
                35,far?0x9cb5b8:0x799d91,8,i);
        }

        b.flat(0,.02,34,205,18,0x818089);
        for(let x=-90;x<91;x+=6) b.flat(x,.03,34,3,.18,0xfbe2a2);
        for (let i=-7;i<=7;i++) {
            const x=i*13,z=65+this.random()*19,h=14+this.random()*28;
            b.box(x,h/2,z,11,h,13, i%2===0?0xe2c4a1:0xc2b8a3);
            for (let k=3;k<h-1;k+=3.1) {
                b.box(x,k,z-6.55,10,1.65,.2,0x83959b);
                b.box(x,k-1,z-6.75,11,.27,.5,0xe3cdbc);
            }
            for(let j=-4;j<=4;j+=2) b.box(x+j,h*.5,z-6.7,.4,h,.26,0xe5cfb6);
        }
        const apartments=(x:number,z:number,floors:number,c:number,distant=false)=>{
            const top=floors*2.55,glass=distant?0x9aa5a6:0x5f7786;
            b.box(x,top/2,z,14,top,10.5,c);
            b.box(x,top+.22,z,14.7,.48,11.04,0xe2d7c0);
            b.box(x,top+1,z,6,1.68,6,distant?0xc3b9aa:0x989992);
            if(distant) {
                b.box(x,top+1.883,z,6.41,.182,6.42,0xe2d7c0);
                for(const side of sides){
                    b.box(x-7.09,top/2,z+side*4.93,.62,top,.549,0xe5d6bf);
                    b.box(x-7.17,top/2,z+side*1.709,.832,top,.53,0xe8d5b5);
                }
            }
            for(const k of [-3.48,0,3.48]){
                b.box(x-7,top/2,z+k,1.16,top,2.16,distant?0xb1b1ac:0x8b9292);
                for(let j=1;j<=floors;j++){
                    b.box(x-7.62,j*2.55-1.34,z+k,.19,1.29,1.95,glass);
                    b.box(x-7.62,j*2.55-2.13,z+k,.38,.21,2.28,0xd5cab4);
                    if(distant){
                        b.box(x-7.73,j*2.55-1.31,z+k,.084,1.39,.106,0xd4c6b8);
                        if(k && z>-120)b.box(x-7.911,j*2.55-1.87,z+k,.51,.488,2.37,0xccaa90);
                    }
                }
            }
            for(const side of sides)for(let j=1;j<=floors;j++){
                b.box(x,j*2.55-1.34,z+side*5.29,11.6,1.3,.16,distant?0x97a4a6:0x75828b);
                for(const k of [-3.9,0,3.9])b.box(x+k,j*2.55-1.34,z+side*5.41,1.65,1.42,.21,c);
            }
        };
        // A01 shows a pair of residential towers beyond the hall, with
        // the mountain still visible through the gap (also D14 and D17).
        apartments(149.3,-143.7,11,0xe4d6bd,true);
        apartments(158.4,-110.9,10,0xe0bca2,true);
        for (const s of sides) for(let i=0;i<10;i++) {
            const z=23-i*13, h=14+this.random()*13, x=s*(i%3===1?174:164);
            // D02/D10: taller apartment blocks rise above the trees beyond
            // the far bend. Keep their silhouettes outside the campus wall.
            if(s>0 && i>=2 && i<=8){
                const floors=[13,18,16,14,19,15,17][i-2];
                const c=i%3===0?0xb7b9ac:i%3===1?0xe1c9ae:0xc7b9a6;
                apartments(x,z,floors,c);
                continue;
            }
            b.box(x,h/2,z,16,h,13,0xcb9071);
            b.box(x,h,z,17,.5,14,0x537c90);
            for (let k=2;k<h;k+=3.5) b.box(x-8*s,k,z,.4,1.8,12,0x718789);
        }
        b.flush();
    }
    private paving() {
        const b=this.layer('广场铺装与阶梯');
        const path=(near:number,far:number,width:number,y:number,base:number)=>{
            b.box(0,y-.16,(near+far)/2,width,.32,near-far,0xb2a593);
            const square=far===mainSteps.back;
            const cols=Math.round(width/(square?1.12:2)),rows=Math.round((near-far)/(square?.7:1));
            const w=width/cols,d=(near-far)/rows;
            for (let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
                const x=col*w-width/2+w*.5;
                const c=tint(base,square?.955+.006*((col*47+row*31+col*row*5)%10):.946+this.random()*.08);
                b.flat(x,y+.006,near-d*(row+.5),w-.016,d-.014,c);
            }
            if(square){
                // The square is a continuous field of small grey granite slabs.
                // Keep the same seed for the trees along the approach.
                for(let i=0;i<Math.round(width/2)*Math.round(near-far);i++)this.random();
                for(const line of [-60.2,-94.58]){
                    b.flat(0,y+.019,line,width,.19,0x827f79);
                    for(let i=-92;i<=92;i++)b.flat(i*.311,y+.023,line,.282,.163,0x9e9d98);
                }
                return;
            }
            for(const s of sides) {
                const edge=Math.min(9,width/2-.8);
                for (const dx of [0,.4]) b.flat(s*(edge+dx),y+.013,(near+far)/2,dx?.065:.21,near-far,0x9e958b);
            }
        };
        path(25,0,70,.015,tile);
        path(0,stairs[0].bottom,22,.015,0xd9cfc0);
        path(stairs[0].top,stairs[1].bottom,22,rise,0xd9cfc0);
        path(stairs[1].top,mainSteps.back,58,upper,0xc2c1bd);
        for(const {side,near,far} of gatePaths) {
            // Continue the pale paving out through the gap in the planting.
            const end=side<0?32:43;
            const mid=side*(10+end)/2;
            b.flat(mid,.023,(near+far)/2,end-10,near-far,0xc3b7a1);
            for(let x=10;x<end;x++) for(let z=near;z>far;z-=2)
                b.flat(side*(x+.5),.03,z-1,.98,1.98,(x+z)%3===0?0xece1cc:0xe6d9bf);
            for(const z of [near-.24,far+.24])
                b.flat(mid,.035,z,end-10,.15,0xae9376);
            if(side>0) {
                // Finish flush with the curved outer lane instead of laying
                // square pavers over the running surface.
                const rim=(z:number):V=>[field.x-16-Math.sqrt(22.2**2-(z-field.z)**2),.026,z];
                for(let z=near;z>far;z-=.5)
                    b.quad([end,.026,z],rim(z),rim(z-.5),[end,.026,z-.5],0xe5d7bd);
            }
        }
        for(const [i,s] of stairs.entries()) {
            const count=12, depth=(s.bottom-s.top)/count, h=rise/count;
            for(let k=0;k<count;k++) {
                const z=s.bottom-(k+.5)*depth, y=i*rise+(k+1)*h;
                b.box(0,y-.15,z,22,.3,depth+.005,0x898987);
                b.box(0,y-.018,z+depth*.45,22,.04,.076,0xe0d4bf);
            }
            // The two white reliefs lie on the axis (B02, H03), flanked by
            // the darker treads. Match their incline to the walking surface.
            const dz=s.bottom-s.top,mid=(s.top+s.bottom)/2;
            const strip=(x:number,w:number,up:number,c:number)=>{
                b.flat(x,i*rise+up,mid,w,dz,c,(i+1)*rise+up);
                for (const edge of sides) {
                    const a=x+edge*w/2;
                    b.quad([a,i*rise-.1,s.bottom],[a,(i+1)*rise-.1,s.top],
                        [a,(i+1)*rise+up,s.top],[a,i*rise+up,s.bottom],0xada697);
                }
            };
            strip(0,3.48,.16,0xd3cfc3);
            for(const side of sides) {
                strip(side*10.75,.52,.19,0xf5ebd9);
                strip(side*1.68,.15,.205,0xfff6e5);
                for(let j=0;j<14;j++) {
                    const q=s.bottom-.24-j*.32,a=side*(.84+Math.sin(j*.82)*.43);
                    b.flat(a,height(q)+.182,q,.74,.26,0xece5d6,height(q-.26)+.182);
                    b.flat(a+side*.09,height(q)+.196,q,.48,.14,0xfff8ee,height(q-.14)+.196);
                }
            }
        }
        b.flush();
    }
    private gate() {
        const b=this.layer('遵南大道校门');
        const roof=(x:number,y:number,w:number,depth:number)=>{
            // Concave green glass canopy with exposed gold rails and transverse ribs.
            for (let i=0;i<12;i++) {
                const f=(i-5.5)/6, z=f*depth/2, h=y+f*f*.73;
                b.box(x,h,z,w,.21,depth/12+.02,i%2?0x15876e:0x22977b);
                b.box(x,h-.18,z,w,.14,.092,0x184941);
                if (i===11 || i===0) {
                    b.box(x,h+.15,z,w+.14,.085,.17,gold);
                    b.box(x,h-.12,z,w,.28,.14,0x09634e);
                }
            }
            for (let i=-w/2+.25;i<w/2;i+=1.25) {
                b.box(x+i,y-.21,0,.075,.16,depth-.25,0x36645a);
                b.box(x+i,y+.48,depth*.47,.047,.4,.08,0xb0c5a4);
            }
            b.box(x,y-.38,0,w-.26,.21,1.2,0x124f46);
        };
        roof(0,9.06,24,5.2);
        for(let i=-3;i<=3;i++) b.box(i*3.08,10.64,0,.075,2.58,.072,0x6f7762);
        this.paint.sign(this.labels,'遵义市南白中学',0,12.19,.1,21.7,2.38,'#ffdf7e',{script:true});
        this.paint.sign(this.labels,'遵义市南白中学',0,12.19,-.1,21.7,2.38,'#ffdf7e',{script:true,back:true});
        const shadow=this.shadows;
        shadow.quad([-16,.05,-4],[9,.05,-4],[9,.05,-7.7],[-16,.05,-7.7],0x544859);
        this.wall(0,0,24,5.2,10,8.35);
        for (const s of sides) {
            const x=s*9.6;
            roof(s*18,6.95,20,4.2);
            this.wall(s*20,-.2,22.5,2.25,7.8);
            this.wall(s*21.1,2.25,17,4.6,6.2);
            this.wall(x,2.01,1.74,2,3.2);
            b.box(x,3.1,0,1.53,6.2,1.75,stone);
            b.box(x,.55,0,1.91,1.1,2.1,dark);
            for(let j=1;j<=8;j++) b.box(x,.9+j*.58,0,1.55,.036,1.77,0xb19d83);
            for (const edge of sides) {
                b.box(x+edge*.48,7.35,0,.26,3.26,1.27,stone);
                b.box(x+edge*.48,6.57,0,.35,.18,1.39,gold);
                b.box(x+edge*.68,3.35,.91,.08,5.25,.12,0xfff7cd);
            }
            b.box(x,3.62,.98,1.08,4.94,.18,0x907550);
            b.box(x,3.62,1.095,.99,4.82,.06,s<0?0xf3e7cc:0xa43d2a);
            this.paint.sign(this.labels,s<0?'遵义市南白中学':'重德重才至高至佳',x,4.05,1.14,.83,3.82,
                s<0?'#283e3a':'#ffe09a',{vertical:true,script:true});
            // Carved guardian on a three-tier stone base.
            const lx=x-.32*s;
            b.box(lx,.25,2.03,1.31,.48,1.28,0xb6ab98);
            b.box(lx,.72,2.03,1.09,.7,1.1,0xd2c5aa);
            b.box(lx,1.06,2.03,1.28,.2,1.3,stone);
            b.oval(lx,1.65,2,.44,.63,.43,0xd6c9b4);
            b.oval(lx,2.12,2.17,.46,.48,.45,0xd6c9b4);
            b.oval(lx,2.03,2.53,.24,.2,.14,stone);
            for(const a of sides) {
                b.oval(lx+a*.26,1.31,2.37,.165,.19,.24,stone);
                b.oval(lx+a*.33,2.4,2.11,.14,.17,.14,stone);
            }
            const kx=s*15.6;
            b.box(kx,2.4,1,6.05,4.8,4.2,0xe1c9a7);
            b.box(kx,.48,1,6.2,.9,4.45,dark);
            b.box(kx,4.87,1,6.56,.26,4.66,0x775440);
            b.box(kx,2.4,3.11,4.94,2.17,.1,0x406465);
            for (let j=-2;j<=2;j++) b.box(kx+j*1.18,2.4,3.17,.08,2.28,.08,stone);
            b.box(s*12.88,3.3,3.21,.83,6.64,.37,0xa33325);
            this.paint.sign(this.labels,s<0?'龙翔凤翥才可期':'楠茂桂香诗有韵',s*12.88,3.29,3.415,.75,5.61,'#ffda77',{vertical:true,script:true});
            b.box(s*18.1,5.8,0,.55,2.2,1.2,stone);
            // The retractable gate is folded to leave a clear opening.
            for(let j=0;j<13;j++) {
                const gx=s*(8.72-j*.17);
                b.box(gx,.94,.12,.065,1.8,.19,dark);
                b.oval(gx,1.91,.12,.07,.13,.07,gold,5);
            }
            b.box(s*7.62,1.17,.12,2.18,.068,.19,0x55716a);
            b.box(s*7.62,.21,.12,2.18,.068,.22,dark);
            this.wall(s*7.62,.12,2.34,.6,2.06);
            b.box(s*32,1.75,0,26,3.5,.6,0xd8bb99);
            b.box(s*32,3.56,0,26,.26,.84,dark);
            b.box(s*32,1.75,2.8,4,3.5,7,0xbfa280);
            this.wall(s*32,2.8,4,7,4);
            shadow.quad([x-1.14,.055,1],[x+.88,.055,1],[x-1.21,.055,-4],[x-3.8,.055,-4],0x49374b);
            shadow.disc(x,.044,1.36,1.52,2.08,0x5c4143);
            shadow.flat(s*16-.5,.063,1.03,7.43,5.6,0x554451);
            for(let k=0;k<18;k++) {
                const px=s*(17+this.random()*9), pz=4+this.random()*9;
                shadow.disc(px-3,.047+k*.0008,pz,1.55+this.random()*1.7,1.18+this.random()*.84,0x645b6a,8);
            }
        }
        b.flush();
    }

    private tree(b:Batch,x:number,y:number,z:number,r:number,pink=false) {
        const trunk=0x79523a;
        b.lathe(x,y,z,[[0,.35,.35],[r*.85,.21,.21],[r*1.6,.13,.13]],trunk,6);
        for(const s of sides) {
            b.quad([x,y+r*.65,z],[x+.21,y+r*.8,z],[x+r*.55*s+.12,y+r*1.48,z],[x+r*.55*s,y+r*1.48,z],trunk);
        }
        const leaf=pink?0xea8689:(this.random()<.65?0x478452:0x336b50);
        b.oval(x,y+r*1.83,z,r,r*.99,r,tint(leaf,.92),8,this.random());
        for(let j=0;j<8;j++) {
            const a=j*2.4, k=(j%2?.56:.82)*r, high=j%2===1;
            b.oval(x+Math.sin(a)*k,y+(high?2.22:1.54)*r+this.random()*.53,z+Math.cos(a)*k,
                r*.62,r*(.55+this.random()*.25),r*.66,tint(leaf,high?1.14:.95),6,a);
        }
    }
    private lamp(b:Batch,x:number,y:number,z:number) {
        b.lathe(x,y,z,[[0,.38,.38],[.42,.3,.3],[.58,.16,.16],[4.5,.11,.11]],dark);
        b.box(x,y+2,z,.23,.31,.23,gold);
        for (let i=-2;i<3;i++) {
            const top=6.3-Math.abs(i)*.4;
            b.box(x+.21*i,y+4.4,z,.075,2.25,.12,0x897b59);
            b.box(x+.21*i,y+top-.76,z,.144,1.62,.19,0xffe7ac);
            b.box(x+.21*i,y+top,z,.16,.14,.21,gold);
        }
        b.box(x,y+4.44,z,1.28,.1,.31,dark);
        b.box(x,y+5.31,z,1.28,.1,.31,dark);
        this.wall(x,z,.6,.6,y+6.35);
    }
    private garden() {
        const b=this.layer('树列与花带');
        for(const {side:s,near,far} of gatePaths) {
            // Model and collide with the same two sections of each bed.
            const inner=10.8, outer=bedEdge;
            for(const [a,c] of [[0,near],[far,stairs[1].top]]) {
                this.wall(s*(inner+outer)/2,(a+c)/2,outer-inner,a-c,8);
            }
            for(const [edge,direction] of [[near,1],[far,-1]]) {
                const z=edge+direction*.6;
                b.box(s*20,.21,edge+direction*.12,18.04,.45,.36,stone);
                b.box(s*20,.45,edge+direction*.12,18.08,.06,.42,0xffebc6);
                b.box(s*20,.58,z,17.7,.6,.72,0x648e3c);
                for(let i=0;i<26;i++)
                    b.oval(s*(11.6+.67*i),.9,z,.41,.18,.35,i%4?0xe98a78:0xffbd5d,5);
                this.shadows.flat(s*20,.041,edge-direction*.2,17.8,.4,0x675657);
            }
            for(let i=0;i<21;i++) {
                const z=-1-i*2, y=height(z);
                if(z<near && z>far)continue;
                b.box(s*20,y-2,z,18,4.5,2,0x82a551);
                b.box(s*11.08,y,z,.32,1,2,stone);
                b.box(s*11.92,y+.64,z,1.5,.72,2,0x689637);
                for(let k=0;k<4;k++) b.oval(s*(11.8+this.random()*.5),y+.91,z-.8+k*.49,
                    .44,.23,.48,i%5<3?0xe47769:0xecaa50,5,k);
            }
            const trees=s<0?[-2.5,-12,-18,-24,-30,-35,-40]:[-4,-10,-20,-25,-30,-35,-40];
            for (const [j,z] of trees.entries()) {
                this.tree(b,s*(13.65+this.random()),height(z),z,3+this.random()*1.23,j===2||j===4);
                this.tree(b,s*(22+this.random()*5),height(z),z,4.2+this.random()*1.5);
                if(j<3) {
                    this.shadows.disc(s*21-1,.042,z,3.8,3.1,0x553d56);
                    for(let k=0;k<9;k++)this.shadows.disc(s*(20+3*Math.sin(k*2.4)),.044,
                        z+3*Math.cos(k*2.4),1.1,.78,0x645967,8);
                }
                if (j<3||j===4) {
                    this.shadows.disc(s*11.2-1.6,height(z)+.046,z-.9,3.47,2.5,0x553d56);
                    for(let k=0;k<6;k++) this.shadows.disc(s*(9.4+Math.sin(k)*1.82)-1.64,height(z)+.052,
                        z+Math.cos(k)*1.74,.54+this.random(),.48+this.random()*.73,0x645967,8);
                }
            }
            for(const z of [near+1.4,far-1.4,-31,-47]) this.lamp(b,s*10.23,height(z),z);
            for(let j=0;j<8;j++) {
                const x=s*(23+j*3), z=4+this.random()*6;
                this.tree(b,x,0,z,3.1+this.random()*1.32,j%3===0);
                this.wall(x,z,.68,.68,9);
            }
            for (const x of [22,27.5]) {
                b.box(x*s,.45,9,4.8,.89,5.2,0xb7a891);
                b.box(x*s,.95,9,5,.18,5.4,stone);
                b.box(x*s,1.29,9,4.6,.5,5,0x6e9245);
                this.wall(s*x,9,5,5.4,7);
            }
            for(let k=0;k<8;k++) this.tree(b,s*(2.5+k*5),0,47,3+this.random()*1.7);
            // Low planting at the head of the stairs. The assembly ground
            // between the flag and the main building is open in B09 / B10.
            for (const x of [16,24]) {
                b.box(s*x,upper+.25,-45,6,.5,4,stone);
                b.box(s*x,upper+.68,-45,5.8,.46,3.85,0x719947);
                this.tree(b,s*x,upper+.8,-45,3.4,x===16);
                this.wall(s*x,-45,6,4,upper+1);
                this.wall(s*x,-45,.55,.55,upper+7);
            }
        }
        b.flush();
    }
    private plaza() {
        const b=this.layer('升旗台');
        const y=upper;
        const f=flagDeck, deck=y+f.rise, white=0xeee9d9;
        b.box(0,y+f.rise/2,flagZ,2*f.half,f.rise,2*f.edge,0x625a54);
        b.box(0,deck-.075,flagZ,2*f.half,.15,2*f.edge,0xb99d85);
        for(let k=-6;k<=6;k++)for(let j=-1;j<=1;j++)
            b.flat(k*.943,deck+.005,flagZ+j*.85,.932,.84,(j+k)%3?0x995347:0x935045);
        const post=(x:number,z:number)=>{
            b.box(x,deck+.53,z,.245,1.06,.245,white);
            b.box(x,deck+.51,z,.263,.429,.267,0xe4dfcf);
            b.box(x,deck+.105,z,.32,.21,.32,0xd4cebd);
            b.box(x,deck+.89,z,.285,.082,.285,0xe0dac9);
            b.box(x,deck+1.13,z,.263,.17,.263,0xfff8e4);
            b.box(x,deck+1.23,z,.221,.044,.221,white);
        };
        // Short pierced panels between square balusters, with an open
        // centre towards both the school gate and the assembly square.
        const panel=(x:number,z:number,w:number,side:boolean)=>{
            const beam=(h:number,l:number,t:number,d:number,c:number)=>
                b.box(x,deck+h,z,side?d:l,t,side?l:d,c);
            beam(.42,w,.84,.14,0xd5cfbf);
            beam(.36,w-.12,.48,.185,white);
            beam(.83,w,.065,.233,0xfffaed);
            beam(.13,w,.11,.231,white);
            beam(.68,w-.13,.107,.182,0x898273);
            for(let j=-2;j<=2;j++)b.box(x+(side?0:j*w/5),deck+.696,z+(side?j*w/5:0),.124,.164,.211,white);
            this.wall(x,z,side?.25:w,side?w:.25,deck+1.18);
        };
        for(const s of sides){
            const run=f.foot-f.edge,step=run/f.steps,dh=f.rise/f.steps;
            const outside=flagZ+s*f.foot,inside=flagZ+s*f.edge;
            for(let j=0;j<f.steps;j++){
                const q=outside-s*(j+.5)*step, top=y+dh*(j+1);
                b.box(0,(y+top)/2,q,f.opening*2,top-y,step,0x793c36);
                b.box(0,top-.022,q,f.opening*2,.046,step+.005,0xad6050);
                b.flat(0,top+.005,q+s*(step/2-.031),f.opening*2,.04,0xccab8d);
            }
            const pitch=(f.half-f.opening)/3;
            for(const t of sides) {
                for(let j=0;j<=3;j++){
                    const x=t*(f.opening+j*pitch);
                    post(x,inside);
                    if(j<3)panel(x+t*pitch/2,inside,pitch,false);
                }
                const edge=t*f.opening;
                b.flat(edge,y+.21,(outside+inside)/2,.26,s*run,white,deck+.21);
                for(const k of sides){
                    const a=edge+.13*k;
                    const p1:V=[a,y,outside],p2:V=[a,y,inside],p3:V=[a,deck+.21,inside],p4:V=[a,y+.21,outside];
                    if(s*k>0)b.quad(p1,p2,p3,p4,0xcac2af,white);
                    else b.quad(p1,p4,p3,p2,0xcac2af,white);
                }
                b.box(edge,y+.12,outside,.30,.24,.17,white);
                this.wall(edge,(outside+inside)/2,.28,run,deck+.28);
                const a=t*4.83,q=inside+s*.87;
                b.box(a,y+.15,q,5.1,.3,1.72,0xb8b3a5);
                b.box(a,y+.51,q,5,.54,1.64,0x4d732f);
                for(let j=0;j<15;j++)b.oval(a-2.25+j*.32,y+.77,q,.33,.12+.018*(j%3),.79,
                    j%3===1?0x809f40:0x738e3a,6);
                this.wall(a,q,5.1,1.72,y+1);
            }
            const a=s*f.half;
            post(a,flagZ);
            for(const t of sides)panel(a,flagZ+t*f.edge/2,f.edge,true);
            b.box(s*6.79,y+.14,flagZ,1.2,.28,2*f.edge,0xb8b3a5);
            b.box(s*6.79,y+.53,flagZ,1.13,.56,2*f.edge-.04,0x678936);
            this.wall(s*6.79,flagZ,1.2,2*f.edge,y+1);
        }
        for(let j=-1;j<=1;j++) {
            const x=3.7*j,h=j===0?19:17.6;
            b.lathe(x,y,flagZ,[[f.rise,.32,.32],[f.rise+.11,.32,.32],[f.rise+.16,.23,.23],[f.rise+.37,.18,.18],[f.rise+.4,.112,.112],[h,.065,.065]],0xbbc0be,12);
            for(let k=0;k<3;k++)b.box(x,deck+.22+.056*k,flagZ+.186,.23,.026,.13,0x726f64);
            b.oval(x,y+h,flagZ,.11,.11,.11,gold);
            this.wall(x,flagZ,.48,.48,y+h);
            const pole=group(this.root,'飘旗',x,y+h-.28,flagZ);
            const flag=new Batch(pole,this.paint.solid);
            const color=j===0?0xf6422d:0xd72f39;
            for(let k=0;k<9;k++) {
                const point=(m:number,level:number):V=>[m*.265,level+Math.sin(m*.74)*.14-m*.035,Math.sin(m*.89)*.16];
                for (const sign of sides) {
                    const a=sign>0?k:k+1;
                    flag.quad(point(a,-1.55),point(a+sign,-1.55),point(a+sign,0),point(a,0),
                        tint(color,.86+.13*Math.cos(.89*k)),tint(color,1+.12*Math.cos(.89*k)));
                }
            }
            if (!j) {
                for (const [cx,cy,r] of [[.41,-.33,.22],[.86,-.07,.069],[1.01,-.24,.069],[1,-.48,.069],[.84,-.6,.069]]) {
                    const p=(k:number):V=>[cx+Math.sin(tau*k/5)*r,cy+Math.cos(tau*k/5)*r,.19];
                    for(let k=0;k<5;k++) flag.quad([cx,cy,.19],p(k+2),p(k),[cx,cy,.19],0xffde56);
                }
            }
            flag.flush();
            this.flags.push(pole);
        }
        for(const s of sides) {
            this.shadows.flat(3.4*s,deck+.013,flagZ,5.1,.36,0x78504c);
        }
        this.shadows.flat(-.65,y+.035,flagZ-.95,13.35,4.74,0x4b4856);
        b.flush();
    }
    private mainEntrance(b:Batch) {
        const {half,near,top,back,rise,count}=mainSteps;
        const depth=(near-top)/count, level=upper+rise;
        // Broad granite steps in B03. Use a continuous profile under the
        // treads so the camera does not bob over each riser.
        for(let i=0;i<count;i++) {
            const h=rise*(i+1)/count, z=near-(i+.5)*depth;
            b.box(0,upper+h/2,z,2*half,h,depth,0x655f5c);
            b.box(0,upper+h-.022,z,2*half,.045,depth+.018,i%2?0x908d85:0x898882);
            b.flat(0,upper+h+.004,z+depth*.431,2*half,.035,0xbeb9a9);
            for(let k=-3;k<=3;k++)b.flat(k*2+(i%2?.48:-.48),upper+h+.005,z,.014,depth,0x726e6c);
        }
        b.box(0,upper+rise/2,(back+top)/2,2*half,rise,top-back,0x99948d);
        for(let j=-4;j<=4;j++) for(let i=0;i<4;i++)
            b.flat(j*1.64,level+.008,top-.62-i*1.25,1.622,1.231,0xcfc5b4);
        for(const s of sides) {
            const x=half*s;
            this.wall(x,(near+back)/2,.34,near-back,level+.22);
            b.flat(x,upper+.16,(near+top)/2,.38,near-top,0xd6cdbd,level+.16);
            for(const edge of sides) {
                const a=x+edge*.19;
                const l=edge>0?near:top,r=edge>0?top:near;
                b.quad([a,upper,l],[a,upper,r],[a,height(r,x)+.16,r],[a,height(l,x)+.16,l],0x8f8b86);
            }
            b.box(x,upper+.08,near,.38,.16,.04,0x99948d);
            b.box(x,upper+rise/2+.08,(back+top)/2,.38,rise+.16,top-back,0xaba59c);
            // Keep the columns on the landing, clear of the flight.
            const pillar=s*3.71;
            b.lathe(pillar,level,back+1.99,[[0,.416,.416],[.19,.416,.416],[.27,.316,.316],
                [6.21,.316,.316],[6.34,.405,.405]],0x33373e,16);
            this.wall(pillar,back+1.99,.78,.78,upper+7.96);
            b.box(s*3.32,level+1.26,back+.57,.54,2.52,.36,0x73302f);
            // Return the brick plinth and light stone panels towards the stairs.
            const side=s*5.8;
            b.box(side,level+.53,back+1.14,3.14,1.06,.42,0xb76f51);
            b.box(side,level+.1,back+1.14,3.2,.2,.57,0x6f655a);
            b.box(side,level+1.52,back+1.14,3.14,.94,.34,0xe5e3d7);
            b.box(side,level+1.04,back+1.14,3.22,.098,.56,0xb1b2a9);
            for(let i=0;i<4;i++){
                const u=s*(4.66+i*.759);
                b.panel(u,level+1.51,back+1.32,.72,.86,0xcaccc4,0xefecdd);
                b.oval(u,level+1.98,back+1.12,.1,.096,.1,0xe4dccb,6);
            }
            this.wall(side,back+1.14,3.2,.56,level+2.05);
        }
        this.wall(0,back+.45,7.32,.94,upper+7.95);
        this.wall(0,back+1.23,7.63,2.46,upper+7.94,level+2.45);
        for(let i=0;i<6;i++){
            const x=(i-2.5)*1.01;
            b.panel(x,level+1.23,back+.32,1,2.46,0x192f32,0x426566);
            b.panel(x,level+1.35,back+.326,1,.59,0x243c3c,0x32534f);
            b.box(x-.502,level+1.23,back+.38,.04,2.46,.11,0xa8b5ae);
            b.box(x,level+1.06,back+.398,1,.116,.09,0xd7dcd3);
            b.box(x,level+.09,back+.4,1,.18,.11,0x536365);
        }
        for(const s of sides)b.box(s*.14,level+1.28,back+.46,.04,.58,.07,0xf2dcb2);
        b.box(0,level+2.43,back+.6,6.35,.085,.57,0xc7c4b6);
        b.box(0,upper+4.63,back+.77,7.35,1.18,.57,0x722d33);
        b.box(0,upper+4.09,back+.89,7.39,.066,.44,0x492629);
        this.paint.sign(this.labels,'以美育人   以文化人',0,upper+4.96,back+1.062,2.95,.249,'#f4dac0');
        this.paint.sign(this.labels,'南中创艺空间',0,upper+4.49,back+1.069,4.37,.575,'#fff5e9');
        b.box(0,upper+6.53,back+1.68,6.69,2.77,.35,0x303339);
        b.panel(0,upper+6.53,back+1.866,6.47,2.55,0x7e2a2d,0xab3835);
        for(let i=0;i<31;i++)b.panel(0,upper+5.326+i*.08,back+1.87,6.43,.015,0x722829);
        // Keep the school's motto in the LED frame without reproducing a dated event.
        for(const s of sides)b.panel(0,upper+6.53+s*.7,back+1.875,5.54,.023,0xd6975c);
        this.paint.sign(this.labels,'明德守正  弘毅博学',0,upper+6.55,back+1.906,5.46,.74,'#ffdb90',{script:true});
        this.shadows.flat(0,level+.02,back+1.59,8.89,3.16,0x353032);
    }
    // H03 and B11. The top storey shows the three steel roof trusses
    // through the green glazing. Reflections span adjacent panes.
    private curtainWall(b:Batch,z:number) {
        const y=upper, top=20.72, bottom=3.76, rows=13, cols=30;
        const h=(top-bottom)/rows, w=28/cols;
        this.wall(0,z-6,28,12,y+top);
        b.box(0,y+top/2,z-6,28,top,12,0x28564e);
        const blend=(a:number,c:number,t:number)=>{
            const mix=(n:number)=>Math.round(((a>>n)&255)*(1-t)+((c>>n)&255)*t);
            return mix(16)*65536+mix(8)*256+mix(0);
        };
        for(let i=0;i<cols;i++) {
            const x=-14+(i+.5)*w, silhouette=6.3+1.15*Math.sin(x*.62)+.56*Math.sin(x*1.22);
            const shade=(a:number)=>{
                const light=.047*Math.cos(x*.85-a*.46)+.04*Math.sin(.53*x+.72*a);
                // Dark tree line at pedestrian height and broad bands of sky above it.
                return a<silhouette?tint(0x234f40,1+light+a*.031):
                    blend(0x316f5f,0xadd7bd,Math.max(.01,Math.min(1,(a-5)/16+light)));
            };
            for(let j=0;j<rows;j++){
                const low=bottom+h*j, high=low+h;
                const factor=.965+((i*13+j*j*7+i*j*2)%17)*.0042;
                b.panel(x,y+(low+high)/2,z+.022,w-.021,h-.024,
                    tint(shade(low),factor),tint(shade(high),factor));
                if(j===5 && (i===2 || i===6 || i===11 || i===17 || i===23 || i===27)
                    || j===2 && (i===4 || i===25)){
                    const base=y+low+.37;
                    b.panel(x,base,z+.053,w-.065,.7,0x1d433e);
                    b.quad([x-.423,base-.24,z+.32],[x+.423,base-.24,z+.32],
                        [x+.423,base+.35,z+.072],[x-.423,base+.35,z+.072],0xd1e3d6,0x80b6a9);
                    b.panel(x,base-.252,z+.323,.86,.044,0xf2eee0);
                }
            }
            if(i%5===0)b.box(x-w/2,y+(top+bottom)/2,z+.047,.062,top-bottom,.067,0x629381);
            else b.panel(x-w/2,y+(top+bottom)/2,z+.045,.024,top-bottom,0x689688);
        }
        for(let j=0;j<=rows;j++){
            const a=y+bottom+j*h;
            b.panel(0,a,z+.074,28,j%3?.028:.069,j<3?0x557168:0x679585);
        }
        const girder=(x:number,t:number,u:number,v:number,d:number,c:number)=>{
            const len=Math.hypot(u-x,v-t),dx=(v-t)*d/(2*len),dy=(x-u)*d/(2*len);
            b.quad([x+dx,t+y+dy,z+.096],[u+dx,v+y+dy,z+.096],
                [u-dx,v+y-dy,z+.096],[x-dx,t+y-dy,z+.096],c);
        };
        for(const x of [-9.8,0,9.8]){
            const span=x?4.15:5.58;
            for(const s of sides){
                girder(x,top-.23,x+span*s,top-3.21,.18,0x537c64);
                girder(x,top-3.2,x+span*s,top-4.92,.093,0x54866e);
                girder(x,top-.14,x,top-4.9,.095,0x638375);
                girder(x+span*s,top-.1,x+span*s,top-4.85,.087,0x699378);
            }
        }
        for(const a of [top-.1,top-3.2,top-3.47,top-4.86]){
            b.panel(0,y+a,z+.106,28,.103,0x527b6d);
            b.panel(0,y+a+.07,z+.107,28,.025,0xb3c9a9);
        }
        b.box(0,y+top+.015,z,28.12,.13,.34,0x689689);
        // Eight separate sign frames, with a break between the two phrases.
        for(const s of sides){
            this.paint.sign(this.labels,s<0?'重德重才':'至高至佳',s*6.13,y+top+1.14,z+.22,11.34,2.21,'#ffdc83',{script:true});
            for(let i=0;i<4;i++){
                const x=s*(1.88+i*2.835);
                for(const k of sides){
                    b.box(x+k*1.025,y+top+1.13,z-.05,.041,2.18,.072,0x656862);
                    b.box(x,y+top+1.13+k*1.065,z-.05,2.09,.04,.064,0x73766a);
                }
            }
        }
        // Cast metal disc. A curved light band picks out the river on the
        // maroon school badge even in the view from the flag.
        const cy=y+top-2.12;
        const disc=(r:number,offset:number,c:number)=>{
            const p=(i:number):V=>[r*Math.sin(tau*i/32),cy+r*Math.cos(tau*i/32),z+offset];
            for(let j=0;j<32;j+=2)b.quad([0,cy,z+offset],p(j+2),p(j+1),p(j),c);
        };
        b.box(0,cy-1.35,z+.27,1.4,.73,.27,0x264941);
        disc(1.2,.383,0x503e3a);disc(1.146,.398,0xf8f2db);disc(.922,.41,0x782b2e);
        for(let i=0;i<15;i++){
            const a=tau*i/18-.8;
            b.panel(Math.sin(a)*1.037,cy+Math.cos(a)*1.037,z+.425,.057,.084,0x66413b);
        }
        const ribbon=[[.78,-.29,-.15],[.64,-.04,.29],[.52,.15,.48],[.41,.02,.46],
            [.25,-.33,.1],[.08,-.52,-.12],[-.06,-.57,-.02],[-.26,-.36,.56],[-.36,-.12,.8],[-.49,.42,.73]];
        for(let i=1;i<ribbon.length;i++){
            const [a,l,r]=ribbon[i-1],[k,u,v]=ribbon[i];
            b.quad([u,cy+k,z+.44],[v,cy+k,z+.44],[r,cy+a,z+.44],[l,cy+a,z+.44],0xfff6df);
        }
    }
    private glassBay(b:Batch,z:number,side=1) {
        // The bay projects above the screen. Its sides meet the wall at
        // both levels and the underside closes all the way back to it.
        const foot=upper+7.94,head=upper+15.95,n=16, depth=side>0?3.58:2.58;
        const p=(k:number,t:number,offset=0):V=>{
            const a=(k/n-.5)*Math.PI;
            return [side*Math.sin(a)*(4.22+t*1.66),foot+(head-foot)*t,z+side*(.24+Math.cos(a)*(depth+t*1.22)+offset)];
        };
        const tones=[0x2f5754,0x3b645f,0x2a4644,0x55726b,0x233735,0x2d4f4f,0x526867,0x253330,
            0x263f42,0x516d71,0x213938,0x172f32,0x52746f,0x213932,0x486361,0x254543];
        for(let i=0;i<n;i++){
            const a=p(i,0),c=p(i+1,0),d=p(i,1),e=p(i+1,1);
            b.quad([a[0],foot,z+side*.111],[c[0],foot,z+side*.111],c,a,0x383636,0x4e4b48);
            b.quad(d,e,[e[0],head,z+side*.111],[d[0],head,z+side*.111],0x445659);
            for(let j=0;j<5;j++){
                const from=.032+j*.183,to=from+.183;
                const value=tones[i], factor=[.81,.95,1.025,1.06,1.24][j];
                b.quad(p(i,from),p(i+1,from),p(i+1,to),p(i,to),
                    tint(value,factor),tint(value,factor+.11));
                b.quad(p(i,to,.009),p(i+1,to,.009),p(i+1,to+.002,.009),p(i,to+.002,.009),0x708b87);
                if(j===1 && (i===4 || i===7 || i===8 || i===11) || j===3 && (i===6 || i===9)){
                    b.quad(p(i+.07,from,.205),p(i+.93,from,.205),
                        p(i+.93,from+.046,.01),p(i+.07,from+.046,.01),0xc4dad4,0x748f8a);
                }
            }
            const metal=[0x836042,0xd0a56c,0xffdda4,0xc79260][(i+1)%4];
            b.quad(a,c,p(i+1,.032),p(i,.032),0x7c5942,metal);
            b.quad(p(i,.9465),p(i+1,.9465),e,d,metal,0xffd8a6);
            b.quad(p(i,0,.023),p(i+.044,0,.023),p(i+.044,1,.023),p(i,1,.023),0x768984,0xaac3bb);
        }
        this.wall(0,z+side*(depth+.28)/2,9.4,depth+.28,head,foot-.05);
    }
    private frontGarden(b:Batch,s:number,z:number) {
        const y=upper;
        // B03, B13. A horizontal window band sits behind the planted beds.
        // The notice cases start at the stair cheeks, not in the two passages.
        const axis=s*10.65;
        b.box(axis,y+.62,z+.13,6.7,1.24,.33,0xb47256);
        b.panel(axis,y+2.51,z+.128,6.7,2.51,0xe3d5a9,0x495448);
        for(let i=0;i<6;i++){
            const a=s*(7.9+i*1.094);
            b.panel(a,y+2.41,z+.143,1.061,2.16,i%3?0xc3b385:0xe3d2ae,0x687660);
            b.box(a+s*.536,y+2.52,z+.17,.065,2.53,.11,0x515a55);
        }
        b.box(axis,y+1.25,z+.18,6.7,.129,.52,0xb2ae99);
        b.box(s*10.74,y+3.79,z+.18,6.78,.08,.51,0xabbcae);
        for(const x of [7.72,12.22,13.73]){
            b.lathe(s*x,y,z+.53,[[0,.28,.28],[.33,.28,.28],[.38,.22,.22],[3.76,.22,.22]],
                0x3e4241,10);
            this.wall(s*x,z+.53,.49,.49,y+3.79);
        }
        // Set the frames back between the dark columns.
        for(const offset of [9,11.2,13.08]){
            const a=s*offset,w=offset>12?1.25:2.1;
            b.box(a,y+1.91,z+.95,w,1.32,.15,0x503a30);
            b.panel(a,y+1.91,z+1.032,w-.14,1.18,0xb13329,0x852a29);
            for(const t of sides)b.panel(a,y+1.9+t*.459,z+1.04,w-.176,.022,0xe7b379);
            for(let i=0;i<5;i++)
                b.panel(a,y+1.65+i*.138,z+1.042,(w-.29)*(i===4?.7:.94),i===4?.067:.036,0xf6cb7e);
        }
        this.wall(axis,z+.88,6.65,.42,y+2.59);
        // Low kerb and overlapping foliage, with the wall clear of x=16..18.
        const center=11.33*s,q=-99.81;
        b.box(center,y+.118,q,7.29,.236,5.92,0x928c7d);
        b.box(center,y+.245,q,7.15,.055,5.82,0x5b5038);
        b.box(center,y+.531,q,7.05,.57,5.63,0x43662e);
        for(const t of sides)for(let i=0;i<16;i++){
            b.oval(center+3.2-i*.43,y+.75,q+2.44*t,.47,.17+(i%4)*.038,.46,
                [0x496b32,0x5c7436,0x4c6b31,0x5c8039][i%4],6,i);
        }
        for(let i=0;i<11;i++)
            b.oval(s*14.44,y+.754,q+2.26-i*.45,.353,.215,.49,i%2?0x658239:0x486a31,6,i*.84);
        this.wall(center,q,7.29,5.92,y+1.09);
        for(const [x,v,r] of [[9.97,-99.66,s>0?2.94:3.45],[14.21,-101.4,2.32],[19.42,-98.02,1.55]]){
            if(x>16 && s<0)continue;
            if(x>16){
                b.box(s*x,y+.19,v,1.42,.38,1.55,0x969085);
                this.wall(s*x,v,1.42,1.55,y+.42);
            }
            this.tree(b,s*x,y+(x>16?.33:.61),v,r);
            this.wall(s*x,v,.6,.6,y+7.3);
            this.shadows.disc(x*s-1.37,y+.041,v-.19,r*1.31,r*1.21,0x423d46,12);
        }
        this.shadows.flat(center,y+.042,q,7.68,6.11,0x514849);
        // Tiers of thin vertical tubes on either side of the stair (B03).
        const a=s*8.51,u=-97.44;
        b.lathe(a,y,u,[[.5,.16,.16],[1.32,.111,.11],[4.5,.08,.08]],0x3a4744,8);
        for(let i=0;i<10;i++){
            const v=tau*i/10,h=4.9+.5*(i%3);
            const x=a+.395*Math.sin(v),vZ=u+.395*Math.cos(v);
            b.box(x,y+3.62,vZ,.048,3.5,.048,0x7d7e72);
            b.box(x,y+h-1.3,vZ,.105,2.6,.105,0xeadcb6);
        }
        for(const h of [2.7,3.36,4.07,4.71])b.lathe(a,y,u,[[h,.51,.51],[h+.066,.51,.51]],0x465049,12);
    }
    private passage(b:Batch,s:number) {
        const door=s*17,y=upper;
        // Recess under the three-storey links between glass and brick.
        b.box(door,y+10.25,-112,6,11.5,12,0xa7614b);
        this.wall(door,-112,6,12,y+16,y+4.5);
        for(const h of [6.11,9.84,13.66]) {
            b.panel(door,y+h,-105.95,5.93,1.83,0x343f43,0x778581);
            b.box(door,y+h,-118,5.94,1.86,.11,0x476c7b);
            b.box(door,y+h-.93,-105.92,6,.097,.23,0x98948a);
            b.box(door,y+h+.53,-105.895,6,.061,.08,0x414e50);
            for(let i=-3;i<=3;i++) {
                b.box(door+i*.85,y+h,-105.904,.056,1.83,.095,0xa09d94);
                b.box(door+i*.85,y+h,-118.08,.06,1.87,.08,stone);
            }
        }
        b.box(door,y+4.45,-112,6,.14,12,0xaeada0);
        for(const edge of sides){
            const u=door+edge*2.91;
            b.box(u,y+1.97,-112,.196,3.94,12,0xb3a99b);
            b.box(u,y+.371,-112,.245,.742,12,0x907362);
            for(let j=0;j<3;j++){
                const q=-108-j*4;
                b.box(u-edge*.132,y+2.05,q,.11,1.64,2.55,0x564d44);
                b.box(u-edge*.194,y+2.05,q,.025,1.47,2.386,0xe0d6b7);
                b.box(u-edge*.214,y+2.624,q,.024,.129,2.21,0x974740);
                for(const t of sides)b.box(u-edge*.214,y+1.94,q+t*.55,.025,.83,.84,0xb1a685);
            }
        }
        for(const q of [-106.31,-110.04,-113.96,-117.69]) {
            b.box(door,y+4.18,q,6,.53,.6,0xd6d4c5);
            b.box(door,y+4.04,q+.31,6,.076,.04,0xa39f8a);
            b.box(door,y+3.88,q,1.18,.083,.29,0xfff5d4);
            for(const edge of sides){
                const x=door+edge*2.624;
                b.box(x,y+1.98,q,.56,3.96,.608,0xe0ded2);
                b.box(x,y+.254,q,.61,.508,.63,0x886957);
                b.box(x,y+3.8,q,.72,.232,.648,0xf1e7d9);
                this.wall(x,q,.61,.63,y+4.5);
            }
        }
        b.flat(door,y+.028,-110,5.25,24,0xa59e90);
        for(const edge of sides)b.flat(door+edge*2.23,y+.034,-110,.127,24,0x71635b);
        for(let i=0;i<21;i++){
            const q=-99.94-i;
            for(let j=-1;j<=1;j++)b.flat(door+j*1.416,y+.033,q,1.399,.981,i%3===0?0xc5c2b7:0xcfc8b9);
        }
        this.shadows.flat(door,y+.041,-112,6,12.8,0x363444);
        this.shadows.flat(door,y+.045,-112,6,9.35,0x363444);
    }
    private brickWing(b:Batch,s:number) {
        const width=s<0?15.7:19,outer=s*(20+width/2);
        const y=upper,brick=s<0?0xb16c55:0xb4725b,stoneTrim=0xded7c6;
        b.box(outer,y+8.96,-110.5,width,17.92,15,brick);
        this.wall(outer,-110.5,width,15,upper+18.51);
        b.box(outer,y+.24,-102.94,width,.48,.32,0x785a4d);
        if(s>0)this.officeReturn(b);
        // Window ribbons are broken by the structural piers and the narrower
        // ventilation lights. Each bank has a transom and a recessed sill.
        for(let j=0;j<4;j++){
            const wy=y+2.27+j*4.01;
            for(let i=0;i<(s<0?5:6);i++){
                const x=s*(21.65+i*3.13);
                if(s<0 && (j<2 || i===0)){
                    b.box(x,wy,-118,2.84,2.02,.11,0x456775);
                    for(let k=-1;k<=1;k++)b.box(x+k*.81,wy,-118.082,.062,2.02,.091,stoneTrim);
                }
                if((s>0 && !j && i<2) || (s<0 && i<2))continue;
                b.panel(x,wy,-102.947,3.065,2.09,0x283b40,0x3c5156);
                for(let k=-1;k<=1;k++){
                    const a=x+k*.961, curtains=(i*5+j*3+k+2)%4;
                    b.panel(a,wy-.09,-102.916,.935,1.709,curtains?0x384b4d:0x182e34,
                        curtains?0x829596:0x425964);
                    b.panel(a,wy+.854,-102.917,.925,.358,0x718785,0x384846);
                    b.box(a-.459,wy,-102.877,.056,1.99,.075,0xb2b7b0);
                    if(curtains===1 || curtains===2){
                        const c=a+.11*(k===0?1:-1);
                        b.panel(c,wy-.106,-102.886,.56,1.654,0x898d82,0xbebeb0);
                        for(const t of sides)b.panel(c+t*.2,wy-.106,-102.875,.04,1.513,0x9c9d8e);
                    }
                }
                b.box(x,wy+.666,-102.87,3.01,.069,.104,0xa3a99d);
                b.box(x,wy-1.069,-102.877,3.12,.141,.314,stoneTrim);
                b.box(x,wy+1.02,-102.86,3.11,.087,.324,0x814a3e);
                if((i+2*j+(s>0?2:1))%3===0 && j){
                    const u=x+.884;
                    b.box(u,wy-1.524,-102.71,.851,.624,.465,0xd7d4c6);
                    b.oval(u-.12,wy-1.52,-102.462,.248,.236,.039,0x858885,9);
                    for(let l=0;l<5;l++)b.panel(u-.12,wy-1.69+l*.08,-102.417,.456,.022,0xc4c3b8);
                }
            }
        }
        const piers=s<0?[-35.44,-32.24,-29.04,-25.84,-20.17]:[20.17,26.36,32.55,38.74];
        for(const x of piers) {
            b.box(x,y+8.971,-102.84,.388,17.99,.528,stoneTrim);
            b.box(x,y+.57,-102.8,.416,1.14,.611,0x886556);
            if(s>0)b.box(x,y+18.46,-102.76,.278,1.08,.277,stoneTrim);
        }
        // Brick return facing the glass building, with a raised lettering panel.
        const u=s*19.96;
        b.box(u,y+10.75,-104.62,.16,14.18,3.24,0xa55a46);
        for(const t of sides)b.box(u-s*.11,y+10.75,-104.62+t*1.51,.12,14.26,.13,stoneTrim);
        for(let j=0;j<15;j++) for(let k=0;k<8;k++){
            if(j===4 && k>=5 || j===13 && k<3)continue;
            b.box(u-s*.105,y+16.24-j*.678,-103.486-k*.319,.082,.215,.19,0x754737);
        }
        if(s<0){
            // H12 has one letter centred between each pair of light piers.
            for(let i=0;i<3;i++)this.paint.sign(this.labels,'图书馆'[i],(piers[i]+piers[i+1])/2,
                y+16.91,-102.57,1.85,1.495,'#ffe49e',{script:true});
            this.clockReturn(b);
        } else this.paint.sign(this.labels,'行政楼',30.996,y+16.91,-102.46,9.369,1.425,'#ffe49e',{script:true});
        // Lifted ends of the blue metal roof in H03, B03 and H05. Adjacent
        // segments share the same edge, including the soffit and the fascia.
        const count=42,rear=s<0?-116.25:-119.1;
        const roof=(i:number,dy:number,z:number):V=>{
            const t=i/count;
            const start=s<0?20.15:19.36;
            return [s*(start+(20.89+width-start)*t),y+18.99+.635*Math.cos(t*tau)+.68*(1-t)**5+dy,z];
        };
        for(let i=0;i<count;i++){
            const a=s===1?i:i+1,c=a+s;
            b.quad(roof(a,0,-101.7),roof(c,0,-101.7),roof(c,0,rear),roof(a,0,rear),i%4?0x347caf:0x3a82b5);
            b.quad(roof(a,-.47,rear),roof(c,-.47,rear),roof(c,-.47,-101.7),roof(a,-.47,-101.7),0x203859);
            b.quad(roof(a,-.47,-101.7),roof(c,-.47,-101.7),roof(c,0,-101.7),roof(a,0,-101.7),
                i%2?0x214971:0x284f7b,0x3e81b8);
            b.quad(roof(c,-.47,rear),roof(a,-.47,rear),roof(a,0,rear),roof(c,0,rear),0x2d5a87);
            if(i%3===0){
                const [x,h]=roof(i,-.43,-103);
                b.box(x,(h+y+17.84)/2,-103.17,.127,h-y-17.84,.16,0x5a615d);
                if(s<0 && i>=18 && i%6===0){
                    const [a,t]=roof(i,-.47,rear);
                    b.box(a,(t+y+17.84)/2,rear+.385,.215,t-y-17.84,.237,0xc8c2b5);
                }
            }
        }
        for(const i of [0,count]) {
            const a=s===(i===0?-1:1)?-101.7:rear,c=a===-101.7?rear:-101.7;
            b.quad(roof(i,-.47,a),roof(i,-.47,c),roof(i,0,c),roof(i,0,a),0x204972);
        }
        if(s<0){
            this.tree(b,-32.5,y+.42,-90.11,2.24);
            this.wall(-32.5,-90.11,.54,.54,y+6.56);
            this.shadows.disc(-33,y+.042,-90,2.94,2.21,0x524853);
        } else {
            for(const x of [30.84,36.65]){
                const z=-101.33;
                b.box(x,y+.199,z,2.18,.398,1.23,0xb7b2a4);
                b.box(x,y+.611,z,2.09,.437,1.134,0x486c35);
                this.tree(b,x,y+.58,z,2.77);
                this.wall(x,z,2.18,1.23,y+.862);
                this.wall(x,z,.658,.68,y+8.06);
                this.shadows.disc(x-1,y+.042,z+.41,3.2,2.07,0x473f44);
            }
        }
    }
    // C11/C12 look back across the tables. The court face of the office has
    // individual windows, alternating outdoor units and a projecting top floor.
    private officeReturn(b:Batch) {
        const x=29.5,y=upper,pitch=1.535,w=19;
        b.box(x,y+.195,-118.035,w,.39,.13,0x885647);
        b.box(x,y+14.957,-118.586,w,5.904,1.18,0xbd7760);
        b.box(x,y+11.997,-118.619,w,.119,1.239,0x925444);
        this.wall(x,-118.635,w,1.27,y+17.93,y+11.92);
        for(let i=-3;i<=3;i++){
            const a=x+i*pitch*2;
            b.box(a,y+6,-118.024,.166,12,.233,0xd7cebb);
            b.box(a,y+11.891,-118.591,.175,.182,1.116,0xb4aba0);
            if(i===-3 || i===3)b.box(a,y+14.944,-119.151,.158,5.915,.111,0xe0d5c1);
        }
        for(let j=0;j<4;j++)for(let i=0;i<12;i++){
            const f=j===3?-119.176:-118.004,u=x+(i-5.5)*pitch,v=y+2.16+4.047*j;
            b.box(u,v,f-.023,1.067,1.854,.071,0x593a33);
            b.box(u,v,f-.061,.977,1.734,.042,0x1f383c);
            for(let k=-1;k<=1;k++){
                const shade=(i*3+j*5+2*k+4)%7;
                const c=shade===1?0x736c5d:shade===4?0x213439:shade===0?0x759794:0x4f777f;
                b.box(u+k*.306,v-.136,f-.089,.274,1.329,.032,c);
                b.box(u+k*.306,v+.699,f-.089,.273,.236,.032,0x739499);
                if(!j)b.box(u+k*.306,v-.12,f-.128,.012,1.479,.021,0xb2b4aa);
            }
            b.box(u,v-.93,f-.065,1.094,.073,.191,0x978779);
            if(!j || (j===3 ? i%2 : (i+j*2)%4===0))continue;
            const a=u+.13,t=v-1.45;
            b.box(a,t,f-.252,.673,.46,.395,0xe2ddd0);
            b.oval(a+.076,t,f-.454,.176,.182,.023,0x657272,8);
            for(let k=-1;k<=1;k++)b.box(a+.077,t+k*.079,f-.483,.318,.021,.024,0xb6b9ad);
            b.box(a,t-.262,f-.264,.74,.045,.502,0x916a55);
            b.box(a-.416,t+.387,f-.099,.046,.809,.044,0xc6b89f);
        }
        for(let k=-1;k<=1;k++)this.paint.sign(this.labels,'办公楼'[k+1],
            x-k*3*pitch,y+16.498,-119.193,.927,.901,'#f6d38f',{back:true,script:true});
    }
    // The courtyard view (C01/C09) shows a glazed projecting corner at
    // the base of the clock and a recessed ribbon of curtained windows.
    private clockReturn(b:Batch) {
        const y=upper;
        b.box(-24.285,y+13.219,-118.784,3.64,9.422,1.63,0xaf6350);
        b.box(-24.285,y+17.971,-118.784,3.74,.116,1.748,0x98604e);
        for(const x of [-22.54,-26.051,-29.43,-32.67,-35.56]){
            const q=x<-26.2?-118.14:-119.691;
            b.box(x,y+13.202,q,.208,9.385,.174,0xd7cdba);
        }
        for(let j=0;j<2;j++){
            const wy=y+10.46+j*4.012;
            for(const [x,z,w] of [[-24.285,-119.595,3.48],[-27.761,-118.056,3.22],
                [-31.052,-118.056,3.108],[-34.117,-118.056,2.738]]){
                b.box(x,wy,z-.041,w,2.192,.13,0x293d43);
                for(let k=-2;k<=2;k++){
                    const u=x+k*w/5;
                    const curtain=(k+j+Math.round(-x*2))%4;
                    b.box(u,wy-.185,z-.114,w/5-.047,1.652,.048,curtain?0x44595a:0x78908e);
                    if(curtain===1||curtain===2)b.box(u-.069,wy-.168,z-.157,w/5-.18,1.639,.035,0x99a79b);
                    b.box(u,wy+.837,z-.117,w/5-.056,.406,.051,0x748a8c);
                }
                b.box(x,wy-1.106,z-.123,w+.12,.093,.226,0xc2b49b);
                if(x<-27 && (j?x>-32:x<-28)){
                    const a=x+.755;
                    b.box(a,wy-1.36,z-.223,.79,.55,.493,0xcac9be);
                    b.oval(a+.098,wy-1.36,z-.481,.216,.216,.02,0x717d78,9);
                    for(let l=-2;l<=2;l++)b.box(a+.098,wy-1.36+l*.073,z-.502,.417,.019,.014,0xd7d4c8);
                }
            }
            for(const s of sides){
                const x=-24.285+s*1.828;
                b.box(x,wy,-118.81,.05,2.197,1.52,0x203842);
                for(let k=-1;k<=1;k++) {
                    const z=-118.806+.494*k;
                    b.box(x+.024*s,wy-.206,z,.045,1.651,.453,k?0x597779:0x87938a);
                    b.box(x+.024*s,wy+.837,z,.045,.401,.45,0x748992);
                }
            }
        }
    }
    private clockTower(b:Batch) {
        const x=-22.93,y=upper,h=25.74,top=y+h,face=-109.54;
        b.box(x,y+h/2,(face-118)/2,5.69,h,face+118,0xac6953);
        b.box(x,top+.053,(face-118)/2,5.76,.108,face+118.04,0xbc8871);
        this.wall(x,(face-118)/2,5.69,face+118,top);
        for(let i=-1;i<2;i++)for(const q of [face+.073,-118.074])
            b.box(x+i*.871,top-.72,q,.124,1.443,.178,0xe2d9c3);
        b.box(x-.921,y+18.771,-118.04,.385,.322,.107,0x4c362e);
        b.box(x,y+18.365,-118.071,.152,.976,.186,0x925244);
        // The tower projects beyond the blue roof on the courtyard side.
        // C03 shows the lattice coming up beside the brickwork, on the
        // library side. H03 sees the same frame just beyond the blue roof.
        const tx=x-3.321, tz=-113.231;
        for(const s of sides)for(const t of sides)
            b.box(tx+.75*s,top-1.51,tz+.81*t,.071,10.79,.071,0xbbc6c1);
        for(let j=0;j<15;j++) {
            const h=top+3.82-j*.733;
            for(const s of sides) {
                b.box(tx+.75*s,h,tz,.06,.056,1.68,0xabc0c0);
                b.box(tx,h,tz+.81*s,1.56,.056,.06,0x96a6a8);
                if(j<14)b.quad([tx+.69*s,h-.73,tz+.812*s],[tx+.75*s,h-.73,tz+.812*s],
                    [tx-.7*s,h,tz+.812*s],[tx-.75*s,h,tz+.812*s],0x78898b);
            }
        }
        b.box(tx+.69,top+5,tz,.045,3.53,.045,0x82888b);
        // Tall, narrow glass strip above the mouth of the library ramp.
        b.box(-23.37,y+8.87,-102.786,3.53,17.74,.45,0xddd8c9);
        for(let i=-1;i<=1;i++)for(let j=0;j<10;j++) {
            const a=-23.37+1.123*i;
            b.panel(a,y+.873+j*1.744,-102.54,1.107,1.72,
                j<4?0x233e3f:j<7?0x436e68:0x68a49c,j<4?0x40615d:j<7?0x578782:0x87b5a7);
            if(i===0 && (j===5||j===8))b.panel(a,y+.873+j*1.744,-102.50,1.09,.457,0xc0d3c6);
        }
        this.wall(-23.37,-102.786,3.53,.46,y+17.74);
        const cy=top-2.975;
        for(const s of sides){
            const a=s>0?face+.11:-118.11;
            for(let j=0;j<12;j++){
                const angle=j*tau/12;
                b.box(x+1.137*Math.sin(angle),cy+1.137*Math.cos(angle),a,
                    j%3?.13:.164,j%3?.15:.268,.138,0xf9ecd1);
            }
            for(const [dx,dy] of [[-.69,.22],[.54,.785]]){
                const p=(t:number,k:number):V=>[x+s*(t*dx-k*dy),cy+t*dy+k*dx,a+.11*s];
                b.quad(p(-.19,-.062),p(1,-.062),p(1,.062),p(-.19,.062),0xffefd2);
                b.quad(p(-.19,.062),p(1,.062),p(1,-.062),p(-.19,-.062),0xffefd2);
            }
            b.oval(x,cy,a+s*.184,.116,.116,.082,gold);
        }
    }
    private rearPlatform(b:Batch) {
        const {wall,edge,run,half,rise,steps}=courtPlatform;
        const depth=wall-edge, tread=run/steps, dh=rise/steps, level=upper+rise;
        // The sides have light stone treads. Carry the brick colour around
        // the front edge and use inset steps so crossing the yard stays open.
        for(let i=0;i<steps;i++){
            const w=half-tread*i, d=depth-tread*i, y=upper+dh*(i+1);
            b.box(0,y-dh/2,wall-d/2,w*2,dh,d,0xa85c48);
            b.flat(0,y+.002,wall-d+tread/2,w*2,tread,0x9e6555);
            b.flat(0,y+.004,wall-d+.036,w*2,.051,0xcb9b7a);
            for(const s of sides) {
                b.box(s*(w-tread/2),y-.021,wall-d/2,tread,.048,d,0x969691);
                b.flat(s*(w-.04),y+.006,wall-d/2,.051,d,0xe2d8c4);
            }
        }
        const w=(half-run)/8,d=(depth-run)/6;
        for(let j=0;j<6;j++)for(let i=-8;i<8;i++)
            b.flat((i+.5)*w,level+.009,wall-(j+.5)*d,w-.01,d-.01,
                tint(0xb0b1ad,.97+.017*((i+8+j*3)%5)));
        for(const s of sides) {
            const x=7.46*s,z=wall-1.23;
            this.wall(x,z,.57,.57,level+.9);
            this.shadows.disc(x-.136,level+.018,z-.13,.56,.53,0x383745,10);
            b.lathe(x,level,z,[[0,.175,.175],[.393,.251,.251],[.457,.275,.275],[.473,0,0]],0x623e32,10);
            for(let i=0;i<9;i++) {
                const a=i*tau/9, h=.84+.095*(i%3);
                const leaf=(r:number,t:number,off:number):V=>[x+r*Math.cos(a)+off*Math.sin(a),level+t,z+r*Math.sin(a)-off*Math.cos(a)];
                const root=leaf(0,.459,0), l=leaf(.27,h,-.137), r=leaf(.27,h,.137), tip=leaf(.628,h-.169,0);
                b.quad(root,l,tip,r,0x245543,0x527641);
                b.quad(root,r,tip,l,0x254639,0x446339);
            }
        }
        this.shadows.flat(0,level+.022,wall-1.873,11.49,3.855,0x393c4c);
    }
    private courtyardFace(b:Batch,z:number){
        // C01 / C02. The rear face has glazing down to the brick plinth,
        // without the plaza's LED, doors, badge or entrance steps.
        const y=upper;
        const level=y+courtPlatform.rise;
        this.rearPlatform(b);
        b.box(0,y+.752,z-.086,28,1.504,.185,0xaa624d);
        const pane=(x:number,h:number,q:number,w:number,d:number,c:number,u=c)=>{
            b.quad([x+w/2,y+h,z-q],[x-w/2,y+h,z-q],
                [x-w/2,y+h+d,z-q],[x+w/2,y+h+d,z-q],c,u);
        };
        for(let i=0;i<28;i++){
            const x=i-13.5;
            const colors=[0x91b6bd,0xb8d1cd,0x365957,0x495f55,0x327171,0x33584a,
                0x345b4a,0x386454,0x497868,0x416f5e,0x518674,0x67a48b,
                0x70ac99,0x82b6a1,0x90bda8,0x95bfaa,0xaacfb6];
            for(let j=0;j<16;j++){
                const a=1.096+j*1.226, scale=.921+.113*Math.cos(.532*x-.223*j);
                pane(x,a,.142,.979,1.193,tint(colors[j],scale),tint(colors[j+1],scale));
                if((j===7||j===10) && (i===2||i===6||i===21||i===25))
                    pane(x,a+.413,.151,.923,.481,0xb4d8d5,0x76afa1);
            }
            // Pale lower spandrels and the dark window band above them.
            pane(x,1.51,.198,.977,1.26,0x89a2aa,0xc1d4d7);
            pane(x,2.80,.198,.978,.73,0x21373b,0x455956);
            if(i%2===0)pane(x-.5,1.1,.169,.05,19.61,0x50776e);
            if(i%3===0)b.oval(x,y+2.686,z-.245,.106,.099,.057,0xe6e3cf,6);
        }
        for(const h of [3.53,7.18,10.89,14.57,17.06,20.57])
            pane(0,h,.209,28,.074,0x96baac);
        for(const center of [-9.8,0,9.8]){
            for(const s of sides){
                const a=center+(center?4.13:5.55)*s;
                const u=s>0?center:a, v=s>0?a:center;
                const h=s>0?20.46:17.16,k=s>0?17.16:20.46;
                b.quad([v,y+k,z-.206],[u,y+h,z-.206],[u,y+h+.183,z-.206],[v,y+k+.183,z-.206],0x44675e);
                pane(center,15.76,.205,.089,4.7,0x497363);
            }
        }
        for(const a of [-5.76,-3.18,0,3.18,5.76]){
            const high=Math.abs(a)>5?4.1:7.95,q=z-(high>5?1.596:.47);
            b.box(a,y+high/2,q,.403,high,.459,0x253440);
            b.box(a,level+.119,q,.562,.238,.573,0x888378);
            this.wall(a,q,.562,.573,y+high);
        }
        b.box(0,y+3.894,z-.784,12.041,.218,1.738,0x314847);
        this.wall(0,z-.784,12.041,1.738,y+4.01,y+3.77);
        this.glassBay(b,z,-1);
        for(const s of sides)for(let i=0;i<4;i++){
            // A light roof frame is silhouetted above the truss in C01.
            const x=s*(1.88+i*2.835);
            for(const k of sides){
                b.box(x+k*1.025,y+21.85,z-.07,.042,2.18,.075,0x647672);
                b.box(x,y+21.85+k*1.065,z-.07,2.09,.046,.064,0x647672);
            }
            b.box(x,y+21.483,z-.08,2.09,.046,.064,0x647672);
            b.quad([x+.97,y+22.86,z-.126],[x-.98,y+20.85,z-.126],
                [x-1.015,y+20.916,z-.126],[x+.91,y+22.87,z-.126],0x626e67);
        }
    }
    private mainBuilding() {
        const b=this.layer('麒麟广场 · 主楼与两翼');
        const z=mainSteps.back;
        this.curtainWall(b,z);
        this.glassBay(b,z);
        this.mainEntrance(b);
        for(const s of sides) {
            this.passage(b,s);
            this.brickWing(b,s);
            this.frontGarden(b,s,z);
        }
        this.clockTower(b);
        this.courtyardFace(b,courtPlatform.wall);
        b.flush();
    }
}
