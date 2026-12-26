# Independent native world-panel consumer

Use Node24+ and an isolated temporary directory. These fixtures exercise the
installed package, never repository source aliases. Do not publish the candidate
or install a file archive in a live application.

1. Build the renderer, then create its archive with `npm pack --ignore-scripts`
   into the isolated directory. Copy it there as `adapter.tgz`.
2. Copy every file from this fixture directory into that directory, rename
   `package.template.json` to `package.json`, and run
   `npm install --ignore-scripts --no-fund --no-audit` followed by `npm audit`.
   Use the normal public registry without npm authentication for this consumer.
3. Run `node --test consumer.mjs consumer.cjs` for both installed API
   formats. The included `gpu-fixture.cjs` supplies the required owned mock device;
   no external repository helper or generation step is needed.
4. Copy `consumer.mts` to `consumer.cts`. Using the owning package's TypeScript
   compiler, run `tsc --project tsconfig.fixture.json`. The committed config
   checks strict NodeNext ESM/CJS with skipLibCheck:false.
5. Run `node browser.mjs` and `BROWSER_ENGINE=webkit node browser.mjs`. Install
   the normal Playwright WebKit binary beforehand. Set CHROMIUM to a Chrome
   executable when its default macOS path is unsuitable. Physical WebGPU support
   is required; record adapter metadata and do not call fallback GPU output
   physical qualification. The owned loopback fixture uses an ephemeral port
   and closes its server/devices in finally blocks. No inference is performed.

Before accepting evidence, compare every installed package file against its
archive member bytes. Record the archive SHA256, test counts, strict type result,
full audit and both browser JSON results. Registry/provenance/signature checks
remain required after approved production CD before host adoption.

The native pixel fixture adds only COPY_SRC usage and owned GPU buffer readback
before swapchain presentation. This functional alpha/depth/camera/resource probe
does not qualify display pacing, physical iPhones, speech or hosting cost.
