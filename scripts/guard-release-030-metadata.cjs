'use strict';

// Temporary, exact-release exception. Execute the copy from protected main,
// not from the release head. This script must not execute candidate code.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');

const REPOSITORY = 'Plasius-LTD/gpu-renderer';
const REPOSITORY_ID = 1154490113;
const APP = 'plasius-release-prep-2[bot]';
const APP_ID = 295937084;
const VERSION = '0.3.0';
const PREVIOUS = '0.2.71';
const ALLOWED = ['CHANGELOG.md', 'package-lock.json', 'package.json'];

function validateIdentity(env, event) {
  assert.equal(env.GITHUB_REPOSITORY, REPOSITORY, 'repository must match');
  assert.equal(env.GITHUB_EVENT_NAME, 'push', 'push only');
  assert.equal(env.GITHUB_ACTOR, APP, 'original release app only');
  assert.match(env.GITHUB_REF, /^refs\/heads\/release\/v0\.3\.0-[1-9]\d*-[1-9]\d*$/, 'exact generated version ref');
  assert.match(env.GITHUB_SHA, /^[a-f0-9]{40}$/, 'exact full commit');
  assert.equal(event.repository?.full_name, REPOSITORY, 'event repository must match');
  assert.equal(event.repository?.id, REPOSITORY_ID, 'event repository ID must match');
  assert.equal(event.sender?.login, APP, 'event sender must be release app');
  assert.equal(event.sender?.id, APP_ID, 'event sender ID must match release app');
  assert.equal(event.ref, env.GITHUB_REF, 'push ref must match');
  assert.equal(event.after, env.GITHUB_SHA, 'push commit must match');
  assert.equal(event.created, true, 'only generated branch creation');
  assert.equal(event.forced, false, 'force push forbidden');
  assert.equal(event.deleted, false, 'branch deletion forbidden');
  assert.equal(event.before, '0'.repeat(40), 'new branch push only');
}

function validateVersions(oldPackage, nextPackage, oldLock, nextLock) {
  assert.equal(oldPackage.name, '@plasius/gpu-renderer');
  assert.equal(oldPackage.version, PREVIOUS);
  assert.equal(oldPackage.dependencies?.['@plasius/gpu-shared'], '^1.11.3');
  assert.equal(oldLock.packages?.['node_modules/@plasius/gpu-shared']?.version, '1.11.3');
  assert.equal(oldLock.version, PREVIOUS);
  assert.equal(oldLock.packages?.['']?.version, PREVIOUS);
  assert.deepEqual(nextPackage, { ...oldPackage, version: VERSION }, 'package metadata version only; scripts/dependencies immutable');
  const expectedLock = structuredClone(oldLock);
  expectedLock.version = VERSION;
  expectedLock.packages[''].version = VERSION;
  assert.deepEqual(nextLock, expectedLock, 'lock root versions only; dependencies/integrities immutable');
}

function validateChangelog(oldText, nextText) {
  const lines = oldText.split('\n');
  const start = lines.findIndex(line => /^## (?:\[Unreleased\]|Unreleased)(?: |$)/.test(line));
  assert.ok(start >= 0, 'missing Unreleased section');
  const next = lines.findIndex((line, i) => i > start && /^## /.test(line));
  assert.ok(next > start, 'missing next historical heading');
  assert.ok(!lines.some(line => /^## \[0\.3\.0\](?: |$)/.test(line)), 'version already present');
  const dateMatch = nextText.match(/^## \[0\.3\.0\] - (\d{4}-\d{2}-\d{2})$/m);
  assert.ok(dateMatch, 'generated release date missing');
  const date = dateMatch[1];
  assert.equal(new Date(date + 'T00:00:00Z').toISOString().slice(0, 10), date, 'invalid ISO release date');
  const strip = value => value.replace(/\n+$/, '');
  const header = strip(lines.slice(0, start + 1).join('\n'));
  const content = strip(lines.slice(start + 1, next).join('\n'));
  const tail = strip(lines.slice(next).join('\n'));
  const placeholders = '\n- **Added**\n  - (placeholder)\n\n- **Changed**\n  - (placeholder)\n\n- **Fixed**\n  - (placeholder)\n\n- **Security**\n  - (placeholder)';
  const promoted = content.trim() ? content + '\n\n' : '### Changed\n- (no notable changes)\n\n';
  let expected = header + '\n' + placeholders + '\n\n## [0.3.0] - ' + date + '\n' + promoted + tail + '\n';
  expected = expected.replace(/^\[Unreleased\]: .*$/gm, '[Unreleased]: https://github.com/' + REPOSITORY + '/compare/v0.3.0...HEAD');
  const link = '[0.3.0]: https://github.com/' + REPOSITORY + '/releases/tag/v0.3.0';
  if (!/^\[0\.3\.0\]:/m.test(expected)) expected += link + '\n';
  assert.equal(nextText, expected, 'only exact existing Unreleased promotion and release-link update allowed');
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
}
function validateCommit(env, event, runGit = git) {
  validateIdentity(env, event);
  const head = runGit('rev-parse', 'HEAD').trim();
  const main = runGit('rev-parse', 'refs/remotes/origin/main').trim();
  assert.match(main, /^[a-f0-9]{40}$/);
  assert.equal(head, env.GITHUB_SHA, 'checkout must equal event head');
  const parents = runGit('show', '-s', '--format=%P', head).trim().split(' ');
  assert.deepEqual(parents, [main], 'single parent must be current protected main');
  // --raw includes file modes, detecting symlink/executable/type substitutions.
  const raw = runGit('diff-tree', '-r', '--no-commit-id', '--raw', '--no-renames', main, head);
  const paths = raw.trim().split('\n').map(line => {
    const match = line.match(/^:100644 100644 [a-f0-9]+ [a-f0-9]+ M\t([^\t]+)$/);
    assert.ok(match, 'only ordinary unchanged-mode modified files allowed');
    return match[1];
  }).sort();
  assert.deepEqual(paths, ALLOWED, 'metadata-only changed file allowlist');
  const read = (rev, file) => runGit('show', rev + ':' + file);
  validateVersions(JSON.parse(read(main, 'package.json')), JSON.parse(read(head, 'package.json')),
    JSON.parse(read(main, 'package-lock.json')), JSON.parse(read(head, 'package-lock.json')));
  validateChangelog(read(main, 'CHANGELOG.md'), read(head, 'CHANGELOG.md'));
  return { head, parent: main, version: VERSION, changedFiles: paths };
}
if (require.main === module) {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  console.log(JSON.stringify(validateCommit(process.env, event)));
}
module.exports = { validateIdentity, validateVersions, validateChangelog, validateCommit };
