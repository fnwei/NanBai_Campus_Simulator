import { Walker, flagZ, startZ } from './WalkPhysics';
import { distance, direction, places, photoHint, seconds, zone, motifs } from './Guide';
import { showPlan } from './CampusPlan';
import { Journal } from './Journal';
import { SchoolLife } from './SchoolLife';
import { gameName, releaseVersion } from './GameInfo';

export type Panel='game'|'pause'|'map'|'album'|'home';
const wordmark=gameName.replace(/^[A-Z]+/,'<span class="initials">$&</span>');
const css=`
#nb-ui{position:fixed;inset:0;z-index:10;pointer-events:none;text-align:left;color:#fffbea;
 font:14px/1.5 "Microsoft YaHei",sans-serif;--ink:#173f39;--gold:#ffdb8e;--glass:#102f30df;
 --gap:clamp(14px,2.6vw,42px);letter-spacing:.035em}
#nb-ui *{box-sizing:border-box}#nb-ui [hidden]{display:none!important}
#nb-ui button,#nb-ui a{color:inherit;letter-spacing:inherit;cursor:pointer;font:inherit;pointer-events:auto;
 text-decoration:none;border:1px solid #fff4;border-radius:11px;background:#ffffff12;padding:7px 13px;transition:background-color .16s}
#nb-ui button:hover,#nb-ui a:hover,#nb-ui button:focus-visible{background:#397667;color:#fff;outline:2px solid var(--gold)}
#nb-ui header,#nb-ui footer,#nb-ui .row{display:flex;align-items:center;gap:11px}
#nb-ui header{justify-content:space-between;position:absolute;inset:var(--gap) var(--gap) auto}
#nb-ui .glass,#nb-ui footer,#nb-ui .alert{background:var(--glass);border:1px solid #ffffff29;
 backdrop-filter:blur(8px);box-shadow:0 4px 18px #102f3018;border-radius:17px;padding:10px 14px}
#nb-ui .brand{padding-right:18px;min-width:0}#nb-ui .brand svg{width:42px;color:var(--gold);flex:none}
#nb-ui .brand>div{min-width:0}#nb-ui .brand strong{white-space:nowrap}
#nb-ui #nb-place{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#nb-ui .initials{font:italic 900 1.04em/1 "Arial Black",Arial,sans-serif;letter-spacing:-.045em;margin-right:.21em;color:#196453}
#nb-ui .brand .initials{color:var(--gold)}
#nb-ui strong,#nb-ui h2{font:bold 23px/1.3 STKaiti,KaiTi,serif;letter-spacing:.08em}
#nb-ui small{display:block;font-size:12px;letter-spacing:.09em;opacity:.83}
#nb-ui .target{padding-left:17px}#nb-ui .target b{font:bold 15px Arial;color:var(--gold)}
#nb-ui .target button{padding:7px 11px}#nb-ui #nb-menu{border-radius:50%;height:36px;width:36px;padding:0;font-weight:bold}
#nb-ui .target i{font-style:normal;color:var(--gold);font-size:22px}
#nb-ui footer{gap:18px;position:absolute;bottom:var(--gap);left:50%;transform:translateX(-50%);padding:11px 18px;font-size:13px;
 white-space:nowrap;border-radius:14px}
#nb-ui kbd{display:inline-block;background:#ffffff1c;border:1px solid #fff6;border-radius:5px;color:#fff7e1;padding:3px 6px;
 font:600 12px Arial;box-shadow:0 2px #0002}
#nb-ui .stack{position:absolute;bottom:calc(var(--gap) + 70px);left:50%;transform:translateX(-50%);display:grid;
 justify-items:center;gap:9px;max-width:90vw}
#nb-ui .alert{width:max-content;max-width:85vw;text-align:center;padding:10px 18px;border-radius:12px}
#nb-ui #nb-toast{background:#fff5dc;color:var(--ink);font-weight:600}
#nb-ui #nb-action{background:#124f45f5}
#nb-ui .meter{width:227px;height:11px;background:#ffffff42;position:relative;border-radius:5px;margin:9px 0 5px}
#nb-ui .meter span{position:absolute;inset:0 17.5% 0 61.5%;background:var(--gold)}
#nb-ui .meter b{position:absolute;top:-3px;width:4px;height:17px;box-shadow:0 0 5px #0008;background:white}
#nb-ui #nb-mask{position:absolute;inset:0;display:grid;place-items:center;pointer-events:auto;padding:2vh min(2vh,2vw);
 background:#102e356e;backdrop-filter:blur(8px);overflow:auto}
#nb-ui article{background:#fff8e8;color:var(--ink);border-radius:24px;width:min(890px,94vw);padding:25px 28px;
 box-shadow:0 18px 86px #001d284a;border:1px solid #fff;max-height:96vh;overflow:auto}
#nb-ui article button,#nb-ui article a{border-color:#1e645a33}#nb-ui article button:hover,#nb-ui article a:hover{background:#266859;color:white}
#nb-ui .eyebrow{font:700 11px/1.6 Arial,"Microsoft YaHei",sans-serif;letter-spacing:.14em;color:#85633d}
#nb-ui h2{font-size:30px;margin:3px 0 10px}
#nb-ui p{font-size:13px;color:#557267;margin:6px 0 14px}
#nb-ui .between{justify-content:space-between;flex-wrap:wrap}
#nb-ui article .primary{background:#196453;color:white}
#nb-ui .compact{width:min(410px,92vw);text-align:center;padding:30px}
#nb-ui .compact button{width:100%;margin:4px 0;padding:10px}
#nb-ui .compact .row{gap:7px}
#nb-ui .uniforms{border-block:1px solid #d9d9c6;margin:9px 0;padding:7px 0}
#nb-ui .uniforms .label{font-size:13px;white-space:nowrap;font-weight:600}
#nb-ui .uniforms button{display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;
 padding:6px 2px;margin:0;font-size:13px}
#nb-ui .uniforms button[aria-pressed="true"]{background:#dfebd9;color:#194d3f;border-color:#377361;box-shadow:0 0 0 1px #377361 inset}
#nb-ui .uniforms svg{width:24px;height:25px;flex:none}
#nb-ui .uniforms button[aria-pressed="true"]::after{content:'✓';font-weight:700}
#nb-ui .compact .help{font-size:12px;line-height:2;text-align:left;border-top:1px dashed #bcc6b3;padding-top:11px;margin:12px 0 0}
#nb-ui .map{position:relative;aspect-ratio:1.61;background:#e8edd9;border-radius:17px;overflow:hidden;
 border:1px solid #cfdbb8;margin:13px 0}
#nb-ui .map svg{width:100%;height:100%;display:block}
#nb-ui .map button:hover,#nb-ui .map button:focus-visible{z-index:1}
#nb-ui .map button{transform:translate(-50%,-50%);position:absolute;padding:5px 10px;border-radius:50px;white-space:nowrap;
 background:#fffdf1;color:#1d5144;font-weight:600;font-size:clamp(10px,1.4vw,14px);box-shadow:0 3px 7px #244b341c}
#nb-ui .map button::before{content:'◆';color:#cc7732;margin-right:4px;font-size:10px}
#nb-ui .marker{position:absolute;color:#da4630;font-size:22px;line-height:1;text-shadow:0 1px 2px white;pointer-events:none;
 filter:drop-shadow(0 0 2px white)}
#nb-ui .planViews{display:flex;align-items:center;background:#eee7d5;border-radius:15px;padding:4px;gap:2px}
#nb-ui .planViews button{border:0;padding:7px 13px;line-height:1.36;font-size:13px;color:#405d53;font-weight:600}
#nb-ui .planViews [aria-pressed="true"]{background:#175f53;color:#fffbe8;box-shadow:0 2px 6px #8059362e}
#nb-ui .planViews button:focus:not(:focus-visible){outline:none}
#nb-ui .localPlan{display:grid;grid-template-columns:minmax(0,1fr) 30%;gap:22px;align-items:center;margin:12px 0 17px}
#nb-ui .region2{grid-template-columns:minmax(0,1fr) 35%}
#nb-ui .localPlan .map{width:100%;margin:0 auto;aspect-ratio:100/77}
#nb-ui .region2 .map{aspect-ratio:100/114;max-width:max(365px,55vh)}
#nb-ui .localPlan .map button{font-size:clamp(10px,1.46vw,14px);padding:5px 9px}
#nb-ui .localPlan aside small{color:#9e6530;font-weight:600}
#nb-ui .localPlan aside div{border-top:1px solid #d0d5bf;padding:12px 0 10px;margin-top:6px}
#nb-ui .localPlan aside p{margin:4px 0 0;line-height:1.67}
#nb-ui .map .insetOnly{display:none}
#nb-ui .localPlan .map .insetOnly{display:inline}
#nb-ui .localPlan .map .westText{font-size:3.65px}
@media(max-width:800px){
 #nb-ui .planHeading{gap:6px}
 #nb-ui .planHeading h2{font-size:23px}
 #nb-ui .localPlan{gap:12px}
 #nb-ui .localPlan aside p{font-size:12px}
 #nb-ui .localPlan aside div{padding:5px 0 3px}
}
@media(max-width:675px){
 #nb-ui .planViews{order:3;width:100%;justify-content:space-between;margin:3px 0 5px}
 #nb-ui .planViews button{flex:auto;font-size:12px;padding:7px 4px}
 #nb-ui .localPlan{grid-template-columns:minmax(0,1fr);align-items:start;margin-top:7px}
 #nb-ui .localPlan .map{max-width:485px}
 #nb-ui .region2 .map{max-width:428px}
 #nb-ui .localPlan .map button{font-size:clamp(10px,2.6vw,13px);padding:4px 5px}
 #nb-ui .localPlan aside b{font-size:13px}
 #nb-ui .localPlan aside div{padding:8px 0 0}
 #nb-ui .localPlan aside p{margin:2px 0 0}
}
#nb-ui .quest{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 18px;
 background:#ecedd8;border-radius:14px;margin:12px 0;flex-wrap:wrap}
#nb-ui .quest strong{font-size:20px}#nb-ui .quest small{margin-top:6px}
#nb-ui .album{display:grid;grid-template-columns:repeat(3,1fr);gap:13px;margin:14px 0}
#nb-ui .photo{padding:8px 8px 10px;width:100%;background:#fff;box-shadow:0 5px 12px #25432614}
#nb-ui .photo img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:5px;display:block;margin-bottom:6px}
#nb-ui .big{width:100%;max-height:60vh;display:block;object-fit:contain;background:#112e2c;border-radius:13px;margin:12px 0}
#nb-ui .empty{padding:35px 14px;border:1px dashed #b5bda8;text-align:center;border-radius:12px;margin:19px 0;color:#5c7261}
#nb-ui .alert:empty{display:none}#nb-ui .tip{margin:0}
#nb-ui .touch{display:none}
@media(max-width:850px),(max-height:520px){
 #nb-ui .brand svg,#nb-ui footer span:nth-last-child(-n+2){display:none}
 #nb-ui .brand{padding:6px 12px}#nb-ui strong{font-size:17px}#nb-ui .target{gap:6px;font-size:12px;padding:6px 9px}
 #nb-ui .target button{padding:5px 7px}#nb-ui footer{gap:9px;font-size:12px}
 #nb-ui article{padding:18px}#nb-ui .map button{padding:4px 7px}
}
@media(max-width:620px){#nb-ui .album{grid-template-columns:1fr 1fr}#nb-ui .target>i,#nb-ui .target>span,#nb-ui .target>b,
 #nb-ui footer span:nth-last-child(-n+4){display:none}}
@media(max-width:710px){
 #nb-ui .map{aspect-ratio:1.18}
 #nb-ui .marker{font-size:17px}
 #nb-ui .map button{font-size:clamp(8px,2vw,10px);padding:3px 2px}
 #nb-ui .map button::before{display:none}
}
@media(max-width:440px){
 #nb-ui .map{aspect-ratio:1.07}
 #nb-ui article:has(.map){padding:13px 10px}
 #nb-ui .planHeading .eyebrow{font-size:9px;letter-spacing:.14em}
 #nb-ui .planHeading h2{font-size:20px;white-space:nowrap;margin-bottom:4px}
 #nb-ui .planHeading>button{padding:6px 8px;font-size:12px}
 #nb-ui .localPlan .map button{padding:3px 4px}
 #nb-ui .marker{font-size:15px}
 #nb-ui .localPlan aside div{padding-top:4px}
 #nb-ui .localPlan aside p{line-height:1.51}
 #nb-ui .localPlan{margin:5px 0 9px;gap:8px}
 #nb-ui .localPlan+div{font-size:12px;gap:4px}
 #nb-ui .map button{padding:2px 1px;line-height:1.3;letter-spacing:0}
}
@media(max-width:390px){
 #nb-ui .compact{padding:20px 14px}
 #nb-ui .uniforms svg{width:18px}
 #nb-ui .uniforms button{gap:2px}
}
@media(max-width:365px){
 #nb-ui header{gap:5px}
 #nb-ui .brand{padding-inline:7px}
 #nb-ui .brand strong{font-size:16px}
 #nb-ui .target{gap:4px;padding-inline:6px}
 #nb-ui .map{aspect-ratio:.956}
 #nb-ui .map button[data-cmd="visit-apartments"]{transform:translate(-50%,-61%)}
 #nb-ui .map button[data-cmd="visit-office"]{transform:translate(-50%,-61%)}
}
@media(pointer:coarse){
 #nb-ui footer{display:none}
 #nb-ui .touch{display:flex;position:absolute;left:18px;right:18px;bottom:20px;align-items:flex-end;justify-content:space-between}
 #nb-ui .touch button{background:var(--glass);touch-action:none;user-select:none;padding:10px}
 #nb-ui .stick{width:115px;height:115px;border:1px solid white;border-radius:100%;background:#17483c75;pointer-events:auto;
 touch-action:none;display:grid;place-items:center}
 #nb-ui .stick span{background:#fff9;border-radius:100%;width:46px;height:46px}
 #nb-ui .touch .buttons{display:grid;gap:6px;grid-template-columns:1fr 1fr}
 #nb-ui .stack{bottom:148px}
}
`;
const crest=`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8">
 <circle cx="24" cy="24" r="22"/><path d="M6 32l9-9 4 4 6-8 16 13M8 34h32M15 34V16h18v18M10 13q14 3 28 0l-3 4H13zM5 21h10m18 0h10"/>
 <circle cx="29" cy="9" r="2.4" fill="currentColor" stroke="none"/></svg>`;


function uniformChoice(green:boolean,active:string) {
    const id=green?'green':'grey',grey='#cecac1',pine='#276043';
    return `<button data-cmd="uniform-${id}" aria-pressed="${active===id}">
    <svg viewBox="0 0 32 32" aria-hidden="true">
    <path d="M11 4L5 7 1 24 6 26 10 16H22L26 26 31 24 27 7 21 4" fill="${green?grey:pine}" stroke="#344e46" stroke-width=".8"/>
    <path d="M11 4Q16 8 21 4L24 6V29H8V6Z" fill="${green?pine:grey}" stroke="#30493f" stroke-width=".9"/>
    <path d="M16 6V27" stroke="#364842"/><path d="M9 27H23M12 4Q16 7 20 4" stroke="#fff9ed" stroke-width="3.5" fill="none"/>
    <path d="M9 27H23M12 4Q16 7 20 4" stroke="#a8443b" fill="none"/><circle cx="20" cy="12" r="1.4" fill="#aa453f" stroke="#fff9e9"/>
    </svg>${green?'女生绿款':'男生灰款'}</button>`;
}

export class Overlay {
    private root=document.createElement('div');
    private get(id:string) {return this.root.querySelector<HTMLElement>('#nb-'+id)!;}
    private timer=0;
    private touchId=-1;
    stick=[0,0];
    sprint=false;
    constructor(private journal:Journal,private action:(code:string)=>void) {
        this.root.id='nb-ui';
        this.root.innerHTML=`<style>${css}</style>
        <div id="nb-hud">
          <header>
            <div class="brand glass row">${crest}<div><strong>${wordmark}</strong><small id="nb-place"></small></div></div>
            <div class="target glass row"><i id="nb-arrow">↑</i><span id="nb-goal"></span><b id="nb-distance"></b>
              <button data-cmd="map" title="地图 M">地图</button><button data-cmd="album" title="相册 J">相册</button>
              <button data-cmd="pause" id="nb-menu" aria-label="暂停" title="暂停 Esc">Ⅱ</button>
            </div>
          </header>
          <div class="stack">
            <div class="alert" id="nb-toast" role="status"></div><div class="alert" id="nb-activity"></div>
            <div class="alert" hidden id="nb-power">再次按 E，在金色区间出手<div class="meter"><span></span><b id="nb-tick"></b></div></div>
            <button class="alert" hidden id="nb-action" data-cmd="interact"></button>
          </div>
          <footer><span><kbd>WASD</kbd> 移动</span><span><kbd>Shift</kbd> 跑步</span><span>拖动环视 · 滚轮缩放</span>
            <span><kbd>V</kbd> 视角</span><span><kbd>C</kbd> 拍照</span><span><kbd>M</kbd> 地图</span>
            <span><kbd>J</kbd> 相册</span><span><kbd>Esc</kbd> 暂停</span></footer>
          <div class="touch"><div class="stick" id="nb-stick"><span></span></div>
           <div class="buttons"><button data-cmd="interact">互动</button><button data-cmd="photo">拍照</button>
           <button data-cmd="run" id="nb-run">跑步</button><button data-cmd="view">视角</button></div></div>
        </div>
        <div id="nb-mask" hidden><article id="nb-card"></article></div>`;
        this.root.addEventListener('click',e=>{
            const node=(e.target as HTMLElement).closest('button');
            if(node?.dataset.cmd)this.action(node.dataset.cmd);
        });
        const pad=this.get('stick');
        const move=(e:PointerEvent)=>{
            if(this.touchId!==e.pointerId)return;
            const r=pad.getBoundingClientRect();
            const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
            const d=Math.max(35,Math.hypot(x,y));
            this.stick=[x/d,-y/d];
            pad.firstElementChild!.setAttribute('style','transform:translate('+35*x/d+'px,'+35*y/d+'px)');
        };
        pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);this.touchId=e.pointerId;move(e);};
        pad.onpointermove=move;
        pad.onlostpointercapture=()=>this.clearStick();
        document.body.appendChild(this.root);
    }
    private clearStick() {
        this.touchId=-1;this.stick=[0,0];this.get('stick').firstElementChild!.removeAttribute('style');
    }
    toggleSprint(){this.sprint=!this.sprint;this.get('run').textContent=this.sprint?'步行':'跑步';}
    notify(text:string) {
        this.get('toast').textContent=text;
        clearTimeout(this.timer);
        this.timer=window.setTimeout(()=>this.get('toast').textContent='',3650);
    }
    private set(id:string,text:string) {
        const node=this.get(id);if(node.textContent!==text)node.textContent=text;
    }
    update(p:Walker,life:SchoolLife) {
        this.set('place',zone(p));
        const j=this.journal, mission=j.challenge&&j.mission;
        const end={x:0,z:p.reached?startZ:flagZ+4};
        const target=mission?places.find(s=>s.id===mission.id)!:end;
        const roaming=!mission&&(p.returned||p.z<-95||Math.abs(p.x)>22);
        const hint=mission?photoHint(mission.id,p):'';
        this.set('goal',mission?'找机位 · '+(j.stamps.size+1)+'/'+motifs.length:roaming?'自由漫游':p.reached?'返回校门':'走到旗台前');
        this.set('arrow',roaming?'◇':mission&&!hint?'✓':direction(p,target));
        this.set('distance',roaming?(p.returned?'往返 ✓':''):Math.round(distance(target,p))+' m');
        this.set('activity',life.activity||(mission?(hint?mission.text+'　'+hint:'构图就绪 · 按 C 拍下这张明信片'):''));
        this.set('action',life.prompt?'E　'+life.prompt:'');
        this.get('action').hidden=!life.prompt||life.meter>=0;
        this.get('power').hidden=life.meter<0;
        if(life.meter>=0)this.get('tick').style.left=life.meter*100+'%';
    }

    show(panel:Panel,p:Walker,hidden:boolean,photo=-1,confirmDelete=false) {
        const j=this.journal, card=this.get('card');
        this.get('hud').hidden=hidden||panel!=='game';
        this.get('mask').hidden=panel==='game';
        this.clearStick();
        card.innerHTML='';card.scrollTop=0;
        if(panel==='game')return;
        const close='<button data-cmd="game">返回漫游　×</button>';
        card.className=panel==='map'||panel==='album'?'':'compact';
        if(panel==='map') {
            const record='跑圈最佳　'+(j.best?seconds(j.best):'待挑战')+'　　 投篮　'+j.baskets+' / '+j.tries;
            showPlan(card,p,close,record);
        } else if(panel==='album') {
            const selected=j.photos[photo];
            if(selected) {
                card.innerHTML=`<div class="row between"><button data-cmd="album-list">‹　全部照片</button><span id="nb-caption"></span>${close}</div>
                    <img class="big" id="nb-image" alt="校园实拍">
                    <div class="row between"><button data-cmd="${confirmDelete?'delete-confirm':'delete'}">${confirmDelete?'确认移除这张照片':'移除照片'}</button>
                    <a class="primary" id="nb-export" download="${gameName}-${Number(selected.at)}.jpg">保存到电脑</a></div>`;
                this.get('caption').textContent=selected.place+' · '+new Date(selected.at).toLocaleDateString();
                (this.get('image') as HTMLImageElement).src=selected.src;
                (this.get('export') as HTMLAnchorElement).href=selected.src;
                return;
            }
            const mission=j.mission;
            card.innerHTML=`<div class="row between"><div><div class="eyebrow">${gameName}　/　MEMORIES</div><h2>南中相册</h2></div>${close}</div>
            <div class="quest"><div><strong>毕业那天的照片　${j.stamps.size} / ${motifs.length}</strong>
            <small>${mission?'线索　'+mission.text:'五个机位都找到了，欢迎带走你的回忆。'}</small></div>
            ${mission?'<button class="primary" data-cmd="quest">'+(j.challenge?'暂停寻景':'开始寻景')+'</button>':''}</div>
            <p>按 C 收藏当前画面。点击照片可另存到电脑。此浏览器已收藏 ${j.photos.length} / 12 张。</p>
            <div class="album"></div>`;
            const list=card.querySelector('.album')!;
            if(!j.photos.length) list.outerHTML='<div class="empty">相册还是空的。去拍下你最熟悉的地方吧。</div>';
            j.photos.forEach((entry,i)=>{
                const button=document.createElement('button'), image=document.createElement('img');
                button.className='photo';button.dataset.cmd='photo-'+i;
                image.src=entry.src;image.alt='南中留影';
                button.appendChild(image);button.appendChild(document.createTextNode((entry.motif?'◆ ':'')+entry.place));
                list.appendChild(button);
            });
        } else {
            const home=panel==='home';
            card.innerHTML=`<div class="eyebrow">${home?'遵义市南白中学':gameName}　/　v${releaseVersion}</div><h2>${home?wordmark:'漫游暂停'}</h2>
                <p>${j.storage?(home?'已结束本次漫游，可以关闭此页。':'已在当前浏览器保存漫游位置与记录。'):'浏览器存储不可用，当前进度可能无法保留。'}</p>
                <button class="primary" data-cmd="game">${home?'继续上次漫游':'继续漫游'}</button>
                <div class="row uniforms" role="group" aria-label="秋季校服"><span class="label">秋季校服</span>
                ${uniformChoice(false,j.uniform)}${uniformChoice(true,j.uniform)}</div>
                <div class="row"><button data-cmd="map">漫游图 M</button><button data-cmd="album">相册 J</button></div>
                <div class="row"><button data-cmd="reset">回到校门 R</button><button data-cmd="sound">声音 · ${j.sound?'开':'关'}</button></div>
                ${home?'':'<button data-cmd="home">退出漫游</button>'}
                <p class="help">WASD 行走，Shift 跑步。拖动环视，滚轮缩放。<br>V 切换视角，E 互动，C 拍照，H 隐藏标识。<br>旗台左侧过桥到湖畔，右侧是球场，主楼后有假山池。</p>`;
        }
    }
    destroy(){clearTimeout(this.timer);this.root.remove();}
}
