// Real walk segments, independent of the minimap buttons. Forward is -Z.
// Put points at changes of slope so roundTrip can verify every substep.
import {dining as d,diningPoint as P,falls as f,stoneSections,plazaY as Y,westLevelEdge} from '../game/assets/scripts/WalkPhysics.ts';
const ground=(...a)=>a.map(([x,z])=>[x,z,0]),top=(...a)=>a.map(([x,z])=>[x,z,Y]);
const lunch=(u,v,y=Y)=>{
    const {x,z}=P(u,v);
    return [x,z,y];
};
const turn=ground([0,18],[0,-7],[-32,-7]);
const circle=[...turn,...ground([-44,-7],[-56,-7],[-58.42,-8],[-61.527,-10.59],[-64,-18])];
// Same (x,z) as the deck near its southern parapet, 3.6 m below.
const under=[...turn,...ground([-32,-57],[-32,-61.76],[-41,-61.76],
    [-48.5,-61.76],[-48.5,-57.5],[-50,-57.5],[-62,-57.5],[-75.75,-57.5],[-75.75,-63])];
const plaza=[[0,18,0],[0,-21,0],[0,-26,1.8],[0,-37,1.8],...top([0,-42],[0,-51],[-12,-51],[-12,-63],[-27,-63])];
// Two short half-grade transitions and the long middle bay. Expected
// heights stay independent of the walking formula used by the scene.
const descent=[[-56,-63,Y*18/19],[-73,-63,Y/19],[-75,-63,0],[-75.75,-63,0]];
const bridge=[...plaza,...top([-31,-63],[-41,-63],[-50,-63],[-54,-63]),...descent];
const besidePavilion=ground([-67.5,-24.53],[-70.64,-29.84],[-74,-33.51],[-77.15,-38.27],[-77.15,-57.5]);
// Green meeting point → gap beside the tables → tree-lined lane → left.
const gap=ground([-77.15,-63],[-77.15,-68],[-90.25,-68],[-90.25,-63],[-90.25,-56],[-90.25,-42]);
// West and east walks meet at the library, then continue to the rear road.
const west=top([-52.33,-63],[-52.33,-79.54],[-57.32,-79.54],[-57.32,-87]);
const east=top([-27,-88],[-40,-88],[-40,-99.66],[-40.96,-103.04],[-42.57,-106.8],[-44.46,-110.47],[-45.87,-114.2],[-46.41,-118],[-46.41,-122.74],[-40,-122.74]);
const westBank=top([-57.32,-120],[-51.39,-120],[-46,-120]);
const library=top([-40,-122.74],[-32.88,-122.74],[-32.88,-119.49]);
const diagonal=[...plaza,...top([-27,-69],[-28,-69],[-40,-74.2],[-52,-79.4],[-57.32,-79.4],[-57.05,-87])];
const cross=top([-52.48,-120],[-52.48,-162],[-44,-162],[f.x,-162]);
const walkBank=top([-32.88,-119.49],[-32.88,-122.74],[-39,-122.74],[-37.72,-125.62],
    [-35.22,-128.46],[-34.53,-132.24],[-34.7,-137.62],[-35.51,-141.34],[-37.22,-144.72],[-39.23,-147.86]);
const northBank=top([-40,-148.11],[-41.52,-151.22],[-42.25,-154.6],[-42.36,-159.15],[-42.36,-162],[-40.4,-162]);
const galleryZ=(f.top+f.back)/2;
const falls=[...stoneSections.map(({x,z,h})=>[x,z,Y+h]),[f.x,galleryZ,Y+f.rise*2],[-66.2,galleryZ,Y+f.rise*2]];
// The camera for F01 faces back toward the arc, across the forecourt.
const dining=[...diagonal,...top([-57.05,-102],[-70,-102],[-74.2,-100.6]),lunch(0,d.base),lunch(0,d.terrace,Y+d.rise)];
const bridgeSteps=[...plaza,...west.slice(0,3),...top([-56.83,-82.46]),
    lunch(d.turnU+d.base-d.turnV,4.14),lunch(d.turnU+d.terrace-d.turnV,4.14,Y+d.rise),
    lunch(15.61,4.14,Y+d.rise)];
export const lakeside={
    circle,
    park:[...circle,...besidePavilion,...gap.slice(0,5)],
    twin:[...circle,...ground([-56.4,-23.593],[-61,-26.54],[-65,-33.5],[-65,-37],[-65,-44.96],[-64,-45.47])],
    gardenWest:[...circle,...ground([-56.4,-23.593],[-53.06,-19.93],[-52.81,-15.68],[-52.81,-39.44],[-53.61,-46.316],[-53.61,-54.32],[-53.61,-50.37],[-69.41,-50.37],[-69.41,-56.45])],
    under:[...under,...gap],
    bridge:[...bridge,...gap],
    diagonalSlope:[...plaza,...top([-31,-63],[-41,-63],[-54,-61.4]),[-56,-61.64,Y*18/19],
        [-73,-64,Y/19],[-75,-64.35,0],[-77.15,-64.35,0]],
    gardenReturn:[...bridge,[-75.75,-57.5,0],...besidePavilion.slice().reverse(),...circle.slice().reverse()],
    lowerLeft:[...under,...gap.slice(0,4),...ground([-97,-63],[-97,-57.82])],
    lowerRight:[...bridge,...gap.slice(0,4),...ground([-83.5,-63],[-83.5,-57.82])],
    mid:diagonal,
    lake:[...diagonal,...top([-56.43,-87.59])],
    libraryE:[...plaza,...east.slice(0,-1),...library],
    libraryW:[...plaza,...west,...westBank,...library],
    stair:[...plaza,...west,...westBank.slice(0,-1),...cross,...falls],
    fromEast:[...plaza,...east,...top([-26,-122.74],[-26,-163.5],[f.x,-163.5]),...falls],
    front:[...plaza,...east,...top([-26,-122.74],[-26,-163.5],[-44,-163.5],[-44,-167.4],[-58,-167.4],[-58,-168.5])],
    door:[...dining,lunch(0,d.second,Y+d.rise),lunch(0,d.top,Y+d.rise+d.step),lunch(0,.473,Y+d.rise+d.step)],
    bridgeDoor:[...bridgeSteps,lunch(15.61,6.46,Y+d.rise),lunch(0,6.46,Y+d.rise),
        lunch(0,d.second,Y+d.rise),lunch(0,d.top,Y+d.rise+d.step),lunch(0,.473,Y+d.rise+d.step)],
    bridgeRamp:[...bridgeSteps,lunch(15.61,.682,Y+d.rise),lunch(d.rampFoot,.682,Y+d.rise),
        lunch(d.divider,.682,Y+d.rise+d.step),lunch(6.3,1.932,Y+d.rise+d.step),
        lunch(0,1.932,Y+d.rise+d.step),lunch(0,.473,Y+d.rise+d.step)],
    ramp:[...dining,lunch(0,6.46,Y+d.rise),
        lunch(15.61,6.46,Y+d.rise),lunch(15.61,.682,Y+d.rise),lunch(d.rampFoot,.682,Y+d.rise),
        lunch(d.divider,.682,Y+d.rise+d.step),lunch(6.3,1.932,Y+d.rise+d.step),lunch(0,1.932,Y+d.rise+d.step),lunch(0,.473,Y+d.rise+d.step)],
    courts:[...diagonal,...top([-57.05,-102],[-73,-102],[-73,-106.29],[-87,-106.29],[-87,-109.6],[-87,-123.1],[-87,-130.89],[-94,-130.89],[-60,-130.89])],
    upper:[...plaza,...west,...top([-57.32,-120],[-57.32,-129.29],[-60,-129.29],[-60,-131.48])],
    forest:[...under,...gap.slice(0,3),...ground([-104,-68],[-104,-71]),...top([-104,westLevelEdge(-104)],[-104,-168.5],[-54,-168.5],[-54,-163.5],[-26,-163.5],[-26,-177],[0,-177])]
};

// Release checks for the two upper platforms. Explicit landings keep
// the expected grades independent of the height sampler in the game.
const highHome=(...p)=>p.map(([x,z])=>[x,z,Y+2.1]);
const highClass=(...p)=>p.map(([x,z])=>[x,z,Y+1.68]);
const courtEnd=lakeside.courts.slice(0,-2);
const pair=[...courtEnd,...top([-85.5,-130.89],[-85.5,-132.2]),[-85.5,-135.7,Y+1.05],
    [-85.5,-137.3,Y+1.05],...highHome([-85.5,-140.8],[-85.5,-145.62])];
const academyWalk=[...plaza.slice(0,7),...top([-12,-76],[-17,-76],[-17,-121],[-15.2,-121],[-15.2,-129],[0,-129])];
const steps=[...academyWalk,...top([0,-138]),[0,-142,Y+.84],...highClass([0,-146],[0,-147.18])];
const back=side=>[...highClass([0,-152.8],[0,-156.55],[side*4,-156.55],[side*6.5,-158.72],
    [side*6.5,-165.28],[0,-165.28],[0,-168.4]),...top([0,-174],[0,-177])];
const gallery=side=>highClass([0,-147.18],[side*8.97,-147.18],[side*8.97,-165.12],[0,-165.12]);
export const terraceRoutes={
    apartmentOne:[...pair,...highHome([-88.69,-145.62])],
    apartmentTwo:[...pair,...highHome([-82.31,-145.62])],
    apartmentLink:[...pair,...highHome([-87.6,-145.62],[-87.6,-156],[-85.5,-156],[-85.5,-157.63])],
    apartmentThree:[...courtEnd,...top([-68.5,-130.89],[-68.5,-132.2]),[-68.5,-139.2,Y+1.05],
        ...highHome([-68.5,-146.2],[-68.5,-150.2],[-65.43,-150.2])],
    longfeng:[...steps,...back(1)],
    westGallery:gallery(-1),
    eastGallery:gallery(1),
    hanmo:[...walkBank,...northBank,...falls],
    hanmoYiqu:[...walkBank,...top([-26,-147.86],[-25.5,-147.86]),...highClass([-20.1,-147.86],[-17,-147.86],[-17,-148.83])],
    yiquDoor:[...steps,...highClass([-17,-147.18],[-17,-148.83])],
    eastDoor:[...steps,...highClass([16,-147.18],[16,-148.83])],
    sideStairs:[...steps,...highClass([22.6,-147.18]),...top([28,-147.18],[36,-147.18])],
    yiquFalls:[...steps,...highClass([-20.1,-147.18]),...top([-25.5,-147.18],[-26,-147.18],
        [-26,-167.4],[-40.4,-167.4],[-43.18,-164.61],[-49.25,-167.4],[-58.03,-167.4])],
    behindYiqu:[...steps,...back(-1),...top([-22,-177],[-26,-173.96],[-29,-169.263],[-34.46,-167.4],[-40.4,-167.4]),...falls]
};
