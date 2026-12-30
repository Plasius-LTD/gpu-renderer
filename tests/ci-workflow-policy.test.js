import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Script } from "node:vm";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const ciWorkflow = read(".github/workflows/ci.yml");
const metadataWorkflow = read(".github/workflows/ci-release-030-metadata.yml");
const cdWorkflow = read(".github/workflows/cd.yml");
const releasePrepareWorkflow = read(".github/workflows/release-prepare.yml");
const npmConfig = read(".npmrc");
const approvedRunner = /^ {4}runs-on:\n {6}group: Public CI - Quarantined\n {6}labels: \[self-hosted, Linux, X64\]$/gmu;

function assertApprovedRunners(workflow, expected) {
  assert.equal((workflow.match(/^\s*runs-on:/gmu) ?? []).length, expected);
  assert.equal((workflow.match(approvedRunner) ?? []).length, expected,
    "Every runner must use the approved quarantine group and fixed labels");
}


test("CI validates trusted repository pushes on explicit self-hosted runners", () => {
  assert.match(ciWorkflow, /push:\s*\n\s+branches: \["\*\*", "!release\/v0\.3\.0-\*"\]/u);
  assert.doesNotMatch(ciWorkflow, /^\s*(?:pull_request|pull_request_target):/mu);
  assert.doesNotMatch(ciWorkflow, /ubuntu-latest|fromJSON|inputs\./u);
  assertApprovedRunners(ciWorkflow, 3);
  assert.match(ciWorkflow, /name: Trusted head admission/u);
  assert.match(ciWorkflow, /if: \$\{\{ github\.event_name == 'push' \}\}/u);
  assert.equal((ciWorkflow.match(/needs: trusted_head/gu) ?? []).length, 2);
  assert.match(ciWorkflow, /timeout-minutes: 30/u);
  assert.equal(
    (ciWorkflow.match(/package-manager-cache: false/gu) ?? []).length,
    2,
  );
  assert.doesNotMatch(ciWorkflow, /cache:.*npm/u);
});

test("scheduled dependency validation uses bounded trusted self-hosted capacity", () => {
  const auditWorkflow = read(".github/workflows/npm-audit-fix.yml");
  assertApprovedRunners(auditWorkflow, 1);
  assert.match(auditWorkflow, /if: \$\{\{ github\.ref == 'refs\/heads\/main' \}\}/u);
  assert.match(auditWorkflow, /timeout-minutes: 30/u);
  assert.match(auditWorkflow, /package-manager-cache: false/u);
  assert.doesNotMatch(auditWorkflow, /ubuntu-latest|pull_request_target:|^\s+pull_request:|cache: "npm"/mu);
});

test("publication binds a second run to exact main and successful CI", () => {
  assert.match(cdWorkflow, /- prepare/u);
  assert.match(cdWorkflow, /- publish/u);
  assert.match(cdWorkflow, /expected_commit_sha/u);
  assert.match(cdWorkflow, /"ref": "main"/u);
  assert.match(cdWorkflow, /"phase": "publish"/u);
  assert.match(cdWorkflow, /actions\/workflows\/cd\.yml\/dispatches/u);
  assert.match(cdWorkflow, /-f head_sha="\$\{EXPECTED_SHA\}"/u);
  assert.match(cdWorkflow, /-f branch=main/u);
  assert.match(cdWorkflow, /-f event=push/u);
  assert.match(cdWorkflow, /refs\/heads\/main/u);
  assert.match(
    releasePrepareWorkflow,
    /COMMIT_SHA=\$\(git rev-parse HEAD\)/u,
  );
});

test("release concurrency is supported and phase-isolated", () => {
  assert.match(
    cdWorkflow,
    /group: npm-cd-\$\{\{ github\.repository \}\}-\$\{\{ inputs\.phase == 'publish'/u,
  );
  assert.match(cdWorkflow, /inputs\.expected_commit_sha/u);
  assert.match(cdWorkflow, /cancel-in-progress: false/u);
  assert.doesNotMatch(cdWorkflow, /queue:/u);
});

test("publication uses hosted npm OIDC without a write-token fallback", () => {
  assert.match(cdWorkflow, /runs-on: ubuntu-latest/u);
  assert.match(cdWorkflow, /environment: production/u);
  assert.match(cdWorkflow, /id-token: write/u);
  assert.match(cdWorkflow, /--provenance/u);
  assert.match(cdWorkflow, /npm publish/u);
  assert.doesNotMatch(cdWorkflow, /NPM_TOKEN/u);
  assert.doesNotMatch(cdWorkflow, /NODE_AUTH_TOKEN/u);
  assert.doesNotMatch(npmConfig, /_authToken/u);
  assert.doesNotMatch(npmConfig, /NODE_AUTH_TOKEN/u);
});

test("publication treats the immutable tarball as an explicit local path", () => {
  assert.match(
    cdWorkflow,
    /npm publish "\.\/\$\{TARBALL\}" --ignore-scripts/u,
  );
  assert.doesNotMatch(
    cdWorkflow,
    /npm publish "\$\{TARBALL\}" --ignore-scripts/u,
  );
});

test("failed unpublished releases recover without rewriting published identity", () => {
  const releaseTagJob = cdWorkflow.slice(
    cdWorkflow.indexOf("- name: Ensure release tag points at exact main commit"),
    cdWorkflow.indexOf("- name: Create GitHub Release draft"),
  );
  assert.match(cdWorkflow, /PACKAGE_PUBLISHED/u);
  assert.match(cdWorkflow, /git merge-base --is-ancestor/u);
  assert.match(cdWorkflow, /OLD_PACKAGE_METADATA/u);
  assert.match(cdWorkflow, /RELEASE_IS_DRAFT/u);
  assert.match(
    cdWorkflow,
    /A published GitHub release exists for unpublished npm tag/u,
  );
  assert.match(cdWorkflow, /gh api --method DELETE/u);
  assert.match(cdWorkflow, /git push origin ":refs\/tags\/\$\{TAG\}"/u);
  assert.match(releaseTagJob, /git tag -d "\$\{TAG\}"/u);
  assert.ok(
    releaseTagJob.indexOf('git push origin ":refs/tags/${TAG}"') <
      releaseTagJob.indexOf('git tag -d "${TAG}"'),
  );
  assert.ok(
    releaseTagJob.indexOf('git tag -d "${TAG}"') <
      releaseTagJob.lastIndexOf('git tag "${TAG}" "${EXPECTED_SHA}"'),
  );
});

test("dependency code cannot run inside the OIDC mutation job", () => {
  const validationJob = cdWorkflow.slice(
    cdWorkflow.indexOf("\n  validate_and_pack:"),
    cdWorkflow.indexOf("\n  publish:"),
  );
  const publishJob = cdWorkflow.slice(cdWorkflow.indexOf("\n  publish:"));

  assert.match(
    validationJob,
    /npm ci --no-fund --no-audit --legacy-peer-deps/u,
  );
  assert.match(validationJob, /npm pack --ignore-scripts --json/u);
  assert.match(validationJob, /actions\/upload-artifact@v7/u);
  assert.doesNotMatch(validationJob, /environment: production/u);
  assert.doesNotMatch(validationJob, /id-token: write/u);
  assert.match(publishJob, /actions\/download-artifact@v8/u);
  assert.match(publishJob, /digest-mismatch: error/u);
  assert.doesNotMatch(publishJob, /npm ci/u);
  assert.doesNotMatch(publishJob, /npm run /u);
});

test("tarball membership checks drain the archive listing under pipefail", () => {
  assert.match(
    cdWorkflow,
    /tar -tzf "\$\{TARBALL\}" \| grep -E '\^package\/dist\(\/\|\$\)' >\/dev\/null/u,
  );
  assert.doesNotMatch(cdWorkflow, /tar -tzf "\$\{TARBALL\}" \| grep -Eq/u);
});

test("release metadata lands through a unique non-force-pushed PR", () => {
  assert.match(
    releasePrepareWorkflow,
    /name: Checkout main[\s\S]*?persist-credentials: false/u,
  );
  assert.match(
    releasePrepareWorkflow,
    /git remote set-url origin "https:\/\/x-access-token:\$\{AUTH_TOKEN\}@github\.com\/\$\{GITHUB_REPOSITORY\}\.git"/u,
  );
  assert.match(
    releasePrepareWorkflow,
    /BRANCH="release\/\$\{TAG\}-\$\{GITHUB_RUN_ID\}-\$\{GITHUB_RUN_ATTEMPT\}"/u,
  );
  assert.doesNotMatch(
    releasePrepareWorkflow,
    /git push origin "HEAD:\$\{BASE_BRANCH\}"/u,
  );
  assert.doesNotMatch(releasePrepareWorkflow, /--force-with-lease/u);
  assert.doesNotMatch(releasePrepareWorkflow, /secrets: inherit/u);
});

test("release version selection remains syntactically executable", () => {
  const embeddedScript = releasePrepareWorkflow.match(
    /TARGET_VER=\$\(node -e '\n([\s\S]*?)\n\s+' "\$\{CURRENT_VER\}"/u,
  )?.[1];
  assert.ok(embeddedScript, "expected the embedded release version selection script");
  assert.doesNotThrow(() => new Script(embeddedScript));
});

test("release prerelease identity selection remains syntactically executable", () => {
  const embeddedScript = releasePrepareWorkflow.match(
    /EFFECTIVE_PREID=\$\(TARGET_VER="\$\{MAIN_VERSION\}" node -e '\n([\s\S]*?)\n\s+'\)/u,
  )?.[1];
  assert.ok(embeddedScript, "expected the embedded prerelease identity script");
  assert.doesNotThrow(() => new Script(embeddedScript));
});

test("the one-version hosted metadata route retains every mandatory ordinary CI check", () => {
  assert.match(metadataWorkflow, /push:\s*\n\s+branches: \["release\/v0\.3\.0-\*"\]/u);
  assert.doesNotMatch(metadataWorkflow, /^\s*(?:pull_request|pull_request_target|workflow_dispatch|workflow_call):/mu);
  assert.equal((metadataWorkflow.match(/^ {4}runs-on: ubuntu-24\.04$/gmu) ?? []).length, 3);
  assert.doesNotMatch(metadataWorkflow, /secrets\.|id-token:|environment: production|fromJSON|inputs\.|cache:.*npm|continue-on-error/u);
  assert.equal((metadataWorkflow.match(/persist-credentials: false/gu) ?? []).length, 3);
  assert.equal((metadataWorkflow.match(/needs: trusted_head/gu) ?? []).length, 2);
  assert.match(metadataWorkflow, /git show refs\/remotes\/origin\/main:scripts\/guard-release-030-metadata\.cjs/u);
  assert.match(metadataWorkflow, /name: Trusted head admission/u);
  const ordinary = ciWorkflow.slice(ciWorkflow.indexOf("\n  build-test:"));
  const metadata = metadataWorkflow.slice(metadataWorkflow.indexOf("\n  build-test:"));
  const exactRef = "$" + "{{ github.sha }}";
  const normalized = ordinary
    .replace(approvedRunner, "    runs-on: ubuntu-24.04")
    .replace("      - uses: actions/checkout@v5\n\n", "      - uses: actions/checkout@v5\n        with:\n          ref: " + exactRef + "\n          persist-credentials: false\n\n")
    .replace("      - name: Checkout repository\n        uses: actions/checkout@v5\n", "      - name: Checkout repository\n        uses: actions/checkout@v5\n        with:\n          ref: " + exactRef + "\n          persist-credentials: false\n")
    .replace("npm ci --no-fund --no-audit --legacy-peer-deps", "npm ci --no-fund --no-audit")
    .replace(/      - name: Install Codecov CLI[\s\S]*?(?=  # BEGIN PLASIUS PUBLIC ARTIFACT INTEGRITY JOB)/u, "");
  assert.equal(metadata, normalized, "hosted metadata preserves lint/types/audit/build/tests/coverage/Zero-Three/artifact checks; only optional secret uploader removed and strict install strengthened");
});
