// Node 22.18+ strips the type-only syntax in WalkPhysics.ts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Walker, WalkMap, radius, flagZ, startZ, height, stairs, walkSpeed, runSpeed } from '../game/assets/scripts/WalkPhysics.ts';

const close = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a-b) < tolerance, a+' vs '+b);

test('walking and running are normalized and relative to the camera', () => {
  const map = new WalkMap();
  for (const run of [false,true]) for (const fps of [15,30,60,144]) {
    const p = new Walker();
    p.yaw = Math.PI/2;
    for (let i=0; i<fps; i++) p.advance(map,1,1,run,1/fps);
    const axis = (run ? runSpeed : walkSpeed)/Math.SQRT2;
    close(p.x, axis);
    close(p.z-startZ, axis);
  }
});

test('slide around corners and traverse a narrow passage without crossing walls', () => {
  const map = new WalkMap(), p={x:0,z:0};
  for (const side of [1,-1]) map.wall(side*1.5,-4,2,6,4);
  map.move(p,2,-5);
  close(p.x,.5-radius);
  // A glancing hit on the rounded entrance corner consumes some forward movement.
  assert.ok(p.z > -5 && p.z < -5+radius);
  const inside = {x:0,z:-2};
  map.move(inside,2,-3);
  close(inside.x,.5-radius);
  close(inside.z,-5);
  map.move(p,2,-4);
  assert.ok(p.x>1 && p.z<-8.5);
  map.wall(0,-12,12,.04,3);
  map.move(p,0,-10);
  close(p.z,-12+.02+radius);
});

test('camera stops before both faces of the wall and clears overhead openings', () => {
  const map = new WalkMap();
  const p = {x:0,z:0};
  map.wall(0,3,5,.5,7);
  map.wall(0,-2,5,2,10,6);
  close(map.clearance(p,1.5,0,0,1,7),2.6);
  close(map.clearance({x:0,z:4},1.5,0,0,-1,7),.6);
  close(map.clearance(p,1.5,0,0,-1,7),7);
  close(map.clearance({x:4,z:0},1.5,0,0,1,7),7);
  assert.ok(map.clearance({x:0,z:-20.9},1,0,0,-1,7)<3);
});

test('each flight is continuous in both directions, straight and diagonal', () => {
  for (let i=0; i<3; i++) for (const stair of stairs) for (const side of [0,1]) {
    const map = new WalkMap(), p = {x:0,z:stair.bottom+.1};
    const atStart=height(p.z);
    for (const direction of [-1,1]) {
      for (let n=0;n<104;n++) {
        const prev=height(p.z);
        map.move(p,side*direction*.05,direction*.05);
        assert.ok(Math.abs(height(p.z)-prev)<.019);
      }
      close(height(p.z),atStart+(direction<0?1.8:0));
    }
    close(p.x,0);
  }
});

test('turn at the flag platform and return to the entrance', () => {
  const map=new WalkMap(), p=new Walker();
  map.wall(0,flagZ,12.5,4.35,4.6);
  let n=0;
  while(!p.reached && n++<3600) p.advance(map,0,1,false,1/60);
  assert.ok(p.reached && !p.returned);
  close(n/60, (startZ-flagZ-6)/walkSpeed,.02);
  p.yaw=Math.PI;
  for(let i=0;i<n;i++)p.advance(map,0,1,false,1/60);
  assert.ok(p.returned);
  close(p.z,startZ);
});

test('obstacle filtering handles added or rotated walls and long camera booms',()=>{
  const map=new WalkMap();
  assert.ok(map.canStand(0,3));
  map.wall(0,3,2,2,4);
  assert.ok(!map.canStand(0,3));
  map.wall(12,0,18,.5,6,-1,Math.PI/4);
  const end=12+8/Math.SQRT2;
  assert.ok(!map.canStand(end,end-12));
  assert.ok(map.canStand(end,end-11));
  assert.ok(map.canStand(-89,-73));
  map.wall(-72,-73,1,1,9);
  close(map.clearance({x:-89,z:-73},5,1,0,0,25),16.35);
  assert.ok(!map.canStand(12,0));
});
