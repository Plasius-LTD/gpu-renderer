import test from 'node:test';import assert from 'node:assert/strict';
import {createSpecularProbe,evaluateSpecularProbe} from './fixtures/specular-denoise-probe.js';
test('specular oracle rejects no-op, reflected-edge blur and invalid/protected changes',()=>{
 const p=createSpecularProbe(),guides=new Float32Array(p.raw.length),out=p.truth.slice();
 for(let id=0;id<128*128;id++){const y=Math.floor(id/128),x=id%128;guides[id*4+3]=y<24?32/255:y<96?64/255:0;if(y>=96&&x>=80&&x<112)out[id*4+3]=0;}
 assert.equal(evaluateSpecularProbe(p,out,guides).passed,true);
 assert.throws(()=>evaluateSpecularProbe(p,p.raw,guides));
 for(const index of [(55*128+63)*4,(80*128+64)*4,(100*128)*4]){const changed=out.slice();changed[index]+=.1;assert.throws(()=>evaluateSpecularProbe(p,changed,guides));}
 const failed=guides.slice();failed[3]=0;assert.throws(()=>evaluateSpecularProbe(p,out,failed));
});
