// Issue #179(c): toolchain pin consistency gate. Four documented pins must
// agree, so a drift in any one of them fails the suite with a message naming
// both sides:
//   1. .node-version == the CI node pin (.github/workflows/content-checks.yml)
//   2. package.json engines.node floor <= the CI node pin (CI must never
//      install a Node below the documented minimum)
//   3. package.json packageManager == the CI pnpm pin
//   4. the README "Requirements: Node `x+` and pnpm `y+`" line == the
//      engines floors
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const workflow = parse(await readFile(path.join(root, '.github/workflows/content-checks.yml'), 'utf8'));
const steps = workflow.jobs?.validate?.steps ?? [];
const setupNode = steps.find((step) => typeof step.uses === 'string' && step.uses.startsWith('actions/setup-node@'));
const setupPnpm = steps.find((step) => typeof step.uses === 'string' && step.uses.startsWith('pnpm/action-setup@'));
assert.ok(setupNode, 'content-checks workflow must pin Node via actions/setup-node');
assert.ok(setupPnpm, 'content-checks workflow must pin pnpm via pnpm/action-setup');
const ciNodePin = String(setupNode.with['node-version']).trim();
const ciPnpmPin = String(setupPnpm.with.version).trim();

const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const enginesNodeFloor = String(pkg.engines?.node ?? '').replace(/^>=\s*/, '').trim();
const enginesPnpmFloor = String(pkg.engines?.pnpm ?? '').replace(/^>=\s*/, '').trim();
const packageManager = String(pkg.packageManager ?? '').trim();
const packageManagerVersion = packageManager.startsWith('pnpm@') ? packageManager.slice('pnpm@'.length) : packageManager;
const nodeVersionFile = (await readFile(path.join(root, '.node-version'), 'utf8')).trim();
const readme = await readFile(path.join(root, 'README.md'), 'utf8');
const requirementsLine = readme.split('\n').find((line) => /Requirements:.*Node.*pnpm/.test(line));

function versionSegments(value) {
	return value.split('.').map((part) => Number.parseInt(part, 10));
}

function compareVersions(left, right) {
	const a = versionSegments(left);
	const b = versionSegments(right);
	for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
		const x = a[index] ?? 0;
		const y = b[index] ?? 0;
		if (x !== y) return x < y ? -1 : 1;
	}
	return 0;
}

test('version pin formats are numeric', () => {
	for (const [label, value] of [['.node-version', nodeVersionFile], ['CI node pin', ciNodePin], ['CI pnpm pin', ciPnpmPin], ['engines.node floor', enginesNodeFloor], ['engines.pnpm floor', enginesPnpmFloor], ['packageManager version', packageManagerVersion]]) {
		assert.match(value, /^\d+(\.\d+)*$/, `${label} "${value}" is not a numeric version`);
	}
});

test('.node-version matches the CI node pin', () => {
	assert.equal(nodeVersionFile, ciNodePin, `.node-version "${nodeVersionFile}" does not match the CI node pin "${ciNodePin}" in .github/workflows/content-checks.yml`);
});

test('engines node floor does not exceed the CI node pin', () => {
	assert.ok(compareVersions(enginesNodeFloor, ciNodePin) <= 0, `engines.node floor "${enginesNodeFloor}" exceeds the CI node pin "${ciNodePin}": CI would install a Node below the documented minimum`);
});

test('packageManager matches the CI pnpm pin', () => {
	assert.equal(packageManagerVersion, ciPnpmPin, `packageManager "${packageManager}" does not match the CI pnpm pin "${ciPnpmPin}" in .github/workflows/content-checks.yml`);
});

test('README requirements line matches the engines floors', () => {
	assert.ok(requirementsLine, 'README.md must state a "Requirements: Node `x+` and pnpm `y+`" line');
	const match = requirementsLine.match(/Node `([^`]+)` and pnpm `([^`]+)`/);
	assert.ok(match, `README requirement line does not match the expected shape: ${requirementsLine}`);
	const [readmeNode, readmePnpm] = [match[1], match[2]];
	assert.ok(readmeNode.endsWith('+'), `README Node requirement "${readmeNode}" must be a "x+" floor`);
	assert.ok(readmePnpm.endsWith('+'), `README pnpm requirement "${readmePnpm}" must be a "y+" floor`);
	const readmeNodeFloor = readmeNode.slice(0, -1);
	const readmePnpmFloor = readmePnpm.slice(0, -1);
	assert.equal(compareVersions(readmeNodeFloor, enginesNodeFloor), 0, `README Node requirement "${readmeNode}" does not match the engines.node floor "${enginesNodeFloor}"`);
	assert.equal(compareVersions(readmePnpmFloor, enginesPnpmFloor), 0, `README pnpm requirement "${readmePnpm}" does not match the engines.pnpm floor "${enginesPnpmFloor}"`);
});