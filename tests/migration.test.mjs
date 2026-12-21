import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Project, storeFor } from '../ux-studio/scripts/session.mjs'
import { start } from '../ux-studio/scripts/studio.mjs'
import { connect } from '../ux-studio/scripts/agent.mjs'

test('upgrade preserves the previous draft, snapshots, lock and agent access', async (t) => {
  const dir = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'ux-upgrade-'))
  const root = path.join(dir, '.local/state/site-studio')
  const file = path.join(dir, 'sample.html')
  const html = '<html><body><button>Shop</button></body></html>'
  fs.writeFileSync(file, html)
  const before = { ...process.env }
  process.env.HOME = dir
  delete process.env.SITE_STUDIO_DATA
  delete process.env.UX_STUDIO_DATA
  t.after(() => {
    process.env = before
    fs.rmSync(dir, { force: true, recursive: true })
  })
  assert.equal(path.dirname(storeFor(file)), path.join(dir, '.local/state/ux-studio'))
  const Previous = process.env.PREVIOUS_STUDIO ? (await import(process.env.PREVIOUS_STUDIO)).Project : Project
  const old = new Previous(file, { dataRoot: root })
  const op = {
    type: 'edit',
    id: 'e' + html.indexOf('<button'),
    scope: 'element',
    device: 'all',
    prop: 'text',
    value: 'Buy',
  }
  old.action({ ...op, rev: 0 })
  old.action({ type: 'snapshot', name: 'Old version', rev: 1 })
  assert.equal(storeFor(file), old.dir)
  const s = await start(file)
  try {
    const call = connect(file)
    const state = await call('/state')
    assert.ok(state.dirty)
    assert.equal(state.snapshots[0].name, 'Old version')
    assert.match((await call('/agent')).html, /Buy/)
    const proposed = await call('/action', {
      type: 'propose',
      rev: state.rev,
      ops: [{ ...op, value: 'Purchase' }],
    })
    assert.ok(proposed.dirty)
    assert.equal(fs.readFileSync(file, 'utf8'), html)
  } finally {
    s.close()
  }
  const fresh = new Project(file)
  fresh.action({ type: 'restore', id: fresh.state().snapshots[0].id, rev: fresh.state().rev })
  assert.match(fresh.diff(), /Buy/)
})
