import { _decorator, Camera, Component, EffectAsset, profiler, Vec3 } from 'cc';
import { Palette } from './Geometry';
import { CampusMap } from './CampusMap';
import { Student } from './Student';
import { Walker, clamp, height } from './WalkPhysics';
import { Overlay, Panel } from './Overlay';
import { Journal } from './Journal';
import { SchoolLife } from './SchoolLife';
import { Soundscape } from './Soundscape';
import { places } from './Guide';
import { gameName, pageTitle } from './GameInfo';

@_decorator.ccclass('CampusWalk')
export class CampusWalk extends Component {
    @_decorator.property(EffectAsset) paint: EffectAsset | null = null;
    private map!:CampusMap;
    private camera!:Camera;
    private avatar!:Student;
    private uniforms!:Record<'grey'|'green',Student>;
    private ui!:Overlay;
    private life!:SchoolLife;
    private journal=new Journal();
    private sound=new Soundscape();
    private player=new Walker();
    private keys=new Set<string>();
    private drag:{x:number;y:number;id:number}|null=null;
    private panel:Panel='game';
    private photo=-1;
    private hidden=false;
    private elapsed=0;
    private nextSave=0;
    private boom=9.8;
    private intro=1;
    private previousTitle='';
    private look=new Vec3();

    start() {
        this.camera=this.node.scene.getComponentInChildren(Camera)!;
        const palette=new Palette(this.paint!);
        this.map=new CampusMap(this.node,palette);
        this.uniforms={grey:new Student(this.node,palette,'grey'),green:new Student(this.node,palette,'green')};
        this.previousTitle=document.title;
        document.title=pageTitle;
        this.ui=new Overlay(this.journal,c=>this.command(c));
        this.life=new SchoolLife(this.node,palette,this.map,this.journal,this.sound,s=>this.ui.notify(s));
        if(this.journal.restore(this.map,this.player)) {
            this.intro=0;this.boom=this.player.zoom;
            this.ui.notify('已回到上次的位置 · R 回到校门');
        }
        this.avatar=this.uniforms[this.journal.uniform];
        if(!this.journal.storage)this.ui.notify('存储不可用 · 当前可自由漫游');
        profiler.hideStats();
        // Capture events before Cocos consumes them on a focused canvas.
        window.addEventListener('keydown',this.down,true);
        window.addEventListener('keyup',this.up,true);
        window.addEventListener('blur',this.blur);
        window.addEventListener('pagehide',this.save);
        window.addEventListener('pointerdown',this.begin);
        window.addEventListener('pointermove',this.pan);
        window.addEventListener('pointerup',this.end);
        window.addEventListener('pointercancel',this.end);
        window.addEventListener('wheel',this.wheel,{passive:false,capture:true});
        window.addEventListener('contextmenu',this.contextMenu);
        if(gameCanvas())gameCanvas()!.style.touchAction='none';
        this.update(0);
        console.info('['+gameName+'] CampusWalk ready');
    }
    onDestroy() {
        if(this.life)this.save();
        this.ui?.destroy();this.sound.close();
        if(this.previousTitle) document.title=this.previousTitle;
        window.removeEventListener('keydown',this.down,true);
        window.removeEventListener('keyup',this.up,true);
        window.removeEventListener('blur',this.blur);
        window.removeEventListener('pagehide',this.save);
        window.removeEventListener('pointerdown',this.begin);
        window.removeEventListener('pointermove',this.pan);
        window.removeEventListener('pointerup',this.end);
        window.removeEventListener('pointercancel',this.end);
        window.removeEventListener('wheel',this.wheel,true);
        window.removeEventListener('contextmenu',this.contextMenu);
    }
    private save=()=>this.journal.save(this.player);
    private show(panel:Panel,photo=-1,confirm=false) {
        this.panel=panel;this.photo=photo;
        this.keys.clear();this.drag=null;
        this.save();
        this.ui.show(panel,this.player,this.hidden,photo,confirm);
        this.sound.mute(panel!=='game'||!this.journal.sound);
    }
    private visit(id:string,reset=false) {
        const site=places.find(s=>s.id===id);
        if(!site || !this.map.canStand(site.x,site.z))return;
        const p=new Walker();
        p.x=site.x;p.z=site.z;p.yaw=site.yaw;p.pitch=site.pitch;p.facing=-p.yaw;
        // Teleporting should never grant a completed there-and-back walk.
        if(!reset)p.returned=this.player.returned;
        p.reached=p.returned;
        this.player=p;this.life.cancel();
        this.intro=id==='entrance'?1:0;this.boom=p.zoom+3.4*this.intro;
        if(reset)this.journal.firstPerson=false;
        this.show('game');this.update(0);this.ui.notify(site.note);
    }
    private command=(code:string)=>{
        this.sound.unlock(this.journal.sound);
        const j=this.journal;
        if(code.startsWith('visit-')){this.visit(code.slice(6));return;}
        if(code.startsWith('photo-')){this.show('album',Number(code.slice(6)));return;}
        switch(code) {
        case 'pause':
            if(this.panel==='album' && this.photo>=0)this.show('album');
            else this.show(this.panel==='game'?'pause':'game');
            break;
        case 'home':case 'game':this.show(code);break;
        case 'map':case 'album':
            this.show(this.panel===code?'game':code);break;
        case 'album-list':this.show('album');break;
        case 'delete':this.show('album',this.photo,true);break;
        case 'delete-confirm':
            if(this.photo>=0&&!j.remove(this.photo))this.ui.notify('移除失败，请检查存储设置');
            this.show('album');break;
        case 'quest':
            j.challenge=!j.challenge;
            this.show('game');
            if(j.challenge&&this.hidden)this.command('hide');
            break;
        case 'sound':
            j.sound=!j.sound;this.sound.unlock(j.sound);this.show(this.panel);break;
        case 'uniform-grey':case 'uniform-green':
            this.avatar.hide();
            j.uniform=code==='uniform-green'?'green':'grey';
            this.avatar=this.uniforms[j.uniform];
            this.show(this.panel);break;
        case 'reset':this.visit('entrance',true);break;
        case 'view':
            j.firstPerson=!j.firstPerson;this.intro=0;
            this.ui.notify(j.firstPerson?'第一人称':'第三人称');this.save();break;
        case 'interact':this.intro=0;this.life.interact(this.player);break;
        case 'photo':
            this.sound.snap();j.shoot(this.player,s=>this.ui.notify(s));break;
        case 'hide':
            this.hidden=!this.hidden;
            this.map.labels.active=!this.hidden;
            this.ui.show('game',this.player,this.hidden);break;
        case 'run':this.ui.toggleSprint();break;
        }
    };
    private down=(e:KeyboardEvent)=>{
        if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
        this.sound.unlock(this.journal.sound);
        const bindings:Record<string,string>={Escape:'pause',KeyP:'pause',KeyM:'map',KeyJ:'album',
            KeyE:'interact',KeyR:'reset',KeyH:'hide',KeyV:'view',KeyC:'photo'};
        const code=bindings[e.code];
        if(this.panel!=='game'&&code!=='pause'&&code!=='map'&&code!=='album')return;
        if(code){e.preventDefault();this.command(code);return;}
        if(e.code.startsWith('Arrow')) e.preventDefault();
        this.keys.add(e.code);
    };
    private up=(e:KeyboardEvent)=>{this.keys.delete(e.code);};
    private blur=()=>{if(this.panel==='game')this.show('pause');};
    private begin=(e:PointerEvent)=>{
        this.sound.unlock(this.journal.sound);
        if(this.panel==='game' && e.target instanceof HTMLCanvasElement) {
            this.drag={x:e.clientX,y:e.clientY,id:e.pointerId};
        }
    };
    private end=(e:PointerEvent)=>{if(this.drag?.id===e.pointerId)this.drag=null;};
    private contextMenu=(e:Event)=>{if(e.target instanceof HTMLCanvasElement)e.preventDefault();};
    private pan=(e:PointerEvent)=>{
        if (!this.drag||this.drag.id!==e.pointerId||!e.buttons)return;
        const p=this.player;
        p.yaw+=(e.clientX-this.drag.x)*.005;
        p.pitch=clamp(p.pitch+(e.clientY-this.drag.y)*.0035,-.54,1.06);
        this.intro*=.8;
        this.drag.x=e.clientX;this.drag.y=e.clientY;
    };
    private wheel=(e:WheelEvent)=>{
        if(this.panel!=='game')return;
        e.preventDefault();
        this.player.zoom=clamp(this.player.zoom+Math.sign(e.deltaY)*.52,1.8,9.2);
        this.intro*=.7;
    };

    update(delta:number) {
        if(this.panel!=='game'||!this.life)return;
        const dt=Math.min(.1,delta);
        this.elapsed+=dt;
        const p=this.player, key=(k:string)=>this.keys.has(k)?1:0;
        const rotate=key('ArrowRight')-key('ArrowLeft'), tilt=key('ArrowDown')-key('ArrowUp');
        p.yaw+=rotate*dt*1.85;
        p.pitch=clamp(p.pitch+tilt*dt,-.54,1.06);
        const [u,v]=this.ui.stick;
        const reached=p.reached,returned=p.returned;
        const moved=this.life.locked?0:p.advance(this.map,key('KeyD')-key('KeyA')+u,key('KeyW')-key('KeyS')+v,
            !!(key('ShiftLeft')||key('ShiftRight')||this.ui.sprint),dt);
        if((!reached&&p.reached)||(!returned&&p.returned)) {
            this.sound.chime();this.ui.notify(p.returned?'已走完往返 · 按 M 探索校园':'到了旗台 · 转身看看来时的路');
        }
        if(moved||rotate||tilt||this.intro<1)this.intro=Math.max(0,this.intro-dt*.64);
        const blend=this.intro*this.intro*(3-2*this.intro);
        const targetY=height(p.z,p.x,p.belowBridge)+1.57+Math.min(.29,p.zoom*.045)+blend*1.36;
        const pitch=p.pitch-.097*blend;
        const dx=-Math.sin(p.yaw)*Math.cos(pitch),dy=Math.sin(pitch),dz=Math.cos(p.yaw)*Math.cos(pitch);
        if(this.journal.firstPerson) {
            const eye=height(p.z,p.x,p.belowBridge)+1.66;
            this.camera.node.setPosition(p.x,eye,p.z);
            this.camera.node.lookAt(this.look.set(p.x-dx,eye-dy,p.z-dz));
            this.boom=.15;
        } else {
            const zoom=p.zoom+3.4*blend;
            const available=this.map.clearance(p,targetY,dx,dy,dz,zoom);
            this.boom=Math.min(available,this.boom+(available-this.boom)*(1-Math.exp(-9*dt)));
            this.camera.node.setPosition(p.x+dx*this.boom,targetY+dy*this.boom,p.z+dz*this.boom);
            this.camera.node.lookAt(this.look.set(p.x,targetY,p.z));
        }
        const speed=dt?moved/dt:0;
        // A pole or the ramp divider can briefly pin the camera against
        // the avatar. Keep the sightline clear until the boom has recovered.
        const visible=this.boom>(this.avatar.visible?1.42:1.65);
        this.avatar.pose(p,speed,dt,this.elapsed,visible);
        this.map.flags.forEach((flag,i)=>flag.setRotationFromEuler(0,Math.sin(this.elapsed*2+i)*11,Math.sin(this.elapsed*3+i)*3));
        this.life.update(p,this.elapsed,dt);
        this.sound.update(p,this.elapsed,speed);
        this.ui.update(p,this.life);
        if(this.elapsed>this.nextSave){this.nextSave=this.elapsed+2;this.save();}
    }
}

function gameCanvas(){return document.querySelector<HTMLCanvasElement>('#GameCanvas');}
