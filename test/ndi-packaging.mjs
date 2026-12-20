// Structural guard for NDI packaging. The real NDI path needs hardware, a
// runtime and a receiver, but these are the wiring mistakes that only show up
// in a release build, so they are checked here:
//   - grandi is a production dependency (a dev dependency is omitted from the app)
//   - both the addon and the NDI runtime are unpacked from the asar
//   - the Intel macOS job installs the x64 prebuild it packages
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf-8');

const pkg = JSON.parse(read('package.json'));
assert.ok(pkg.dependencies?.grandi, 'grandi must be a production dependency');
assert.ok(!pkg.devDependencies?.grandi, 'grandi must not be a dev dependency');

const builder = read('electron-builder.yml');
for (const entry of ['node_modules/grandi/**', 'node_modules/@grandi/**']) {
  assert.ok(
    builder.includes(`"${entry}"`),
    `asarUnpack must keep ${entry} outside the archive, beside the NDI runtime`,
  );
}

const workflow = read('.github/workflows/build-release.yml');
assert.match(
  workflow,
  /@grandi\/darwin-x64/,
  'the Intel macOS job must install the darwin-x64 NDI prebuild',
);

console.log('ndi-packaging: all assertions passed');
