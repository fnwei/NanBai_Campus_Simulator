import { Node } from 'cc';
import { Batch, V, tau, tint } from './Geometry';
import { bank, plazaY, falls, hanmo, librarySection, libraryShore, libraryEnd, stoneSections, StoneSection, bedEdge, gardenSlope, bridgeApproach, height } from './WalkPhysics';
import { lakeRoad } from './Guide';
import { WestDetail } from './WestDetail';

const Y=plazaY,cream=0xe2d7bc,stone=0xb6a993,metal=0x2c554e,both=[-1,1];

export class Waterside extends WestDetail {
    build(ripples:Node,cascade:Node) {
        const r=new Batch(ripples,this.color.solid);
        this.underpass(r);
        this.lake(r);
        this.libraryDoor();
        this.waterfall(r,new Batch(cascade,this.color.solid));
        r.flush();
    }
    private water(b:Batch,r:Batch,cx:number,near:number,far:number,width:number,y=Y,east?:(z:number)=>number) {
        const n=Math.ceil((near-far)*1.32),dz=(near-far)/n;
        for(let i=0;i<n;i++) {
            const q=near-(i+.5)*dz,west=cx-width/2;
            const u=east?east(q+dz/2):west+width,v=east?east(q-dz/2):u;
            const w=(u+v)*.5-west,x=west+w/2;
            const line=(left:number,right:number,back:number,farRight:number,h:number,c:number)=>
                b.quad([left,y+h,q+dz/2],[right,y+h,q+dz/2],[farRight,y+h,q-dz/2],[back,y+h,q-dz/2],c);
            const c=y<0 ? 0x5a886f : i%9<3?0x759974:0x659681;
            line(west,u,west,v,.031,tint(c,.98+Math.sin(i*.42)*.049+this.rand()*.035));
            for(let k=0;k<4;k++){
                const u=x+(w-3)*(this.rand()-.5),v=q+(this.rand()-.5)*dz;
                r.flat(u,y+.047,v,.29+this.rand()*.92,.026+this.rand()*.041,y<0?(k%2?0xa6c5a2:0x467358):(k%2?0x93c1a2:0x428079));
            }
            if(i%7===3)for(const s of both) {
                const u=x+s*(w/2-.7-this.rand()*.48);
                b.disc(u,y+.054,q,.374,.247,0x90b254,10);
                b.disc(u+s*.203,y+.059,q+.19,.192,.158,0x6e9848,8);
                if(i%3===0)b.oval(u,y+.137,q,.117,.111,.106,0xf1aca5,6);
            }
            for(const s of both) {
                const d=.55+Math.sin(i*.4)*.169+this.rand()*.096;
                if(y<0) {
                    // E01 and E02: gaps in the reflected trees show a
                    // lighter sky, with short ripples parallel to the bank.
                    const span=Math.sin(q*.58+1.2*s)+Math.cos(q*1.67+2*s);
                    const u=x+s*(w*.22+.81*span);
                    r.flat(u,y+.049,q,.079,.48+.13*span,0xb9d3b0);
                    r.flat(u+s*.18,y+.048,q+.29,.046,.26,0x98c8ad);
                    if(span>0) {
                        b.flat(u,y+.037,q,.76+.43*span,dz,0x71a285);
                        b.flat(u-.58*s,y+.038,q+.146,.498,.36,0x80a887);
                    }
                    const reach=d+.5+Math.sin(q*.49+s)*.48+.26*Math.sin(3.7*i)+.38*Math.cos(q*.34);
                    b.flat(x+s*(w/2-reach/2),y+.039,q,reach,dz+.002,0x4f7851);
                    b.flat(x+s*(w/2-.22),y+.04,q,.44,dz+.002,0x375c48);
                    if(i%4!==0)b.flat(x+s*(w/2-reach-.254),y+.042,q,.51,.15,0x4f7851);
                } else if(s>0)line(u-d,u,v-d,v,.04,0x497d68);
                else line(west,west+d,west,west+d,.04,0x497d68);
            }
        }
    }

    // Dark iron lake railing, distinct from the white stone parapets of
    // the bridge and the short flight up the mountainside.
    private rail(b:Batch,x:number,z:number,a:number,q:number,y=Y,h=y) {
        const n=Math.ceil(Math.hypot(a-x,q-z)/1.93);
        this.barrier(x,z,a,q,.215,Math.max(y,h)+1.07);
        for(let j=0;j<=n;j++){
            const t=j/n,u=x+t*(a-x),v=z+t*(q-z),k=y+(h-y)*t;
            b.box(u,k+.59,v,.085,1,.085,metal);
            b.box(u,k+1.129,v,.123,.091,.123,0x456964);
            b.box(u,k+.216,v,.152,.24,.152,0x627473);
        }
        for(const k of [.443,.765,1.072])
            this.beam(b,x,y+k,z,a,h+k,q,k===1.072?.094:.051,k===1.072?.075:.054,metal);
        this.beam(b,x,y+.18,z,a,h+.18,q,.29,.197,stone);
    }
    private gardenBank(b:Batch) {
        const {west,near,far,turn}=bank;
        // Short, stepped masonry at water level. Keep the view across the
        // pond open to the pavilion, with gaps between the groups of shrubs.
        b.box(west,-.166,(near+far)/2,.42,.56,near-far,0x6a7059);
        this.map.wall(west,(near+far)/2,.42,near-far,.26);
        for(let i=0;i<28;i++) {
            const z=near-(i+.5)*1.7;
            b.box(west+.062,.081,z,.51,.139,1.681,i%3?0xbab9a1:0xaca88b);
            b.box(west+.183,-.147,z,.153,.31,1.674,i%2?0x808671:0x7a8166);
            if(z<turn || i===1 || i%7===4 || i%7===3)continue;
            const r=.37+.18*Math.cos(i*3.79);
            b.oval(west-.44,r*.5,z,.73,r,1.05,i%2?0x628437:0x789747,6,i);
            if(i%8===2 || i%8===7) {
                for(let k=0;k<5;k++)
                    b.oval(west-.23,.41+k*.079,z+.42*Math.cos(3*k),.308,.216,.43,k%2?0xbb5c79:0xcd7990,5,k);
            }
            this.block(west-.42,z,.972,1.58,r*1.5);
        }
        for(const z of [-16.6,-38.5,-51.6])this.willow(b,-49.23,z);
    }

    private underpass(r:Batch) {
        const b=this.batch('校门至花园平路 · 桂花桥下');
        const {near,far,east,west,bridge,back,deckEnd}=bank;
        const mid=(east+west)/2;
        this.water(b,r,mid,near,far,east-west,-.315);
        this.map.wall(mid,(near+far)/2,east-west,near-far,1.1);
        this.rail(b,east,near,east,far,0);
        this.rail(b,west,near,east,near,0);
        this.rail(b,west,far,east,far,0);
        this.gardenBank(b);
        // Both branches of ④ and both banks of the lower pond stay at
        // gate level. The west turn is open towards the table tennis area.
        b.flat(-32,.017,-34,5.64,52,0xccb699);
        for(let j=0;j<26;j++)b.flat(-32,.022,-9-j*2,4.1,1.96,j%2?0xe7d5b7:0xecdcbf);
        // The street-side lawn stops at the paving instead of sharing
        // the floor of the path. Keep foliage inside the perimeter hedge.
        b.flat(-45,.014,-4.305,22,.61,0x80a554);
        b.box(-54.5,.111,-4.04,47,.22,.146,0xaaa48d);
        for(let i=0;i<43;i++){
            const x=-31.5-i*1.09;
            const h=.283+.082*Math.cos(i*1.38);
            b.oval(x,1.043,-3.72,.868,h,.512,i%3?0x60883e:0x729946,6,i*.4);
            if(i%9===2 || i%9===3)for(let j=0;j<4;j++)
                b.oval(x+Math.sin(j*1.94)*.4,1.11+h*.31+.1*Math.cos(j*3),-4.076,.19,.164,.128,
                    j%2?0xe58d91:0xc55d70,5,j);
        }
        b.flat(-44,.017,-7,24,4.8,0xbaa788);
        for(let i=0;i<24;i++)b.flat(-32.5-i,.021,-7,.984,4.4,i%2?0xded2be:0xe3d6c1);
        b.disc(-32,.034,-7,2.7,2.7,0xb99771,32);
        b.disc(-32,.036,-7,2.45,2.45,0xe9d5b5,32);
        b.disc(-32,.038,-7,1,1,0xcfb28c,24);
        b.flat(-48.58,.018,-58.46,2.96,3.08,0xcebfa8);
        this.guide(b,-34.46,-9.30,0,'↑ 圆形花园   桥下 →',90);
        for(const z of [-16,-32,-47])this.lamp(b,-29.86,z,0);
        // The planting beside the main stairs rises in terraces on the
        // east, while the path at its foot stays level with the gate.
        for(let z=-13;z>=-41;z-=2){
            const top=height(z)+.25,x=-bedEdge-.04;
            b.box(x,top/2,z,.106,top,1.987,z%4===-1?0x978b76:0xa59882);
            b.box(x,top+.048,z,.242,.103,1.983,0xcbbfa5);
            for(let i=0;i<3;i++){
                const q=z+.659*(i-1);
                b.oval(x+.17,top+.28,q,.424,.296,.514,i?0x598243:0x476c35,6,q);
                if(top>1 && (z+i)%3!==0)b.oval(x-.082,top-.12,q,.191,.37+.16*Math.sin(q*3),.288,
                    i?0x779d3f:0x688533,5,i);
            }
        }

        // The deck is a ceiling only on the lower route. Its north wall
        // and both abutments stop at the soffit, clear of a walker on top.
        const width=-bedEdge-deckEnd,depth=bridge-back,centre=(deckEnd-bedEdge)/2,midZ=(bridge+back)/2;
        b.box(centre,Y-.205,midZ,width,.41,depth,0xa5a195);
        this.map.wall(centre,midZ,width,depth,Y,Y-.41);
        this.map.wall(centre,back,width,.23,Y-.28);
        for(const x of [deckEnd,-bedEdge]) {
            this.map.wall(x,midZ,.22,depth,Y-.28);
            b.box(x,1.63,midZ,.21,3.26,depth,0x9c9686);
        }
        b.box(centre,1.59,back,width,3.18,.21,0x756f62);
        for(let i=0;i<14;i++) {
            const x=deckEnd+.75+i*1.5;
            b.flat(x,.027,midZ,1.483,depth,i%2?0xb5aba0:0xbab0a1);
            for(let j=0;j<4;j++)b.box(x,.395+j*.79,back+.08,1.467,.769,.09,tint(0x8a8576,.92+j*.042));
            if(i%3===1){
                b.box(x,3.142,midZ,.82,.109,.32,0x595f59);
                b.box(x,3.073,midZ,.74,.047,.231,0xffebaf);
                b.flat(x,.036,midZ,.95,depth-.24,0xbfb6a5);
            }
        }
        this.shade.flat(centre,.05,midZ,width,depth+.23,0x41394a);
        for(const x of [-32.85,-41,-48.31]){
            const sign=x>-35?'← 球台   宿舍':x<-46?'← 花园':'桂花桥下';
            b.box(x,1.596,back+.178,2.58,.646,.091,0x256252);
            this.color.sign(this.labels,sign,x,1.596,back+.24,2.268,.402,'#fff2be');
        }
        // Readable after turning at either end of the underpass.
        for(const s of both){
            const x=s<0?deckEnd+.134:-bedEdge-.134;
            b.box(x,1.643,midZ,.081,.618,2.211,0x245a53);
            this.color.sign(this.labels,s<0?'← 球台':'校门 →',x-s*.057,1.65,midZ,1.749,.442,'#ffebcb',{yaw:-s*90});
        }
        this.bridge(b);
        b.flush();
    }
    private bridge(b:Batch) {
        const front=bank.bridge,mid=-39.5,z=-63;
        b.flat(mid,Y+.015,z,21,6,0xba9d82);
        for(let j=0;j<14;j++) {
            const x=-29.75-j*1.5;
            b.flat(x,Y+.022,z,1.477,5.942,j%2?0xe2d7c0:0xe7dac3);
            for(const s of both)b.flat(x,Y+.027,z+s*2.18,1.47,.165,0xbba783);
        }
        // Only the approach behind the tables descends. The road beside
        // the pond and the bridge underpass pass the foot of this bank.
        for(let x=gardenSlope.foot;x<bank.deckEnd;x++) {
            const a=bridgeApproach(x),h=bridgeApproach(x+1);
            // Low stone plinth and staggered creepers on the inside bank.
            const v=(u:number,t:number):V=>[x+u,t*(a+(h-a)*u+.04),front+.68*(1-t)];
            for(let i=0;i<3;i++) {
                const k=i/3,j=(i+1)/3;
                b.quad(v(0,k),v(1,k),v(1,j),v(0,j),tint(0x638046,1-i*.059),tint(0x638046,1-(i+1)*.059));
            }
            const ledge=Math.min(.254,a+.051);
            b.box(x+.5,ledge/2,front+.634,.992,ledge,.312,x%3?0x969175:0xa09a81);
            b.box(x+.5,ledge+.03,front+.634,.997,.064,.353,0xc3b89f);
            this.beam(b,x,a+.12,front,x+1,h+.12,front,.4,.157,0xaeac90);
            this.beam(b,x,a+.59,front,x+1,h+.59,front,.57,.48,0x527235);
            b.oval(x+.5,(a+h)*.5+.598,front,.642,.224,.313,x%2?0x68913e:0x739344,6,x);
            if(a>.55) {
                for(let i=0;i<3;i++) {
                    const u=.16+i*.338,l=.24+.38*(1+Math.cos(5.1*x+2.7*i));
                    const drop=Math.min(a-.39,l*(1.24+.33*Math.sin(4.07*x)));
                    const p=v(u,1-drop/(a+h));
                    b.oval(p[0],p[1]+.095,p[2]+.111,.207+.106*l,drop*.61+.122,.234,
                        [0x537a3b,0x628843,0x72973b][i],5,x+i);
                }
            }
            this.map.wall(x+.5,front+.246,1,.89,h+.763);
        }
        for(const s of both) {
            const q=z+s*2.889;
            this.map.wall(mid,q,21,.25,Y+1.36,Y-.04);
            b.box(mid,Y+.12,q,21,.24,.33,stone);
            for(let i=0;i<=12;i++) {
                const x=-50+i*1.75;
                b.box(x,Y+.65,q,.211,1.195,.224,cream);
                b.box(x,Y+1.23,q,.302,.087,.301,0xeae2ce);
                b.oval(x,Y+1.392,q,.147,.153,.147,cream,6);
                if(i===12)continue;
                b.box(x+.875,Y+.619,q,1.563,.428,.14,0xc7bca7);
                b.box(x+.875,Y+.622,q,1.33,.313,.143,0xd9cfb8);
                for(const k of [-.642,.642])b.box(x+.875+k,Y+.698,q,.092,.736,.17,cream);
            }
            for(const h of [.327,1.022])b.box(mid,Y+h,q,21.12,.111,.227,0xf4e7cb);
            b.box(mid,Y-.048,q+s*.098,21.2,.186,.19,0xd9cbb1);
            b.box(mid,Y-.273,q+s*.129,4.284,.673,.185,0xbdac91);
            this.color.sign(this.labels,'桂花桥',mid,Y-.233,q+s*.24,1.957,.508,'#86402b',{script:true,back:s<0});
        }
        // Round off the top corners of the opening without narrowing either mouth.
        for(const x of [-47.11,-35.02]){
            b.box(x,1.57,-59.17,.49,3.14,1.82,0xaaa190);
            b.box(x,2.963,-59.17,.93,.387,1.82,0xd2c5ac);
            this.map.wall(x,-59.17,.49,1.82,Y-.25);
        }
        this.guide(b,-30.47,-60.14,Y,'过桥下坡 ↑',90);
    }

    private willow(b:Batch,x:number,z:number) {
        const Y=height(z,x);
        b.lathe(x,Y,z,[[0,.51,.5],[1.2,.36,.36]],0xf4efda);
        b.lathe(x,Y,z,[[1.18,.36,.36],[4.73,.23,.21],[6,.1,.1]],0x79533b);
        this.block(x,z,.8,.8,7);
        this.shade.disc(x-.7,Y+.084,z-.45,2.12,1.65,0x314342);
        for(let j=0;j<9;j++) {
            const t=tau*j/9, k=1.55+this.rand()*1.4, m=x+Math.sin(t)*k, n=z+Math.cos(t)*k;
            const h=Y+5.45+this.rand()*1.02;
            if(z>bank.bridge) {
                // The lower trees open out above the low stone edging.
                const a=x+(m-x)*.57,q=z+(n-z)*.53;
                this.beam(b,x,Y+2.28+j*.129,z,a,Y+3.94,q,.164,.205,0x684832);
                this.beam(b,a,Y+3.98,q,m,h,n,.117,.14,0x795336);
            }
            const c=j%2?0x8cae4d:0x70a24d;
            b.oval(m,h,n,1.71,1.38,1.68,c);
            for(let i=0;i<5;i++) {
                const p=m+this.rand()*2-1,q=n+this.rand()*2-1;
                // Keep the path around the bridge clear at walking and camera height.
                const low=h-1.1-this.rand()*(x< -50 && z<bank.bridge?1.708:3.142);
                b.lathe(p,low,q,[[0,.016,.018],[.76,.092,.095],[h-low,.162,.177]],tint(c,.94+this.rand()*.2),4);
            }
        }
        b.oval(x,Y+6.6,z,2.5,1.9,2.6,0x8cad50);
    }

    // H12 and H13: a willow leans over the masonry embankment. The
    // planted, rounded headland carries the inscribed stone. The continuous
    // walk behind it stays clear all the way across to the library porch.
    private lakesidePlanting(b:Batch) {
        const x=-51.065,z=-115.034,rx=2.61,rz=2.386;
        const corner=(i:number,h:number,k=1):V=>{
            const a=Math.PI*(i/18-.5);
            return [x+k*rx*Math.sin(a),Y+h,z+k*rz*Math.cos(a)];
        };
        for(let i=0;i<18;i++) {
            for(let j=0;j<3;j++){
                const base=j*.159;
                b.quad(corner(i,base),corner(i+1,base),corner(i+1,base+.151),corner(i,base+.151),
                    j===0?0x897f69:0xb7ad93,j===2?0xd2c4a5:0xa49986);
            }
            b.quad(corner(i,.48),corner(i+1,.48),corner(i+1,.48,.926),corner(i,.48,.926),0xdad1b0);
            b.quad(corner(i,.471,.939),corner(i+1,.471,.939),[x,Y+.471,z-.019],[x,Y+.471,z-.019],0x64883f);
        }
        b.box(x,Y+.233,z-.891,rx*2,.466,1.82,0x9f9880);
        b.flat(x,Y+.478,z-.874,rx*2-.447,1.678,0x628442);
        this.block(x,z-.859,rx*2,1.918,.9);
        for(let i=0;i<30;i++){
            const [a,,q]=corner(i*.607,.472,.601+this.rand()*.248);
            b.oval(a,Y+.575,q,.502,.186+this.rand()*.172,.374,i%2?0x4c803d:0x6c9848,6,i);
            if(i%5===1)b.oval(a,Y+.884,q+.012,.133,.105,.144,0xc59465,6);
        }
        for(const s of both) {
            this.rail(b,s<0?-54.5:librarySection(-115,2),-115,x+s*rx,-115);
            for(let i=0;i<5;i++){
                const a=x+s*(1.042+.332*i);
                b.oval(a,Y+.706,z-.87,.595,.402+.126*(i%3),.759,i%2?0x658843:0x547941,6);
            }
        }
        b.lathe(x,Y,z-.471,[[.312,.93,.54],[1.237,.86,.628],[2.68,.775,.514],[3.279,.498,.399],[3.518,.326,.214]],0xaf997a,7,.25);
        b.oval(x-.573,Y+.98,z-.59,.496,.899,.47,0x95816b,6);
        b.oval(x+.572,Y+1.69,z-.535,.423,.97,.471,0xb19c80,5);
        this.block(x,z-.607,1.61,1.176,3.6);
        for(const s of both)this.color.sign(this.labels,'文渊湖',x,Y+1.987,z-.471+s*.646,.558,1.862,'#a03121',{script:true,vertical:true,back:s<0});

        // Low, asymmetric willow beside the glazed corner. The trunk is
        // outside the walking line at x=-40, even down at shoulder height.
        const base=-41.669,shore=-92.431;
        b.lathe(base,Y,shore,[[.025,1.183,1.275],[.356,1.081,1.198],[.407,.968,1.133]],0xa59978,12);
        b.disc(base,Y+.426,shore,1.027,1.13,0x5a8243,12);
        this.block(base,shore,1.985,2.43,.425);
        const u=base-1.407,v=shore-.746;
        this.beam(b,base,Y+.305,shore,u,Y+2.508,v,.38,.54,0x553c2a);
        for(let i=0;i<9;i++){
            const a=tau*i/9,p=u-.38+Math.sin(a)*1.98,q=v+Math.cos(a)*2.37;
            const h=Y+3.689+this.rand()*1.175;
            this.beam(b,u,Y+2.52,v,p,h,q,.167,.223,0x5e4732);
            b.oval(p,h,q,1.48,1.14,1.395,i%2?0x557d37:0x77983d,7,i);
            for(let j=0;j<8;j++){
                const l=p+Math.cos(j)*1.158,t=q+Math.sin(j)*1.025;
                const low=Y+.97+this.rand()*1.473;
                b.lathe(l,low,t,[[0,.012,.012],[1,.07,.076],[h-low+.26,.146,.132]],j%2?0x638838:0x799e43,4,j);
            }
        }
        b.oval(u,Y+5.218,v-.284,2.519,1.318,2.464,0x739b41,8);
        // Muted amber bands catch the window light. Break each one into
        // small fragments so the moving ripples can pass between them.
        for(let j=0;j<62;j++) {
            const q=-87.579-.432*j;
            const shade=q<-91 && q>-97;
            const c=shade?0x547958:j%4===0?0x78977d:j%4===1?0x87a27b:0x659181;
            for(let i=0;i<5;i++) {
                const a=librarySection(q,2)-.798-i*.901-this.rand()*.532;
                b.flat(a,Y+.043,q,.49+this.rand()*.659,.09+this.rand()*.225,tint(c,1-i*.018));
            }
        }
    }

    // A sliver of water behind the library widens, then pinches against
    // the dormitory bank. Use the same cross-sections for the stone edge,
    // the walking surface, the water and the two parts of the garden.
    private hanmoWalk(b:Batch,r:Batch) {
        this.springGrove(b);
        const first=hanmo[0],last=hanmo[hanmo.length-1];
        const strip=(z:number,q:number,l:number,u:number,v:number,w:number,h:number,c:number,far=c)=>
            b.quad([l,Y+h,z],[u,Y+h,z],[w,Y+h,q],[v,Y+h,q],c,far);
        const mix=(a:number,c:number,t:number)=>a+(c-a)*t;
        const lit=[0x517f6c,0x548473,0x547861,0x5c8566];
        for(const [z,l,u] of [first,last])this.rail(b,l,z,u,z);
        for(let i=1;i<hanmo.length;i++){
            const [z,l,u]=hanmo[i-1],[q,v,w]=hanmo[i];
            this.rail(b,l,z,v,q);
            this.rail(b,u,z,w,q);
            strip(z,q,l,u,v,w,.041,lit[(i-1)%4],lit[i%4]);
            // Keep the angled rail exact. Short interior bands close the
            // pond to restored saves without blocking either winding walk.
            const count=Math.ceil(Math.max((z-q)*2.1,Math.abs(u-w)*3,Math.abs(l-v)*3));
            for(let j=0;j<count;j++){
                const t=(j+.5)/count,dz=(z-q)/count;
                const left=mix(l,v,t),right=mix(u,w,t),depth=mix(z,q,t);
                const k=j%3;
                this.block((left+right)/2,depth,right-left,dz+.001,1.046,Y);
                for(const s of both) {
                    const bank=s<0?left:right;
                    const reach=.43+this.rand()*.292+(s<0?.238:.375)*Math.sin(depth*1.66+s);
                    b.flat(bank-s*reach/2,Y+.048,depth,reach,dz+.002,0x355e4e);
                    b.flat(bank-s*(reach+.179),Y+.049,depth,.349,dz*.93,0x426952);
                    const a=bank-s*(1.073+this.rand()*.353);
                    if(k)b.flat(a,Y+.057,depth,.253+this.rand()*.301,dz*.33,k===1?0x88a975:0x436e55);
                    r.flat(mix(left+1.014,right-1.014,this.rand()),Y+.073,depth,.284+this.rand()*.751,
                        .019+this.rand()*.036,j%3?0x83ac91:0x447461);
                }
                if(i<7 && j%4===2){
                    const a=left+1.492+.386*this.rand();
                    b.disc(a,Y+.066,depth,.26,.182,0x88a94c,9);
                    b.disc(a-.288,Y+.068,depth-.241,.216,.177,0x679345,8);
                    if(i%2===0)b.oval(a+.127,Y+.161,depth,.096,.105,.091,0xefd4b7,6);
                }
            }
            // Straight route beside the dormitory and narrower curved route
            // under the trees on the other side.
            strip(z,q,-55.64,l,-55.64,v,.02,0xd4c8b1);
            strip(z,q,u,u+3.253,w,w+3.253,.028,0xdfcfb4);
            for(const x of [.383,2.917])strip(z,q,u+x,u+x+.087,w+x,w+x+.087,.035,0xb89c7e);
            strip(z,q,l-.413,l-.305,v-.413,v-.305,.033,0xb0967e);
        }
        // Trees in the strip between the lake and the third apartment.
        for(let i=0;i<6;i++){
            const z=-129.401-i*5.552,x=i?-49.868:-50.238;
            if(i===1 || i===4)this.willow(b,x,z);
            else this.tree(b,x,z,2.072+.558*this.rand(),i%2?0x416f43:0x4b814d,Y,1.463);
            this.hedge(b,x,z,1.219,3.034,.38);
            if(i%2===0)this.lamp(b,x+.569,z-1.98);
        }
        b.flat(-54.779,Y+.03,-144.963,.126,32.603,0xb69e84);
        // A tree belt on the teaching-building side, with a real break at
        // the foot of the side stair. Its ends follow the garden shore.
        const edge=-28.62;
        const rows=(front:number,back:number)=>{
            const at=(z:number)=>{
                const k=hanmo.findIndex(row=>row[0]<=z);
                const [p,,u]=hanmo[k-1],[q,,v]=hanmo[k];
                return mix(u,v,(z-p)/(q-p))+3.253;
            };
            return [front,...hanmo.map(p=>p[0]).filter(z=>z<front && z>back),back].map(z=>[z,at(z)]);
        };
        for(const path of [rows(-126.131,-146.132),rows(-149.641,-158.729)]){
            for(const [z,x] of [path[0],path[path.length-1]]) {
                this.beam(b,x,Y+.27,z,edge,Y+.27,z,.193,.275,0xc2b9a1);
                this.barrier(x,z,edge,z,.19,Y+.48);
            }
            for(let j=1;j<path.length;j++){
                const [z,u]=path[j-1],[q,v]=path[j];
                strip(z,q,u,edge,v,edge,.234,0x749545,0x799d49);
                for(const [p,a] of [[u,v],[edge,edge]]){
                    this.beam(b,p,Y+.271,z,a,Y+.271,q,.184,.269,0xbbae95);
                    this.beam(b,p,Y+.289,z,a,Y+.289,q,.201,.047,0xe4d9bf);
                    this.barrier(p,z,a,q,.191,Y+.5);
                }
                const n=Math.ceil(Math.max(z-q,Math.abs(v-u)*2));
                for(let k=0;k<n;k++){
                    const t=(k+.5)/n,l=mix(u,v,t),p=mix(z,q,t);
                    this.block((l+edge)/2,p,edge-l,(z-q)/n,.441,Y);
                    const a=l+.546;
                    b.oval(a,Y+.439,p,.594,.294,.641,k%3?0x598139:0x71953c,7,k);
                    if(k%4===0)for(let m=0;m<3;m++)
                        b.oval(a-.197+.17*m,Y+.715,p+.21*m,.102,.123,.112,m?0xf7eac5:0xe6b3a1,5,m);
                    b.oval(edge-.672,Y+.427,p,.67,.268,.802,k%2?0x789d3d:0x6d913d,7,j);
                }
            }
        }
        // Leave views through the foliage to the classroom and hill.
        for(const [x,z,size] of [[-32.858,-128,2.73],[-30.086,-132.33,2.498],
            [-32.133,-137.196,2.796],[-30.353,-141.586,2.46],[-34.538,-144.225,2.35],
            [-30.449,-151.43,1.948],[-36.572,-156.598,1.591]]){
            this.tree(b,x,z,size,z<-142?0x436f43:0x477d52,Y,1.188);
            for(let j=0;j<7;j++){
                const p=tau*j/7;
                b.oval(x+.876*Math.sin(p),Y+.446+.143*this.rand(),z+.94*Math.cos(p),
                    .71,.374,.743,j%3?0x679737:0x839d40,6,p);
            }
        }
        this.willow(b,-38.49,-152.764);
        for(const [x,z] of [[-28.315,-128.14],[-28.315,-143.17],[-38.937,-157.037],[-35.416,-143.731]])
            this.lamp(b,x,z);
        b.flat(-26.382,Y+.02,-141.658,4.53,39.627,0xd7c7ae);
        for(const x of [-28.032,-25.27])b.flat(x,Y+.024,-141.62,.132,39.631,0xa9957f);
        b.flat(-32.832,Y+.033,-147.89,13.02,3.31,0xd7c7ae);
        for(let i=0;i<6;i++)b.flat(-37.931+i*1.772,Y+.036,-147.89,1.739,3.12,0xe4d6c2);
        for(const s of both)b.flat(-32.157,Y+.04,-147.885+1.396*s,12.478,.087,0xad9379);
        this.guide(b,-46.35,-123.841,Y,'翰墨池   图书馆 →');
    }

    // C03 and C04 show red-leaved trees close to the teaching wall,
    // spring blossom lower down, and the taller willow over the bank.
    private springGrove(b:Batch) {
        const burgundy=[0x65353e,0x7f4244,0x924b52,0x7d454d];
        const blossom=[0xba5966,0xd27d87,0xe49c9e,0xf2b8b0];
        for(const [x,z,r,red] of [[-29.921,-128.41,1.19,1],[-32.221,-133.286,1.18,0],
            [-29.656,-136.35,1.26,1],[-32.97,-140.951,1.341,0],[-30.077,-144.635,1.017,0],
            [-31.771,-150.396,1.186,1],[-29.708,-154.62,1.28,0],
            [-36.518,-151.472,1.319,0],[-31.673,-157.19,1.429,1],[-38.307,-156.224,1.03,0]]){
            const tone=red?burgundy:blossom,h=Y+r*1.78;
            b.lathe(x,Y,z,[[.193,.139,.133],[.94,.105,.106],[1.04,.089,.081]],0xddd4be,6);
            b.lathe(x,Y,z,[[.96,.102,.095],[r*1.83,.055,.049]],0x604130,6);
            for(let i=0;i<6;i++){
                const a=i*2.406+z,k=r*(i<4?.682:.376);
                const u=x+k*Math.sin(a),v=z+k*Math.cos(a),y=h+r*(.08+i*.16);
                this.beam(b,x,h-.682+i*.095,z,u,y,v,.074,.081,0x674637);
                b.oval(u,y,v,.419*r,.359*r,.461*r,tone[i%3],6,a);
                for(let j=0;j<3;j++){
                    const c=a+1.95*j;
                    const p=u+.36*r*Math.sin(c),q=v+.33*r*Math.cos(c);
                    b.oval(p,y+.119*r*j,q,.227*r,.257*r,.194*r,tone[1+(i+2*j)%3],5,c);
                    if(!red)b.oval(p+.108*Math.sin(a),y+.119*r*j+.216*r,q+.113*Math.cos(a),
                        .079,.068,.069,0xffe1cf,5,a);
                }
            }
            this.block(x,z,.291,.277,3.37,Y);
            this.shade.disc(x-.38,Y+.246,z-.21,r*.75,r*.689,0x4f4144,9);
        }
        // C03, lower centre. Four dark panels are inset in a low stone
        // wall. Only the column layout is legible at this distance.
        const x=-33.624,z=-153.21;
        b.box(x,Y+1.204,z,3.673,1.997,.324,0x888878);
        b.box(x,Y+2.198,z,3.701,.048,.344,0xb2ab94);
        b.box(x,Y+.308,z,3.782,.161,.418,0x787866);
        for(const [dx,h,w,d,count] of [[.427,1.666,1.571,.418,18],
            [.76,1.027,.864,.784,10],[-.011,1.027,.548,.784,4],[-.783,1.247,.76,1.243,9]]){
            b.box(x+dx,Y+h,z-.169,w+.042,d+.036,.046,0x4c5248);
            b.box(x+dx,Y+h,z-.193,w,d,.037,0x263941);
            for(let i=0;i<count;i++){
                const u=x+dx+(i+.5-count/2)*(w-.067)/count;
                const top=Y+h+d*.5-.039;
                for(let k=0;k<4;k++){
                    const right=u+(count===4?.037:.017),v=top-(d-.065)*k/4;
                    const a=z-.216,t=v-(d-.073)*(.191+.024*((i+k)%3));
                    if(k===3 && i%3===2)continue;
                    b.quad([right,t,a],[2*u-right,t,a],[2*u-right,v,a],[right,v,a],
                        count===4?0xb1b4aa:k%2?0x889798:0x697e80);
                }
            }
        }
        for(const dx of [-3.11,-2.269,2.343]){
            b.box(x+dx,Y+1.006,z+.04,.314,1.596,.223,0xb3b29f);
            for(let j=0;j<6;j++)b.box(x+dx,Y+1.609-j*.174,z-.074,.098,.089,.012,0x666f60);
        }
        this.block(x,z,3.783,.423,2.225,Y);
        for(let j=0;j<14;j++){
            const t=tau*j/14,u=x+.428+Math.sin(t)*.795,v=z-2.61+.52*Math.cos(t);
            const h=.96+.483*Math.cos(t*5);
            this.beam(b,x+.438,Y+.219,z-2.73,u,Y+h,v,.038,.034,0x815046);
            for(let i=1;i<5;i++){
                const f=i*.2;
                b.oval(x+.438+Math.sin(t)*.795*f,Y+.219+h*f,z-2.73+.62*f*Math.cos(t),
                    .099,.159,.081,blossom[(i+j)%4],5,t);
            }
        }
    }

    private lake(bubbles:Batch) {
        const b=this.batch('文渊湖 · 两岸和湖中路');
        const {x,z,slope,width}=lakeRoad;
        const line=(u:number)=>z+(u-x)*slope;
        const norm=Math.hypot(1,slope),side=width*.5*norm;
        this.water(b,bubbles,x,-66,-82,18);
        this.water(b,bubbles,-48,-82,-115,13,Y,z=>librarySection(z,2));
        // Keep solid water outside the diagonal path. Shore gaps extend to
        // the angled handrails. No water collider projects onto the paving.
        for(let i=0;i<18;i++) {
            const u=-49+i;
            const near=line(u+1)+side,far=line(u)-side;
            this.block(u+.5,(near-66)/2,1,-66-near,1.04);
            this.block(u+.5,(far-82)/2,1,82+far,1.04);
        }
        for(const a of [-49,-31]){
            this.rail(b,a,-66,a,line(a)+side);
            this.rail(b,a,line(a)-side,a,-82);
        }
        this.rail(b,-54.5,-82,-49,-82);
        this.rail(b,-41.5,-82,-31,-82);
        this.rail(b,-54.5,-82,-54.5,-115);
        // The east quay and its timber-coloured paving bend with the reading
        // rooms. The clipped water, rail and walking surface share an edge.
        for(let i=1;i<libraryShore.length;i++){
            const [q,a]=libraryShore[i-1],[p,u]=libraryShore[i];
            this.rail(b,a,q,u,p);
            const strip=(l:number,r:number,h:number,c:number)=>b.quad(
                [a+l,Y+h,q],[a+r,Y+h,q],[u+r,Y+h,p],[u+l,Y+h,p],c);
            strip(0,3.015,.021,0xd8c6a8);
            for(const d of [.28,2.54])strip(d,d+.113,.025,0xb8a48c);
            // The slim angled rail resolves the final centimetres.
            const n=Math.max(1,Math.ceil(Math.abs(a-u)/.24));
            for(let j=0;j<n;j++){
                const x=a+(u-a)*(j+1)/n;
                this.block((x-54.5)/2,q+(p-q)*(j+.5)/n,x+54.5,(q-p)/n,1.07);
            }
        }
        this.lakesidePlanting(b);

        // The diagonal causeway reaches the open ground on the food-hall
        // side. Timber-coloured pavers distinguish it from the bridge deck.
        this.beam(b,-52,Y+.061,line(-52),-28,Y+.061,line(-28),width,.21,0x95694a);
        for(let i=0;i<48;i++) {
            const a=-52+i*.5,q=a+.48;
            this.beam(b,a,Y+.068,line(a),q,Y+.068,line(q),width-.21,0,i%4?0xc49368:0xbb855d);
        }
        for(const s of both) {
            const l=line(-49)+s*side,r=line(-31)+s*side;
            this.barrier(-49,l,-31,r,.209,Y+1.19);
            for(let i=0;i<=10;i++) {
                const a=-49+i*1.8,q=l+i*1.8*slope;
                b.box(a,Y+.607,q,.157,1.182,.162,0x79503a);
                b.box(a,Y+1.223,q,.196,.084,.208,0xd6b582);
                b.box(a,Y+.229,q,.22,.42,.234,0x9f866a);
            }
            for(const h of [.382,.736,1.149])
                this.beam(b,-49,Y+h,l,-31,Y+h,r,.112,.097,h>1?0xa4714b:0x80543b);
            this.beam(b,-49,Y+.134,l,-31,Y+.134,r,.236,.138,0xa28a70);
        }
        this.guide(b,-29.8,-72.02,Y,'← 湖中路   食堂');
        this.guide(b,-50.97,-73.67,Y,'湖中路 →',-90);

        // Dry crossings at the library and in front of the waterfall.
        for(const [a,q,w,d] of [[-52.4,-72.2,5.98,19.6],[-57.06,-100.6,4.8,37.2]]){
            b.flat(a,Y+.018,q,w,d,0xd8c6a8);
            for(const s of both)b.flat(a+s*(w/2-.25),Y+.023,q,.118,d,0xb8a48c);
        }
        b.flat(-42,Y+.033,-119.46,32,7.36,0xcac2af);
        for(let i=0;i<18;i++)b.flat(-57.05+i*1.757,Y+.037,-120.88,1.733,4.1,0xe5d8c2);
        for(const [a,q] of [[-50.46,-67.8],[-29.09,-77.61],[-56.56,-74.652],
            [-55.03,-94.293],[-55.43,-104.7],[-55.31,-112.29]])
            this.willow(b,a,q);
        for(const q of [-100.98,-110])this.lamp(b,-54.942,q);
        for(const q of [-85.16,-90.62,-97.642]){
            const x=-54.988;
            for(const t of [-1,1])b.box(x,Y+.18,q+t*.717,.458,.36,.211,0x898074);
            b.box(x,Y+.42,q,.581,.146,2.217,0xc5b6a0);
            this.block(x,q,.59,2.22,.5);
        }
        this.hanmoWalk(b,bubbles);
        b.flush();
    }

    private libraryDoor() {
        // E09 shows the low brick screen and a white beam ceiling. The
        // exact bay on the rear of the H12 wing remains an estimate.
        const b=this.batch('图书馆 · 湖边门廊'),x=-32.88;
        b.box(x,Y+2.118,-118.18,11.87,4.236,.335,0xe0d8c8);
        this.block(x,-118.18,11.87,.335,4.3);
        // The return wing in A01 and the plan runs towards the curved
        // arcade. Continue the glazed upper band across the open porch;
        // leave the side passage and the transverse lake lane unobstructed.
        const left=libraryEnd,right=-20.47,len=right-left,mid=(left+right)/2;
        b.box(mid,Y+4.04,-119.88,len,.281,3.98,0xe6decf);
        b.box(mid,Y+6.282,-119.901,len,4.21,3.941,0xb6684d);
        b.box(mid,Y+8.427,-119.911,len+.366,.235,4.217,0xcac3b3);
        b.box(mid,Y+8.66,-121.763,len+.069,.397,.231,0x944e3c);
        b.box(mid,Y+6.312,-121.914,len-.448,2.593,.154,0x2c4249);
        b.box(mid,Y+4.836,-121.984,len-.193,.162,.341,0xd5cbb7);
        const panes=Math.round((len-.632)/.716);
        for(let j=0;j<panes;j++){
            const u=left+.316+(len-.632)*(j+.5)/panes,warm=j%7===1 || j%7===2;
            b.box(u,Y+6.306,-122.008,.672,2.421,.069,warm?0xc0a775:0x506b74);
            b.box(u,Y+7.126,-122.057,.671,.642,.036,warm?0xd6c196:0x799298);
            b.box(u,Y+6.769,-122.074,.708,.063,.059,0xdbd7c9);
            if(warm)b.box(u+.09,Y+6.306,-122.088,.06,2.358,.022,0xab8e63);
        }
        for(const side of both){
            const u=mid+side*len/2;
            b.box(u,Y+6.312,-119.95,.105,2.591,3.665,0x334950);
            for(let j=0;j<5;j++)b.box(u+side*.068,Y+6.312,-118.553-j*.682,.044,2.47,.631,
                j<2?0x576d76:0xbda16f);
            b.box(u+side*.086,Y+6.771,-119.949,.083,.073,3.64,cream);
            b.box(u+side*.09,Y+4.879,-119.939,.153,.154,3.74,cream);
        }
        for(const u of [left+.242,-41.584,-38.601,-34.818,-30.942,-27.159,-23.916,-20.719]){
            b.box(u,Y+6.23,-121.981,.264,4.31,.258,0xe0d5be);
            // One wide opening leads straight from the west bank to the door.
            if(u<-27 && u>left+.4)continue;
            b.box(u,Y+1.957,-121.58,.3,3.903,.334,0xe4d9c7);
            b.box(u,Y+3.832,-119.9,.323,.324,3.871,0xddd4c3);
            this.block(u,-121.58,.31,.34,4.05);
        }
        this.map.wall(mid,-119.9,len+.234,4.238,Y+8.85,Y+3.66);
        this.shade.flat(mid,Y+.059,-120.01,len+.24,3.799,0x453845);
        // One more shaded bay beyond the brick screen, facing the transverse lane.
        b.box(-41.667,Y+1.907,-118.082,4.157,2.197,.108,0x354853);
        for(let i=0;i<6;i++){
            const u=-43.363+i*.677;
            b.box(u,Y+1.652,-118.156,.615,1.584,.082,i<2?0xb1a074:0x345462);
            b.box(u,Y+2.729,-118.136,.617,.473,.064,i<2?0xd5bb8a:0x6d8f92);
        }
        b.box(-41.668,Y+.774,-118.146,4.307,.115,.298,0xd4c5ab);
        b.box(x,Y+1.277,-118.431,3.21,2.554,.19,0x654539);
        // In E09 the dark sign sits just above a carved timber lintel.
        // Keep the mouldings and door pulls within the existing threshold.
        b.box(x,Y+2.598,-118.55,3.42,.235,.256,0x704437);
        b.box(x,Y+2.726,-118.548,3.647,.059,.384,0x603d33);
        b.box(x,Y+2.689,-118.566,3.554,.047,.314,0x9d7154);
        b.box(x,Y+2.468,-118.54,3.371,.052,.301,0x56352e);
        for(let j=-6;j<=6;j++) {
            const u=x+.241*j,v=Y+2.584;
            b.oval(u,v,-118.68,.042,.056,.016,0x482820,6);
            if(j%2===0)b.oval(u,v+.011,-118.696,.019,.023,.007,0xb89964,5);
        }
        for(const u of [-40.16,x-3.848,x,x+3.848]){
            b.lathe(u,Y+3.784,-119.913,[[0,0,0],[.018,.185,.185],[.12,.18,.18]],0x968c76,12);
            b.oval(u,Y+3.783,-119.913,.152,.033,.152,0xf8e9c5,12);
        }
        b.box(x,Y+3.076,-118.416,3.412,.682,.164,0x312721);
        b.box(x,Y+3.417,-118.406,3.432,.048,.209,0x714c36);
        this.color.sign(this.labels,'图书馆',x,Y+3.085,-118.517,2.48,.512,'#ffdf8e',{script:true,back:true});
        for(const s of both){
            for(let i=0;i<2;i++){
                const a=x+s*(.39+i*.768);
                b.box(a,Y+1.5,-118.543,.674,1.7,.05,0x263f43);
                b.box(a,Y+2.121,-118.572,.657,.368,.03,0x708a8c);
                if(!i)b.box(x+s*.152,Y+1.21,-118.61,.058,.412,.072,cream);
            }
            b.box(x+s*1.629,Y+1.233,-118.531,.149,2.466,.208,0x59362e);
            b.box(x+s*1.616,Y+1.231,-118.641,.061,2.41,.038,0x906452);
            b.box(x+s*1.627,Y+.167,-118.551,.206,.334,.25,0x51332e);
            const a=x+s*3.92,q=-121.58;
            b.box(a,Y+1.726,-118.397,3.38,1.76,.103,0x9e8051);
            b.box(a,Y+1.73,-118.46,3.222,1.628,.041,0xdecc9c);
            for(let j=0;j<4;j++) {
                const m=a-.112+(j-1.365)*.77;
                b.box(m,Y+1.73,-118.495,.66,1.279,.032,0xfff6df);
                for(let k=0;k<6;k++)b.box(m,Y+2.186-k*.146,-118.521,.51,.043,.021,k?0xb2aaa0:0xb04d37);
            }
            b.box(a,Y+.51,q,4.01,1.02,.228,0xb66f55);
            b.box(a,Y+1.053,q,4.06,.102,.303,cream);
            this.block(a,q,4.01,.242,1.1);
            for(let j=0;j<9;j++){
                const h=Y+j*.113;
                if(j)b.box(a,h,q-.117,4.01,.011,.02,0xd99b79);
                // Stagger the brick joints on the visible face of the low wall.
                for(let k=-6;k<=6;k++) {
                    const u=a+(k+(j%2)*.5)*.284,v=q-.121;
                    b.quad([u+.006,h,v],[u-.006,h,v],[u-.006,h+.113,v],[u+.006,h+.113,v],0xa86448);
                }
            }
            for(const off of [1.938,5.721]){
                const u=x+s*off;
                b.box(u,Y+1.925,q,.296,3.85,.341,0xe8e2d4);
                b.box(u,Y+3.884,-119.9,.323,.36,3.8,0xeee9dd);
                this.block(u,q,.318,.356,4.1);
            }
        }
        this.block(x,-118.454,3.44,.365,2.65);
        b.flush();
    }

    private highRail(b:Batch,x:number,z:number,a:number,q:number,y:number,h=y) {
        const n=Math.ceil(Math.hypot(a-x,q-z)/1.59);
        this.barrier(x,z,a,q,.235,Math.max(y,h)+1.24);
        for(let i=0;i<=n;i++) {
            const t=i/n,u=x+t*(a-x),v=z+t*(q-z),k=y+t*(h-y);
            b.box(u,k+.574,v,.179,1.148,.179,0xe7e2d2);
            b.box(u,k+1.145,v,.228,.114,.228,0xe2dbcf);
            b.oval(u,k+1.28,v,.096,.127,.096,0xefe7d5,5);
            if(i===n)continue;
            for(const j of [.26,.5,.74]){
                const p=t+j/n;
                b.box(x+p*(a-x),y+.593+p*(h-y),z+p*(q-z),.081,.692,.081,0xd6d3c4);
            }
        }
        for(const k of [.262,.939])
            this.beam(b,x,y+k,z,a,h+k,q,.194,.14,0xdad6c9);
    }
    private stair(b:Batch) {
        const {half,start,top,wallEnd}=falls;
        // H14: the lower run curves towards the stone inscription. After
        // the landing the outer stringer rounds the bank to the pavilion.
        const at=(p:StoneSection,u:number,h:number):V=>[p.x+p.nx*u,Y+h,p.z+p.nz*u];
        for(let i=0;i<stoneSections.length-1;i++){
            const p=stoneSections[i],q=stoneSections[i+1];
            const lo=p.h,hi=q.h,landing=hi===lo;
            const left=at(p,-half,hi+.015),right=at(p,half,hi+.015);
            const farL=at(q,-half,hi+.015),farR=at(q,half,hi+.015);
            b.quad(left,right,farR,farL,landing?0xc9bfae:i%2?0xc5bbac:0xbdb5a6);
            if(!landing) {
                b.quad(at(p,-half,lo),at(p,half,lo),right,left,0x81786b,0xae9d8c);
                const tip=(a:V,k:number):V=>[a[0]+k*p.nz,a[1]+.006,a[2]-k*p.nx];
                b.quad(tip(left,0),tip(right,0),tip(right,.049),tip(left,.049),0xefe4d1);
            }
            for(const s of both){
                // Continuous carved side walls, including across the bend.
                const inner=s*(half-.109),outer=s*(half+.111),mid=s*half;
                const u=at(p,mid,lo),v=at(q,mid,hi);
                this.barrier(u[0],u[2],v[0],v[2],.244,Y+hi+1.05);
                const a=s<0?p:q,c=s<0?q:p;
                b.quad(at(a,inner,a.h-.01),at(c,inner,c.h-.01),at(c,inner,c.h+.78),at(a,inner,a.h+.78),
                    0xb2ae9e,0xe1d9ca);
                b.quad(at(c,outer,c.h-.04),at(a,outer,a.h-.04),at(a,outer,a.h+.78),at(c,outer,c.h+.78),
                    0xaba795,0xd4cdbe);
                b.quad(at(a,outer,a.h+.78),at(a,inner,a.h+.78),at(c,inner,c.h+.78),at(c,outer,c.h+.78),cream);
                this.beam(b,u[0],u[1]+.864,u[2],v[0],v[1]+.864,v[2],.295,.127,0xe1ddcf);
                this.beam(b,u[0],u[1]+.293,u[2],v[0],v[1]+.293,v[2],.269,.108,0xbbb6a6);
                if(i%4===0 || landing || i===falls.steps+1 || i===stoneSections.length-2){
                    b.box(u[0],u[1]+.481,u[2],.244,1.036,.242,cream);
                    b.box(u[0],u[1]+1.016,u[2],.29,.107,.294,0xe9e6d9);
                }
                const verge=s<0?wallEnd:-33.83;
                // Limit planting to the low shoulder on the pool side. The
                // exposed stone below the white coping carries the upper run.
                const foot=(k:StoneSection)=>s<0?Math.min(k.h*.49,.818):k.h;
                const edge=(k:StoneSection):V=>[verge,Y+.064,k.z];
                const toe=(k:StoneSection)=>at(k,outer,foot(k)+.062);
                const green=(k:StoneSection)=>tint(0x547e44,.958+.073*Math.cos(1.61*k.h));
                b.quad(edge(a),toe(a),toe(c),edge(c),green(a),green(c));
                if(s<0){
                    b.quad(toe(c),toe(a),at(a,outer,a.h+.009),at(c,outer,c.h+.009),0x777568,0x9a9587);
                    // Staggered joints wrap around the inside of the bend.
                    for(let row=1;row*.526<q.h;row++){
                        const level=row*.526;
                        if(level<foot(p) || level+.025>p.h)continue;
                        const line=(k:StoneSection,h:number)=>at(k,outer-.004,h);
                        b.quad(line(q,level),line(p,level),line(p,level+.019),line(q,level+.019),0x787568);
                        if((row+i)%2===0 && level-.517>foot(p)){
                            const seam=(h:number):V=>{
                                const u=line(p,h),v=line(q,h);
                                return [u[0]+(v[0]-u[0])*.043,u[1],u[2]+(v[2]-u[2])*.043];
                            };
                            b.quad(seam(level-.516),line(p,level-.516),line(p,level),seam(level),0x77736a);
                        }
                    }
                }
                const [x,y,z]=at(p,outer,foot(p));
                const width=Math.abs(verge-x),n=s<0?2:5;
                for(let j=0;j<n;j++){
                    // Project the planting onto the bank, with a setback
                    // for the crown on the inside of the curved first run.
                    const t=(j+.17+this.rand()*.56)/n;
                    const r=Math.min(.219+this.rand()*.299,width*.201);
                    if(r<.106)continue;
                    const inset=(1.81*r+.094)/width;
                    const u=inset+t*Math.max(0,1-2*inset);
                    b.oval(x+(verge-x)*u,Y+.127+(y-Y)*(1-u),z+(p.z-z)*u-.109,
                        r*1.53,r*.773,r*1.488,[0x446d3b,0x56803c,0x68904a,0x6c954c][(i+3*j)%4],6,j);
                }
            }
        }
        // The green embankment is solid all the way to both stone kerbs.
        // Segment it by exact section ends, not a rectangle across the turn.
        for(const s of both) {
            const outer=s<0?wallEnd:-33.83;
            this.barrier(outer,start,outer,top,.27,Y+2.17);
            this.barrier(outer,start,falls.x+s*half,start,.174,Y+.52);
            const p=stoneSections[stoneSections.length-1];
            const a:V=[outer,Y+.01,top],c=at(p,s*half,p.h);
            b.quad(a,[c[0],Y+.01,top],c,a,0x647448);
            b.quad(c,[c[0],Y+.01,top],a,c,0x647448);
        }
        // Inaccessible patches between curved stone sides and the verge
        // must reject both movement and attempts to restore old saves.
        for(let i=0;i<stoneSections.length-1;i++) {
            const p=stoneSections[i],q=stoneSections[i+1];
            for(const s of both) {
                const l=at(p,s*half,0),r=at(q,s*half,0);
                const edge=s<0?Math.min(l[0],r[0]):Math.max(l[0],r[0]),end=s<0?wallEnd:-33.83;
                this.block((edge+end)/2,(l[2]+r[2])/2,Math.abs(edge-end),l[2]-r[2],Math.max(p.h,q.h)+.4,Y);
            }
        }
    }
    private gallery(b:Batch) {
        const {x,half,left,top,rise,back}=falls,y=Y+2*rise,u=x+half;
        b.box((left+u)/2,Y+rise,(top+back)/2,u-left,2*rise,top-back,0xa9a499);
        // Stop the retaining wall at the stair stringer. Extending it
        // across the last tread would block the capsule just below the top.
        this.map.wall((left+x-half)/2,(top+back)/2,x-half-left,top-back,y);
        b.flat((left+u)/2,y+.018,(top+back)/2,u-left,top-back,0xc4b5a1);
        this.highRail(b,left,top,x-half,top,y);
        this.highRail(b,left,back,u,back,y);
        this.highRail(b,left,top,left,back,y);
        this.highRail(b,u,top,u,back,y);
        // H14: a row of dark red posts under a vine-covered pergola.
        for(const q of [top-.546,back+.477]){
            for(let i=0;i<=8;i++){
                const a=left+.84+2.983*i;
                b.box(a,y+1.48,q,.21,2.96,.207,0x904a37);
                b.box(a,y+.181,q,.353,.362,.366,0xb5a595);
                b.box(a,y+2.707,q,.59,.176,.31,0x68352d);
                this.map.wall(a,q,.23,.229,y+3.16);
            }
            b.box(left+12.8,y+2.914,q,25.51,.266,.259,0x603c31);
        }
        this.map.wall(left+12.8,(back+top)/2,25.63,4.8,y+3.66,y+2.757);
        for(let i=0;i<45;i++){
            const a=left+.21+i*.57;
            b.box(a,y+3.133,(back+top)/2,.19,.183,4.928,0x76513c);
            b.oval(a,y+3.31,top-.086+this.rand()*.614,.62,.323+this.rand()*.21,.564,i%3?0x466d35:0x567e3d,6);
            if(i%3===0)b.oval(a,y+2.868,top+.072,.231,.634,.242,0x4d7634,5);
        }
        const cx=x-3.31,cz=(back+top)/2;
        for(const s of both)for(const t of both) {
            const a=cx+s*1.612,q=cz+t*1.496;
            b.lathe(a,y,q,[[0,.216,.216],[.31,.216,.216],[.318,.154,.154],[3.418,.154,.154]],0x914333);
            b.box(a,y+3.148,q,.47,.269,.49,0x813e31);
            this.map.wall(a,q,.304,.304,y+3.6);
        }
        for(const s of both) {
            b.box(cx,y+3.35,cz+s*1.5,4.25,.335,.262,0x74372c);
            b.box(cx+s*1.6,y+3.35,cz,.273,.335,4.172,0x71372b);
        }
        // Faceted roof. Each corner sweeps up from the centre of the eave.
        const roof=(i:number,r:number,dy:number):V=>{
            const k=i%2===0?1:.71,angle=Math.PI/4+i*tau/8;
            return [cx+Math.sin(angle)*r*k,y+dy+(k===1?.544:0),cz+Math.cos(angle)*r*k];
        };
        for(let i=0;i<8;i++) {
            b.quad(roof(i,3.81,3.345),roof(i+1,3.81,3.345),roof(i+1,3.81,3.59),roof(i,3.81,3.59),0x203c36);
            b.quad(roof(i,3.81,3.59),roof(i+1,3.81,3.59),roof(i+1,1.813,4.041),roof(i,1.813,4.041),i%2?0x365b4b:0x446658);
            b.quad(roof(i,1.813,4.041),roof(i+1,1.813,4.041),[cx,y+5.488,cz],[cx,y+5.488,cz],0x305349);
            b.quad(roof(i+1,3.81,3.345),roof(i,3.81,3.345),[cx,y+3.477,cz],[cx,y+3.477,cz],0x4c3329);
        }
        b.lathe(cx,y,cz,[[5.147,.327,.327],[5.46,.19,.19],[5.857,.084,.084]],0x33554a);
        this.map.wall(cx,cz,5.357,5.356,y+5.7,y+3.31);
    }

    // The road is one strip through the bend. Share cross-sections between
    // paving and painted margins so there is no gap at the Yiqu corner.
    private rearRoad(b:Batch) {
        const z=falls.road;
        const path=[[-107,z,3.19],[-37.82,z,3.19],[-34.46,z,3.19],[-31.61,z-.461,2.94],
            [-29.87,-168.593,2.78],[-28.582,-169.763,2.691],[-26.006,-173.961,2.67],
            [-24.211,-175.84,2.67],[-22,-176.766,2.67],[-20,-177,2.67],[99,-177,2.67]];
        const cuts=path.map(([x,q,w],i)=>{
            const [l,a]=path[Math.max(0,i-1)],[r,c]=path[Math.min(path.length-1,i+1)];
            const len=Math.hypot(r-l,c-a);
            return (offset:number,h:number):V=>[x-(c-a)*w*offset/len,Y+h,q+(r-l)*w*offset/len];
        });
        for(let i=1;i<cuts.length;i++){
            const a=cuts[i-1],c=cuts[i];
            const strip=(lo:number,hi:number,h:number,col:number)=>b.quad(a(hi,h),c(hi,h),c(lo,h),a(lo,h),col);
            strip(-1,1,.021,0xaaa397);
            for(const s of both)for(const [k,r] of [[.804,.011],[.893,.024]])
                strip(s*k-r,s*k+r,.033,0xe4dcca);
        }
    }

    // Behind the high link C07 shows a wooded bank with narrow, exposed
    // earth ledges. All the distant planting stays beyond the campus rail.
    private ridge(b:Batch) {
        const profile=[[-182,-.58],[-185,2.11],[-190,5.878],[-193,6.157],
            [-194,7.203],[-199,8.943],[-201,9.342],[-202,10.254],[-209,14.338],[-219,13]];
        const foot=(x:number,i:number):V=>{
            const [z,h]=profile[i];
            const m=.87+.13*Math.cos(x*.18);
            return [x,Y+h*m+.32*Math.sin(.37*x+i*.27),z-.81*Math.sin(x*.24+i*.51)];
        };
        for(let i=0;i<profile.length-1;i++){
            const bare=i===3 || i===6;
            for(let j=0;j<22;j++){
                const x=-38.44+j*3.85,q=x+3.85;
                const color=bare?0xa47b51:i>4?0x43723f:0x628e42;
                b.quad(foot(x,i),foot(q,i),foot(q,i+1),foot(x,i+1),tint(color,.94+.1*this.rand()),tint(color,1.072));
            }
        }
        for(let j=0;j<30;j++){
            const x=-34+j*2.55+this.rand(),[u,y,z]=foot(x,8-(j%3===0?1:0));
            const h=4.55+this.rand()*6.667,r=1.694+this.rand()*1.439;
            b.lathe(u,y-1.699,z,[[0,.324,.324],[h,.139,.133]],0x644638,6);
            if(j%3===0){
                for(let k=0;k<4;k++){
                    const w=r*(1-k*.167),top=y+h*(.197+k*.213);
                    b.lathe(u,top,z,[[-.19,0,0],[0,w,w],[2.034,.51*w,.51*w],[h*.393,.017,.016]],
                        tint(0x295b41,.88+k*.099),7,k+.121*j);
                }
            }else{
                for(let k=0;k<3;k++)b.oval(u+Math.sin(j+k*2)*1.04,y+.432*h+k*.222*h,z+.609*Math.cos(k*j),
                    r,.389*h,r*.922,tint(j%2?0x346a45:0x365c37,.92+.109*k),7,k+j);
            }
        }
        for(const i of [1,2,5,7]){
            for(let j=0;j<31;j++){
                if(i===2 && j%5===0)continue;
                const [x,y,z]=foot(-37.47+j*2.584+this.rand(),i),r=.711+this.rand()*1.383;
                b.oval(x,y+.041,z,r*1.176,r*(i===7?1.507:.78),r,
                    tint(i%2===0?0x658942:0x418144,.78+this.rand()*.358),6,i+j);
            }
        }
    }

    private waterfall(r:Batch,glints:Batch) {
        const b=this.batch('龙洞湾 · 楼后横路和石阶长廊');
        const {left,top,rise,wallEnd,poolEdge}=falls;
        // The cross street passes behind apartment 3. It carries on past
        // the bend to the lane behind Yiqu, clear of the steps and pool.
        this.rearRoad(b);
        const centre=(left+wallEnd)/2,width=wallEnd-left,front=falls.start;
        b.flat(centre,Y+.017,(front+poolEdge)/2,width,front-poolEdge,0xb9b09f);
        for(let i=0;i<12;i++)for(let j=0;j<7;j++)
            b.flat(left+(i+.5)*width/12,Y+.024,front-(j+.5)*(front-poolEdge)/7,
                width/12-.033,(front-poolEdge)/7-.031,(i+j)%2?0xd8cfc0:0xd4cabb);
        for(const [a,q] of [[-66.491,-171.407],[-53.47,-171.515],[-32.04,-161.095]])
            this.lamp(b,a,q);
        for(let i=0;i<4;i++)this.tree(b,left+1.041,-173.65-i*3.22,2.48,i?0x5a8241:0x477848);
        this.hedge(b,-47.662,-183.973,4.653,1.773,.486);
        this.hedge(b,-65.79,-184.087,4.183,1.391,.48);
        for(let j=0;j<14;j++){
            const x=-49.441+(j%7)*.568,z=-184.339+Math.floor(j/7)*.573;
            b.oval(x,Y+.693,z,.281,.167,.226,j%3?0xb4bd52:0xe6c261,6);
        }
        for(let i=0;i<6;i++){
            const a=-64.867+2.957*i;
            b.flat(a,Y+.031,-171.388,2.829,.079,0x9b9488);
        }
        // Masonry, a narrow pool and the red inscription to the right of
        // the wet face. Keep the view from the street open below the vines.
        const spillX=-58.803,span=17.74;
        b.box(centre,Y+rise,top-.103,width,rise*2,.328,0x766f65);
        for(let j=0;j<12;j++)for(let i=0;i<23;i++) {
            const a=left+.539+i*1.064+(j%2?.349:0),wet=Math.abs(a-spillX)<span*.5;
            b.box(a,Y+.255+j*.525,top+.058,1.052,.51,.19,
                tint(wet && j<10?0x6d6c63:0xa39e91,.867+this.rand()*.214));
        }
        this.map.wall(centre,top+.042,width,.292,Y+2*rise);
        b.box(spillX,Y+5.69,top+.268,span+.38,.381,.611,0x78786e);
        b.box(spillX,Y+5.484,top+.558,span,.1,.14,0x434c47);
        b.box(-48.15,Y+3.944,top+.164,1.19,3.415,.107,0xa49a88);
        this.color.sign(this.labels,'龙洞湾',-48.15,Y+3.958,top+.251,.878,2.84,'#b13428',{vertical:true,script:true});
        const w=width-.42;
        this.water(b,r,centre,poolEdge,top,w);
        this.block(centre,(top+poolEdge)/2,w,poolEdge-top,1.15,Y);
        for(const s of both) {
            const a=centre+s*w/2;
            this.highRail(b,a,poolEdge,a,top,Y);
        }
        this.highRail(b,centre-w/2,poolEdge,centre+w/2,poolEdge,Y);
        for(let i=0;i<139;i++) {
            const a=spillX+span*((i+.5)/139-.5),w=.012+this.rand()*.052;
            const h=Y+5.432,d=top+.626,base=Y+.172,z=top+1.11+this.rand()*.151;
            const pale=i%6===0?0xafc6bd:i%3===0?0x94ada7:0x738882;
            b.quad([a-w,base,z],[a+w,base,z],[a+w*.59,h,d],[a-w*.59,h,d],tint(pale,1.19),tint(pale,.915));
            const phase=this.rand()*.83;
            if(i%3===1)for(let j=1;j<=6;j++){
                const v=.85*j+phase-.461,k=top+1.459-v*.124;
                const t=.085+(i%4)*.031;
                glints.quad([a-.012,base+v,k],[a+.012,base+v,k],[a+.01,base+v+t,k-.124*t],
                    [a-.01,base+v+t,k-.124*t],0xd5e6d9,0xa4b8b4);
            }
            if(i%2===0) {
                b.oval(a,Y+.153,z,.42,.136+.16*this.rand(),.328,0xc6ddcd,6);
                r.oval(a,Y+.124,z+.455,.242,.163,.174,0xe0efe2,5);
            }
        }
        glints.flush();
        this.stair(b);
        this.gallery(b);
        // From the classroom end the road now opens to the green slope
        // before the stair, rather than meeting a stone balustrade.
        for(let i=0;i<21;i++){
            const x=-90+i*3.16,q=-200-this.rand()*4.3;
            b.oval(x,Y+2.24,q,8.563,10+this.rand()*6.18,6.54,i%2?0x53773e:0x436b3a,8,i);
            for(let k=0;k<2;k++)b.oval(x-1+k*2,Y+8+this.rand()*5.9,-198.98,2.77,3.33,2.9,
                k?0x6b9249:0x597f47,7,i);
        }
        this.hedge(b,left-.59,-176.043,1.41,10.074,1.13);
        for(let i=0;i<6;i++){
            this.tree(b,-32.726+1.321*i,-178.84-.13*i,2.042+i*.099,0x447940,Y);
            this.tree(b,left-1.094-3.055*i,-178.09,2.015+.109*i,0x467246,Y);
        }
        // Join the two sloping banks to the gallery with low planting.
        // There is no vertical hedge across the view from the lower steps.
        for(const [x,w] of [[left-.486,.907],[-36.32,5.215]])
            this.block(x,-187.397,w,13.312,6.241,Y);
        for(let i=0;i<10;i++){
            const x=-38.404+.568*i,h=5.937-.612*i;
            b.oval(x,Y+h*.472,-192.73,.991,h*.614+1.137,2.694,0x436a40,7,i);
            b.oval(left-1.73,Y+1.53,-181.542-1.322*i,1.69,1.417+.47*i,2.93,
                i%2?0x548449:0x416837,7,i);
        }
        this.ridge(b);
        b.flush();
    }
}
