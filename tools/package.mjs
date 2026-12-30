import { execFileSync } from 'node:child_process';
import { cpSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gameName, pageTitle, releaseVersion } from '../game/assets/scripts/GameInfo.ts';
import { archiveDirectory } from './archive.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const web = join(root, 'game/build/web-desktop');
const settings = JSON.parse(readFileSync(join(web, 'src/settings.json'), 'utf8'));
if (settings.launch.launchScene !== 'db://assets/scenes/CampusWalk.scene') throw Error('请先构建 CampusWalk');
if (!readFileSync(join(web,'index.html'),'utf8').includes(`<title>${pageTitle}</title>`)) throw Error('请先重新构建 '+gameName);
const release = process.argv.includes('--release');
const name = release ? `NZ-Simulator-v${releaseVersion}-Windows` : `${gameName}-v${releaseVersion}`;
const executable = gameName+'.exe';
const dist = join(root, 'dist');
mkdirSync(dist, {recursive:true});
const toolsCache = join(root, '.local');
mkdirSync(toolsCache, {recursive:true});
const stage = mkdtempSync(join(toolsCache, 'pack-'));
const folder = join(stage, name);
mkdirSync(folder);
const csc = join(process.env.SystemRoot, 'Microsoft.NET/Framework64/v4.0.30319/csc.exe');
const metadata = join(stage, 'GameInfo.cs');
writeFileSync(metadata, `using System.Reflection;
[assembly: AssemblyTitle("${gameName}")]
[assembly: AssemblyProduct("${gameName}")]
[assembly: AssemblyVersion("${releaseVersion}.0")]
`);
execFileSync(csc, ['/nologo','/optimize+','/codepage:65001','/win32icon:'+join(web,'favicon.ico'),
    '/out:'+join(folder,executable),metadata,join(root,'tools/Offline.cs')],{stdio:'inherit'});
cpSync(web, join(folder,'web'), {recursive:true});
const readme = release ? `NZ Simulator (${gameName}) | Windows playtest v${releaseVersion}

An unofficial 3D recreation of Zunyi Nanbai High School.
Single player, offline. The game interface and signs are in Simplified Chinese.

Getting started
1. Extract the entire ZIP. Keep ${executable} and the web folder together.
2. Double-click ${executable}. Leave the launcher window open as you play.
3. If the browser does not open, copy the local address from the launcher
   into Chrome or Edge with WebGL enabled.
4. Close both the browser tab and the launcher when you finish.

Controls
W A S D       Walk. Hold Shift to run.
Mouse drag    Look around. The arrow keys also turn the camera.
Mouse wheel   Zoom in or out.
V             Switch between first and third person.
M             Open the map. Click a white place name to travel there.
E             Talk to a student, start a lap or shoot a basket.
C             Take a photo.
J             View photos, save a JPEG or start the five-postcard hunt.
H             Toggle the interface and campus signs.
Esc           Pause, change your autumn uniform or toggle sound.
R             Return to the front gate.

Progress and photos stay in the browser profile at this local address.
Close older launchers before you start to keep the same port. The album
holds up to 12 photos. Export favorites before clearing browser data.

Most buildings are exterior models. Some distances and slopes are approximate.
Feedback in English or Chinese is welcome at
https://github.com/fnwei/NanBai_Campus_Simulator/issues
` : `${pageTitle} · v${releaseVersion}
解压整个文件夹，双击 ${executable}。启动器仅在本机提供网页，离线可玩。
浏览器没有自动打开时，把窗口中的本机地址粘到 Chrome 或 Edge。
关闭网页和启动器窗口即可完全退出。
继续旧档时请先关闭旧版启动器，使用原浏览器和相同的本机地址。相册、校服和寻景进度会沿用。

WASD 行走，Shift 跑步，鼠标按住拖动环视，方向键转动镜头，滚轮缩放。
R 回到校门，H 隐藏或恢复提示与校名，Esc 暂停或继续。
M 打开地图。可切换「全校」「科普园」「食堂与公寓」，点击白色地名直达。V 切换视角。靠近同学按 E 交谈。
按 Esc，在「秋季校服」中选男生灰款或女生绿款，继续漫游。两款都配深色长裤。选择会随进度保存。

先走生活区
按 M 打开「科普园」详图，点击白色的「科普园」。从圆场望向花树间的蓝顶亭，穿过亭子去球台，沿水岸走到桂花桥下。
按 M 选桂花桥，过桥在西桥头右转。沿湖走，左手边是光洁食府的宽浅台阶。上台阶进入前庭，或继续沿水边的平路向图书馆走。
按 M 选学生公寓，抬头看楼名，左起是舞凤楼、毓秀楼、凌海楼。选学生食堂回望门厅。

报告厅与球场
按 M 选报告厅，正对楼间球场尽头的白柱门廊。沿中间红场直走上低阶，到深红双扇门前。按 V 可近看檐下展板。回过身能看到乒乓球区和办公楼。
从麒麟广场步行过去，沿篮球场走到 B，穿过连楼的底层，在乒乓球台旁右转。上横贯球场的四级台阶，沿羽毛球场走到红色排球场。也可以沿篮球场走到综合楼尽头，左转进白廊旁的路。外侧原有通路保留。
报告厅按在校记忆和较早的校景复原。柱距、檐字、门窗、屋高和台阶按照片与视频估算。展板为示意，室内暂不开放。

教学内庭与翰墨池
按 M 选教学内院，面对龙凤广场上宽阶，从四楼连桥下面直行到假山池。两端能绕行，贴楼走可进入一楼内廊。按 V 换到第一人称，从池子后方回看两栋楼的桥端。桥上不开放。
从假山池回到两楼前的横廊，面向益趣楼往左下侧阶，正前方横穿绿带到翰墨池边。向左沿水边小路回图书馆，向右通向龙洞湾。水面另一边的树后是凌海楼（三号公寓）。
按 2020 年穿越机实拍、摄影社校景、平面图与卫星影像调整相对位置。楼距、水岸、假山石形和步道尺寸为游戏近似值。旧存档若落在新池岸或桥柱中，会自动移至附近通路。

公寓和楼后横路
按 M 选学生公寓，穿过球场，左前方是一、二号楼中间的共用楼梯。上去后在平台左转到一号楼门前，右转到二号楼门前。回到球场面向公寓往右走，沿二、三号楼之间的坡道到三号楼。也可以选学生食堂，转身穿过两个篮球全场走到这里。
选龙洞湾瀑布，面向水幕，沿右侧弯石阶上亭廊。下阶向左沿横路往益趣楼方向走。石墙在三号公寓背后的山侧。
选教学内院，正对龙凤广场的宽阶。走中间台阶或沿两边的斜廊上行，左边益趣楼，右边尔雅楼。上方四楼连桥只作外景，桥下可通行。益趣楼的一楼内廊可走，教室不开放。
楼梯级数、高差、弯度、门位与高廊层位均按照片、平面图与在校记忆估算。

花园与桂花桥
进校门在第一个路口左转。到水边后沿街直走，平路通到圆形花园、蓝顶亭和球台。也可以在水边右转，沿岸走到桂花桥下，左转过河，再左转出桥洞，右转沿球台旁的平路走到坡脚。
从麒麟广场走桂花桥上层，过桥先走一小段平路，再顺缓坡下到花园。坡脚和桥下过来的小路相接。地图上方是后山，校门在下。找球台左边的缺口，走到两排树之间，朝地图左侧直行，再左转到两栋宿舍的一楼食堂。按 M 选宿舍区可以直接看蓝棚通道。
按 M 选学生食堂，面前是两组宿舍之间的弧形玻璃门厅。上宽阶，经前庭中央的缺口继续走短阶，或从左侧红砖墙边上坡。转身可见两个篮球全场和上方三栋宿舍。
从广场这一头的桂花桥桥头右转，可以走湖中路到食堂一侧。沿文渊湖两岸都能走到图书馆门廊，往后山走到楼后横路。龙洞湾瀑布右侧有石阶，能上亭廊。
存档会记住你在桥上还是桥下。桥后缓坡按游戏内约 21 米长、落差 3.6 米设计，长度与坡度待实景核对。湖中路、门廊、宿舍出入口和瀑布位置按资料估算。生活区内景留待后续。

校园其他路线
第一段台阶前右转可沿浅色小路到跑道弯道。
直行上两段台阶，走到旗台前，绕到旗台后方。面向主楼，左转走桂花桥桥面，右转从黄白、粉色座席间下操场。
按 M 选择麒麟广场，上红色台阶，从中间旗杆旁走到靠主楼的一侧。按 V 切到第一人称，抬头看钟塔、绿色幕墙和两翼蓝檐。
沿临街长楼绕运动场，近门侧是蓝灰排椅与黄白座席，远端是树下的蓝座、分道编号和露天席。排数、树位与场地尺寸按照片估算。
按 R 后从门外走到旗台前，再转身走回门外，可以完成往返。

从跑道面向蓝顶看台，主席台左、右的两段台阶都能穿到背后的环路。继续走到露天篮球场，右转就是体育馆白柱外廊。
按 M 选择体育馆，落在球场上面向馆前玻璃窗。从看台回望跑道，对面是中段较低的临街红砖长楼。看台中央和两端的实景走法待核。
从广场朝玻璃主楼走，钟塔侧和球场侧两条通道都能穿到内院。玻璃楼背面有低平台，可以上侧阶，也可以从平台前横穿。沿弧形连廊下方走到后排六栋楼。
主楼正中可上宽阶到南中创艺空间门前。站在旗台面向玻璃楼，往左前方的图书馆走。经过柱廊最外端的格栅，在朝广场的第一对柱子之间左转进廊，向前上坡，再向左绕过栏杆，向右折回到坡顶门前。坡道转弯位置、玻璃覆盖范围、两处高差和台阶级数按现有资料估算。
玻璃楼右侧的蓝顶行政楼前是 A，沿球场向右走到与长楼交接处是 B。沿篮球场右行穿过两馆之间的空地，再左转进外侧过道，左手边是报告厅一楼侧门。正门朝向楼间排球场。

田径场的白线旁按 E 开始计时，面向看台右转，沿外圈跑一圈。按 M 选篮球场，按 E 准备投篮，再按 E 出手。
J 打开相册或开始寻景。按 C 拍照，在相册点开大图可以导出。照片上限为 12 张。
存档和照片保存在当前浏览器的本机地址下。请使用同一个浏览器配置，清理站点数据前先导出相片。
默认使用 7463 端口。若已占用，依次尝试 7464 至 7479，便于同时对照。各地址的相册和进度相互独立。
依据卫星影像、手绘路线和实景照片调整布局，距离按步行体验压缩。
旧版停在教室内的存档会回到益趣楼门外，已有照片和寻景进度保留。第四个寻景机位移到科普园。
教学楼、行政楼、综合楼、礼堂、食堂、宿舍和体育馆可看外景。连廊上层不开放。
使用 Cocos Creator 3.8.8 制作。本作品为个人学习项目。\r\n`;
writeFileSync(join(folder,'README.txt'), '\ufeff'+readme.replace(/\r?\n/g,'\r\n'));
const zip = join(dist, name+'.zip');
const archive = join(stage, name+'.zip');
archiveDirectory(folder, archive);
copyFileSync(archive, zip);
console.log(zip);
