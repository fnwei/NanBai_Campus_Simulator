import { Director, director, game } from 'cc';
import { Walker, WalkMap, clamp, falls, stoneSections, homes, academy, hanmo, rockPool, librarySection } from './WalkPhysics';
import { motifs, zone, photoHint, yiquX, gymView, places } from './Guide';

const saveKey='nanbai.walk.v1', albumKey='nanbai.photos.v1';
export type Photo={at:number; place:string; src:string; motif:string};
export class Journal {
    photos:Photo[]=[];
    stamps=new Set<string>();
    firstPerson=false;
    uniform:'grey'|'green'='grey';
    sound=true;
    best=0;
    baskets=0;
    tries=0;
    challenge=false;
    storage=true;
    private busy=false;
    private last='';
    get mission(){return motifs.find(m=>!this.stamps.has(m.id));}

    restore(map:WalkMap,p:Walker) {
        let resumed=false;
        try {
            const s=JSON.parse(localStorage.getItem(saveKey)||'null');
            const score=(v:number)=>Number.isFinite(v)&&v>=0?v:0;
            if(s) {
                // Legacy room centres were 0, -15 and -17. Only a pre-exterior
                // save can refer to the old interior, including a seated view.
                if(!s.westGarden && !s.belowBridge && Number.isFinite(s.x) && Number.isFinite(s.z)) {
                    const oldRoom=s.classroomX??(s.courtyard?yiquX:s.terraces?-15:0);
                    if(Number.isFinite(oldRoom) && ((Math.abs(s.x-oldRoom)<6.96 && s.z<-149.88 && s.z>-161.42)
                        || (s.x===oldRoom && s.z===-148))) {
                        s.x=yiquX;s.z=-148;
                    }
                }
                // The former gym pin and its forecourt are now inside the rotated hall.
                if(s.x===116 && s.z===-71) Object.assign(s,gymView);
                // Only translate the former map landings in pre-lakeside
                // saves. A walker may still stand there deliberately today.
                if(s.belowBridge===undefined) {
                    const id=s.x===-83 && s.z===-67?'canteen':s.x===-65 && s.z===-25?'dorm':
                        s.x===-46 && s.z===-146?'waterfall':s.x===-59 && s.z===-87?'library':'';
                    if(id)Object.assign(s,places.find(site=>site.id===id));
                }
                // The former straight flight and gallery moved west. Remap
                // old positions once, preserving progress and each bridge layer.
                if(!s.terraces && Number.isFinite(s.x) && Number.isFinite(s.z)) {
                    if(s.x===-35.65 && s.z===-163.5)Object.assign(s,places.find(site=>site.id==='waterfall'));
                    else if(s.z<=-185.5 && s.z>=-189.8 && s.x>=-57.6 && s.x<=-25.7) {
                        s.x=clamp(s.x+falls.x+27.8,falls.left+1,falls.x);
                        s.z=(falls.back+falls.top)/2;
                    } else if(s.z<=-166.5 && s.z>-185.5 && Math.abs(s.x+27.8)<=2.1) {
                        const section=stoneSections[Math.round((-166.5-s.z)/19*(stoneSections.length-1))];
                        s.x=section.x;s.z=section.z;
                    } else if(!map.canStand(s.x,s.z,s.belowBridge===true)) {
                        if(s.z<=homes.front && s.z>=homes.back && s.x>-99 && s.x<-55) {
                            s.x=s.x<-77?homes.shared:homes.ramp;s.z=homes.front+1.27;
                        } else if(s.x>=-70 && s.x<=-33.5 && s.z<-163)
                            Object.assign(s,places.find(site=>site.id==='waterfall'));
                        else if(Math.abs(s.x)<23 && s.z<=-122 && s.z>=-174 && (s.z>-149.6 || Math.abs(s.x)<8))
                            Object.assign(s,places.find(site=>site.id==='yard'));
                    }
                }
                // A former clear spot can be water, a pier, or a planting
                // bed now. Keep valid positions, including the two levels of
                // the bridge at the other end of the lake, exactly as saved.
                if(!s.courtyard && !s.belowBridge && Number.isFinite(s.x) && Number.isFinite(s.z) &&
                    !map.canStand(s.x,s.z)){
                    const {x,z}=s;
                    let best=Infinity;
                    const offer=(u:number,v:number)=>{
                        const d=Math.hypot(x-u,z-v);
                        if(d<best && map.canStand(u,v)){s.x=u;s.z=v;best=d;}
                    };
                    if(z<=-96.28 && z>=-118 && x>=-41.5 && x<=-38.5){
                        // Old straight east-bank path, now inside the curved facade.
                        offer(librarySection(z,1)-1.6,z);
                    } else if(z<=-118 && z>=-165 && x>=-65 && x<-22){
                        if(x<-55.28) {
                            offer(x,homes.front+.67);
                            offer(x,homes.thirdBack-.86);
                        }
                        offer(-52.41,z);
                        offer(-26.67,z);
                        offer(x,-122.78);
                        offer(x,-160.68);
                        for(let j=1;j<hanmo.length;j++){
                            const [q,,a]=hanmo[j-1],[p,,b]=hanmo[j];
                            if(z<=q && z>=p)offer(a+(b-a)*(z-q)/(p-q)+1.66,z);
                        }
                    } else if(z<=academy.top && z>=academy.back && Math.abs(x)<25){
                        const side=x<0?-1:1;
                        if(Math.abs(x)<=10.5){
                            offer(side*6.47,z);
                            offer(x,rockPool.z+rockPool.radius+.84);
                            offer(x,rockPool.z-rockPool.radius-.84);
                            offer(0,academy.bridge);
                        } else {
                            offer(x<0?-26:23.6,z);
                            offer(yiquX,-148);
                        }
                    }
                }
                // Only relocate old east-yard positions occupied by the new
                // court equipment, columns, planting or extended north wall.
                if(!s.auditorium && !s.belowBridge && s.x>=24 && s.x<=126.4 && s.z>=-146.8 && s.z<=-114.2 &&
                    !map.canStand(s.x,s.z) && !(s.x>=102 && s.z>=-138)) {
                    const {x,z}=s;
                    let best=Infinity;
                    const offer=(u:number,v:number)=>{
                        const d=Math.hypot(x-u,z-v);
                        if(d<best && map.canStand(u,v)){s.x=u;s.z=v;best=d;}
                    };
                    for(const step of [.72,1.36,2.14]){
                        offer(x-step,z);offer(x+step,z);offer(x,z-step);offer(x,z+step);
                    }
                    offer(96,z);offer(x,-144.25);offer(x,-130);
                }
                const below=s.belowBridge===true;
                // Only migrate pre-1.2.9 pins and positions displaced by the
                // projecting kitchen wing, new trees and garden shelters.
                if(!s.westGarden && !below && Number.isFinite(s.x) && Number.isFinite(s.z)
                    && s.x>=-106 && s.x<=-48 && s.z>=-132 && s.z<=-4) {
                    const {x,z}=s;
                    const pin=x===-74.2 && z===-100.6?'canteen':x===-85.5 && z===-123.1?'apartments':'';
                    if(pin)Object.assign(s,places.find(site=>site.id===pin));
                    else if(!map.canStand(x,z)) {
                        // Search outwards on the same side of the lake. Keep
                        // the camera heading even if a new post covers the save.
                        find:for(let radius=.4;radius<=7.21;radius+=.4) {
                            const n=8*Math.ceil(radius);
                            for(let i=0;i<n;i++) {
                                const a=2*Math.PI*i/n,u=x+radius*Math.cos(a),v=z+radius*Math.sin(a);
                                if(map.canStand(u,v)){s.x=u;s.z=v;break find;}
                            }
                        }
                        if(!map.canStand(s.x,s.z))Object.assign(s,places.find(site=>site.id===(z< -71?'canteen':'garden')));
                    }
                }
                if(map.canStand(s.x,s.z,below)&&Number.isFinite(s.pitch)&&Number.isFinite(s.yaw)&&Number.isFinite(s.zoom)) {
                    p.x=s.x;p.z=s.z;p.belowBridge=below;p.yaw=s.yaw;p.pitch=clamp(s.pitch,-.54,1.06);
                    p.zoom=clamp(s.zoom,1.8,9.2);p.facing=-p.yaw;
                    p.reached=s.reached===true;p.returned=p.reached&&s.returned===true;
                    resumed=p.x!==0||p.z!==18||p.reached;
                }
                this.firstPerson=s.firstPerson===true;this.sound=s.sound!==false;
                this.uniform=s.uniform==='green'?'green':'grey';
                this.best=score(s.best);this.baskets=score(s.baskets);this.tries=score(s.tries);
                this.challenge=s.challenge===true;
                // Keep credit for the former fourth postcard. Album captions
                // and photos remain as captured after the route changes.
                if(Array.isArray(s.stamps)) for(const m of motifs)
                    if(s.stamps.includes(m.id) || (m.id==='garden' && s.stamps.includes('class')))this.stamps.add(m.id);
            }
        } catch { this.storage=false; }
        try {
            const album=JSON.parse(localStorage.getItem(albumKey)||'[]');
            if(Array.isArray(album))this.photos=album.filter(photo=>photo && typeof photo.src==='string'
                && photo.src.startsWith('data:image/jpeg;base64,') && typeof photo.place==='string'
                && Number.isFinite(photo.at)).slice(0,12);
        } catch {this.storage=false;}
        return resumed;
    }
    save(p:Walker) {
        const {x,z,yaw,pitch,zoom,reached,returned,belowBridge}=p;
        const data=JSON.stringify({x,z,yaw,pitch,zoom,reached,returned,belowBridge,westGarden:true,terraces:true,courtyard:true,auditorium:true,firstPerson:this.firstPerson,
            uniform:this.uniform,sound:this.sound,stamps:Array.from(this.stamps),best:this.best,baskets:this.baskets,
            tries:this.tries,challenge:this.challenge});
        if(data===this.last)return;
        try {localStorage.setItem(saveKey,data);this.last=data;}catch {this.storage=false;}
    }
    remove(index:number) {
        const next=this.photos.slice();
        next.splice(index,1);
        try {localStorage.setItem(albumKey,JSON.stringify(next));this.photos=next;return true;}
        catch {return false;}
    }
    shoot(p:Walker,notify:(message:string)=>void) {
        if(this.busy)return;
        if(this.photos.length>=12){notify('相册已满 · 请先导出并移除一张照片');return;}
        this.busy=true;
        const m=this.challenge?this.mission:null;
        const hint=m?photoHint(m.id,p):'';
        const motif=m&&!hint?m.id:'';
        const place=zone(p);
        // Capture the WebGL frame before the browser clears its buffer. The
        // separate HTML controls never appear on a postcard.
        director.once(Director.EVENT_AFTER_DRAW,()=>{
            try {
                const source=game.canvas!;
                const scale=Math.min(1,1152/source.width,780/source.height);
                const frame=document.createElement('canvas');
                frame.width=Math.round(scale*source.width);frame.height=Math.round(scale*source.height);
                frame.getContext('2d')!.drawImage(source,0,0,frame.width,frame.height);
                const photo={at:Date.now(),place,motif,src:frame.toDataURL('image/jpeg',.88)};
                const next=[photo,...this.photos];
                localStorage.setItem(albumKey,JSON.stringify(next));
                this.photos=next;
                if(motif) this.stamps.add(motif);
                this.save(p);
                notify(motif?(this.mission?'已找到机位 · '+place:'五张校园明信片已集齐！'):'相片已收藏 · '+(hint||'按 J 查看'));
            } catch {notify('照片未保存 · 请检查浏览器存储空间');}
            finally {this.busy=false;}
        });
    }
}
