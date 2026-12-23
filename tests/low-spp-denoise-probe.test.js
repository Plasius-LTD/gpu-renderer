import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {roomDenoiseSettings} from './fixtures/room-denoise-settings.js';
test('room denoise presets retain off and legacy behavior and explicitly select extended reconstruction',()=>{
 assert.deepEqual(roomDenoiseSettings('off'),{enabled:false,options:{}});
 assert.deepEqual(roomDenoiseSettings('guided'),{enabled:true,options:{}});
 assert.deepEqual(roomDenoiseSettings('guided-low-spp'),{enabled:true,options:{passes:5,demodulateAlbedo:true}});
 for(const value of ['',undefined,'invalid'])assert.throws(()=>roomDenoiseSettings(value));
 assert.ok(Object.isFrozen(roomDenoiseSettings('guided-low-spp').options));
});
test('room selection forwards the same options to physical preflight and GPU allocation',()=>{
 const read=name=>fs.readFileSync(new URL('./fixtures/'+name,import.meta.url),'utf8');
 assert.match(read('native-room-reference.html'),/value="guided-low-spp"/);
 assert.match(read('native-room-reference.js'),/roomDenoiseSettings\(el\('denoise'\).value\)/);
 assert.match(read('native-room-reference.js'),/runLowSppDenoiseProbe\(cancellation.signal\)/);
 assert.match(read('native-room-reference.js'),/native:\{guidedSpatialDenoise,/);
 assert.match(read('native-guided-postprocess.js'),/guidedSpatialDenoise:native.guidedSpatialDenoise/);
 assert.match(read('guided-denoise-probe.js'),/runClothDenoiseProbe\(signal,guidedSpatialDenoise,flags\)/);
 assert.match(read('cloth-denoise-probe.js'),/guidedSpatialDenoise,'renderer.denoise.guidedSpatial.enabled'/);
});
test('physical improvement gate preserves rejection and forwards cancellation and independent options',async()=>{
 const source=fs.readFileSync(new URL('./fixtures/low-spp-denoise-probe.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export async function','async function');
 const make=(probe)=>new Function('runGuidedDenoiseProbe','roomDenoiseSettings',source+';return runLowSppDenoiseProbe;')(probe,roomDenoiseSettings);
 const signal=new AbortController().signal,calls=[];
 const run=make(async(s,options)=>{calls.push({s,options});return {passed:true,outputRmse:options?0.7:1,cloth:{rmseRatio:options?0.5:0.6}};});
 assert.equal((await run(signal)).passed,true);assert.equal(calls.length,2);assert.ok(calls.every(c=>c.s===signal));assert.deepEqual(calls[1].options,{passes:5,demodulateAlbedo:true});
 await assert.rejects(make(async()=>({passed:true,outputRmse:1,cloth:{rmseRatio:1}}))(signal),/improvement failed/);
 const failure=new Error('GPU failure');await assert.rejects(make(async()=>{throw failure;})(signal),error=>error===failure);
});
