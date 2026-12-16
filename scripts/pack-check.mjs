// Checks that the package npm would install (from GitHub or a tarball)
// contains every file package.json points to. dist/ is not committed, so
// the "prepare" script has to build it during `npm pack` / a git install.
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const output = execSync(`${npm} pack --dry-run --json --ignore-scripts=false`, {
  cwd: new URL('..', import.meta.url),
  encoding: 'utf8',
  shell: true,
  stdio: ['ignore', 'pipe', 'inherit'],
});

// npm prints the "prepare" output before the JSON, so read from the first "[".
const [report] = JSON.parse(output.slice(output.indexOf('[')));
const files = new Set(report.files.map((file) => file.path));

const targets = [pkg.main, pkg.module, pkg.types];
for (const conditions of Object.values(pkg.exports['.'])) {
  targets.push(conditions.types, conditions.default);
}

for (const target of targets) {
  const path = target.replace(/^\.\//, '');
  assert.ok(files.has(path), `package is missing ${path}`);
}

assert.ok(files.has('dist/cjs/package.json'), 'package is missing dist/cjs/package.json');

console.log(`Package OK: ${files.size} files, all entry points present.`);
