import test from "node:test";
import assert from "node:assert/strict";
import { planNativeTranslucency } from "../src/native-translucent-surfaces.js";

const vertices = new Float32Array(Array.from({length:9},(_,i)=>[
  0, [1,-1,1][Math.floor(i/3)], 0, 0,0,1, 1,1,1, 1,0,0,
]).flat());
const surfaces=[{firstVertex:0,vertexCount:9,materialIndex:0}];
test("blend triangles use exact original indices, stable ordinal ties and reflected camera independently",()=>{
 const frame={vertices,surfaces,camera:{eye:[0,2,4],target:[0,0,0]},water:true};
 const plan=planNativeTranslucency(frame,[true],3);
 assert.equal(plan.count,3);
 assert.deepEqual([...plan.main.indices],[3,4,5,0,1,2,6,7,8]);
 assert.deepEqual([...plan.reflection.indices],[0,1,2,6,7,8,3,4,5]);
 assert.deepEqual(plan.main.ranges,[{firstIndex:0,indexCount:9,materialIndex:0}]);
 assert.deepEqual(plan.opaque,[]);
 assert.equal(planNativeTranslucency({...frame,water:false},[true],3).reflection,null);
 assert.equal(planNativeTranslucency(frame,[false],3),null);
 assert.equal(planNativeTranslucency({...frame,surfaces:undefined},[true],3),null);
 assert.throws(()=>planNativeTranslucency(frame,[true],2),/budget/);
 assert.throws(()=>planNativeTranslucency({...frame,camera:{eye:[1e308,0,0],target:[-1e308,0,0]}},[true],3),/camera direction/);
});
