import test from "node:test";
import assert from "node:assert/strict";
import { minimatch } from "minimatch";

test("development matcher options cannot change a later default caller", () => {
  const pattern = "native-panel-cache-isolation-326.txt";
  minimatch(pattern.toUpperCase(), pattern, JSON.parse('{"__proto__":{"nocase":true}}'));
  assert.equal(minimatch(pattern.toUpperCase(), pattern), false);
  assert.equal(minimatch("OTHER-326.TXT", "other-326.txt"), false);
});
test("coverage and build glob conventions retain their normal semantics", () => {
  assert.equal(minimatch("src/native-world-panels.js", "src/**/*.js"), true);
  assert.equal(minimatch("tests/native-world-panels.test.js", "src/**/*.js"), false);
  assert.equal(minimatch("src/panel.js", "{src,tests}/**/*.js"), true);
  assert.equal(minimatch("src/.hidden.js", "src/**/*.js"), false);
  assert.equal(minimatch("src/panel.js", "src/**/*.ts"), false);
});
