import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {roomDenoiseSettings} from './fixtures/room-denoise-settings.js';
const compact='renderer.denoise.compactKernel.enabled',specular='renderer.denoise.specularSpatial.enabled';
test('room offers independent compact, specular and combined experiments',()=>{
 for(const [name,c,s] of [['guided-compact',true,false],['guided-specular',false,true],['guided-combined',true,true],['guided-glass',true,true],['guided-glass-five',true,true],['guided-glass-fast',true,true]]){
  const preset=roomDenoiseSettings(name);assert.equal(preset.enabled,true);
  assert.equal(preset.flags[compact]??false,c);assert.equal(preset.flags[specular]??false,s);
  assert.equal(preset.flags['renderer.denoise.transmissionSpatial.enabled']??false,name.startsWith('guided-glass'));
  assert.equal(preset.flags['renderer.denoise.finalizeSpecularEarly.enabled']??false,name==='guided-glass-fast');
  assert.equal(preset.options.passes,name==='guided-glass-five'?5:c?6:5);assert.ok(Object.isFrozen(preset.flags));
  assert.ok(fs.readFileSync(new URL('./fixtures/native-room-reference.html',import.meta.url),'utf8').includes('value="'+name+'"'));
 }
});
test('room preflight tests selected mechanisms and rejects failed quality without swallowing GPU errors',async()=>{
 const source=fs.readFileSync(new URL('./fixtures/specular-denoise-preflight.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export async function','async function');
 const calls=[],signal=new AbortController().signal;
 const make=(guided,spec)=>new Function('runGuidedDenoiseProbe','runSpecularDenoiseProbe','roomDenoiseSettings',source+';return runSpecularDenoisePreflight;')(guided,spec,roomDenoiseSettings);
 const guided=async(s,options,flags)=>{assert.equal(s,signal);calls.push({options,flags});return {passed:true,outputRmse:options?.passes===6?.65:options?.passes===5?.7:1};};
 const spec=async(s,options)=>{assert.equal(s,signal);assert.equal(options.compactKernel,true);return {passed:true};};
 assert.equal((await make(guided,spec)(signal,'guided-combined')).passed,true);
 assert.equal(calls[2].flags[compact],true);assert.equal(calls[2].flags[specular],undefined);
 const glass=await make(guided,async(s,options)=>{assert.equal(s,signal);assert.equal(options.passes,5);assert.equal(options.transmissionSpatial,true);assert.equal(options.finalizeSpecularEarly,false);return {passed:true};})(signal,'guided-glass-five');
 assert.equal(glass.passed,true);
 await assert.rejects(make(async()=>({passed:true,outputRmse:1}),spec)(signal,'guided-combined'),/quality gate/);
 const failure=new Error('GPU failure');await assert.rejects(make(async()=>{throw failure;},spec)(signal,'guided-compact'),e=>e===failure);
});
test('selected flags reach native allocation and preflight',()=>{
 const read=n=>fs.readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8');
 assert.match(read('native-room-reference.js'),/runSpecularDenoisePreflight\(cancellation.signal,el\('denoise'\).value\)/);
 assert.match(read('native-room-reference.js'),/guidedSpatialDenoise,guidedDenoiseFlags/);
 assert.match(read('native-guided-postprocess.js'),/native.guidedDenoiseFlags/);
});
