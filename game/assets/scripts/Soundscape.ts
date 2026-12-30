import { Walker } from './WalkPhysics';
import { onBridge, trackRadius } from './Guide';

// Generated locally. Start the audio context only from a player gesture.
export class Soundscape {
    private context?:AudioContext;
    private master?:GainNode;
    private nextStep=0;
    private nextBird=5;
    private nextBell=66;
    private previous=0;
    private crowd=0;

    unlock(enabled:boolean) {
        if(!enabled||typeof AudioContext==='undefined')return;
        try {
            if(!this.context) {
                this.context=new AudioContext();
                this.master=this.context.createGain();
                this.master.gain.value=.25;
                this.master.connect(this.context.destination);
            }
            if(this.context.state==='suspended')this.context.resume().catch(()=>{});
        } catch { /* Silent play is still available. */ }
    }
    mute(value:boolean) {if(this.master)this.master.gain.value=value?0:.25;}
    private tone(start:number,end:number,length:number,gain:number,delay=0,type:OscillatorType='sine') {
        const audio=this.context;
        if(!audio||audio.state!=='running'||!this.master||!this.master.gain.value)return;
        const t=audio.currentTime+delay;
        const osc=audio.createOscillator(), env=audio.createGain();
        osc.type=type;osc.frequency.setValueAtTime(start,t);
        osc.frequency.exponentialRampToValueAtTime(end,t+length);
        env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(gain,t+.009);
        env.gain.exponentialRampToValueAtTime(.0001,t+length);
        osc.connect(env);env.connect(this.master);osc.start(t);osc.stop(t+length+.01);
    }
    snap() {this.tone(320,80,.075,.35,0,'triangle');this.tone(520,137,.06,.25,.08,'triangle');}
    chime() {[659,784,988].forEach((f,i)=>this.tone(f,f,.56,.21,i*.105));}
    bounce() {this.tone(180,62,.23,.42,0,'triangle');}
    update(p:Walker,time:number,speed:number) {
        if(this.previous>p.walked)this.nextStep=0;
        this.previous=p.walked;
        if(speed>.1 && p.walked>=this.nextStep) {
            const floor=onBridge(p);
            const f=floor?172:(trackRadius(p)<23?84:121);
            this.tone(f+Math.random()*10,43,.138,.21,0,'triangle');
            this.tone(f*3.5,f,.061,.065,.015,'triangle');
            this.nextStep=p.walked+(speed>2?.92:.66);
        }
        if(time>this.nextBird) {
            this.tone(1650,2500,.17,.072);this.tone(2360,1600,.24,.054,.18);
            this.nextBird=time+7+Math.random()*10;
        }
        if(time>this.nextBell) {
            [523,659,784,523,784,659,523].forEach((f,i)=>this.tone(f,f,.97,.17,i*.35));
            this.nextBell=time+137;
        }
        if(p.x>21&&p.x<98&&p.z<-68&&p.z>-98&&time>this.crowd) {
            this.tone(139,56,.19,.123);this.tone(136,49,.17,.093,.57);
            this.crowd=time+3.21;
        }
    }
    close() {this.context?.close().catch(()=>{});}
}
