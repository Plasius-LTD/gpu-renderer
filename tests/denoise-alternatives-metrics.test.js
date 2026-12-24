import test from 'node:test';
import assert from 'node:assert/strict';
import {compareAlternativeRadiance,summarizeAlternativePairs} from './fixtures/denoise-alternatives-metrics.js';

test('same-input metrics distinguish output changes from error against truth',()=>{
 const raw=new Float32Array([1,2,3,1,2,4,6,1]),baseline=raw.slice(),candidate=raw.slice(),guide=new Float32Array([0,0,0,0,0,0,0,32/255]);candidate[4]=1;
 const r=compareAlternativeRadiance(raw,baseline,candidate,guide);
 assert.equal(r.changedPixels,1);assert.equal(r.classes['32'].changedPixels,1);
 assert.equal(r.protectedChanges,0);assert.equal(r.invalid,0);assert.equal(r.classes['0'].changedPixels,0);
 assert.equal(r.scope,'difference-from-filter-control-not-converged-truth');
 candidate[0]=2;assert.equal(compareAlternativeRadiance(raw,baseline,candidate,guide).protectedChanges,1);
 candidate[0]=NaN;assert.equal(compareAlternativeRadiance(raw,baseline,candidate,guide).invalid,1);
 assert.throws(()=>compareAlternativeRadiance(raw,baseline,candidate,guide.subarray(1)),/Mismatched/);
 candidate[3]=0;assert.equal(compareAlternativeRadiance(raw,baseline,candidate,guide).validityChanges,1);
});
test('paired evidence retains all observations and requires six unique complete pairs',()=>{
 const rows=Array.from({length:6},(_,pair)=>[{pair,name:'glass',gpuMs:10,jobMs:12},{pair,name:'candidate',gpuMs:4,jobMs:6}]).flat();
 const r=summarizeAlternativePairs(rows,'candidate');
 assert.equal(r.candidateGpuMedianMs,4);assert.equal(r.pairedMeanImprovement,.6);assert.equal(r.timingGate,true);assert.equal(r.allCandidateObservationsBelow5ms,true);
 assert.throws(()=>summarizeAlternativePairs(rows.slice(1),'candidate'),/pairs/);
 assert.throws(()=>summarizeAlternativePairs([...rows,rows[0]],'candidate'),/pairs/);
 const slow=structuredClone(rows);slow.at(-1).gpuMs=20;
 assert.equal(summarizeAlternativePairs(slow,'candidate').allCandidateObservationsBelow5ms,false);
 assert.equal(summarizeAlternativePairs(slow,'candidate').timingGate,false);
 slow[0].gpuMs=NaN;assert.throws(()=>summarizeAlternativePairs(slow,'candidate'),/timing/);
});
