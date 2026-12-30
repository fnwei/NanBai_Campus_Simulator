// Stage a static, subdirectory-safe site in a separate Pages worktree.
import { copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gameName, pageTitle, releaseVersion } from '../game/assets/scripts/GameInfo.ts';

const root = fileURLToPath(new URL('../',import.meta.url));
const web = join(root,'game/build/web-desktop');
const out = join(root,'dist/gh-pages');
const url = 'https://fnwei.github.io/NanBai_Campus_Simulator/';
const description = 'Walk through Zunyi Nanbai High School, shoot hoops and collect five photo postcards. Play NZ Simulator in your browser.';
const html = readFileSync(join(web,'index.html'),'utf8');
const main = readFileSync(join(web,'assets/main/index.js'),'utf8');
const settings = JSON.parse(readFileSync(join(web,'src/settings.json'),'utf8'));
if (!html.includes(`<title>${pageTitle}</title>`) || !main.includes(releaseVersion) ||
    !main.includes(gameName) || settings.launch.launchScene !== 'db://assets/scenes/CampusWalk.scene') {
  throw new Error('Build the current CampusWalk project first.');
}

const head = `<meta name="theme-color" content="#17483f">
    <meta name="description" content="${description}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${gameName} · NZ Simulator">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${url}share.png">
    <meta property="og:image:width" content="1920">
    <meta property="og:image:height" content="1080">
    <meta property="og:image:alt" content="The entrance to Nanbai High School in NZ Simulator">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="canonical" href="${url}">
    <link rel="stylesheet" href="./play.css">`;
const boot = readFileSync(join(root,'tools/pages/startup.html'),'utf8');
const index = html.replace('<html>', '<html lang="zh-CN">')
  .replace(/<meta name="screen-orientation"[^>]*>/, '')
  .replace('minimal-ui=true','viewport-fit=cover')
  .replace('</head>', '\n    '+head+'\n  </head>')
  .replace("System.import('./index.js')", "if (!document.getElementById('GameCanvas').hidden) System.import('./index.js')")
  .replace('<!-- Polyfills bundle. -->', () => boot);
if (!index.includes('id="nz-start"') || !index.includes('og:url') || !index.includes("if (!document.getElementById('GameCanvas').hidden)"))
  throw new Error('Unexpected Cocos web template');

mkdirSync(out,{recursive:true});
for (const item of ['assets','cocos-js','src','application.js','index.js','style.css','favicon.ico'])
  cpSync(join(web,item),join(out,item),{recursive:true});
copyFileSync(join(root,'tools/pages/play.css'),join(out,'play.css'));
copyFileSync(join(root,'docs/screenshots/school-gate.png'),join(out,'share.png'));
// The Cocos engine imports a module beginning with "_". Serve all files verbatim.
writeFileSync(join(out,'.nojekyll'),'');
writeFileSync(join(out,'index.html'),index.trimEnd()+'\n');
console.log(`Staged ${gameName} v${releaseVersion} in ${out}`);
