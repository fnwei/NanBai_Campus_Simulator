import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, openSync, closeSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gameName, pageTitle } from '../game/assets/scripts/GameInfo.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const game = join(root, 'game');
const { creator: { version } } = JSON.parse(readFileSync(join(game, 'package.json'), 'utf8'));
const candidates = [
  process.env.COCOS_CREATOR,
  join(root, '.local', 'CocosCreator-' + version, 'CocosCreator.exe'),
  join(process.env.ProgramData || 'C:\\ProgramData', 'cocos', 'Creator', version, 'CocosCreator.exe')
];
const editor = candidates.find(file => file && existsSync(file));
if (!editor) {
  console.error('未找到 Cocos Creator ' + version + '。请按 README 设置 COCOS_CREATOR 指向 CocosCreator.exe。');
  process.exit(1);
}
const command = process.argv[2];
const build = command === 'build';
if (!['open', 'check', 'build'].includes(command)) {
  console.error('可用命令为 open、check、build。');
  process.exit(1);
}

function run(file, args) {
  let output;
  if (build) {
    mkdirSync(join(game, 'temp'), { recursive: true });
    output = openSync(join(game, 'temp', 'build-web.log'), 'w');
    console.log('构建中，进度可查看 game/temp/build-web.log。首次编译引擎需要几分钟。');
  }
  const env = { ...process.env };
  // VS Code can pass this variable to Electron applications.
  if (file === editor) delete env.ELECTRON_RUN_AS_NODE;
  const child = spawn(file, args, {
    env,
    cwd: game, stdio: build ? ['ignore', output, output] : 'inherit', windowsHide: command !== 'open',
  });
  if (output !== undefined) closeSync(output);
  return new Promise((resolve, reject) => {
    child.once('exit', code => resolve(code ?? 1));
    child.once('error', reject);
  });
}

if (command === 'check') {
  const tsc = join(dirname(editor), 'resources', 'app.asar.unpacked', 'node_modules', 'typescript', 'bin', 'tsc');
  if (!existsSync(tsc) || !existsSync(join(game, 'temp', 'tsconfig.cocos.json'))) {
    console.error('请先用 Cocos Creator 打开工程，等待资源导入与类型生成。');
    process.exit(1);
  }
  process.exitCode = await run(process.execPath, [tsc, '-p', game, '--noEmit']);
} else {
  const args = ['--project', game];
  const url = 'db://assets/scenes/CampusWalk.scene';
  if (build) {
    const {uuid} = JSON.parse(readFileSync(join(game, 'assets/scenes/CampusWalk.scene.meta'), 'utf8'));
    const config = join(game, 'temp', 'campus-build.json');
    mkdirSync(dirname(config), { recursive: true });
    writeFileSync(config, JSON.stringify({
      platform: 'web-desktop', name: 'web-desktop', outputName: 'web-desktop',
      debug: false, startScene: uuid, scenes: [{ url, uuid }],
      packages: { 'web-desktop': { resolution: { designWidth: 1280, designHeight: 720 } } }
    }));
    args.push('--build', 'platform=web-desktop;configPath=' + config);
  }
  const code = await run(editor, args);
  const index = join(game, 'build', 'web-desktop', 'index.html');
  if (build && [0, 36].includes(code) && existsSync(index)) {
    const settings = JSON.parse(readFileSync(join(dirname(index), 'src/settings.json'), 'utf8'));
    if (settings.launch.launchScene !== url) throw Error('启动场景错误，请检查 game/temp/build-web.log');
    // Adapt the standard desktop shell to the window, keeping the engine startup scripts.
    const html = readFileSync(index, 'utf8').replace(/<title>.*?<\/title>/, `<title>${pageTitle}</title>`)
      .replace(/<h1 class="header">.*?<\/h1>/, `<h1 class="header">${gameName}</h1>`)
      .replace('cc_exact_fit_screen="false"', 'cc_exact_fit_screen="true"')
      .replace('</head>', '<style>html,body{height:100%;overflow:hidden;background:#172d32}body>.header,body>.footer{display:none}#GameDiv{border:0;border-radius:0;box-shadow:none}</style></head>');
    writeFileSync(index, html);
    copyFileSync(join(root, 'tools/NZ.ico'), join(dirname(index), 'favicon.ico'));
    settings.screen.exactFitScreen = true;
    writeFileSync(join(dirname(index), 'src/settings.json'), JSON.stringify(settings));
    console.log('Web 试玩版已构建。按 F5 可离线预览。');
  } else if (build || code !== 0) {
    console.error('Cocos 退出码 ' + code + '。请查看 game/temp 中的日志。');
    process.exitCode = 1;
  }
}
