import { Batch, tau, tint, V } from './Geometry';
import { plazaY, bridgeApproach, height, bank, gardenSlope, homes } from './WalkPhysics';
import { Refectory } from './Refectory';
import { garden, gardenPaths, dorms, westCourts } from './Guide';
import { GardenShelters } from './GardenShelters';
import { WestDetail } from './WestDetail';

const gardenY=0,both=[-1,1],brick=0xbe7152,cream=0xefe2ca,blue=0x2a71ac;
const pathColor=0xe3cfab,trim=0xb99772;

export class WestCampus extends WestDetail {
    build() {
        this.garden();
        this.tables();
        this.avenue();
        for(const x of dorms.lower)this.residence(x,true);
        for(const x of dorms.upper)this.residence(x,false);
        this.streetWing();
        this.canopy();
        new Refectory(this.root,this.color,this.map,this.labels,this.shade).build();
        this.courts();
    }
    private ring(b:Batch,x:number,z:number,r:number,width:number,dy:number,c:number,start=0,end=tau,n=48) {
        // The garden inlay and the court lines now sit on different levels.
        const y=height(z,x)+dy;
        const v=(i:number,k:number):V=>{
            const a=start+(end-start)*i/n;
            return [x+k*Math.sin(a),y,z+k*Math.cos(a)];
        };
        for(let i=0;i<n;i++)b.quad(v(i,r),v(i,r+width),v(i+1,r+width),v(i+1,r),c);
    }
    private circle(b:Batch) {
        const {x,z,r}=garden;
        // S01: a circular inlay, pointed compass petals and a blue curved
        // edge. Leave both the tangential and the radial paths open.
        b.disc(x,gardenY+.054,z,r,r,0xe5d4b9,64);
        for(const [a,w,c] of [[7.24,.51,0xaf7f5e],[6.93,.141,0xc39f79],[5.9,.078,trim],[3.7,.124,trim],[2.52,.33,0xcfb58c]])
            this.ring(b,x,z,a,w,.058,c);
        for(let i=0;i<32;i++) {
            const a=i*tau/32,dx=Math.sin(a),dz=Math.cos(a);
            this.beam(b,x+dx*3.86,gardenY+.061,z+dz*3.86,x+dx*7.24,gardenY+.061,z+dz*7.24,.035,0,0xbc9b74);
            if(i%4)continue;
            const k=i%8?4.14:5.56;
            const v:V=[x+dx*k,gardenY+.064,z+dz*k],o:V=[x,gardenY+.064,z];
            for(const s of both) {
                const p:V=[x+dx*1.9+s*dz*.742,gardenY+.064,z+dz*1.9-s*dx*.742];
                b.quad(o,p,v,v,s>0?0x95624f:0xba8663);
            }
        }
        b.disc(x,gardenY+.071,z,1.391,1.391,0x967357,32);
        b.disc(x,gardenY+.073,z,1.142,1.142,0xe2c396,32);
        b.disc(x,.075,z,.65,.65,0x528f9b,24);
        this.ring(b,x,z,.68,.094,.077,0xf0dca4);
        // Low beds follow the sweep of the paved edge; each fork has
        // a full-width opening. Leave the compass itself unobstructed.
        for(const [start,end] of [[-2.372,-2.117],[-.879,.033],[.678,1.793]]){
            const n=Math.ceil((end-start)*10.5);
            const point=(j:number)=>{
                const a=start+(end-start)*j/n;
                return [x+8.526*Math.sin(a),z+8.526*Math.cos(a)];
            };
            for(let j=0;j<n;j++){
                const [a,q]=point(j),[u,v]=point(j+1);
                this.beam(b,a,.159,q,u,.159,v,1.049,.158,0xcbbda9);
                this.beam(b,a,.501,q,u,.501,v,.926,.343,0x446925);
                this.barrier(a,q,u,v,1.045,.67);
                b.oval((a+u)/2,.553,(q+v)/2,.657,.287,.648,j%2?0x799c39:0x648b35,7,j);
            }
        }
    }
    private garden() {
        const b=this.batch('花园 · 圆形铺地与科普园小径');
        b.flat(-63.034,gardenY+.014,-33,31.53,43.99,0x87a94f);
        b.flat(-67.32,gardenY+.014,-7.5,22.631,6.98,0x91b151);
        // Keep the diagonal fork, the short return from the water and
        // the lane beside the dorm separate from the game tables.
        const paths=gardenPaths;
        paths.forEach((p,i)=>this.path(b,p,i<2?3.75:2.61,trim,.019));
        paths.forEach((p,i)=>{
            const width=i<2?3.336:2.33;
            this.path(b,p,width,0xd1c6b2,.024);
            // E03: small grey paving bays between the flowering beds.
            for(let k=1;k<p.length;k++){
                const [u,v]=p[k-1],[a,q]=p[k],dx=a-u,dz=q-v;
                const d=Math.hypot(dx,dz),count=Math.round(d/1.06);
                const sx=dz/d*width*.495,sz=-dx/d*width*.495;
                for(let j=1;j<count;j++){
                    const px=u+dx*j/count,pz=v+dz*j/count;
                    this.beam(b,px-sx,gardenY+.027,pz-sz,px+sx,gardenY+.027,pz+sz,.018,0,0xaeaa9c);
                }
            }
        });
        this.circle(b);
        new GardenShelters(this.root,this.color,this.map,this.labels,this.shade).build();
        for(const [a,q,k] of [[-74.32,-10.18,1.657],[-75.08,-18.19,1.69],[-74.91,-24.34,2.58],
            [-72.364,-27.46,1.954],[-72.16,-35.639,1.446],[-68.558,-32.995,1.441],[-56.96,-41.181,2.08],
            [-54.651,-28.111,1.303],[-49.48,-24.009,2.173],[-54.241,-13.788,1.645],[-50.14,-43.38,1.946],
            [-68.94,-43.1,2.225]]) {
            this.tree(b,a,q,k,this.rand()>.56?0x568c42:0x41794a);
            for(let i=0;i<6;i++) {
                const red=q<-20 && q>-41 && (a<-71 || a>-57);
                const c=red?(i%2?0x893b53:0x9d4754):i%2===0?0x659235:0x81a836;
                const u=a+Math.cos(i)*.78,v=q+Math.sin(i)*.71;
                b.oval(u,gardenY+.372,v,.71,.37+this.rand()*.25,.612,c,6,i);
            }
            this.block(a,q,1.52,1.54,.61);
        }
        // E03 / K01: layered stone and flowering trees at the edge of the path.
        for(const [a,q] of [[-59.196,-29.39],[-73.21,-22.317],[-50.269,-34.76],[-69.74,-9.509]]) {
            for(let i=0;i<5;i++){
                const px=a+.446*Math.sin(i),pz=q+.34*Math.cos(i);
                b.lathe(px,gardenY+.139*i,pz,[[0,.49,.458],[.201,.574,.48],[.309,.513,.452],[.365,0,0]],
                    i%2?0x666352:0x7b7966,6,i*.26);
            }
            this.block(a,q,1.873,1.714,1.037);
            const u=a-.49,v=q-.22;
            b.lathe(u,gardenY,v,[[0,.13,.131],[.964,.101,.102]],0xf0e7ce,6);
            b.lathe(u,gardenY,v,[[.953,.102,.103],[2.46,.053,.051]],0x70533f,6);
            for(let j=0;j<11;j++){
                const p=u+Math.cos(j*1.77)*1.024,t=v+Math.sin(j*1.77)*1.023;
                const y=gardenY+2.31+this.rand()*1.141;
                this.beam(b,u,gardenY+1.38,v,p,y,t,.063,.076,0x73503c);
                b.oval(p,y,t,.73,.647,.654,j%3?0x568235:0x748e37,6,j);
                for(let k=0;k<5;k++){
                    const angle=tau*k/5+j,dy=Math.sin(3*j+2.37*k)*.32;
                    b.oval(p+.64*Math.sin(angle),y+dy,t+.62*Math.cos(angle),.212,.163,.213,
                        k%2?0xd96c86:0xef9f9e,5,k);
                }
            }
        }
        // White lamp standards by the circle and the row of tables.
        for(const [a,q] of [[-59.542,-6.136],[-55.228,-36.387]])this.lamp(b,a,q);
        for(const [a,q] of [[-55.84,-20.535],[-75.28,-30.702],[-70.35,-53.8],[-49.69,-54.702]]){
            b.lathe(a,0,q,[[0,.193,.193],[.324,.168,.168],[.45,.088,.088],[5.962,.056,.056]],0xdeded1);
            b.lathe(a,0,q,[[5.92,.129,.129],[6.238,.484,.484],[6.289,.455,.455],[6.325,.021,.021]],0xfff2c8,8);
            this.block(a,q,.36,.36,6.33);
        }
        b.flush();
    }

    private tables() {
        const b=this.batch('花园 · 乒乓球台和临时球网');
        b.flat(-62.06,gardenY+.032,-49.62,27.527,10.75,0xbbab95);
        for(let i=0;i<19;i++)for(let j=0;j<7;j++)
            b.flat(-75.039+i*1.447,gardenY+.037,-45.064-j*1.518,1.423,1.489,tint(0xd4c0a6,.97+this.rand()*.06));
        for(const x of garden.tables.xs)for(const z of garden.tables.zs) {
            b.box(x,gardenY+.727,z,2.744,.092,1.529,0x146686);
            b.flat(x,gardenY+.777,z,2.634,1.442,0xddeae6);
            b.flat(x,gardenY+.78,z,2.572,1.383,0x148192);
            b.flat(x,gardenY+.783,z,2.58,.018,0xf5f3dd);
            for(const s of both){
                b.box(x+s*.914,gardenY+.348,z,.212,.693,1.068,0x5b796f);
                b.box(x+s*.914,gardenY+.093,z,.447,.17,1.203,0x9c9c8a);
                b.box(x,gardenY+.841,z+s*.829,.041,.226,.042,0x2e404d);
            }
            b.box(x,gardenY+.855,z,.018,.151,1.635,0x254959);
            b.box(x,gardenY+.941,z,.027,.022,1.681,0xf1e9d2);
            this.block(x,z,2.744,1.533,.945);
            this.shade.flat(x-.23,gardenY+.048,z-.092,2.823,1.543,0x373347);
        }
        // A01/S01: trees between pairs leave the central passage clear.
        for(const x of garden.tables.xs){
            const z=garden.tables.treeLine;
            b.disc(x,.047,z,.637,.637,0xb3a78c,12);
            b.disc(x,.051,z,.537,.537,0x899634,12);
            this.tree(b,x,z,1.379,0x6b983e,0,1.49);
        }
        // One removable net, no permanent court markings on the shared paving.
        const x=-72.872,z=-49.65;
        for(const s of both){
            const q=z+s*2.566;
            b.box(x,gardenY+.111,q,.642,.193,.371,0x6a6862);
            b.box(x,gardenY+.787,q,.074,1.574,.081,0x23605e);
            this.block(x,q,.642,.401,1.583);
        }
        for(let i=0;i<44;i++)b.box(x,gardenY+1.254,z-2.48+i*.115,.013,.53,.012,0x694b3e);
        for(let j=0;j<6;j++)b.box(x,gardenY+1.513-j*.105,z,.014,.017,5.14,0x694735);
        b.box(x,gardenY+1.541,z,.041,.057,5.185,0xefecdb);
        this.block(x,z,.072,5.15,1.573);
        b.flush();
    }
    private avenue() {
        const b=this.batch('桂花桥西缓坡 · 球台左侧缺口与树间路');
        const {gap,mergeX,mergeZ,yellow}=garden;
        // The shaded lane below the slope is level with the tables.
        this.path(b,[[-48.52,yellow],[mergeX,yellow],[mergeX,mergeZ]],3.96,pathColor);
        this.path(b,[[mergeX,mergeZ],[gap,mergeZ],[gap,-68],[-90.25,-68],[-90.25,-56]],4.18,pathColor);
        this.path(b,[[gap,-68],[-104,-68]],4.16,pathColor);
        b.flat(gap,.028,-61.781,3.71,11.241,pathColor);
        for(let x=-75;x<bank.deckEnd;x++)
            for(const s of both)b.flat(x+.5,.033,yellow+s*1.77,.966,.109,0xb9a88c);

        // A level turnout to the lake, then an uninterrupted, gently
        // graded walk. The kerbs and tile bands follow the same section.
        for(let x=gap-1;x<bank.deckEnd;){
            const u=Math.min(bank.deckEnd,Math.floor(x)+1);
            const h=bridgeApproach(x),k=bridgeApproach(u);
            this.beam(b,x,h+.022,mergeZ,u,k+.022,mergeZ,5.75,0,0xb9a891);
            this.beam(b,x,h+.029,mergeZ,u,k+.029,mergeZ,5.31,0,Math.floor(x)%2?0xe0d6c4:0xe5dac7);
            for(const side of both) {
                const z=mergeZ+side*1.913;
                this.beam(b,x,h+.036,z,u,k+.036,z,.132,0,0xb39b78);
            }
            x=u;
        }
        // Longitudinal tree beds frame the descent without sealing the gap.
        for(const z of [-65.649,-70.682]){
            for(const x of [-100.78,-96,-91.1,-85.793,-80.976,-73.51,-68.728,-64.042]){
                if(z>-68 && x===-91.1)continue;
                this.tree(b,x,z,2.29+this.rand()*.549,this.rand()>.5?0x497e48:0x3f7142);
                const bed=(width:number,depth:number,y:number,c:number)=>{
                    const p=(s:number,t:number):V=>{
                        const u=x+s*width/2,q=z+t*depth/2;
                        return [u,height(q,u)+y,q];
                    };
                    const rim=[p(-1,1),p(1,1),p(1,-1),p(-1,-1)];
                    b.quad(rim[0],rim[1],rim[2],rim[3],c);
                    const base=rim.map(([u,h,q]):V=>[u,h-y-.04,q]);
                    for(let i=0;i<4;i++) {
                        const j=(i+1)%4;
                        b.quad(base[i],base[j],rim[j],rim[i],tint(c,.78));
                    }
                };
                bed(1.67,1.42,.1,0xbeb198);
                bed(1.47,1.24,.119,0x769448);
                this.block(x,z,1.641,1.427,.24);
            }
        }
        for(const q of [-61.324,-71.875])this.lamp(b,-79.451,q);
        this.guide(b,-74.86,-66.013,bridgeApproach(-74.86),'一楼食堂 ↗',90);
        this.guide(b,-77.336,-70.471,0,'← 宿舍一楼食堂');
        this.guide(b,-92.708,-69.931,0,'← 一楼食堂',90);
        this.guide(b,gardenSlope.head+.91,-66.152,plazaY,'↑花园  湖畔→',90);
        this.guide(b,-66.188,-54.966,0,'← 球台   宿舍 ↑',90);
        for(const x of [-100.518,-79.915])this.tree(b,x,-59.928,1.764,0x5a823a);
        // Direct approaches to both doors and to the covered lane between.
        for(const x of dorms.lower) {
            for(const s of both)this.hedge(b,x+s*3.2,-59.927,1.674,1.28,.496);
            b.flat(x,gardenY+.045,-59.127,4.348,3.913,0xd6c7af);
        }
        b.flush();
    }

    // F02 and K02. Recessed vertical bays separate the projecting pairs
    // of windows. On the lower two blocks the ground floor opens onto the
    // covered lane, while the three blocks above the courts are ordinary dorms.
    private residence(x:number,lower:boolean) {
        const Y=lower?gardenY:plazaY+homes.rise;
        const b=this.batch(lower?'下方宿舍 · 一楼食堂':'篮球场上方 · 宿舍');
        const third=x===dorms.upper[2],frontZ=third?homes.thirdFront:homes.front,backZ=third?homes.thirdBack:homes.back;
        const z=lower?-32.5:(frontZ+backZ)/2,d=lower?49:frontZ-backZ,w=dorms.width;
        const n=lower?12:third?7:8,pitch=d/n,storey=3.13,h=6*storey;
        const wall=lower?0xbf7456:0xb9684e;
        b.box(x,Y+h/2,z,w,h,d,wall);
        this.block(x,z,w+.32,d+.26,h+.52,Y);
        b.box(x,Y+.243,z,w+.29,.49,d+.3,0x935539);
        b.box(x,Y+h+.11,z,w+.408,.267,d+.42,0x997c6c);
        b.box(x,Y+h+.43,z,w+.027,.424,d+.02,brick);
        b.box(x,Y+h+.55,z,w-.483,.247,d-.41,0x8c867e);
        for(const s of both) {
            const edge=x+s*w/2,end=z+s*d/2;
            const face=(q:number,y:number,v:number,span:number,size:number,c:number,top=c)=>{
                const a=edge+s*v,u=q-s*span/2,t=q+s*span/2;
                b.quad([a,y-size/2,t],[a,y-size/2,u],[a,y+size/2,u],[a,y+size/2,t],c,top);
            };
            b.box(edge,Y+h+.381,z,.24,.803,d+.123,0xba674b);
            for(let i=0;i<n;i++){
                const q=z-d/2+(i+.5)*pitch,stairs=i%4===1;
                // F02: brown tiled caps over paired bays, projected brick
                // stair towers, a projecting window and a recessed partner.
                if(!stairs){
                    const top=Y+h+.424;
                    this.beam(b,edge+s*.668,top-.516,q,edge-s*.29,top+.314,q,pitch-.079,.125,0x744a36);
                    for(let k=0;k<11;k++){
                        const t=q+(k-5)*pitch/11;
                        this.beam(b,edge+s*.69,top-.486,t,edge-s*.294,top+.352,t,.056,.042,0x99654e);
                    }
                }
                const offset=stairs?.236:.139;
                if(stairs){
                    b.box(edge,Y+h/2+.445,q,.519,h+1.116,pitch-.556,0xb96349);
                    b.box(edge,Y+h+1.04,q,.678,.173,pitch-.366,0x90533a);
                    b.box(edge+s*.242,Y+h*.515,q-.109,.112,h-.492,1.217,0x2c4352);
                    for(const a of [-.615,.614])b.box(edge+s*.314,Y+h*.51,q+a-.109,.197,h-.268,.169,0xd29b7c);
                    this.block(edge,q,.762,pitch-.469,h+1.13,Y);
                }
                for(let j=0;j<6;j++) {
                    const y=Y+1.743+j*storey;
                    // The upper entrances are on the landings, facing into each gap.
                    if(!j && !lower && ((i===4 && x+s*8.5===homes.shared)||
                        (i===3 && x===dorms.upper[2] && s<0)))continue;
                    if(!j && lower) {
                        const door=(s>0)===(x===dorms.lower[0]) && [0,2,5,9].indexOf(i)>=0;
                        face(q,Y+(door?1.435:1.822),.319,pitch-.724,door?2.71:1.958,0x25444b,0x649095);
                        for(const k of [-1,0,1])face(q+.687*k,Y+(door?1.435:1.822),.327,.073,door?2.71:1.958,0xccc7b9);
                        face(q,Y+2.25,.341,pitch-.704,.072,0xd4cebf);
                        if(door) {
                            b.box(edge+s*.446,Y+2.953,q,.856,.316,pitch-.627,0x984a33);
                            this.block(edge,q,.701,pitch-.627,2.86);
                        }
                        continue;
                    }
                    if(stairs) {
                        face(q-.103,y,.314,1.115,2.676,0x304552,j%3?0x55788a:0x80a4ac);
                        face(q-.103,y,.317,.043,2.685,0x202e36);
                        face(q-.103,y+.474,.321,1.116,.068,0x232f36);
                        if(j>0 && j<5 && i%8===1){
                            b.box(edge+s*.564,y-.919,q,.841,.133,2.331,0xd6c5a9);
                            for(const k of both)b.box(edge+s*.563,y-.488,q+k*1.089,.793,.901,.121,0xdfd5c2);
                            for(let k=-5;k<=5;k++)face(q+k*.217,y-.441,.969,.035,.96,0xe5dcc4);
                            for(const v of [-.093,-.68])face(q,y+v,.973,2.26,.061,0xece6d6);
                        }
                        continue;
                    }
                    for(const k of both){
                        const u=q+k*pitch*.237,v=k>0?offset:.036;
                        const glass=(i+j+k)%4===1?0x7e9fa5:0x55747e;
                        if(k>0) b.box(edge+s*.105,y-.091,u,.243,1.91,1.631,0xca7f60);
                        face(u,y,v+.109,1.292,1.573,0x243c46);
                        for(const t of both)face(u+t*.298,y,v+.117,.543,1.465,0x293b4a,glass);
                        if(k>0) {
                            for(const t of both)b.box(edge+s*.282,y,u+t*.633,.193,1.61,.067,0xcebfa9);
                            for(const v of [-.695,-.228,.213,.692])face(u,y+v,.388,1.28,.037,0xbbc0b9);
                        }
                        face(u,y+.322,v+.126,1.279,.058,0x9fb1b8);
                        face(u,y,v+.129,.044,1.519,0xb8c1c3);
                        face(u,y-.818,v+.135,1.41,.115,0xdab69c);
                        if((j+i*2)%6===2)face(u+.242,y-.276,v+.141,.417,.892,0xd5b491);
                        if(j===5 && k>0)b.box(edge+s*.18,y+1.029,u,.61,.19,1.953,0x7c4d3b);
                    }
                }
            }
            // End walls and entrances. Keep the raised brick corners visible
            // from the open court and from the tree-lined walk.
            const front=lower?s<0:s>0;
            for(const a of [-w/2+.31,w/2-.31])b.box(x+a,Y+h/2+.27,end,.428,h+.643,.437,0xa95a42);
            if(front && !lower)for(const k of both) {
                // Pale end panels leave the central pier and both brick
                // corners standing proud, as seen from above the courts.
                b.box(x+k*2.315,Y+h/2+.109,end+.03,2.932,h-.19,.093,0xc3c3b8);
                b.box(x+k*.916,Y+h/2+.131,end+.082,.123,h-.252,.096,0xe7ded0);
                b.box(x+k*2.317,Y+.458,end+.083,2.924,.17,.119,0x98604a);
            }
            for(let j=0;j<6;j++) {
                if(front && !j)continue;
                const y=Y+1.72+j*storey;
                for(const k of both){
                    const a=x+k*1.946;
                    b.box(a,y,end+s*.053,2.118,1.814,.151,0x884a38);
                    b.box(a,y,end+s*.124,1.904,1.684,.073,j%3===1?0x536d7b:0x395865);
                    for(const v of [-.463,.457])b.box(a+v,y,end+s*.174,.048,1.69,.047,0xabc3c2);
                    b.box(a,y+.46,end+s*.171,1.91,.058,.054,0xc1c8c2);
                    b.box(a,y-.873,end+s*.093,2.161,.124,.329,0xd2ae97);
                }
            }
            if(front && lower){
                b.box(x,Y+1.519,end+s*.086,5.37,3.037,.18,0x284853);
                for(let i=-3;i<=3;i++)b.box(x+i*.828,Y+1.47,end+s*.199,.058,2.93,.092,cream);
                for(const y of [.467,2.434])b.box(x,Y+y,end+s*.214,5.32,.082,.096,0xbfc7c7);
                b.box(x,Y+3.216,end+s*.171,5.805,.556,.307,0x963d29);
                this.color.sign(this.labels,'一楼食堂',x,Y+3.211,end+s*.339,2.526,.493,'#ffebbf',{back:true});
                b.box(x,Y+3.609,end+s*.586,6.072,.17,1.613,blue);
                this.map.wall(x,end+s*.586,6.072,1.613,Y+3.692,Y+3.508);
                this.block(x,end+s*.047,5.47,.4,3.5);
                this.shade.flat(x-.174,Y+.064,end+s*.88,6.09,1.71,0x523f44);
            }
        }
        this.shade.flat(x-w/2-.589,Y+.048,z,1.68,d+.47,0x44394d);
        b.flush();
    }
    // A01 and S01: the shorter wing turns along the street below No. 4.
    // The blue passage between the two long blocks still opens at its end.
    private streetWing() {
        const {west,east,front,back}=dorms.street;
        const b=this.batch('四号公寓 · 科普园临街横楼');
        const x=(west+east)/2,z=(front+back)/2,w=east-west,depth=back-front;
        const h=12.52;
        b.box(x,h/2-.072,z,w,h+.144,depth,0xb5624a);
        this.map.wall(x,z,w+.31,depth+.454,h+.51);
        b.box(x,.253,z,w+.16,.506,depth+.211,0x8b4a39);
        b.box(x,h+.151,z,w+.352,.321,depth+.285,0x9c745f);
        b.box(x,h+.313,z,w-.208,.114,depth-.274,0x787d7c);
        b.box(x+6.237,h+1.042,z,3.735,1.627,2.685,0xb06048);
        b.box(x+6.237,h+1.89,z,3.83,.179,2.857,0x80898a);
        for(const s of both){
            const q=s<0?front:back;
            b.box(x,h+.388,q,w+.22,.46,.221,0xa95a41);
            for(let i=0;i<7;i++){
                const a=west+(i+.5)*w/7;
                if(s<0 && a<-79.4)continue;
                b.box(a-w/14,h*.5,q,.264,h,.331,0xc6805b);
                for(let j=0;j<4;j++){
                    const y=1.794+3.102*j;
                    b.box(a,y,q+.075*s,2.257,1.792,.136,0x864d3e);
                    b.box(a,y,q+.159*s,2.108,1.642,.118,0x446773);
                    b.box(a,y+.48,q+.178*s,2.108,.653,.094,0x75989c);
                    b.box(a,y+.175,q+.218*s,2.149,.052,.083,0xccceb9);
                    for(const t of both)b.box(a+t*.457,y,q+.233*s,.056,1.7,.072,0xb2c4bf);
                    b.box(a,y-.871,q+.192*s,2.326,.128,.416,0xd2b8a2);
                }
                if(i%2===0&&s<0)b.box(a,2.951,q-.333,2.533,.091,.821,0x783e31);
            }
        }
        for(let j=0;j<4;j++){
            const y=1.694+j*3.102;
            b.box(east+.04,y,z,.11,1.746,2.19,0x3c5a65);
            b.box(east+.086,y+.419,z,.094,.893,2.18,0x6b8d94);
            b.box(east+.138,y,z,.212,.079,2.22,0xc9cbb8);
            for(const s of both)b.box(east+.119,y,z+s*.48,.089,1.782,.05,0xc6c9bb);
        }
        this.shade.flat(x+3.841,.088,front-.633,w-7.98,1.335,0x463849);
        b.flush();
    }

    private canopy() {
        const Y=gardenY;
        const b=this.batch('下方宿舍 · 蓝棚通道'),x=-90.25,z=-38.69;
        b.flat(x,Y+.022,-32.548,5.213,48.92,0xb9b3aa);
        for(let i=0;i<24;i++)b.flat(x,Y+.028,-56+i*2,4.642,1.979,i%2?0xdedace:0xd2cfc5);
        for(const s of both){
            const edge=x+s*2.243;
            for(let i=0;i<9;i++){
                const q=-55+i*4.092;
                b.box(edge,Y+2.188,q,.126,4.376,.141,0x4a6269);
                b.box(edge,Y+.166,q,.286,.331,.273,0x878783);
                this.block(edge,q,.239,.246,4.48);
                this.beam(b,edge,Y+3.49,q,edge-s*.87,Y+4.216,q,.08,.089,0x4c6164);
                if(s===1)b.box(x,Y+4.132,q,4.669,.178,.193,0x3e595f);
            }
            b.box(edge,Y+4.18,z,.18,.313,34.99,0x3d5a61);
        }
        b.box(x,Y+4.36,z,5.036,.131,35,0x2669a4);
        for(let i=-16;i<=16;i++)b.box(x+i*.15,Y+4.462,z,.074,.081,35.047,0x3888bc);
        b.box(x,Y+4.311,z-17.51,5.153,.351,.175,0x2263a0);
        this.map.wall(x,z,5.036,35,Y+4.513,Y+4.038);
        this.shade.flat(x,Y+.042,z,5.061,35.44,0x33364f);
        this.shade.flat(x,Y+.047,z,4.424,33.09,0x33384f);
        for(let q=-18.56;q<=-8.82;q+=4.28){
            this.tree(b,-88.75,q,1.648,0x527d43);
            this.tree(b,-91.812,q+.754,1.84,0x437648);
        }
        b.flush();
    }


    private courts() {
        const Y=plazaY;
        const b=this.batch('生活区 · 两个全场'),{x,z:centres,w,d}=westCourts;
        const paint=0xe5eedb;
        b.flat(-85.43,Y+.017,-116.284,33.22,28.362,0xb76a54);
        for(const z of centres) {
            b.flat(x,Y+.022,z,w+1.73,d+.777,0x388b79);
            b.flat(x,Y+.028,z,w-1,d-.685,0x409682);
            for(const s of both) {
                const end=x+s*w/2,key=end-s*4.628,post=end+s*.782,back=end-s*.786,rim=back-s*.437;
                b.flat(end,Y+.041,z,.094,d+.073,paint);
                b.flat(x,Y+.041,z+s*d/2,w,.094,paint);
                b.flat((key+end)/2,Y+.032,z,4.63,3.991,0xb36348);
                for(const t of both) {
                    b.flat((key+end)/2,Y+.04,z+t*1.994,4.63,.086,paint);
                    b.flat(end-s*.939,Y+.039,z+t*5.046,1.893,.083,paint);
                }
                b.flat(key,Y+.041,z,.084,4.043,paint);
                this.ring(b,key,z,1.386,.081,.042,paint);
                this.ring(b,end-s*1.86,z,5.011,.088,.041,paint,s>0?-Math.PI:0,s>0?0:Math.PI,42);
                this.ring(b,rim,z,.95,.074,.041,paint,s>0?-Math.PI:0,s>0?0:Math.PI,17);
                b.box(post,Y+.264,z,.89,.528,1.037,0x235d50);
                b.box(post,Y+1.756,z,.167,3.489,.198,0x1f5c4e);
                this.beam(b,post,Y+2.217,z,back,Y+3.167,z,.132,.127,0x366c5e);
                b.box((post+back)/2,Y+3.418,z,Math.abs(post-back),.154,.182,0x285546);
                b.box(back,Y+3.304,z,.081,1.075,1.708,0xf2ebd6);
                for(const k of both){
                    b.box(back-s*.054,Y+3.269+k*.214,z,.023,.047,.583,0xa24c32);
                    b.box(back-s*.054,Y+3.269,z+k*.279,.023,.458,.042,0xa24c32);
                }
                b.box(back-s*.15,Y+3.051,z,.215,.068,.13,0xbb4428);
                this.ring(b,rim,z,.206,.043,3.069,0xe7652b,0,tau,16);
                for(let i=0;i<9;i++){
                    const a=i*tau/9;
                    this.beam(b,rim+Math.cos(a)*.218,Y+3.047,z+Math.sin(a)*.218,rim+Math.cos(a)*.128,Y+2.736,z+Math.sin(a)*.128,.018,.031,cream);
                }
                this.block(post,z,.879,1.037,3.68);
                this.map.wall(back,z,.13,1.743,Y+3.879,Y+2.741);
            }
            b.disc(x,Y+.035,z,1.469,1.469,0xaf6545,32);
            b.flat(x,Y+.041,z,.078,d,paint);
            this.ring(b,x,z,1.469,.079,.042,paint);
        }
        for(const x of [-101.163,-69.69])for(const z of [-103.672,-116.359,-129.095]) {
            if(x>-75 && z>-110)continue;
            b.lathe(x,Y,z,[[0,.163,.163],[.81,.136,.136],[7.66,.082,.082]],0x5b6463);
            b.box(x,Y+7.652,z,.211,.534,1.327,0x38515b);
            b.box(x+(x<-80?.116:-.116),Y+7.62,z,.049,.424,1.25,0xffebbb);
            this.block(x,z,.32,.321,7.921);
        }
        // The former tree strips now rise to the landings in Terraces.
        for(const z of [-79.61,-88.249,-97.451,-108.89,-119.071,-127.54,-135.74,-147.56,-159.1])
            this.tree(b,-106.283,z,2.561,0x518149);
        for(const z of [-108.977,-115.508,-122.84])
            this.tree(b,-62.81,z,2.312,0x467f41,Y,1.22);
        this.guide(b,-58.935,-77.04,height(-77.04,-58.935),'光洁食府  ↗',82);
        b.flush();
    }
}
