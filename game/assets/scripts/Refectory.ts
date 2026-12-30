import { Node } from 'cc';
import { Batch, V, group, tau, tint } from './Geometry';
import { WestDetail } from './WestDetail';
import { dining, diningPoint, apronEdge, height, plazaY } from './WalkPhysics';

const both=[-1,1],brick=0xa5563f,frame=0x9dafb0,silver=0xafbec0;
const d=dining,Y=plazaY;
const high=d.rise+d.step;
const arc=(x:number)=>1.078-.0212*x*x;

// F01 and the 01:49–01:58 pass. The glass entrance faces the upper homes.
// Its right wing follows the court while the long edge curves to the lake.
export class Refectory extends WestDetail {
    build() {
        const root=group(this.root,'光洁食府 · 门厅',d.x,Y,d.z);
        const signs=group(this.labels,'食堂门面',d.x,Y,d.z);
        for(const n of [root,signs])n.setRotationFromEuler(0,180-d.angle*180/Math.PI,0);
        const b=new Batch(root,this.color.solid);
        this.masonry(b);
        this.roofAndBase(b);
        this.doorSteps(b);
        this.entrance(b,signs);
        b.flush();
        this.apron();
        this.annex();
        this.grove();
    }

    // In the rotated group, local X points to the viewer's right (-u)
    // and local Z comes out of the doors (+v).
    private solid(x:number,z:number,w:number,depth:number,h:number,low=-1) {
        const p=diningPoint(-x,z);
        this.map.wall(p.x,p.z,w,depth,Y+h,low<0?low:Y+low,d.angle);
    }

    private apron() {
        const b=this.batch('光洁食府 · 沿湖弧形台阶');
        const point=(u:number,v:number,h:number):V=>{
            const p=diningPoint(u,v);
            return [p.x,Y+h,p.z];
        };
        const curve=(offset:number,h:number)=>apronEdge(offset).map(([u,v])=>point(u,v,h));
        const strip=(a:V[],q:V[],c:number,top=c)=>{
            for(let i=1;i<a.length;i++)b.quad(a[i-1],a[i],q[i],q[i-1],c,top);
        };
        const h=d.rise+.009,edge=curve(0,h);
        // Fan out the curved part only. The straight bays share exact seams.
        const mid=point(d.turnU,d.turnV,h);
        const deck=(u:number,v:number)=>point(u,v,h);
        b.quad(deck(-d.half,d.shore),deck(0,d.shore),edge[1],edge[0],0xb6b0a4);
        b.quad(deck(0,d.shore),deck(d.turnU,d.shore),edge[2],edge[1],0xb6b0a4);
        for(let i=3;i<edge.length-1;i++)b.quad(mid,edge[i],edge[i-1],mid,0xd7d2c6);
        b.quad(deck(d.turnU,d.shore),edge[edge.length-1],edge[edge.length-2],mid,0xd7d2c6);
        const tile=(u:number,k:number)=>{
            const get=(a:number,t:number)=>point(a,d.shore+(d.terrace-d.shore)*t+Math.min(a,0)*d.skew*t,h+.006);
            for(let j=0;j<10;j++){
                const c=tint(0xd7d2c6,.975+.044*this.rand());
                b.quad(get(u,j/10),get(k,j/10),get(k,(j+1)/10-.0015),get(u,(j+1)/10-.0015),c);
            }
        };
        for(const [left,right,n] of [[-d.half,0,12],[0,d.turnU,8]]) {
            const w=(right-left)/n;
            for(let i=0;i<n;i++)tile(left+w*i+.008,left+w*(i+1)-.008);
        }
        // Half a tread on either end centres each riser on the continuous
        // walking grade. There is no barrier between the two open edges.
        const run=(d.base-d.terrace)/d.tiers;
        for(let j=0;j<=d.tiers;j++){
            const inner=Math.max(0,j-.5)*run,outer=Math.min(d.tiers,j+.5)*run;
            const y=h-j*d.rise/d.tiers;
            strip(curve(inner,y),curve(outer,y),j%2?0xc1bcb2:0xcec9bf);
            if(j===d.tiers)break;
            strip(curve(outer-.064,y+.006),curve(outer+.005,y+.006),0xe4dfd4);
            strip(curve(outer,y+.005),curve(outer,y-d.rise/d.tiers-.002),0x817e7b,0x696967);
        }
        // Cap the short return *behind* the turn from Guihua Bridge.
        // Its low planting bed ends flush with the bottom tread.
        const last=edge.length-1,start=d.half-.18,end=apronEdge(d.base-d.terrace)[last][0];
        const width=end-start,midU=(end+start)/2;
        const a=diningPoint(start,d.shore-.74),q=diningPoint(end,d.shore-.74);
        this.beam(b,a.x,Y+d.rise+.17,a.z,q.x,Y+d.rise+.17,q.z,1.52,2.24,0xb29e85);
        this.beam(b,a.x,Y+d.rise+.239,a.z,q.x,Y+d.rise+.239,q.z,1.577,.114,0xebdfc7);
        this.solid(-midU,d.shore-.74,width,1.55,d.rise+.64);
        for(let i=0;i<8;i++){
            const p=diningPoint(start+width*(i+.5)/8,d.shore-.772);
            b.oval(p.x,Y+d.rise+.401,p.z,.427,.336,.557,i%2?0x61933f:0x719646,7,i);
        }
        b.flush();
    }

    private roofAndBase(b:Batch) {
        // The roof in A01 is set back from the gold letters. Its sloped
        // blue cover follows the angled ends of the high central bay.
        const end=(s:number):V[]=>[
            [s*10.348,14.153,-1.491],[s*7.827,14.153,-.311],[0,14.153,.495],
            [0,14.985,-3.927],[s*7.87,14.985,-3.927],[s*10.348,14.153,-7.803]
        ];
        for(const s of both) {
            const [a,c,e,f,g,q]=end(s);
            const p:V=[s*7.827,14.153,-8.81],r:V=[0,14.153,-8.81];
            for(const [i,face] of [[a,c,g,g],[c,e,f,g],[a,g,q,q],[q,g,p,p],[g,f,r,p]].entries()){
                const [u,v,w,k]=s<0?face:face.slice().reverse();
                b.quad(u,v,w,k,[0x458bb4,0x357fb4,0x296593,0x488cb3,0x3b78a1][i]);
            }
            this.beam(b,...a,...q,.141,.483,0x2e5f75);
            this.beam(b,...q,...p,.144,.396,0x3f6f82);
            this.beam(b,...p,...r,.143,.411,0x386782);
        }
        b.box(0,14.972,-3.927,15.841,.138,.138,0x82bac9);

        // Plinth on the sloping service lane. Recessed grilles sit above
        // the lower grade and disappear into the bank at its higher end.
        for(let j=0;j<6;j++)for(let i=0;i<17;i++){
            const a=-15.487+i*1.998;
            b.box(a,-.298-j*.596,-9.827,1.98,.574,.088,(i+j)%3?0x9a7868:0x94715e);
        }
        b.box(.51,.134,-9.881,34.11,.285,.286,0xc0ac98);
        for(let i=0;i<8;i++){
            const a=-7.117+i*2.925;
            b.box(a,-.839,-9.901,1.792,.868,.109,0x644d43);
            for(let k=0;k<5;k++)b.box(a,-.55-k*.148,-9.978,1.608,.094,.074,0x6e7873);
            b.box(a,-1.283,-9.901,1.902,.116,.32,0xb3a18b);
        }
        for(const a of [-9.67,5.956,15.41]){
            b.lathe(a,-Y,-9.97,[[0,.089,.089],[Y+13.95,.095,.095]],0x9b9b8c);
            for(let j=0;j<6;j++)b.box(a,-1.17+j*2.818,-9.959,.223,.088,.257,0x686c66);
        }
    }

    private masonry(b:Batch) {
        // The rear wall rests on the hillside above the tree-lined service lane.
        b.box(.51,-Y/2,-5.89,33.98,Y,7.81,0x88624f);
        b.box(.51,6.895,-5.89,33.98,13.79,7.81,brick);
        this.solid(.51,-5.89,33.98,7.81,14.22);
        b.box(.51,13.88,-5.843,34.32,.236,8.234,0x70594d);
        for(let i=0;i<10;i++){
            const x=-15.087+i*2.824;
            for(let j=0;j<3;j++){
                const y=2.63+4.133*j;
                b.box(x,y,-9.819,2.362,2.171,.117,0x3d5e6b);
                b.box(x,y+.665,-9.877,2.365,.711,.081,0x5d7b7f);
                for(const v of [-.516,.516])b.box(x+v,y,-9.919,.081,2.21,.083,0x9baba7);
                b.box(x,y-1.157,-9.911,2.482,.19,.24,0xbcb4a0);
            }
        }
        // Short left cheek, then a return to the annex on the right.
        for(const s of both) {
            b.box(s*13.456,6.886,-1.213,6.048,13.772,1.581,brick);
            this.solid(s*13.456,-1.213,6.048,1.581,13.81);
            b.box(s*13.464,13.782,-.449,6.17,.126,.214,0x783a2a);
            b.box(s*13.49,4.765,-.171,6.253,.181,.821,0x253a50);
        }
        // Notice case above the low end of the ramp, separate from the doors.
        b.box(-15.04,2.56,-.352,2.411,1.029,.19,0x3e555c);
        b.panel(-15.04,2.56,-.249,2.276,.93,0x638486,0x91a99f);
        for(let j=0;j<4;j++)b.panel(-15.76+.48*j,2.55,-.243,.411,.628,0xb9c6be);
        // Long window bands on the wall following the trees and the lake.
        const wall=-d.half;
        const pane=(z:number,y:number,w:number,h:number,out:number,c:number,top=c)=>{
            const x=wall-out;
            b.quad([x,y-h/2,z-w/2],[x,y-h/2,z+w/2],[x,y+h/2,z+w/2],[x,y+h/2,z-w/2],c,top);
        };
        for(const z of [-9.31,-5.25,-1.04])
            b.box(wall-.093,7.049,z,.228,13.48,.329,0xd1c8b3);
        for(let level=0;level<3;level++){
            const y=level*4.083+2.935;
            for(let j=0;j<2;j++){
                const z=-7.28+j*4.138;
                pane(z,y,3.8,2.38,.037,0x3e3834);
                for(let k=0;k<5;k++){
                    const q=z+(k-2)*.739;
                    pane(q,y,.707,2.243,.056,0x213c44,k%2?0x749395:0x5b7c83);
                    pane(q,y+.63,.745,.049,.063,frame);
                }
                b.box(wall-.102,y-1.17,z,.238,.106,3.845,0xc09879);
            }
        }
        for(let j=0;j<7;j++)pane(-7.3,1.035+j*.083,3.438,.054,.049,0x46494a);
        // Circular high light and a thin metal return above the planted end.
        const round=(radius:number,z:number,x:number,c:number)=>{
            const pt=(k:number):V=>[wall-x,5.008+Math.cos(k*tau/24)*radius,z+Math.sin(k*tau/24)*radius];
            for(let i=0;i<24;i+=2)b.quad([wall-x,5.008,z],pt(i),pt(i+1),pt(i+2),c);
        };
        round(.674,-3.181,.076,0xeee5d6);
        round(.574,-3.181,.088,0x324e56);
        for(let j=-2;j<=2;j++)pane(-3.18,5.008+j*.17,1.099-j*j*.067,.044,.097,frame);
        b.box(wall-.431,4.765,-5.054,1.014,.16,9.495,0x304452);
        this.solid(wall-.431,-5.054,1.014,9.495,4.85,4.68);
    }

    private doorSteps(b:Batch) {
        const n=3,runStep=(d.second-d.top)/n;
        for(let i=0;i<n;i++){
            const q=d.second-(i+.5)*runStep,k=d.rise+(i+1)*d.step/n;
            b.box(0,k/2,q,2*d.divider,k,runStep+.002,0x948e85);
            b.box(0,k+.003,q,2*d.divider,.016,runStep-.009,0xb5b0a8);
            b.box(0,k+.013,q+runStep*.438,2*d.divider,.018,.071,0xe4dfce);
        }
        b.box(0,high*.5,(d.top-.682)/2,d.divider*2,high,d.top+.682,0xc4bfb2);
        this.beam(b,-d.rampFoot,d.rise+.012,.858,-d.divider,high+.012,.858,2.612,.18,0xa09a92);
        b.quad([-d.rampFoot,d.rise,d.top],[-d.divider,d.rise,d.top],[-d.divider,high,d.top],[-d.rampFoot,d.rise,d.top],0x948b84);
        const run=d.rampFoot-d.divider;
        this.solid(-d.divider-run/2,d.top,run,.108,high+1.07);
        this.solid(d.divider,(d.second-.53)/2,.157,d.second+.53,high+1.076);
        // Close the exposed end of the three risers. At the far corner the
        // side ramp meets the top landing, so do not rail across the turn.
        this.solid(-d.divider,(d.second+d.top)/2,.134,d.second-d.top,high+.86);
        for(let i=0;i<3;i++){
            const q=d.second-i*(d.second-d.top)/2,k=d.rise+i*d.step/2;
            b.box(-d.divider,k+.421,q,.079,.848,.078,frame);
        }
        for(const k of [.411,.85])
            this.beam(b,-d.divider,d.rise+k,d.second,-d.divider,high+k,d.top,.083,.071,frame);
        for(const z of [-.256,d.top]){
            for(let i=0;i<=6;i++){
                const x=-d.rampFoot+run*i/6,h=d.rise+d.step*i/6;
                b.box(x,h+.514,z,.065,1.028,.065,frame);
            }
            for(const k of [.343,.691,1.019])
                this.beam(b,-d.rampFoot,d.rise+k,z,-d.divider,high+k,z,.069,.067,frame);
        }
        for(let j=0;j<3;j++)b.box(d.divider,high+.312*j+.045,1.77,.071,.069,4.396,frame);
        for(let j=0;j<4;j++)b.box(d.divider,d.rise+.617,.025+j*1.289,.082,1.228,.081,frame);
        // Removable queuing ribbons. Keep the central and outside lanes
        // clear all the way across the landing, in either direction.
        for(const s of both) {
            const q=5.416;
            for(let i=0;i<5;i++) {
                const x=s*(2.091+i*1.63);
                b.lathe(x,d.rise,q,[[0,.188,.188],[.078,.132,.132],[.09,.032,.032],[.956,.036,.036],[.988,.068,.068]],0xa0aaa8);
                if(i===4)continue;
                this.beam(b,x,d.rise+.917,q,x+s*.815,d.rise+.82,q,.037,.075,0xb33531);
                this.beam(b,x+s*.815,d.rise+.82,q,x+s*1.63,d.rise+.917,q,.037,.075,0xb33531);
            }
            this.solid(s*5.351,q,6.581,.15,d.rise+.988);
        }
    }

    private entrance(b:Batch,signs:Node) {
        // Dark ground-floor doors behind the curved upper facade.
        b.box(0,2.63,-1.099,20.923,5.233,1.772,0x273f48);
        this.solid(0,-1.099,20.923,1.772,5.35);
        for(let i=-7;i<=7;i++){
            const x=i*1.387;
            b.panel(x,2.974,-.192,1.33,3.405,0x131f29,i%3===1?0x3e6264:0x2b4449);
            b.box(x+.683,3.011,-.16,.066,3.553,.098,0x805447);
            for(const h of [1.291,3.965])b.box(x,h,-.143,1.372,.079,.083,0x835146);
            b.box(x,2.661,-.142,1.34,.087,.022,0x9e3429);
            b.box(x+.509,2.331,-.106,.048,.57,.054,0xc1a278);
            if(i%3===0){
                b.box(x,4.081,-.144,1.229,.331,.12,0xd0b58a);
                b.panel(x,4.081,-.077,1.14,.24,0xe0cda9);
            }
        }
        for(const s of both) {
            const x=s*4.32;
            b.box(x,3.363,-.113,.712,.6,.11,0x982823);
            this.color.sign(signs,'入口',x,3.368,-.052,.554,.312,'#fff4cf');
        }
        for(let i=0;i<32;i++){
            const a=-10.72+i*.67,q=a+.67,v=arc(a),t=arc(q);
            const curtain=(y:number,h:number,c:number,top=c,dz=0)=>{
                b.quad([a,y,v+dz],[q,y,t+dz],[q,y+h,t+dz],[a,y+h,v+dz],c,top);
            };
            for(let j=0;j<2;j++){
                const k=4.683+j*4.283;
                curtain(k,.836,0x8b9fa1,0xd4d4c6);
                curtain(k+.836,3.447,i%5<2?0x1a353f:0x214551,i%7===3?0x5a7b80:0x3a5e66);
                curtain(k+.937,.807,0x183944,0x254755,.014);
                for(const dy of [.02,.798,1.71,3.557])curtain(k+dy,.066,0x203e51,0x415e6b,.026);
                for(let n=0;n<3;n++){
                    const x=a+(n+.5)*.217;
                    b.panel(x,k+1.312,arc(x)+.047,.033,.735,0x789296);
                }
            }
            curtain(13.249,1.141,0x879ea6,0xd0d4cf);
            curtain(14.391,.145,0x445d6a);
            b.box(a,9.631,v+.056,.053,9.745,.075,0x294e62);
            if(i%8===4) {
                b.lathe(a,0,v+.137,[[high,.206,.206],[4.683,.206,.206],[4.698,.247,.247],[14.453,.229,.229]],silver,10);
                this.solid(a,v+.137,.434,.434,14.454);
            }
            b.quad([a,4.681,-2.01],[q,4.681,-2.01],[q,4.681,t],[a,4.681,v],0x34454e);
            b.quad([a,14.495,v],[q,14.495,t],[q,14.495,-2.01],[a,14.495,-2.01],0x718589);
        }
        this.solid(0,-.111,20.914,2.738,14.491,4.668);
        for(const x of [-7.873,7.873]){
            b.box(x,5.159,arc(x)+.563,4.496,.549,.128,0xa52d25);
            this.color.sign(signs,x<0?'勤洗手  讲卫生':'节约粮食',x,5.161,arc(x)+.652,3.581,.398,'#fff1ce');
        }
        // Gold individual letters on thin mounts above the parapet (F01).
        for(let i=0;i<4;i++) {
            const x=(i-1.5)*2.607;
            for(const s of both)b.box(x+s*.36,14.981,arc(x)-.054,.043,1.272,.043,0x827552);
            this.color.sign(signs,'光洁食府'[i],x,15.532,arc(x)+.012,1.517,1.572,'#f2ce76',{script:true});
        }
    }

    private annex() {
        const b=this.batch('光洁食府 · 临场侧翼与蓝檐');
        const {west,east,front,back}=d.wing;
        const x=(west+east)/2,z=(front+back)/2,w=east-west,depth=back-front;
        const h=12.83,top=Y+h;
        b.box(x,Y*.5,z,w,Y,depth,0x90604b);
        b.box(x,Y+h/2,z,w,h,depth,0xad6047);
        b.box(x,top+.148,z,w+.28,.321,depth+.31,0x846357);
        b.box(x,top+.327,z,w-.42,.116,depth-.38,0x9a948a);
        b.box(x,top+.282,front,w+.28,.372,.28,0x964f3b);
        this.map.wall(x,z,w,depth,top+.45);
        // Short face toward the courts, long bands opening into the forecourt.
        for(const t of both){
            const end=t<0?front:back;
            for(let i=-1;i<=1;i++){
                const a=x+i*2.57;
                for(let k=0;k<3;k++){
                    const y=Y+2.634+3.904*k;
                    b.box(a,y,end+t*.038,1.382,1.87,.133,0x724338);
                    b.box(a,y,end+t*.096,1.205,1.746,.084,0x37565d);
                    b.box(a,y+.42,end+t*.146,1.203,.051,.068,frame);
                    b.box(a,y,end+t*.146,.069,1.755,.058,frame);
                    b.box(a,y-.953,end+t*.111,1.481,.102,.331,0xc2ac90);
                }
            }
            const wall=t<0?west:east,n=t<0?5:3,last=t<0?back:-87.47;
            const pitch=(last-front)/n;
            for(let j=0;j<n;j++){
                const q=front+(j+.5)*pitch;
                b.box(wall, Y+h*.5,q-pitch*.5+.113,.253,h,.299,j%2?0xbe765b:0xd0b698);
                for(let k=0;k<3;k++){
                    const y=Y+2.75+3.857*k;
                    b.box(wall+t*.058,y,q,.121,1.539,pitch-.522,0x274952);
                    b.box(wall+t*.11,y+.395,q,.059,.701,pitch-.553,0x557780);
                    for(let i=-2;i<=2;i++)
                        b.box(wall+t*.139,y,q+i*(pitch-.576)/5,.079,1.586,.048,frame);
                    b.box(wall+t*.117,y-.814,q,.279,.132,pitch-.452,0xbd997b);
                }
            }
        }
        // Covered serving windows and the pale end bay in the side view.
        const a=-97.21,q=-87.69,m=(q+a)/2;
        b.box(east+.93,Y+4.39,m,2.464,.253,q-a+.721,0x26394c);
        b.box(east+1.037,Y+4.557,m,2.357,.121,q-a+.76,0x46789a);
        b.box(east+2.166,Y+4.392,m,.117,.23,q-a+.811,0x193b55);
        this.map.wall(east+.99,m,2.582,q-a+.831,Y+4.62,Y+4.25);
        for(let i=0;i<=4;i++){
            const u=a+i*(q-a)/4;
            b.box(east+1.915,Y+2.479,u,.096,3.777,.102,0x637071);
            this.beam(b,east+1.916,Y+3.759,u,east+1.24,Y+4.299,u,.069,.067,frame);
            this.block(east+1.915,u,.123,.127,3.82);
            if(i===4)continue;
            b.box(east+.206,Y+1.668,u+1.19,.368,1.879,2.283,0xd2cdc3);
            b.box(east+.328,Y+2.533,u+1.19,.647,.11,2.357,0xe3d9c4);
            for(let k=0;k<6;k++)b.box(east+.239,Y+2.702+k*.184,u+1.19,.103,.164,2.276,0x739196);
        }
        this.map.wall(east+.221,m,.479,q-a,Y+3.83);
        b.box(east+.95,Y+2.308,a,2.017,3.18,.183,0xd7d2c1);
        b.box(east+.95,Y+2.826,a-.104,1.803,1.324,.129,0x506e7c);
        for(let j=0;j<8;j++)b.box(east+.95,Y+2.249+j*.16,a-.178,1.69,.131,.049,0x91a9ad);
        b.box(east+.95,Y+2.111,a-.144,2.037,.119,.347,0xe1dccb);
        this.map.wall(east+.95,a,2.017,.316,Y+4.03);
        this.shade.flat(east+1.076,Y+d.rise+.043,m,2.192,q-a,0x343742);
        b.flush();
    }

    // In the pass back towards the lake the trunks stand in separate low
    // stone beds, keeping two through walks on either side of the grove.
    private grove() {
        const b=this.batch('光洁食府 · 石坪与树下长凳');
        for(let j=0;j<5;j++){
            const z=-100.9+j*1.91;
            for(let i=0;i<17;i++){
                const x=-89.44+i*1.676;
                if(height(z+.96,x) > Y+.04)continue;
                b.flat(x,Y+.027,z,1.656,1.892,tint(0xd9d2c3,.981+this.rand()*.046));
            }
        }
        for(const [x,z] of [[-60.23,-97.41],[-64.716,-99.583],[-60.677,-100.714]]){
            b.box(x,Y+.112,z,1.936,.223,1.743,0x797569);
            b.box(x,Y+.238,z,1.993,.083,1.803,0xb6ae99);
            b.box(x,Y+.279,z,1.671,.045,1.48,0x7c9342);
            this.block(x,z,1.99,1.81,.28);
            this.tree(b,x,z,2.16,this.rand()>.5?0x4e8246:0x3d7440,Y+.235,1.3);
            const q=z+.957;
            for(const s of both)b.box(x+s*.694,Y+.241,q,.149,.482,.442,0x545351);
            for(let k=-2;k<=2;k++)
                b.box(x,Y+.492,q+k*.108,2.36,.093,.098,k%2?0x994434:0xb35e40);
            this.block(x,q,2.358,.549,.54);
        }

        // Three separate bins by the short brick wall on the approach.
        const run=[0x257569,0xcf692c,0x2f7484];
        const root=group(this.root,'食堂侧墙 · 分类桶',d.x,Y,d.z);
        root.setRotationFromEuler(0,180-d.angle*180/Math.PI,0);
        const bins=new Batch(root,this.color.solid);
        for(let i=0;i<run.length;i++){
            const q=.671+i*.692,c=run[i],x=-16.93;
            bins.box(x,d.rise+.468,q,.566,.912,.58,c);
            bins.box(x,d.rise+.956,q,.632,.118,.615,tint(c,1.13));
            bins.box(x-.249,d.rise+.941,q,.167,.051,.578,0x394e4e);
            bins.box(x+.289,d.rise+.637,q,.016,.157,.326,0xeee7ce);
            for(const s of both)bins.box(x+.165,d.rise+.087,q+s*.277,.184,.154,.086,0x353638);
        }
        this.solid(-16.93,1.364,.625,2.027,d.rise+1.029);
        bins.flush();
        b.flush();
    }
}
