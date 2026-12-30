import { Node } from 'cc';
import { Palette, Batch, group } from './Geometry';
import { CampusMap } from './CampusMap';
import { Student, Uniform } from './Student';
import { Walker, clamp, height } from './WalkPhysics';
import { Journal } from './Journal';
import { Soundscape } from './Soundscape';
import { Location, direction, distance, lapMarks, seconds, trackRadius, ballCourt, hoopZ } from './Guide';

class Classmate {
    private player=new Walker();
    private actor:Student;
    constructor(parent:Node,paint:Palette,readonly name:string,readonly line:string,
        private a:Location,private b:Location,uniform:Uniform,bag:number,private offset:number) {
        this.actor=new Student(parent,paint,uniform,bag,0xf1d59f);
    }
    get location(){return this.player;}
    update(p:Walker,time:number,dt:number) {
        const w=this.player;
        const len=distance(this.a,this.b), t=(time*1.08+this.offset)%(len*2+9);
        const f=t<len+4.5?clamp(t/len,0,1):clamp(2+(4.5-t)/len,0,1);
        const dx=this.b.x-this.a.x,dz=this.b.z-this.a.z;
        w.x=this.a.x+dx*f;w.z=this.a.z+dz*f;
        const speed=f===0||f===1?0:1.08;
        w.facing=Math.atan2(-dx,-dz)+(t>=len+4.5?Math.PI:0);
        w.stride+=speed*dt*4.8;
        this.actor.pose(w,speed,dt,time,distance(p,w)<47 && distance(p,w)>.53);
    }
}

export class SchoolLife {
    private friends:Classmate[];
    private lap=-1;
    private timer=0;
    private charge=-1;
    private shot?:{x:number;z:number;t:number;hit:boolean;endZ:number};
    private shadow:Node;
    prompt='';
    activity='';
    get meter(){return this.charge<0?-1:1-Math.abs(this.charge%2-1);}

    constructor(parent:Node, paint:Palette, private map:CampusMap, private journal:Journal,
        private sound:Soundscape, private say:(message:string)=>void) {
        this.friends=[
            new Classmate(parent,paint,'小林','台阶上开花的时候，站在下面就能拍到三面旗。',{x:-5,z:-7},{x:-5,z:-19},'grey',0x8f4943,3),
            new Classmate(parent,paint,'阿沐','沿湖能走到瀑布。去宿舍一楼吃饭的话，从球台左边穿过两排树。',{x:-62,z:-57.4},{x:-73.66,z:-57.4},'green',0x388882,5),
            new Classmate(parent,paint,'小陈','跑道白线旁可以计时。先往右跑，别切进草坪哦。',{x:63,z:-9},{x:85,z:-9},'grey',0x956539,13),
            new Classmate(parent,paint,'小周','沿着斜廊往上走，两栋楼中间的池子里有座小假山。',{x:-10,z:-132},{x:12,z:-132},'green',0x556197,15),
            new Classmate(parent,paint,'阿禾','按 J 翻开相册，里面有毕业那天的拍照线索。',{x:6,z:-15},{x:6,z:-35},'grey',0x9e4445,7)
        ];
        this.shadow=group(parent,'篮球投影');
        const shade=new Batch(this.shadow,paint.shadow,.45);
        shade.disc(0,0,0,.19,.13,0x1d302d);shade.flush();
    }
    cancel() {
        this.lap=-1;this.charge=-1;this.shot=undefined;
        this.prompt='';this.activity='';
    }
    private nearby(p:Walker) {return this.friends.find(f=>distance(f.location,p)<2.75 && Math.abs(height(f.location.z,f.location.x)-height(p.z,p.x,p.belowBridge))<1.2);}
    private court(p:Walker) {return Math.abs(p.x-ballCourt.x)<6.7&&Math.abs(p.z-ballCourt.z)<7;}
    private promptFor(p:Walker) {
        if(this.charge>=0)return '在金色区间出手';
        if(this.lap>=0)return '结束计时';
        if(this.court(p)&&!this.shot)return '开始投篮';
        if(distance(p,lapMarks[3])<3.9)return '跑一圈 · 开始计时';
        const f=this.nearby(p);
        return f?'和'+f.name+'说话':'';
    }
    interact(p:Walker) {
        if(this.lap>=0) {this.lap=-1;this.say('已停止本次计时');return;}
        if(this.charge>=0) {
            const e=this.meter-.72;
            this.shot={x:p.x,z:p.z,t:0,hit:Math.abs(e)<=.105,endZ:hoopZ-e*7.6};
            this.charge=-1;return;
        }
        if(this.court(p)&&!this.shot) {
            this.charge=0;p.yaw=Math.atan2(ballCourt.x-p.x,p.z-hoopZ);p.pitch=-.135;p.facing=-p.yaw;
            return;
        }
        if(distance(p,lapMarks[3])<3.9) {
            p.yaw=Math.PI/2;p.pitch=.18;this.timer=0;this.lap=0;
            this.say('沿红色跑道跑一圈，按方向提示经过四处标记');return;
        }
        const f=this.nearby(p);
        if(f)this.say(f.name+'说，'+f.line);
    }
    private run(p:Walker,dt:number) {
        const r=trackRadius(p);
        if(r<14.63 || r>22.75){this.lap=-1;this.say('已离开跑道，回白线处可重新计时');return;}
        this.timer+=dt;
        const target=lapMarks[this.lap];
        this.activity='跑圈 '+seconds(this.timer)+'　'+direction(p,target)+' 第 '+(this.lap+1)+' / 4 段';
        if(distance(p,target)>4.2)return;
        this.sound.chime();
        if(++this.lap===4) {
            this.lap=-1;
            const best=this.journal.best;
            if(!best||this.timer<best) this.journal.best=this.timer;
            this.say('跑完一圈！ '+seconds(this.timer)+'　最佳 '+seconds(this.journal.best));
            this.journal.save(p);
        }
    }
    private basketball(p:Walker,dt:number) {
        const ball=this.map.districts.ball, y=height(ballCourt.z);
        let x=ballCourt.x,z=ballCourt.z,h=.195;
        if(this.charge>=0) {
            this.charge+=dt*1.34;
            x=p.x+.28;z=p.z-.37;h=1.3;
            this.activity='投篮　'+this.journal.baskets+' / '+this.journal.tries;
        }
        const s=this.shot;
        if(s) {
            const flight=1.4;
            s.t+=dt;
            const k=s.t/flight;
            x=s.x+(ballCourt.x-s.x)*Math.min(1,k);
            z=s.z+(s.endZ-s.z)*Math.min(1,k);
            h=1.45+1.6*k+4.905*s.t*(flight-s.t);
            if(h<.165) {
                this.sound.bounce();
                this.journal.tries++;
                if(s.hit){this.journal.baskets++;this.sound.chime();}
                this.say((s.hit?'空心入网！':s.endZ<hoopZ?'投重了，再试试':'差一点，力度再大些')+
                    '　命中 '+this.journal.baskets+' / '+this.journal.tries);
                this.journal.save(p);this.shot=undefined;h=.165;
            }
        }
        ball.setPosition(x,y+h,z);ball.setRotationFromEuler(0,0,(s?.t||0)*640);
        this.shadow.setPosition(x,y+.054,z);
    }
    get locked(){return this.charge>=0;}
    update(p:Walker,time:number,dt:number) {
        this.activity='';
        this.friends.forEach(f=>f.update(p,time,dt));
        this.map.districts.ripples.setPosition(Math.sin(time*.55)*.35,0,Math.cos(time*.46)*.15);
        // One repeating row of glints travels down the tilted sheet of water.
        const drop=(time*2.77)%.85;
        this.map.districts.cascade.setPosition(0,-drop,.124*drop);
        if(this.lap>=0)this.run(p,dt);
        this.basketball(p,dt);
        this.prompt=this.promptFor(p);
    }
}
