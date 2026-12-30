import { EffectAsset, ImageAsset, Material, MeshRenderer, Node, Texture2D, utils } from 'cc';

export type V = [number, number, number];
export const tau = Math.PI * 2;
export function tint(c: number, v: number) {
    return (Math.min(255,(c>>16)*v)<<16) | (Math.min(255,((c>>8)&255)*v)<<8) | Math.min(255,(c&255)*v)|0;
}
export function group(parent: Node, name: string, x=0, y=0, z=0) {
    const child = new Node(name);
    parent.addChild(child);
    child.setPosition(x, y, z);
    return child;
}

// Bake the warm sunlight into vertex colours. Each group has one mesh per
// 60k vertices, below Creator's 16-bit index limit, even for the tree belts.
export class Batch {
    private positions: number[] = [];
    private colors: number[] = [];
    private indices: number[] = [];
    private uvs: number[] = [];
    constructor(public parent: Node, private mat: Material, public alpha = 1) {}
    private vertex(v: V, color: number) {
        this.positions.push(v[0],v[1],v[2]);
        this.colors.push((color>>16)/255, ((color>>8)&255)/255, (color&255)/255, this.alpha);
    }
    quad(a: V,b: V,c: V,d: V,color: number,upper=color) {
        if (this.positions.length >= 180000) this.flush();
        const i = this.positions.length/3;
        this.vertex(a,color); this.vertex(b,color); this.vertex(c,upper); this.vertex(d,upper);
        this.indices.push(i,i+1,i+2,i,i+2,i+3);
    }
    panel(x: number,y: number,z: number,w: number,h: number,c: number,top=c) {
        this.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,top);
    }
    picture(w: number,h: number) {
        this.panel(0,0,0,w,h,0xffffff);
        this.uvs.push(0,1,1,1,1,0,0,0);
        this.flush();
    }
    flat(x: number,y: number,z: number,w: number,d: number,c: number,farY=y) {
        this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,farY,z-d/2],[x-w/2,farY,z-d/2],c);
    }
    box(x: number,y: number,z: number,w: number,h: number,d: number,c: number) {
        const l=x-w/2, r=x+w/2, b=y-h/2, t=y+h/2, f=z+d/2, k=z-d/2;
        this.panel(x,y,f,w,h,tint(c,.94),c);
        this.quad([r,b,k],[l,b,k],[l,t,k],[r,t,k],tint(c,.71));
        this.quad([l,b,k],[l,b,f],[l,t,f],[l,t,k],tint(c,.78),tint(c,.82));
        this.quad([r,b,f],[r,b,k],[r,t,k],[r,t,f],tint(c,1.04));
        this.flat(x,t,z,w,d,tint(c,1.11));
        this.flat(x,b,z,w,-d,tint(c,.58));
    }
    // A stack of elliptical rings, useful for tapered trunks, stonework and limbs.
    lathe(x:number,y:number,z:number, rings: V[], c:number, n=8, seed=0) {
        let prev: V[] = [];
        for (const [dy,rx,rz] of rings) {
            const row: V[] = [];
            for (let i=0;i<n;i++) {
                const a=tau*(i+.5)/n+seed;
                row.push([x+Math.sin(a)*rx,y+dy,z+Math.cos(a)*rz]);
            }
            if (prev.length) {
                for (let i=0;i<n;i++) {
                    const j=(i+1)%n, a=tau*(i+1)/n+seed;
                    const front = .16*Math.sin(a)+.08*Math.cos(a);
                    const slope = (Math.hypot(prev[i][0]-x,prev[i][2]-z)-Math.hypot(row[i][0]-x,row[i][2]-z))
                        /Math.max(.01,row[i][1]-prev[i][1]);
                    const light = .89 + front + .21*Math.max(-1, Math.min(1,slope));
                    this.quad(prev[i],prev[j],row[j],row[i],tint(c,light),tint(c,light+.035));
                }
            }
            prev=row;
        }
    }
    oval(x:number,y:number,z:number,w:number,h:number,d:number,c:number,n=7,seed=0) {
        this.lathe(x,y,z,[[-h,0,0],[-h*.45,w*.89,d*.89],[.16*h,w,d],[.73*h,w*.68,d*.68],[h,0,0]],c,n,seed);
    }
    disc(x:number,y:number,z:number,w:number,d:number,c:number,n=16) {
        for (let i=0;i<n;i+=2) {
            const p=(k:number):V=>[x+Math.sin(k*tau/n)*w,y,z+Math.cos(k*tau/n)*d];
            this.quad([x,y,z],p(i),p(i+1),p(i+2),c);
        }
    }
    flush() {
        if (!this.positions.length) return;
        const mesh = utils.createMesh({positions:this.positions,colors:this.colors,indices:this.indices,uvs:this.uvs},
            undefined,{calculateBounds:true});
        const renderer=group(this.parent,'Mesh').addComponent(MeshRenderer);
        renderer.mesh=mesh;
        renderer.setMaterial(this.mat,0);
        this.positions=[]; this.colors=[]; this.indices=[]; this.uvs=[];
    }
}

export class Palette {
    solid: Material;
    shadow: Material;
    constructor(private paint:EffectAsset) {
        this.solid=this.material(false);
        this.shadow=this.material(true);
    }
    private material(transparent:boolean, texture=false) {
        const mat=new Material();
        mat.initialize({effectAsset:this.paint, technique:transparent?1:0,
            defines:{USE_VERTEX_COLOR:!texture, USE_TEXTURE:texture}});
        return mat;
    }
    // Signs stay attached to their physical surfaces and are occluded by trees.
    sign(parent:Node,text:string,x:number,y:number,z:number,w:number,h:number,ink:string,
        options:{vertical?:boolean,back?:boolean,yaw?:number,fill?:string,script?:boolean}={}) {
        const canvas=document.createElement('canvas');
        const vert=options.vertical, size=128;
        canvas.width=vert ? size : size*text.length;
        canvas.height=vert ? size*text.length : size;
        const ctx=canvas.getContext('2d')!;
        if(options.fill) {
            ctx.fillStyle=options.fill;
            ctx.fillRect(0,0,canvas.width,canvas.height);
        }
        ctx.textAlign='center';
        ctx.textBaseline='middle';
        ctx.font=options.script?'109px STXingkai, KaiTi, serif':'bold 101px "Microsoft YaHei", sans-serif';
        ctx.fillStyle=ink;
        ctx.shadowColor='rgba(32,27,26,.75)';
        ctx.shadowBlur=3;ctx.shadowOffsetY=3;ctx.shadowOffsetX=2;
        for (let i=0;i<text.length;i++) ctx.fillText(text[i],64+(vert?0:i*size),70+(vert?i*size:0));
        const tex=new Texture2D();
        tex.image=new ImageAsset(canvas);
        const mat=this.material(true,true);
        mat.setProperty('mainTexture',tex);
        const node=group(parent,'Lettering',x,y,z);
        if (options.back || options.yaw) node.setRotationFromEuler(0,options.yaw ?? 180,0);
        new Batch(node,mat).picture(w,h);
    }
}
