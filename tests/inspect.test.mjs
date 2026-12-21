import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync, symlinkSync, rmSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const cli = fileURLToPath(new URL('../site-studio/scripts/inspect.mjs', import.meta.url))
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' })
function fixture(t, files = {}) {
  mkdirSync('.scratch', { recursive: true })
  const dir = mkdtempSync('.scratch/discovery-')
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const [file, value] of Object.entries(files)) {
    const target = join(dir, file)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, value)
  }
  return dir
}
function inspect(dir) {
  const result = run(dir, '--json')
  assert.equal(result.status, 0, result.stderr)
  assert.doesNotMatch(result.stdout, /PRIVATE/)
  return JSON.parse(result.stdout)
}

test('read-only discovery hides private values and distinguishes candidates from tests', t => {
  const dir = fixture(t, { 'AGENTS.md': 'PRIVATE', 'docs/adr/decision.md': 'PRIVATE', '.env': 'PRIVATE',
    'index.html': 'PRIVATE', 'package.json': '{"name":"PRIVATE","dependencies":{"react":"PRIVATE"},"devDependencies":{"vite":"PRIVATE"}}' })
  const before = readdirSync(dir)
  const info = inspect(dir)
  assert.deepEqual(info.instructions, ['AGENTS.md', 'docs/adr'])
  assert.deepEqual(info.candidates, ['Marketing website'])
  assert.equal(info.presets.length, 6)
  assert.ok(info.presets.every(p => p.deployment === 'untested'))
  assert.ok(info.presets.slice(1).every(p => ['preview', 'source', 'restore'].every(k => p[k] === 'untested')))
  assert.equal(info.originalSkills.impeccable.baseline, '4.13.8')
  assert.match(info.originalSkills.uiUxProMax.baseline, /^[a-f0-9]{40}$/)
  assert.deepEqual(readdirSync(dir), before)
  const text = run(dir).stdout
  assert.match(text, /Marketing website/)
  assert.doesNotMatch(text, /PRIVATE/)
})
test('preset markers keep CMS, commerce and application choices distinct', t => {
  for (const [files, expected, cms] of [
    [{ 'index.html': '' }, 'Quick prototype', []],
    [{ 'wp-config.php': 'PRIVATE' }, 'Corporate website', ['WordPress']],
    [{ 'wp-content/plugins/woocommerce/woocommerce.php': '' }, 'E-commerce', ['WordPress', 'WooCommerce']],
    [{ 'layout/theme.liquid': '' }, 'E-commerce', ['Shopify']],
    [{ 'next.config.js': 'throw Error()', 'src/payload.config.ts': '' }, 'Advanced CMS website', ['Payload']],
    [{ 'package.json': '{"dependencies":{"next":"*","pg":"*"}}' }, 'SaaS or web application', []]
  ]) {
    const info = inspect(fixture(t, files))
    assert.deepEqual(info.candidates, [expected])
    assert.deepEqual(info.cms, cms)
    assert.equal(info.cloudflare, 'cf CLI')
  }
})
test('Wrangler only with configuration, malformed manifest and symlinks stay private', t => {
  for (const ext of ['jsonc', 'toml', 'json']) {
    const dir = fixture(t, { ['wrangler.' + ext]: 'PRIVATE', 'package.json': 'PRIVATE' })
    symlinkSync('.', join(dir, 'wp-content'))
    const info = inspect(dir)
    assert.match(info.cloudflare, /Wrangler/)
    assert.equal(info.warnings.length, 1)
    assert.deepEqual(info.cms, [])
  }
  const dir = fixture(t, { 'PRIVATE': '{"dependencies":{"next":"*"}}' })
  symlinkSync('PRIVATE', join(dir, 'package.json'))
  assert.deepEqual(inspect(dir).stack, [])
})
test('reject invalid arguments without echoing paths', () => {
  assert.equal(run().status, 2)
  assert.equal(run('.', '--write').status, 2)
  const result = run('missing-PRIVATE/path')
  assert.equal(result.status, 1)
  assert.doesNotMatch(result.stderr, /PRIVATE/)
})
