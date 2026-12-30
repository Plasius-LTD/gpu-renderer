'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { execFileSync, spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const guard = resolve(__dirname, '../scripts/guard-release-030-metadata.cjs');
const repository = 'Plasius-LTD/gpu-renderer';
const actor = 'plasius-release-prep-2[bot]';
const ref = 'refs/heads/release/v0.3.0-12345-1';
const oldChangelog = '# Changelog\n\n## [Unreleased]\n\n- Actual change.\n\n## [0.2.71] - 2026-12-26\n\n- Previous.\n\n[Unreleased]: https://github.com/Plasius-LTD/gpu-renderer/compare/v0.2.71...HEAD\n';
const promoted = '# Changelog\n\n## [Unreleased]\n\n- **Added**\n  - (placeholder)\n\n- **Changed**\n  - (placeholder)\n\n- **Fixed**\n  - (placeholder)\n\n- **Security**\n  - (placeholder)\n\n## [0.3.0] - 2026-12-30\n\n- Actual change.\n\n## [0.2.71] - 2026-12-26\n\n- Previous.\n\n[Unreleased]: https://github.com/Plasius-LTD/gpu-renderer/compare/v0.3.0...HEAD\n[0.3.0]: https://github.com/Plasius-LTD/gpu-renderer/releases/tag/v0.3.0\n';

function fixture(t, { modify, eventChange, envChange, staleMain = false } = {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'renderer-release-guard-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  const save = (file, value) => writeFileSync(join(cwd, file), typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n');
  git('init', '-q');
  git('config', 'user.name', 'Fixture');
  git('config', 'user.email', 'fixture@example.invalid');
  const pkg = {name:'@plasius/gpu-renderer',version:'0.2.71',dependencies:{'@plasius/gpu-shared':'^1.11.3'},scripts:{test:'node --test'}};
  const lock = {name:pkg.name,version:pkg.version,lockfileVersion:3,packages:{'':{name:pkg.name,version:pkg.version,dependencies:pkg.dependencies},'node_modules/@plasius/gpu-shared':{version:'1.11.3',integrity:'fixture-integrity'}}};
  save('package.json', pkg); save('package-lock.json', lock); save('CHANGELOG.md', oldChangelog); save('source.js','export const actual = 1;\n');
  git('add','.');git('commit','-qm','protected source');
  const main = git('rev-parse','HEAD');
  git('update-ref','refs/remotes/origin/main',main);
  pkg.version = '0.3.0';lock.version='0.3.0';lock.packages[''].version='0.3.0';
  const headValues = {pkg,lock,changelog:promoted};
  modify?.(headValues, save);
  save('package.json',pkg);save('package-lock.json',lock);save('CHANGELOG.md',headValues.changelog);
  git('add','.');git('commit','-qm','release metadata');
  const head=git('rev-parse','HEAD');
  if (staleMain) git('update-ref','refs/remotes/origin/main',head);
  const event={repository:{id:1154490113,full_name:repository},sender:{id:295937084,login:actor},ref,after:head,before:'0'.repeat(40),created:true,deleted:false,forced:false};
  eventChange?.(event);
  save('event.json',JSON.stringify(event));
  const env={...process.env,GITHUB_REPOSITORY:repository,GITHUB_EVENT_NAME:'push',GITHUB_ACTOR:actor,GITHUB_REF:ref,GITHUB_SHA:head,GITHUB_EVENT_PATH:join(cwd,'event.json')};
  envChange?.(env);
  const result=spawnSync(process.execPath,[guard],{cwd,env,encoding:'utf8'});
  return {result,main,head};
}
test('exact release app push and metadata-only child of protected main is accepted',t=>{
  const {result,main,head}=fixture(t);
  assert.equal(result.status,0,result.stderr);
  assert.deepEqual(JSON.parse(result.stdout),{head,parent:main,version:'0.3.0',changedFiles:['CHANGELOG.md','package-lock.json','package.json']});
});
for (const [name, options, error] of [
  ['wrong actor',{envChange:e=>{e.GITHUB_ACTOR='owner';}},/original release app only/],
  ['spoofed app sender ID',{eventChange:e=>{e.sender.id=1;}},/sender ID/],
  ['external repository',{eventChange:e=>{e.repository.full_name='fork/gpu-renderer';}},/event repository/],
  ['PR event',{envChange:e=>{e.GITHUB_EVENT_NAME='pull_request';}},/push only/],
  ['other version ref',{envChange:e=>{e.GITHUB_REF='refs/heads/release/v0.3.1-123-1';}},/exact generated version ref/],
  ['force push',{eventChange:e=>{e.forced=true;}},/force push forbidden/],
  ['existing branch update',{eventChange:e=>{e.created=false;}},/generated branch creation/],
  ['moved protected main',{staleMain:true},/single parent/],
  ['changed source',{modify:(_h,save)=>save('source.js','export const actual = 2;\n')},/allowlist/],
  ['changed workflow',{modify:(_h,save)=>save('workflow.yml','changed')},/unchanged-mode/],
  ['changed script',{modify:h=>{h.pkg.scripts.test='echo bypass';}},/scripts\/dependencies immutable/],
  ['changed dependencies',{modify:h=>{h.pkg.dependencies['@plasius/gpu-shared']='^1.11.4';}},/scripts\/dependencies immutable/],
  ['changed dependency integrity',{modify:h=>{h.lock.packages['node_modules/@plasius/gpu-shared'].integrity='altered';}},/integrities immutable/],
  ['changed historical changelog',{modify:h=>{h.changelog=h.changelog.replace('- Previous.','- Altered.');}},/exact existing Unreleased promotion/],
  ['changed promoted content',{modify:h=>{h.changelog=h.changelog.replace('- Actual change.','- Different change.');}},/exact existing Unreleased promotion/],
]) test('rejects '+name,t=>{
  const {result}=fixture(t,options);
  assert.notEqual(result.status,0);
  assert.match(result.stderr,error);
});
