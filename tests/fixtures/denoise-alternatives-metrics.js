export function compareAlternativeRadiance(raw,reference,candidate,guides){
 if(![raw,reference,candidate,guides].every(a=>a instanceof Float32Array&&a.length===raw.length)||!raw.length||raw.length%4)throw Error('Mismatched radiance inputs');
 const classes={};let invalid=0,protectedChanges=0,validityChanges=0,changedPixels=0;
 for(let i=0;i<raw.length;i+=4){
  const key=String(Math.round(guides[i+3]*255));
  const group=classes[key]??={pixels:0,changedPixels:0,squaredChange:0,maxChange:0,rawSum:0,filteredSum:0};group.pixels++;
  let changed=false;
  if(candidate[i+3]!==raw[i+3])validityChanges++;
  for(let c=0;c<3;c++){
   if(!Number.isFinite(candidate[i+c])||candidate[i+c]<0){invalid++;continue;}
   const delta=candidate[i+c]-reference[i+c];changed||=delta!==0;
   group.squaredChange+=delta*delta;group.maxChange=Math.max(group.maxChange,Math.abs(delta));
   group.rawSum+=raw[i+c];group.filteredSum+=candidate[i+c];
   if(guides[i+3]===0&&candidate[i+c]!==raw[i+c])protectedChanges++;
  }
  if(changed){changedPixels++;group.changedPixels++;}
 }
 for(const group of Object.values(classes))group.rmseFromControl=Math.sqrt(group.squaredChange/(group.pixels*3));
 return {changedPixels,invalid,protectedChanges,validityChanges,classes,scope:'difference-from-filter-control-not-converged-truth'};
}
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const deviation=a=>Math.sqrt(a.reduce((s,v)=>s+(v-mean(a))**2,0)/(a.length-1));
const median=a=>{const sorted=a.toSorted((a,b)=>a-b);return(sorted[2]+sorted[3])/2;};
export function summarizeAlternativePairs(rows,candidate){
 if(rows.length!==12||new Set(rows.map(r=>r.pair)).size!==6)throw Error('Incomplete paired observations: six pairs required');
 const baseline=[],values=[],improvements=[];
 for(let pair=0;pair<6;pair++){
  const b=rows.filter(r=>r.pair===pair&&r.name==='glass'),a=rows.filter(r=>r.pair===pair&&r.name===candidate);
  if(b.length!==1||a.length!==1)throw Error('Duplicate or missing pairs');
  if(![...b,...a].every(r=>[r.gpuMs,r.jobMs].every(v=>Number.isFinite(v)&&v>0)))throw Error('Invalid timing');
  baseline.push(b[0]);values.push(a[0]);improvements.push(1-a[0].gpuMs/b[0].gpuMs);
 }
 const base=baseline.map(x=>x.gpuMs),gpu=values.map(x=>x.gpuMs),cv=deviation(base)/mean(base);
 const lower95=mean(improvements)-2.570581835636314*deviation(improvements)/Math.sqrt(6),required=Math.max(.05,2*cv);
 return {pairs:6,baselineGpuMedianMs:median(base),candidateGpuMedianMs:median(gpu),baselineJobMedianMs:median(baseline.map(x=>x.jobMs)),candidateJobMedianMs:median(values.map(x=>x.jobMs)),pairedMeanImprovement:mean(improvements),lower95Improvement:lower95,baselineCv:cv,requiredImprovement:required,timingGate:lower95>=required,allCandidateObservationsBelow5ms:gpu.every(x=>x<5),candidateGpuMinMs:Math.min(...gpu),candidateGpuMaxMs:Math.max(...gpu),observations:rows};
}
