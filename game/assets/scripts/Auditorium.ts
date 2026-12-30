import { Node } from 'cc';
import { hall } from './Guide';
import { Batch, Palette, V, group, tau, tint } from './Geometry';
import { WalkMap, hallPorch, wingPorch, eastCourt, courtRise, plazaY } from './WalkPhysics';

const Y=plazaY+eastCourt.rise, cream=0xf1e9d7, sill=0xbdbbb1, brick=0xc57859, trim=0x764332;
const line=0xf2f1dc, steel=0x435f63, ink=0x283e44, shadow=0x403940;
const both=[-1,1], bayWidth=3.43;

// The west front of the hall closes the long view from the office. The
// street between it and the gym turns the corner to the old side entrance.
export class Auditorium {
    constructor(private root:Node,private paint:Palette,private map:WalkMap,private labels:Node,private shade:Batch) {}

    build() {
        const b=new Batch(group(this.root,'报告厅 · 排球场正面与白柱廊'),this.paint.solid);
        this.grade(b);
        this.entrance(b);
        this.envelope(b);
        this.wing(b);
        b.flush();
        const ground=new Batch(group(this.root,'楼间球场 · 球网与树带'),this.paint.solid);
        this.courts(ground);
        this.margins(ground);
        ground.flush();
    }

    // Three sloping aprons take the raised slab back to the existing lanes
    // without lifting the office, Wuzhen or the level door facing the gym.
    private grade(b:Batch) {
        const {foot,top,north,south,east,end,back,front,rise,steps}=eastCourt;
        const low=plazaY,finish=0xd9d2c4;
        b.box((top+east)/2,low+rise/2,(north+south)/2,east-top,rise,south-north,0xc5bdaf);
        b.quad([foot,low,front],[end,low,front],[east,Y,south],[top,Y,south],finish);
        b.quad([top,Y,north],[east,Y,north],[end,low,back],[foot,low,back],finish);
        b.quad([east,Y,south],[end,low,front],[end,low,back],[east,Y,north],finish);
        // A narrow sloping stone edge closes the notches on the north turn.
        b.quad([foot,low,north],[top,Y,north],[top,Y,north],[foot,low,back],finish);
        const depth=wingPorch.deck-north,mid=north+depth/2,step=(top-foot)/steps;
        for(let i=0;i<steps;i++) {
            const a=foot+(i+.5)*step,h=rise*(i+1)/steps;
            const width=top-a;
            b.box(a+width/2,low+h-rise/(2*steps),mid,width,rise/steps,depth,0x537462);
            b.box(a+width/2,low+h-.009,mid,width+.01,.033,depth,0x80937f);
            b.box(a+.024,low+h+.009,mid,.056,.009,depth,0xc4c4a8);
            for(const z of [north+.067,wingPorch.deck-.067])
                b.box(a+width/2,low+h+.019,z,width,.053,.134,0xafa88f);
        }
        // The centre of the first tread is half a run in from the toe.
        b.flat(foot+step/4,low+.016,mid,step/2,depth,0x548472);
        b.quad([foot,low+.015,north+.035],[top,Y+.015,north+.035],
            [top,Y+.015,north-.052],[foot,low+.015,north-.052],0xbfb5a0);
    }

    // The main stair wraps around the two ends of the hall landing.
    private steps(b:Batch) {
        const p=hallPorch,tread=p.run/p.steps,rise=p.rise/p.steps;
        for(let i=0;i<p.steps;i++) {
            const run=tread*(i+.5),y=Y+(i+1)*rise,a=p.foot+run;
            const w=p.wall-a,d=2*(p.half-run);
            b.box(a+w/2,y-rise/2,p.centre,w,rise,d,0xb2aaa0);
            b.box(a+w/2,y-.009,p.centre,w+.024,.034,d+.022,0xccc8bb);
            b.box(a+.042,y+.011,p.centre,.076,.01,d,0xebe5d9);
            for(const s of both)b.box(a+w/2,y+.01,p.centre+s*(d/2-.043),w-.14,.01,.075,0xe5dece);
        }
        const n=Math.round((p.half-p.run)/1.14),w=p.wall-p.foot-p.run;
        for(let i=-n+1;i<n;i++)
            b.box(p.wall-w/2,Y+p.rise+.011,p.centre+i*(p.half-p.run)/n,w,.005,.017,0x998f86);
    }

    // Each opening and the adjacent end climb from the same playing level.
    // The deck between them stays flat over the cut between the two courts.
    private wingSteps(b:Batch) {
        const p=wingPorch,high=Y+p.rise,d=p.wall-p.deck,q=(p.wall+p.deck)/2;
        const left=p.centre-p.half+p.entries[0].run,right=p.centre+p.half-p.entries[1].run;
        b.box((left+right)/2,(plazaY+high)/2,q,right-left,high-plazaY,d,0xad9e8a);
        b.box((left+right)/2,high-.019,q,right-left,.055,d,0xccc8bb);
        for(let i=1;i<40;i++)b.box(left+i*(right-left)/40,high+.011,q,.014,.006,d,0xa89d8f);
        for(const entry of p.entries) {
            const {x,run,steps}=entry,s=Math.sign(x-p.centre),w=2*p.opening;
            const end=p.centre+s*p.half,low=plazaY+entry.base;
            const tread=run/steps,rise=(high-low)/steps;
            for(let i=0;i<steps;i++) {
                const offset=(i+.5)*tread,len=run-offset,y=low+(i+1)*rise;
                const a=end-s*(offset+len/2),z=p.deck-len/2;
                b.box(x,y-rise/2,z,w,rise,len,0xa89b8a);
                b.box(x,y-.009,z,w,.034,len+.012,0xccc8bb);
                b.box(x,y+.011,p.deck-len+.031,w,.01,.058,0xebe5d9);
                b.box(a,y-rise/2,q,len,rise,d,0xa89b8a);
                b.box(a,y-.009,q,len+.012,.034,d,0xccc8bb);
                b.box(end-s*(offset+.031),y+.011,q,.058,.01,d,0xebe5d9);
                b.box(a,y+.052,p.deck,len,.12,.156,0xb5a998);
                for(const t of both)b.box(x+t*p.opening,y+.051,z,.165,.109,len,0xb0aa99);
            }
            this.map.wall(end-s*run/2,p.deck,run,.156,high+.12);
            for(const t of both)this.map.wall(x+t*p.opening,p.deck-run/2,.17,run,high+.11);
        }
    }

    // West-facing sheet, with a darker foot and a lighter reflected sky.
    private west(b:Batch,x:number,y:number,z:number,w:number,h:number,base:number,top=base) {
        b.quad([x,Y+y,z-w/2],[x,Y+y,z+w/2],[x,Y+y+h,z+w/2],[x,Y+y+h,z-w/2],base,top);
    }

    private entrance(b:Batch) {
        const p=hallPorch,{centre:z,wall:f}=p,h=Y+p.rise;
        this.steps(b);
        // A single low, flat eave continues to the transverse gallery at
        // Wuzhen. At the other end the path bends past the long wing.
        const lip=f-3.83,column=f-3.03,span=bayWidth;
        b.box((lip+f)/2,Y+4.64,z,f-lip,.34,27.54,cream);
        b.box(f-.29,Y+4.338,z,.52,.287,26.961,0xbcad99);
        b.box(lip,Y+4.63,z,.18,.41,27.58,0xd38a76);
        b.box(lip-.04,Y+4.85,z,.16,.07,27.63,0xb0b5af);
        b.box(lip+.1,Y+4.437,z,.12,.082,27.53,0xcac0ad);
        this.map.wall((lip+f)/2,z,f-lip+.26,27.6,Y+4.89,Y+4.38);
        this.shade.flat(f-1.77,h+.034,z,3.44,24.04,shadow);
        this.shade.flat(f-.68,h+.04,z,1.34,23.96,shadow);
        b.box(f-.034,Y+2.42,z,.104,4.14,26.87,0x985a4c);
        b.box(f-.095,Y+.568,z,.15,.242,26.86,0x634a44);
        for(let i=0;i<=7;i++){
            const frame=z+(i-3.5)*span,q=frame+(i===3?-.193:i===4?.193:0);
            b.box(column,h+2.01,q,.58,4.02,.46,0xfaf4e7);
            b.box(column,h+.093,q,.617,.182,.494,0xb7b1a5);
            b.box(column,Y+4.303,q,.635,.301,.52,0xe2dbcb);
            b.box(f-1.931,Y+4.329,q,3.72,.253,.354,0xe4dfd2);
            b.box(f-.115,Y+2.457,frame,.252,4.034,.231,0xbeb8ab);
            this.map.wall(column,q,.62,.5,Y+4.47);
            this.shade.flat(column+.2,h+.043,q,.94,.72,shadow);
        }
        for(let i=-3;i<=3;i++) {
            const q=z+i*span;
            b.box(f-1.58,Y+4.44,q,.419,.086,1.207,0x918c80);
            b.box(f-1.58,Y+4.392,q,.37,.022,1.139,0xfff9e2);
            if(i===0)continue;
            this.west(b,f-.099,3.79,q,3.064,.483,0x385255,0x9fbabf);
            for(let j=-1;j<=1;j++)b.box(f-.13,Y+4.02,q+j*.76,.05,.48,.042,0x677b7b);
            b.box(f-.14,Y+3.746,q,.106,.084,3.1,0x986753);
            // At 03:24 the last bay, beyond the blue cases, has another
            // dark double door facing the grass. No through route inside.
            if(i===3)this.endDoor(b,f,h,q+.335);
            else this.board(b,f-.17,q,i);
        }
        // J07 shows the dark red leaves and pale reveal. The portal is
        // closed; keep the gallery in front accessible from either end.
        b.box(f-.146,h+1.438,z,.222,2.876,3.155,cream);
        b.box(f-.247,h+1.356,z,.177,2.711,2.894,0x532526);
        for(const s of both) {
            const q=z+s*.667;
            b.box(f-.342,h+1.286,q,.097,2.554,1.289,0x572323);
            for(const [y,d] of [[.484,.693],[1.715,1.347]]) {
                b.box(f-.399,h+y,q,.039,d,1.016,0x8d4237);
                b.box(f-.424,h+y,q,.025,d-.087,.916,0x461f1d);
                b.box(f-.44,h+y,q,.025,d-.209,.79,0x662825);
            }
            const offset=(r:number,y:number):V=>[f-.462,h+y,q+r];
            b.quad(offset(-.476,2.376),offset(.476,2.376),offset(.328,2.441),offset(-.328,2.441),0x9c5341);
            b.box(f-.447,h+.12,q,.026,.065,1.197,0x9a6944);
            const u=z+s*.144;
            b.box(f-.427,h+1.22,u,.093,.566,.078,0xffc665);
            for(const k of both)b.box(f-.462,h+1.22+k*.24,u,.1,.053,.087,0xdfac60);
        }
        this.map.wall(f-.247,z,.51,3.12,h+2.89);
        b.box(f-.252,h+3.219,z,.19,.79,3.127,0x5c372c);
        b.box(f-.367,h+3.219,z,.069,.72,3.044,0x93382c);
        for(const s of both)b.box(f-.408,h+3.219+s*.305,z,.026,.025,2.953,0xe7b568);
        this.paint.sign(this.labels,'报告厅',f-.43,h+3.209,z,2.255,.606,'#ffe4a2',{yaw:-90,script:true});
        b.flat(f-.828,h+.021,z,.563,2.861,0x793b33);
        // The separately mounted lettering begins with 我运动 in D17/D18.
        // The rest of the line is a reconstruction, not a transcription.
        ['我运动','我健康','我快乐'].forEach((words,i)=>{
            const q=z+(i-1)*2*span;
            for(let k=-1;k<=1;k++)b.box(lip+.173,Y+5.21,q+k*1.53,.058,.776,.048,0x917254);
            b.box(lip+.17,Y+5.019,q,.075,.053,4.48,0x947752);
            this.paint.sign(this.labels,words,lip+.083,Y+5.47,q,4.566,1.198,'#ffd262',{yaw:-90,script:true});
        });
    }

    private endDoor(b:Batch,f:number,h:number,z:number) {
        b.box(f-.185,h+1.349,z,.226,2.698,2.164,0x4c2d28);
        for(const s of both){
            const q=z+s*.486;
            b.box(f-.296,h+1.291,q,.066,2.562,.952,0x352624);
            b.box(f-.337,h+1.721,q,.045,.998,.728,0x27363a);
            b.box(f-.346,h+.613,q,.038,.947,.732,0x522d27);
            b.box(f-.391,h+1.107,z+s*.116,.085,.389,.058,0xc99959);
        }
        b.box(f-.173,h+2.82,z,.146,.114,1.797,0xb9854d);
        b.box(f-.161,h+1.566,z-1.407,.104,.431,.493,0xd6b482);
        this.map.wall(f-.217,z,.449,2.181,h+2.716);
    }

    // Blue-edged cases from the court fly-through. Small landscapes and
    // page layouts stand in for private school notices.
    private board(b:Batch,x:number,z:number,i:number) {
        const n=i<0?i+3:i+2;
        b.box(x,Y+2.043,z,.111,1.344,2.951,0x385877);
        this.west(b,x-.059,1.425,z,2.859,1.238,0x234978,0x456f98);
        this.west(b,x-.063,1.513,z,2.78,.971,0xc3d1cf,0xdee3d9);
        const colors=[0x528592,0xbf8054,0x568778,0x426b8a,0xb35d4c,0xb59b59];
        const picture=(q:number,y:number,w:number,h:number,tone:number)=>{
            this.west(b,x-.084,y,q,w,h,0xe3d9b8,0x72b1bc);
            const pt=(u:number,v:number):V=>[x-.09,Y+y+v*h,q+u*w];
            b.quad(pt(-.5,0),pt(.5,0),pt(.5,.318),pt(-.18,.783),tone);
            b.quad(pt(-.5,0),pt(-.18,.783),pt(-.18,.783),pt(-.5,.278),tint(tone,1.16));
            b.quad(pt(-.5,0),pt(.5,0),pt(.5,.224),pt(.218,.484),tint(tone,.69));
        };
        const columns=n%3===1?3:4,step=2.763/columns;
        for(let j=0;j<columns;j++) {
            const q=z+(j-(columns-1)/2)*step,w=step-.063;
            const tone=colors[(j+n)%colors.length],lead=j===(n+1)%columns;
            this.west(b,x-.069,1.566,q,w,.866,0xf0ead7,0xfffaed);
            this.west(b,x-.074,2.312,q,w-.088,.073,tone);
            if(lead || j===n%columns)picture(q,lead?1.873:2.003,w-.096,lead?.393:.224,tone);
            const lines=lead?2:j===n%columns?3:6;
            for(let k=0;k<lines;k++) {
                const u=w*(k===0?.562:k%3===1?.855:.783);
                this.west(b,x-.077,1.64+k*.106,q-w*.419+u/2,u,.018,0x778789);
            }
        }
        b.box(x-.042,Y+1.344,z,.194,.062,3.046,sill);
        b.box(x-.052,Y+2.742,z,.208,.065,3.065,0xbdbdb4);
        for(const s of both)b.box(x-.07,Y+2.042,z+s*1.459,.048,1.337,.049,sill);
    }

    private envelope(b:Batch) {
        const {x,z,w,d,sideDoor:q}=hall, east=x+w/2;
        // Low brick volume and high, curtained window bands (J04–06).
        // Only the sides have a clear interior reference for the spacing.
        const fullHeight=6.731+eastCourt.rise;
        b.box(x,plazaY+fullHeight/2,z,w,fullHeight,d,brick);
        this.map.wall(x,z,w,d,Y+6.92);
        b.box(x+.025,plazaY+.165,z,w+.111,.33,d+.145,0x976453);
        b.box(x,Y+4.508,z,w+.146,.423,d+.241,0xc77052);
        for(const s of both) {
            const a=x+s*(w/2+.076);
            const count=7,pitch=bayWidth;
            for(let i=-3;i<=3;i++) {
                const u=z+i*pitch;
                b.box(a,Y+5.684,u,.12,1.729,pitch-.18,steel);
                for(let j=-2;j<=2;j++){
                    const v=u+j*.602;
                    const top=(i+j)%4===0?0xb8cfd0:0xadc8cb;
                    if(s<0)this.west(b,a-.068,4.918,v,.565,1.522,0x76969d,top);
                    else b.box(a+.071,Y+5.687,v,.054,1.515,.562,0x547989);
                }
                for(let k=-1;k<=1;k++)b.box(a+s*.092,Y+5.685+k*.414,u,.061,.028,3.12,steel);
                for(const t of both)b.box(a,Y+5.702,u+t*(pitch-.125)/2,.27,1.943,.13,cream);
            }
            for(const y of [4.793,6.577])b.box(a,Y+y,z,.31,.149,count*pitch+.1,sill);
            const side=z+s*(d/2+.06);
            for(let i=-2;i<=2;i++) {
                const pitch=(w-.34)/5,u=x+i*pitch;
                b.box(u,Y+5.684,side,4.169,1.712,.121,0x42697c);
                for(let j=-3;j<=3;j++) {
                    const left=u+j*.568;
                    b.box(left,Y+5.684,side+s*.082,.527,1.519,.084,(i+j)%3?0x70929d:0x8ca3a4);
                }
                for(const t of both) {
                    b.box(u+t*(pitch-.124)/2,plazaY+(6.63+eastCourt.rise)/2,side,.123,6.63+eastCourt.rise,.314,cream);
                    b.box(u,Y+5.684+t*.868,side,4.298,.113,.318,sill);
                }
                for(let k=-1;k<=1;k++)b.box(u,Y+5.684+k*.413,side+s*.124,4.164,.049,.06,steel);
                // A sheltered lower sash under the high band.
                b.box(u,Y+2.21,side,2.82,1.759,.137,0x5a3a30);
                for(let k=-2;k<=2;k++)b.box(u+.536*k,Y+2.19,side+s*.084,.49,1.598,.084,0x395665);
                b.box(u,Y+2.574,side+s*.132,2.706,.059,.051,0x749091);
                b.box(u,Y+1.297,side,2.99,.103,.426,sill);
            }
        }
        // Folded, pale-blue roofing with a low central ridge. Use real
        // slopes and close the gables so the sky cannot show through.
        const edge=6.852,ridge=7.917,half=d/2+.51;
        b.box(x,Y+6.742,z,w+.823,.175,d+.927,cream);
        b.box(x,Y+6.879,z,w+.967,.217,d+1.014,0x69a2b6);
        for(const s of both) {
            const a=x+s*(w/2+.55);
            const strip=(u:number,v:number,h:number,c:number)=>{
                const r:V=[x,Y+ridge+h,u],t:V=[x,Y+ridge+h,v];
                const e:V=[a,Y+edge+h,u],k:V=[a,Y+edge+h,v];
                if(s>0)b.quad(t,k,e,r,c);else b.quad(k,t,r,e,c);
            };
            strip(z-half,z+half,.157,s>0?0x79afc7:0x96c0c9);
            for(let j=-16;j<=16;j++)strip(z+j*.848-.024,z+j*.848+.024,.164,0xbdd3d2);
            for(const t of both) {
                const v=z+t*half;
                const e:V=[a,Y+edge+.157,v],r:V=[x,Y+ridge+.157,v],l:V=[x,Y+edge,v];
                if(s*t>0)b.quad(l,e,r,r,0x729aab);else b.quad(l,r,e,e,0x668faa);
            }
        }
        b.box(x,Y+ridge+.164,z,.26,.105,2*half+.07,0xa8cbd4);

        // The covered links frame the two ends, leaving both passages open
        // below. At the north end the existing high gallery is the support.
        for(const [start,end,near,far] of [[98.7,104.19,-145.62,z-13.77],[96.8,104,z+13.77,-114.41]]){
            const a=(start+end)/2,v=(near+far)/2,wid=end-start,depth=far-near;
            b.box(a,Y+4.64,v,wid,.334,depth,cream);
            this.map.wall(a,v,wid,depth,Y+4.82,Y+4.457);
            if(near>eastCourt.north)this.shade.flat(a,Y+.039,v,wid,depth,shadow);
            else this.shade.flat(a,Y+.039,(eastCourt.north+eastCourt.back)/2,wid-.45,
                eastCourt.north-eastCourt.back,shadow,plazaY+.039);
        }
        this.teachingCorner(b);
        b.box(100.41,Y+4.334,-115.23,7.23,.294,.317,0xe8e1d3);
        // Old east alley still reaches a level, closed side door.
        b.box(east+.71,plazaY+3.856,q,2.326,.238,6.37,0x65879a);
        b.box(east+1.88,plazaY+3.839,q,.153,.262,6.432,cream);
        this.map.wall(east+.83,q,2.32,6.42,plazaY+4.017,plazaY+3.69);
        b.box(east+.156,plazaY+1.72,q,.34,3.426,4.346,0x673329);
        for(const s of both) {
            b.box(east+.36,plazaY+1.432,q+s*.968,.147,2.79,1.887,0x853e31);
            b.box(east+.452,plazaY+1.81,q+s*.966,.103,1.537,1.515,0x395866);
            b.box(east+.573,plazaY+1.227,q+s*.209,.086,.677,.082,0xe4bd71);
            b.box(east+.215,plazaY+1.842,q+s*2.229,.54,3.676,.404,cream);
        }
        this.map.wall(east+.283,q,.707,4.848,plazaY+3.69);
        this.paint.sign(this.labels,'报告厅侧门',east+.376,plazaY+3.112,q,3.014,.459,'#ffe8ad',{yaw:90});
        b.flat(east+1.201,plazaY+.033,q,2.383,5.836,0xc4b8a7);
        this.shade.flat(east+1.093,plazaY+.046,q,2.202,6.373,shadow);
        for(let i=-5;i<=5;i++) {
            const a=z+i*2.356;
            if(Math.abs(a-q)<3.39)continue;
            b.box(east+.06,plazaY+2.171,a,.245,1.836,1.771,0x734636);
            b.box(east+.193,plazaY+2.19,a,.089,1.69,1.62,0x42606c);
            b.box(east+.252,plazaY+2.19,a,.051,1.7,.061,0x879899);
            b.box(east+.173,plazaY+1.229,a,.446,.093,1.876,sill);
        }
    }

    // In D18 the hall fascia turns into the higher red parapet of the
    // teaching gallery. Keep the ground passage open below the two bays.
    private teachingCorner(b:Batch) {
        const z=-145.9,base=plazaY;
        b.box(101.965,base+4.40,-147.8,5.93,.36,4.4,cream);
        this.map.wall(101.965,-147.8,5.93,4.4,base+5.59,base+4.22);
        b.box(101.43,base+4.545,-145.637,5.67,.975,.306,0xe8e1d3);
        this.map.wall(101.43,-145.637,5.67,.306,base+5.034,base+4.057);
        b.box(101.963,base+5.031,-145.59,5.93,.98,.259,0xba6b53);
        b.box(101.963,base+5.555,-145.59,5.93,.081,.351,cream);
        b.box(98.715,Y+4.63,-144.672,.155,.411,2.29,0xd38a76);
        b.box(99.413,Y+4.63,-143.573,1.54,.411,.132,0xd38a76);
        b.box(99,base+7.855,-147.8,12.06,.295,4.378,0xd4ccbb);
        b.box(99,base+8.37,-145.702,12.149,1.234,.278,0xc5785b);
        b.box(99,base+9.032,-145.702,12.164,.094,.357,cream);
        b.box(99,base+7.647,-145.713,11.76,.17,.318,0x985745);
        this.map.wall(99,-147.8,12.15,4.4,base+9.08,base+7.55);
        for(const x of [93.3,99,104.7]) {
            // Encase the two outer piers already provided by the long gallery.
            b.box(x,base+4.54,z,.585,9.08,.613,0xe8e4d8);
            b.box(x,base+.24,z,.629,.48,.634,0xbeb7a8);
            b.box(x,base+3.986,-147.8,.619,.466,4.4,0xd2ccbc);
            b.box(x,base+7.44,-147.8,.53,.552,4.4,0xd3cec5);
            b.box(x,base+6.31,-149.67,.48,3.55,.6,cream);
            this.map.wall(x,z,.628,.636,base+9.08);
            this.map.wall(x,-147.8,.62,4.4,base+4.22,base+3.751);
            for(const s of both)b.box(x+s*.252,base+4.54,z+.306,.032,9.08,.038,0xc6c2b9);
        }
        b.box(99,base+1.855,z+.316,.499,.329,.068,0x68594d);
        for(const s of both)b.box(99+s*.108,base+1.857,z+.361,.208,.258,.032,0xfffaea);
        for(const x of [96.15,101.85]) {
            b.box(x,base+4.162,-147.691,1.32,.144,.426,0xbeb8a9);
            b.box(x,base+4.08,-147.691,1.217,.028,.33,0xfffce2);
            b.box(x,base+5.602,-149.741,5.051,.139,.364,0xc77959);
        }
        // Blue and green bins against the short wall under the gallery.
        for(const s of both) {
            const x=94.306+s*.25;
            b.box(x,base+.438,z,.458,.834,.45,s<0?0x336791:0x33755d);
            b.box(x,base+.883,z,.495,.074,.515,0x254855);
            b.box(x,base+.536,z+.24,.211,.264,.038,0xe9edda);
            this.map.wall(x,z,.487,.512,base+.921);
        }
        // Recessed doors at the back of the passage. The notice case
        // uses blank cards to avoid copying student names or portraits.
        for(const s of both) {
            const x=99+s*1.097;
            for(const t of both){
                const a=x+t*.545;
                b.box(a,base+1.345,-149.542,1.057,2.682,.106,0x614238);
                b.panel(a,base+1.65,-149.48,.918,1.863,0x263c41,0x436068);
                b.box(a,base+.35,-149.473,.879,.509,.052,0x734839);
                b.box(a,base+1.148,-149.457,.939,.068,.057,0xb5b8ad);
                if(s!==t)b.box(a-s*.392,base+1.282,-149.401,.059,.679,.099,0xd7b775);
            }
            b.box(x,base+2.751,-149.529,2.202,.105,.138,0xcaba9e);
            b.box(x,base+1.443,-149.521,.047,2.838,.142,0xd0c8b5);
        }
        b.box(99,base+3.349,-149.663,5.62,.122,.448,0xc9b899);
        b.flat(99,base+.031,-149.137,4.392,.898,0x8c6952);
        b.box(103.166,base+1.867,-149.625,2.361,1.43,.133,0x764333);
        for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
            const a=103.166+i*.293,y=base+1.839+j*.383;
            b.panel(a,y,-149.544,.184,.263,0xddcfb5);
            b.panel(a,y+.027,-149.538,.112,.128,(i+j)%3?0xc59367:0x819995);
        }
        b.box(103.166,base+2.462,-149.541,1.67,.045,.028,0xd69268);
        this.shade.flat(101.965,base+.047,-147.83,5.91,4.365,shadow);
        this.shade.flat(99,base+.053,-148.1,12.012,3.626,shadow);
    }

    // The court side of the long building is a recessed open gallery.
    // The other elevation still carries the subject sign and B entrance.
    private wing(b:Batch) {
        const p=wingPorch,x=p.centre,w=2*p.half,face=p.wall,outer=p.deck+.124;
        const storey=3.28,h=storey*4+p.rise,d=-106-face,depth=face-outer;
        this.wingSteps(b);
        const full=h+eastCourt.rise;
        b.box(x,plazaY+full/2,face+d/2,w,full,d,brick);
        b.box(x,plazaY+.182,-105.983,w,.364,.136,0x93533f);
        this.map.wall(x,face+d/2,w,d,Y+h+.3);
        const mid=(outer-106)/2;
        b.box(x,Y+h+.141,mid,w+.48,.316,d+depth+.796,0x86827b);
        b.box(x,Y+h+.342,mid,w+.533,.092,d+depth+.852,0xd1c6ae);
        for(const s of both) {
            b.box(x,Y+h+.53,mid+s*(d+depth)/2,w+.22,.348,.167,0xc67654);
            b.box(x+s*w/2,Y+h+.53,mid,.165,.348,d+depth,0xc67654);
        }
        for(const s of both){
            const end=x+s*(w/2-.118);
            b.box(end,plazaY+full/2,face+d/2,.284,full,d+.056,0xb66b4f);
            for(const a of [face,-106])b.box(end,plazaY+full/2,a,.348,full,.31,cream);
            b.box(end,Y+2.035,face+d/2,.385,.135,d,trim);
        }
        this.map.wall(x,(face+outer)/2,w,depth,Y+h+.71,Y+p.rise+storey-.17);
        for(let f=0;f<4;f++) {
            const y=Y+p.rise+f*storey;
            if(f)b.box(x,y-.122,(face+outer)/2,w,.244,depth+.27,0xd9d1bd);
            for(let i=0;i<10;i++){
                const a=p.entries[0].x+i*p.opening*2;
                // Two breaks in the parapet align with the paths across
                // the planted edge. The rear wall always closes the rooms.
                if(f || !p.entries.some(q=>Math.abs(a-q.x)<.01)){
                    b.box(a,y+.476,outer,2*p.opening,.953,.247,0xc77959);
                    b.box(a,y+.968,outer,2*p.opening+.01,.089,.277,0xebd9bf);
                    if(!f) {
                        b.box(a,(plazaY+y)/2,outer,2*p.opening,y-plazaY,.258,0x9b6953);
                        this.map.wall(a,outer,2*p.opening,.262,y+.995);
                    }
                }
                const u=a+(i%2?.391:-.391),door=a+(i%2?-1.574:1.574);
                b.box(u,y+1.816,face-.059,2.475,1.698,.122,0x392f2b);
                b.box(door,y+1.224,face-.083,.965,2.447,.18,0x754434);
                b.box(door,y+2.19,face-.18,.787,.302,.026,0x24383b);
                for(let k=-1;k<=1;k++)b.box(u+k*.788,y+1.829,face-.127,.739,1.563,.045,0x345767);
                b.box(u,y+2.26,face-.161,2.341,.052,.052,0x1e3e40);
                b.box(u,y+.958,face-.135,2.583,.077,.242,0xdec6a3);
                b.box(a,y+3.113,(face+outer)/2,.279,.313,depth+.14,0xddd3c0);
                if(!f) {
                    const side=i%2?1:-1;
                    b.box(door,y+1.002,face-.18,.817,1.883,.043,0x653527);
                    b.box(door+side*.311,y+.964,face-.22,.111,.205,.053,0x97674b);
                    b.box(door+side*.253,y+.98,face-.271,.172,.041,.06,0xe0c48a);
                    b.box(a,y+2.926,(face+outer)/2,.226,.071,1.083,0xfffae9);
                    b.box(u+side*1.452,y+1.706,face-.064,.29,.427,.038,cream);
                    this.map.wall(door,face-.082,1.006,.189,y+2.47);
                }
            }
            for(let i=-6;i<=6;i++){
                const a=x+i*3.75;
                b.box(a,y+1.636,-105.957,3.204,1.856,.125,trim);
                for(let j=-2;j<=2;j++)b.panel(a+j*.612,y+1.657,-105.878,.583,1.719,0x304e5e,0x7da4a6);
                b.box(a,y+2.167,-105.863,3.063,.042,.042,0xa9b9b2);
                b.box(a,y+.687,-105.941,3.267,.117,.314,cream);
            }
        }
        for(let i=0;i<=10;i++){
            const a=p.entries[0].x+(2*i-1)*p.opening;
            b.box(a,Y+(h+p.rise)/2,outer,.319,h-p.rise,.351,cream);
            b.box(a,Y+.621,outer,.357,.398,.409,0xc2bba7);
            b.box(a,Y+(h+p.rise)/2,face,.267,h-p.rise,.256,0xdfd6c6);
            this.map.wall(a,outer,.36,.414,Y+h);
        }
        for(let i=-3;i<=3;i++)
            b.box(x+i*7.5,plazaY+full/2,-105.845,.243,full,.289,cream);
        // Keep the two end bays under the gallery without a floating
        // parapet or a shadow over the lower treads.
        const [lo,hi]=p.entries;
        const edge=hi.x+5*p.opening,fill=x+p.half-hi.run-edge;
        b.box(edge+fill/2,Y+.687,outer,fill,1.374,.24,0xc77959);
        b.box(edge+fill/2,Y+1.388,outer,fill,.089,.277,0xebd9bf);
        this.map.wall(edge+fill/2,outer,fill,.275,Y+1.43);
        this.shade.flat(x+(lo.run-hi.run)/2,Y+p.rise+.032,(outer+face)/2,w-lo.run-hi.run,depth+.13,shadow);
        b.box(hi.x,Y+3.25,outer-.056,3.204,.594,.316,0x314b46);
        this.paint.sign(this.labels,'综合楼',hi.x,Y+3.251,outer-.227,2.099,.481,'#ffeebc',{back:true});
    }

    // Curved red steel frames, a low blue apron and narrow dark net (D17).
    private table(b:Batch,x:number,z:number) {
        const y=plazaY;
        b.box(x,y+.77,z,2.74,.076,1.525,0x346093);
        b.flat(x,y+.812,z,2.728,1.519,0x467ead);
        for(const s of both) {
            b.flat(x+s*1.345,y+.817,z,.026,1.469,line);
            b.flat(x,y+.818,z+s*.736,2.707,.022,line);
            b.box(x,y+.375,z+s*.532,1.823,.054,.053,0xa94b31);
            b.box(x+s*1.065,y+.045,z,.212,.064,1.218,0x843b28);
            b.box(x+s*.786,y+.718,z,.066,.068,1.311,0x85402d);
            // An arched pair at each end shares a crossbar with the other
            // pair. A short return under the top curves towards the feet.
            for(const u of both) {
                const q=z+u*.534;
                const frame=(i:number,side:number,d:number):V=>{
                    const t=i*Math.PI/8,r=.566+side*.034;
                    return [x+s*(.509+r*Math.cos(t)),y+.052+r*Math.sin(t),q+d*.035];
                };
                for(let i=1;i<=8;i++){
                    // Duplicate the narrow bands on both faces so the legs
                    // stay visible from either end of the table.
                    for(const dir of both) {
                        const A=frame(i-1,-1,dir),B=frame(i,-1,dir),C=frame(i,1,dir),D=frame(i-1,1,dir);
                        if(s*dir<0)b.quad(A,B,C,D,0xb4492a,0xd76b3f);
                        else b.quad(D,C,B,A,0xab4226,0xc55730);
                        const E=frame(i-1,dir,1),F=frame(i,dir,1),G=frame(i,dir,-1),H=frame(i-1,dir,-1);
                        if(s*dir<0)b.quad(E,F,G,H,0x96371e);else b.quad(H,G,F,E,0xc45732);
                    }
                }
                b.box(x+s*.71,y+.653,q,.074,.2,.072,0xb4452b);
            }
            b.box(x,y+.873,z+s*.803,.046,.232,.057,0xb44a29);
        }
        b.flat(x,y+.816,z,2.69,.014,line);
        for(let i=0;i<5;i++)b.box(x,y+.829+i*.034,z,.017,.014,1.593,0x253b4d);
        for(let i=-12;i<=12;i++)b.box(x,y+.899,z+i*.063,.014,.145,.012,0x28384d);
        b.box(x,y+.975,z,.039,.025,1.635,0xbf693d);
        this.shade.flat(x-.133,y+.028,z,2.716,1.439,shadow);
        this.map.wall(x,z,2.74,1.525,y+.994);
    }

    private courts(b:Batch) {
        const z=hall.z,{foot,top}=eastCourt;
        // S01 and C08: the long axes point to the hall. Keep the centre
        // lane free for the walk from B; the empty sockets mark portable nets.
        b.flat((25+foot)/2,plazaY+.016,z,foot-25,19.31,0x548472);
        b.flat((top+95.06)/2,Y+.016,z,95.06-top,19.31,0x548472);
        for(let i=0;i<3;i++)for(let j=0;j<4;j++)this.table(b,28+5.4*i,-123-4.5*j);

        for(let row=-1;row<=1;row++){
            const q=z+row*hall.rowSpacing;
            // Short service lines, doubles back lines and singles sidelines.
            for(let i=0;i<3;i++) {
                const a=[48.88,61.64,72.94][i],Y=plazaY+courtRise(a,q);
                b.flat(a,Y+.021,q,10.943,5.631,(i+row)%2?0x608b78:0x638d7e);
                b.flat(a,Y+.028,q,.041,4.777,line);
                for(const s of both) {
                    for(const r of [2.037,2.38])b.flat(a,Y+.029,q+s*r,10.483,.047,line);
                    for(const r of [1.55,4.588,5.215])b.flat(a+s*r,Y+.03,q,.046,4.806,line);
                    b.flat(a+s*3.383,Y+.031,q,3.65,.042,line);
                }
                if(row && (i!==2||row===1))this.net(b,a,q,2.568,1.559);
            }
            // Three faded red volleyball courts with a line three metres
            // (scaled) back from the net. No badminton boxes on this surface.
            const a=86.6;
            b.flat(a,Y+.02,q,15.2,5.691,row===0?0xb65850:0xb76258);
            b.flat(a,Y+.027,q,.057,5.498,line);
            for(const s of both) {
                b.flat(a,Y+.029,q+s*2.735,13.785,.062,line);
                for(const r of [2.29,6.868])b.flat(a+s*r,Y+.029,q,.061,5.495,line);
                if(!row)b.disc(a,Y+.031,q+s*3.011,.09,.09,steel,10);
            }
            if(row)this.net(b,a,q,2.86,2.222);
        }
        // The clear strip between the end lines and the first riser.
        for(let j=0;j<18;j++){
            const u=eastCourt.north+1.5*(j+.5);
            b.flat(97.13,Y+.023,u,4.124,1.48,j%3?0xcac2b1:0xc4bdad);
        }
        for(const s of both)for(const [start,end,level] of [[25,foot,plazaY],[top,99,Y]]) {
            const q=z+s*9.73;
            b.flat((start+end)/2,level+.017,q,end-start,.157,0x616762);
            for(let a=start+.12;a<end-.02;a+=.25)b.flat(a,level+.022,q,.033,.151,0x9b9d8d);
        }
    }

    private net(b:Batch,x:number,z:number,half:number,top:number) {
        const Y=plazaY+courtRise(x,z),high=top>2,base=top-(high?.837:.598);
        for(const s of both) {
            const q=z+s*half;
            b.box(x,Y+top/2,q,.067,top+.082,.069,high?0x306260:0x3c647e);
            b.box(x,Y+.099,q,.148,.192,.145,ink);
            b.box(x,Y+top-.19,q,.074,.332,.081,0xe6dfc7);
            this.shade.flat(x-.148,Y+.04,q,.401,.106,shadow);
        }
        // Two-sided threads instead of an opaque plane across the sightline.
        const thread=(a:number,u:number,c:number,v:number,w:number,color:number)=>{
            const A:V=[x,Y+u,z+a],B:V=[x,Y+v,z+c],C:V=[x,Y+v+w,z+c],D:V=[x,Y+u+w,z+a];
            b.quad(A,B,C,D,color);b.quad(D,C,B,A,color);
        };
        const divisions=high?34:30;
        for(let j=-1;j<=5;j++) {
            const y=j<0?top:base+j*(top-base)/6;
            for(const side of both)thread(side*half,y,0,y-.047,j<0?.058:.008,j<0?0xeee8d4:ink);
        }
        for(let i=1;i<divisions;i++) {
            const a=(i*2/divisions-1)*half,dip=.047*(1-Math.abs(a/half));
            thread(a-.004,base-dip,a+.004,base-dip,top-base,ink);
        }
        this.map.wall(x,z,.102,half*2+.093,Y+top+.077);
    }

    // D17 shows the horizontal sprays of the cedars. Paired, folded faces
    // droop away from a dense centre, with shorter new growth on top.
    private tree(b:Batch,x:number,z:number,i:number,broad=false) {
        const Y=plazaY+courtRise(x,z),w=1.87+(i*3%5)*.129,h=5.6+(i*5%7)*.346;
        b.lathe(x,Y,z,[[0,.188,.188],[.236,.147,.147],[1.11,.121,.121]],0xf1e8d7,7);
        b.lathe(x,Y+1.1,z,[[0,.123,.123],[h*.7,.046,.046]],0x74513b,7);
        if(broad){
            const width=i===8?3.29:w;
            // Light broadleaves between the darker conifers, as at the
            // corner of the teaching block in D18.
            b.oval(x,Y+.435+h*.609,z,width*.77,h*.34,width*.78,0x437340,8);
            for(let j=0;j<6;j++){
                const a=i+.51+j*tau/6,r=width*(.46+(i*j%3)*.083);
                b.oval(x+r*Math.sin(a),Y+.29+h*(.573+(j%3)*.061),z+r*Math.cos(a),
                    width*.523,h*.254,width*.582,[0x437140,0x558948,0x699949][(i+j)%3],7,a);
            }
            b.oval(x-.17,Y+.19+h*.847,z-.12,width*.592,h*.228,width*.62,0x669a4c,8,i);
        }else{
            const crown=h-2.27;
            b.lathe(x,Y+1.97,z,[[0,.17,.16],[.516,w*.63,w*.49],[crown*.54,w*.481,w*.389],
                [crown*.79,w*.304,w*.29],[crown+.57,0,0]],0x38663f,9,i*.47);
            for(let k=0;k<6;k++){
                const age=1-k*.137,mid=Y+2.955+k*crown/5.54;
                for(let j=0;j<8;j++){
                    const a=j*tau/8+i*.89+k*.42,c=Math.cos(a),s=Math.sin(a);
                    const r=age*w*(.863+.104*((k*5+j+i)%4)),fall=.23+age*(.25+(i+k*j+j)%4*.077);
                    const at=(u:number,v:number,t=0):V=>[x+(u*c-s*t)*r,mid+v,z+(u*s+c*t)*r*.831];
                    const inner=at(.05,.368),peak=at(.46,.211-k*.021),tip=at(1,-fall+.128);
                    const floor=at(.205,-fall-.137),low=at(.77,-fall-.023);
                    const left=at(.682,-fall*.467,-.381),right=at(.628,-fall*.36,.422);
                    const tone=[0x34603e,0x406e44,0x4c7d47,0x5c8848][(k>>1)+(j%3===0?1:0)];
                    b.quad(inner,peak,tip,left,tone,tint(tone,1.12));
                    b.quad(inner,right,tip,peak,tint(tone,.91),tone);
                    b.quad(floor,left,tip,low,tint(tone,.66),tint(tone,.82));
                    b.quad(floor,low,tip,right,tint(tone,.72));
                    b.quad(floor,right,inner,left,tint(tone,.71));
                }
            }
        }
        this.map.wall(x,z,.35,.35,Y+h+.6);
        this.shade.disc(x-.38,Y+.048,z,broad?2.18:w*.939,broad?1.539:w*.601,0x36493c);
    }

    // Long pointed, arching leaves around a short woody core.
    private cycad(b:Batch,x:number,z:number) {
        const Y=plazaY+courtRise(x,z);
        b.lathe(x,Y,z,[[0,.14,.14],[.31,.218,.218],[.648,.103,.103]],0x685136,7);
        for(let j=0;j<24;j++) {
            const a=j*2.4,c=Math.cos(a),s=Math.sin(a),f=(j%4)/3;
            const at=(r:number,h:number,t=0):V=>[x+(c*r-t*s),Y+h,z+(s*r+t*c)*.89];
            const p=at(0,.425),q=at(.567-f*.392,.728+f*.253),tip=at(1.087-.61*f,.344+.84*f);
            const tone=[0x224d31,0x315d3e,0x487842,0x719245][j%4];
            for(const sign of both) {
                const edge=at(.614-f*.343,.646+f*.262,sign*.113);
                b.quad(p,q,tip,edge,tone,tint(tone,1.18));
                b.quad(edge,tip,q,p,tint(tone,.83));
            }
        }
        this.shade.disc(x-.063,Y+.037,z,.742,.58,0x455546);
        this.map.wall(x,z,.517,.527,Y+1.16);
    }

    private margins(b:Batch) {
        const grass=(a:number,c:number,z:number,depth:number)=>{
            const Y=plazaY+courtRise((a+c)/2,z);
            b.flat((a+c)/2,Y+.023,z,c-a,depth,0x799951);
            for(const s of both)b.box((a+c)/2,Y+.029,z+s*depth/2,c-a,.061,.117,0x9c9381);
        };
        for(const [a,c] of [[26,34.25],[37.75,eastCourt.foot],[59,76],[80,93.1]])
            grass(a,c,-141.765,3.47);
        const edge=wingPorch.deck,centre=(edge-119.93)/2;
        for(const [a,c] of [[47.26,49.83],[eastCourt.top,81.33],[86.07,96.73]])
            grass(a,c,centre,edge+119.93);
        [28,33,41,46,51,62,67,72,82,87,92].forEach((x,i)=>this.tree(b,x,i===8?-141.34:-141.92,i,i===0 || i===5 || i===8));
        for(const [i,[x,z]] of [[57.61,-118.36],[60.2,-117.31],[65.1,-118.5],[70.7,-117.39],
            [76.35,-118.42],[88.17,-117.28],[93.44,-118.63]].entries())
            this.tree(b,x,z,i+2,i===1 || i===3 || i===6);
        for(const x of [44.74,66.51,90.15]) {
            // The blue posts have rounded lanterns
            // (left of the white corner pier in D18).
            const z=-140.25,base=plazaY+courtRise(x,z);
            b.lathe(x,base,z,[[0,.137,.137],[.23,.129,.129],[.356,.072,.072],
                [2.967,.062,.062],[3.15,.123,.123]],0x357ea5,8);
            b.lathe(x,base,z,[[3.109,.125,.125],[3.211,.211,.211],[3.383,.225,.225],
                [3.504,.212,.212]],0xf8efd4,10);
            b.lathe(x,base,z,[[3.37,.237,.237],[3.548,.23,.23],[3.694,.145,.145],
                [3.741,0,0]],0x578fb0,10);
            b.lathe(x,base,z,[[3.152,.169,.169],[3.213,.211,.211]],0x477d9d,10);
            this.map.wall(x,z,.188,.19,base+3.75);
        }
        for(const [x,z] of [[95.74,-118.76],[87.18,-118.91],[80.24,-118.92],[90.43,-142.12],[53.7,-142.14]])
            this.cycad(b,x,z);
        // The two bins are beside a pillar on the upper landing at 03:24.
        const a=hallPorch.wall-3.02,high=Y+hallPorch.rise,z=hall.z+bayWidth*2.5-.916;
        for(const s of both) {
            const q=z+s*.27,c=s<0?0x346baa:0x328573;
            b.box(a,high+.437,q,.501,.845,.481,c);
            b.box(a,high+.876,q,.567,.091,.517,ink);
            b.box(a,high+.942,q,.53,.057,.489,c);
            b.box(a-.264,high+.562,q,.028,.198,.23,0xd2e7df);
        }
        this.map.wall(a,z,.573,1.069,high+.976);
    }
}
