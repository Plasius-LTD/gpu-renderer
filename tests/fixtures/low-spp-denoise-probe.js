import {runGuidedDenoiseProbe} from './guided-denoise-probe.js';
import {roomDenoiseSettings} from './room-denoise-settings.js';

// Physical WebGPU correctness, never a native-resolution performance benchmark.
export async function runLowSppDenoiseProbe(signal) {
 const baseline=await runGuidedDenoiseProbe(signal);
 const candidate=await runGuidedDenoiseProbe(signal,roomDenoiseSettings('guided-low-spp').options);
 const rmseRatio=candidate.outputRmse/baseline.outputRmse;
 const passed=baseline.passed&&candidate.passed&&rmseRatio<=0.8&&candidate.cloth.rmseRatio<=baseline.cloth.rmseRatio;
 const result={passed,baseline,candidate,rmseRatio,maximumRmseRatio:0.8,scope:'analytic-correctness-not-native-performance-or-convergence'};
 if(!passed)throw new Error('Low-SPP denoise improvement failed: '+JSON.stringify(result));
 return result;
}
