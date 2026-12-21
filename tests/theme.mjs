import { start } from '../ux-studio/scripts/studio.mjs'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const b = process.env.WEBKIT ? await pw.webkit.launch() : await pw.chromium.launch({ channel: 'chrome' })
const dir = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'ux-test-'))
const file = path.join(dir, 'test.html'),
  dataRoot = path.join(dir, 'state')
const src =
  '<html><head><style>:root{--custom:red}p{color:var(--custom)}</style></head><body><button>A</button><button>B</button><p>Hello</p></body></html>'
fs.writeFileSync(file, src)
const s = await start(file, { dataRoot })
try {
  const p = await b.newPage()
  p.setDefaultTimeout(5000)
  await p.goto(pathToFileURL(s.launch).href)
  await p.waitForURL('http://127.0.0.1:*/**')
  await p.click('[data-page=theme]')
  const field = async (label, v) => {
    const e = p.locator('#theme-' + label)
    await e.fill(v)
    await e.press('Tab')
    await p.waitForFunction(
      ([key, val]) =>
        document
          .querySelector('iframe')
          ?.contentDocument?.documentElement?.innerHTML.includes(key + ':' + val),
      ['--ux-' + label, v],
    )
  }
  await field('primary', '#112233')
  await p.locator('#theme summary').filter({ hasText: 'Spacing' }).click()
  await field('margin', '13px')
  await field('padding', '16px')
  await p.locator('#theme summary').filter({ hasText: 'Borders' }).click()
  await field('radius', '9px')
  await p.selectOption('#themeDevice', 'phone')
  await field('radius', '6px')
  await p.selectOption('#themeDevice', 'all')
  await p.locator('#theme summary').filter({ hasText: 'CSS variables' }).click()
  await p.fill('#varName', '--custom')
  await p.fill('#varValue', '#0000ff')
  await p.click('#newToken')
  await p.waitForFunction(() =>
    document
      .querySelector('iframe')
      ?.contentDocument?.documentElement?.innerHTML.includes('--custom:#0000ff'),
  )
  assert.equal(fs.readFileSync(file, 'utf8'), src)
  await p.click('#apply')
  await p.waitForFunction(() => document.querySelector('#status').innerText === 'Changes applied')
  const out = fs.readFileSync(file, 'utf8')
  const clean = await b.newPage()
  await clean.setContent(out)
  const styles = () =>
    clean.locator('button').evaluateAll((els) =>
      els.map((e) => {
        const s = getComputedStyle(e)
        return [s.backgroundColor, s.margin, s.padding, s.borderRadius]
      }),
    )
  assert.deepEqual(await styles(), Array(2).fill(['rgb(17, 34, 51)', '13px', '16px', '9px']))
  await clean.setViewportSize({ width: 390, height: 780 })
  assert.equal((await styles())[0][3], '6px')
  assert.equal(await clean.locator('p').evaluate((e) => getComputedStyle(e).color), 'rgb(0, 0, 255)')
  console.log('PASS global theme, variable, mobile and Apply')
} finally {
  await b.close()
  s.close()
  fs.rmSync(dir, { recursive: true, force: true })
}
