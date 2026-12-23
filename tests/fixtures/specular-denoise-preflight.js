import {runGuidedDenoiseProbe} from './guided-denoise-probe.js';
import {runSpecularDenoiseProbe} from './specular-denoise-probe.js';
import {roomDenoiseSettings} from './room-denoise-settings.js';

// Match the frozen native experiment's independent analytic checks. These are
// shader/quality checks; their small resolution is not performance evidence.
export async function runSpecularDenoisePreflight(signal,preset) {
 const {options,flags}=roomDenoiseSettings(preset);
 if(!flags)throw new Error('An experimental denoise preset is required');
 const compact=flags['renderer.denoise.compactKernel.enabled']===true;
 const legacy=await runGuidedDenoiseProbe(signal);
 const strong=await runGuidedDenoiseProbe(signal,{passes:5,demodulateAlbedo:true});
 const candidate=compact?await runGuidedDenoiseProbe(signal,options,{'renderer.denoise.compactKernel.enabled':true}):strong;
 const passed=legacy.passed&&strong.passed&&candidate.passed&&strong.outputRmse/legacy.outputRmse<=.8&&candidate.outputRmse/strong.outputRmse<=1.1&&candidate.outputRmse/legacy.outputRmse<=.8;
 if(!passed)throw new Error('Denoise quality gate failed: '+JSON.stringify({legacy,strong,candidate}));
 const specular=flags['renderer.denoise.specularSpatial.enabled']?await runSpecularDenoiseProbe(signal,{compactKernel:compact,passes:options.passes,transmissionSpatial:flags['renderer.denoise.transmissionSpatial.enabled']===true,finalizeSpecularEarly:flags['renderer.denoise.finalizeSpecularEarly.enabled']===true,compareEarly:flags['renderer.denoise.finalizeSpecularEarly.enabled']===true}):null;
 return {passed,legacy,strong,candidate,specular,flags,scope:'analytic-correctness-not-native-performance-or-convergence'};
}
