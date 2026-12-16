const fs = require('node:fs');
const path = require('node:path');
const packageJson = require('../package.json');

const source = path.join(__dirname, '..', 'CircleCam-Cleanup-Portable.bat');
const releaseDir = path.join(__dirname, '..', 'release');
const portableExe = path.join(
  releaseDir,
  `CircleCam-${packageJson.version}-Portable.exe`
);

if (!fs.existsSync(portableExe)) {
  throw new Error(`Portable executable was not found: ${portableExe}`);
}
fs.copyFileSync(source, path.join(releaseDir, 'CircleCam-Cleanup-Portable.bat'));
console.log('Portable cleanup helper copied to release/.');
