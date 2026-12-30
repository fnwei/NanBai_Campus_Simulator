import { Node } from 'cc';
import { Batch, Palette, group, V, tau, tint } from './Geometry';
import { Walker, height, bank, gardenSlope, westGround, westLevelEdge, academy, homes, falls } from './WalkPhysics';

export type Uniform='grey'|'green';
const ink=0x27334a, white=0xfff6df, skin=0xf6c59c, hair=0x392d2f;

// Separate pivots let the two knees, shoulders and elbows move independently.
export class Student {
    private root:Node;
    get visible(){return this.root.active;}
    private chest:Node;
    private legs:Node[]=[];
    private arms:Node[]=[];
    private knees:Node[]=[];
    private elbows:Node[]=[];
    private step=0;
    private shade:Node;
    private shadeTilted=false;
    constructor(parent:Node, paint:Palette, uniform:Uniform='grey', bag=0xb96830, trim=0xf3a53b) {
        this.root=group(parent,uniform==='green'?'学生 · 绿身灰袖':'学生 · 灰身绿袖');
        this.shade=group(parent,'脚下投影');
        const shadow=new Batch(this.shade,paint.shadow,.33);
        shadow.disc(-.17,0,-.08,.54,.29,0x373446);
        shadow.disc(0,.004,0,.26,.22,0x373446);
        shadow.flush();
        this.chest=group(this.root,'校服与背包',0,.84,0);
        const b=new Batch(this.chest,paint.solid);
        // D17, C16 and C18. Both jackets have the same snap placket and
        // striped ribbing. The grey and green panels exchange places.
        const green=0x276043,grey=0xc9c7bf,red=0xac3d36;
        const body=uniform==='green'?green:grey,cloth=uniform==='green'?grey:green;
        const edge=tint(body,.74);
        b.lathe(0,0,0,[[.07,.196,.142],[.117,.223,.16],[.207,.229,.161],
            [.409,.239,.16],[.473,.224,.145],[.516,.173,.117],[.526,.105,.081]],body,12);
        const rib=(mesh:Batch,y:number,rx:number,rz:number,h:number)=>{
            const ring=(lo:number,hi:number,c:number)=>mesh.lathe(0,y,0,
                [[lo*h,rx,rz],[hi*h,rx,rz]],c,12);
            ring(0,.16,green);ring(.16,.41,white);ring(.41,.68,red);ring(.68,1,white);
        };
        rib(b,.019,.202,.15,.066);
        b.lathe(0,0,0,[[.018,0,0],[.019,.2,.148],[.084,.2,.148],[.087,.212,.153]],edge,12);
        b.oval(0,.55,0,.1,.13,.095,skin);
        rib(b,.498,.13,.115,.052);
        b.lathe(0,0,0,[[.549,.13,.115],[.55,.092,.088]],green,12);
        b.box(0,.294,-.152,.029,.406,.011,edge);
        b.box(.005,.294,-.157,.021,.4,.007,body);
        for(let k=0;k<5;k++)b.oval(0,.118+k*.085,-.163,.009,.01,.006,0x434443,6);
        // Small round chest patch, tipped to follow the front of the jacket.
        const patch=(u:number,v:number,d:number):V=>[-.082+u,.361+v,-.142-u*.43-d];
        for(let k=0;k<16;k++) {
            const rim=(i:number)=>patch(.035*Math.sin(i*tau/16),.038*Math.cos(i*tau/16),.01);
            b.quad(patch(0,0,.01),rim(k),rim(k+1),patch(0,0,.01),white);
        }
        const stitch=(x:number,y:number,u:number,v:number)=>{
            const a=.0046/Math.hypot(u-x,v-y),dx=(v-y)*a,dy=(x-u)*a;
            // Viewed from -Z, screen-right is -X. Mirror the stitch
            // coordinates so the front face and the mark both face out.
            const p=(l:number,k:number,s:number)=>patch(-l-s*dx,k+s*dy,.014);
            b.quad(p(x,y,1),p(u,v,1),p(u,v,-1),p(x,y,-1),red);
        };
        stitch(-.008,.023,.004,.018);
        stitch(-.018,.01,.014,.009);
        stitch(.014,.009,-.012,-.009);
        stitch(-.012,-.009,.003,-.017);
        stitch(.003,-.017,.019,-.017);
        b.oval(0,.744,-.013,.204,.222,.197,skin,10);
        b.oval(0,.827,.022,.223,.207,.216,hair,11);
        b.oval(0,.739,.088,.213,.17,.16,hair,10);
        for(let i=-2;i<=2;i++) {
            b.oval(i*.073,.883+.019*i,-.129,.092,.103,.092,i%2?hair:0x483334);
        }
        if(uniform==='green') {
            b.oval(0,.842,.221,.093,.089,.082,0x722e2c,9);
            b.oval(0,.748,.284,.113,.172,.087,hair,9);
            b.oval(0,.626,.316,.086,.119,.067,0x412d2a,9);
        }
        for(const s of [-1,1]) {
            b.oval(s*.199,.729,-.018,.033,.056,.04,skin);
            b.oval(s*.082,.74,-.199,.02,.028,.012,0x3f3031);
            if(uniform==='green')b.oval(s*.178,.737,-.086,.036,.12,.044,hair);
            b.quad([s*.161,.15,-.111],[s*.17,.15,-.105],[s*.126,.24,-.135],[s*.115,.24,-.14],edge);
            b.box(.151*s,.346,-.122,.036,.284,.044,ink);
            b.box(.151*s,.497,0,.039,.049,.276,ink);
            b.box(.151*s,.423,.115,.039,.158,.046,ink);
            b.box(.151*s,.266,-.147,.038,.032,.011,0x7b8383);
        }
        // Keep the school bag below the shoulder yoke and above the hem.
        b.box(0,.26,.197,.303,.303,.143,ink);
        b.oval(0,.408,.192,.152,.049,.078,ink);
        b.box(0,.211,.273,.26,.14,.065,bag);
        b.box(0,.255,.28,.266,.051,.071,trim);
        b.box(0,.349,.271,.095,.043,.017,0xffdc88);
        b.box(.083,.244,.318,.018,.059,.012,white);
        b.flush();
        for (const s of [-1,1]) {
            const hip=group(this.root,'大腿',s*.106,.858,0);
            const calf=group(hip,'膝',0,-.387,0);
            const arm=group(this.chest,'肩',s*.236,.44,0);
            const fore=group(arm,'肘',s*.032,-.28,0);
            this.legs.push(hip);this.knees.push(calf);
            this.arms.push(arm);this.elbows.push(fore);
            const thigh=new Batch(hip,paint.solid);
            thigh.lathe(0,0,0,[[-.424,.09,.099],[-.16,.099,.111],[.01,.101,.128],[.074,0,0]],ink);
            thigh.flush();
            const shin=new Batch(calf,paint.solid);
            shin.lathe(0,0,0,[[-.382,.078,.078],[-.19,.088,.094],[0,.089,.097],[.034,0,0]],ink);
            shin.box(0,-.399,-.038,.163,.113,.276,white);
            shin.box(0,-.445,-.038,.167,.037,.29,0x445468);
            shin.box(0,-.38,.102,.16,.053,.019,green);
            shin.box(.081*s,-.396,-.029,.009,.029,.128,ink);
            shin.flush();
            const sleeve=new Batch(arm,paint.solid);
            sleeve.lathe(.016*s,0,0,[[-.305,.064,.07],[-.24,.077,.089],[-.123,.087,.103],
                [-.023,.092,.106],[.045,.071,.083],[.072,0,0]],cloth,10);
            sleeve.flush();
            const wrist=new Batch(fore,paint.solid);
            wrist.lathe(0,0,0,[[-.193,.062,.066],[-.162,.073,.081],[-.078,.071,.077],
                [-.017,.076,.083],[.039,.069,.066],[.058,0,0]],cloth,10);
            rib(wrist,-.241,.064,.07,.055);
            wrist.oval(0,-.271,0,.059,.085,.065,skin);
            wrist.flush();
        }
        this.hide();
    }
    hide() {
        this.root.active=false;
        this.shade.active=false;
    }
    pose(p:Walker, speed:number, dt:number, time:number, visible:boolean) {
        this.root.active=visible;
        this.shade.active=visible;
        const y=height(p.z,p.x,p.belowBridge);
        this.root.setPosition(p.x,y+.029,p.z);
        this.root.setRotationFromEuler(0,p.facing*180/Math.PI,0);
        this.shade.setPosition(p.x,y+.054,p.z);
        // Sample short distances at the raised approaches, never across
        // the seam between the upper and lower levels of the bridge.
        const {x,z}=p;
        const garden=x<gardenSlope.head+.4 && z<=bank.bridge && z>=westLevelEdge(x)-.4;
        const rear=(x< -56 && x> -99 && z< -76 && z> -103) ||
            (z<academy.rampStart && z>academy.back && Math.abs(x)<academy.half+academy.sideRun) ||
            (z<homes.front && z>homes.back && x<-60) || (z<falls.start && z>falls.top && x<falls.x+falls.half);
        if(garden||rear) {
            const d=garden?.4:.173;
            const f=garden?westGround:(a:number,q:number)=>height(q,a);
            const dx=(f(x+d,z)-f(x-d,z))/(2*d),dz=(f(x,z+d)-f(x,z-d))/(2*d);
            this.shade.setRotationFromEuler(-Math.atan(dz)*180/Math.PI,0,Math.atan(dx/Math.hypot(1,dz))*180/Math.PI);
        } else if(this.shadeTilted)this.shade.setRotationFromEuler(0,0,0);
        this.shadeTilted=garden||rear;
        this.step+=(Math.min(1.4,speed/1.65)-this.step)*(1-Math.exp(-15*dt));
        const phase=p.stride, moving=this.step;
        this.chest.setPosition(0,.848+.006*Math.sin(time*2.5)+Math.abs(Math.sin(phase))*.041*moving,0);
        this.chest.setRotationFromEuler(-5*moving,Math.cos(phase)*6*moving,0);
        for(let i=0;i<2;i++) {
            const sign=i*2-1, cycle=Math.sin(phase)*sign;
            this.legs[i].setRotationFromEuler((cycle*29+6)*moving,0,0);
            this.knees[i].setRotationFromEuler(-moving*(7+32*Math.max(0,sign*Math.cos(phase))),0,0);
            this.arms[i].setRotationFromEuler((-cycle*27-6)*moving,0,sign*2);
            this.elbows[i].setRotationFromEuler(9+moving*22,0,0);
        }
    }
}
