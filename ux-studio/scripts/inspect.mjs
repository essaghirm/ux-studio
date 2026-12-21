// Offline, read-only hints. Never load project code or print manifest values.
import { lstatSync, readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const presets = [
  ['Quick prototype', 'HTML, CSS and JavaScript on Cloudflare', 'Fast visual iteration for static flows'],
  ['Marketing website', 'React and Vite on Cloudflare', 'Shared components and interactions'],
  ['Corporate website', 'WordPress on Hostinger', 'Editorial pages with familiar authoring'],
  ['Advanced CMS website', 'Next.js, Payload and PostgreSQL on a VPS', 'Structured content with custom workflows'],
  ['E-commerce', 'WooCommerce on Hostinger or Shopify on its hosted platform', 'Choose plugin flexibility or managed checkout'],
  ['SaaS or web application', 'Next.js and PostgreSQL on a VPS', 'Authenticated workflows and relational data']
].map(([name, stack, fit], i) => {
  const status = i === 0 ? 'local HTML adapter, verify on target' : 'untested'
  return { name, stack, fit, preview: status, source: status, restore: status, deployment: 'untested' }
})

function marker(root, name, directory = false) {
  let path = root
  for (const part of name.split('/')) {
    path = join(path, part)
    const stat = lstatSync(path, { throwIfNoEntry: false })
    if (!stat || stat.isSymbolicLink()) return false
    if (stat.isFile()) return !directory && path === join(root, name)
    if (!stat.isDirectory()) return false
  }
  return directory
}

function inspect(root) {
  const directories = ['wp-content', 'wp-content/plugins/woocommerce', 'wp-includes', 'docs/adr', 'docs/decisions', 'design-system']
  const has = name => marker(root, name, directories.includes(name))
  const warnings = []
  const deps = new Set()
  if (has('package.json')) {
    try {
      const file = join(root, 'package.json')
      const stat = lstatSync(file)
      if (!stat.isFile() || stat.size > 1024 * 1024) throw Error()
      const pkg = JSON.parse(readFileSync(file, 'utf8'))
      for (const group of [pkg.dependencies, pkg.devDependencies, pkg.peerDependencies])
        for (const name of Object.keys(group ?? {})) deps.add(name)
    } catch { warnings.push('Cannot inspect package.json (invalid, unreadable or over 1 MiB).') }
  }
  const hasConfig = prefix => ['js', 'ts', 'mjs', 'cjs', 'mts'].some(ext => has(prefix + '.config.' + ext))
  const next = deps.has('next') || hasConfig('next')
  const vite = deps.has('vite') || hasConfig('vite')
  const payload = deps.has('payload') || hasConfig('payload') || hasConfig('src/payload')
  const woo = has('wp-content/plugins/woocommerce') || has('woocommerce.php') || deps.has('@woocommerce/woocommerce-rest-api')
  const wp = has('wp-content') || has('wp-config.php') || has('wp-includes') || has('theme.json') && has('style.css')
  const shopify = has('layout/theme.liquid') || has('shopify.theme.toml') || has('shopify.app.toml') || [...deps].some(d => d.startsWith('@shopify/'))
  const html = has('index.html')
  const stack = Object.entries({
    'Next.js': next, React: deps.has('react'), Vite: vite, 'HTML entry': html,
    PostgreSQL: ['pg', 'postgres', '@payloadcms/db-postgres'].some(d => deps.has(d)),
    Astro: deps.has('astro'), Vue: deps.has('vue'), Svelte: deps.has('svelte')
  }).filter(([, found]) => found).map(([name]) => name)
  const cms = Object.entries({
    WordPress: wp, WooCommerce: woo, Shopify: shopify, Payload: payload,
    Sanity: deps.has('sanity') || deps.has('@sanity/client'), Contentful: deps.has('contentful'),
    Strapi: deps.has('@strapi/strapi')
  }).filter(([, found]) => found).map(([name]) => name)
  const matches = []
  if (woo || shopify) matches.push(4)
  if (wp && !woo) matches.push(2)
  if (payload) matches.push(3)
  if (next && !payload) matches.push(5)
  if (deps.has('react') && vite) matches.push(1)
  if (html && stack.length === 1 && !cms.length && !warnings.length) matches.push(0)
  const wrangler = ['wrangler.json', 'wrangler.jsonc', 'wrangler.toml'].find(has)
  const installed = dir => [root, homedir()].some(base =>
    ['.agents/skills/', '.codex/skills/'].some(prefix => marker(base, prefix + dir)))
  const originalSkills = {
    impeccable: {
      baseline: '4.13.8',
      launcherFound: installed('impeccable/scripts/impeccable') ||
        marker(homedir(), '.codex/plugins/cache/openai-curated-remote/impeccable/4.13.8/skills/impeccable/scripts/impeccable')
    },
    uiUxProMax: {
      baseline: '52f80ca2a9afda6bd8496ef2dfc51185c6f89034',
      searchFound: installed('ui-ux-pro-max/scripts/search.py') || lstatSync(new URL('../vendor/ui-ux-pro-max/scripts/search.py',import.meta.url),{throwIfNoEntry:false})?.isFile()===true
    }
  }
  return {
    instructions: ['AGENTS.md', 'AGENTS.override.md', 'PRODUCT.md', 'DESIGN.md', 'README.md',
      'CONTRIBUTING.md', 'docs/adr', 'docs/decisions', 'design-system'].filter(has),
    stack, cms, cloudflare: wrangler ? 'Wrangler (' + wrangler + ')' : 'cf CLI',
    candidates: matches.map(i => presets[i].name), presets, originalSkills, warnings,
    limits: 'Root markers only. Confirm instructions, architecture and stack before building. Skill baselines are references. No runtime tests performed.'
  }
}

const [path, flag, ...extra] = process.argv.slice(2)
if (!path || path.startsWith('--') || (flag !== undefined && flag !== '--json') || extra.length) {
  console.error('Usage: node scripts/inspect.mjs PATH [--json]')
  process.exitCode = 2
} else {
  try {
    const root = realpathSync(path)
    if (!lstatSync(root).isDirectory()) throw Error()
    const info = inspect(root)
    if (flag) console.log(JSON.stringify(info, null, 2))
    else {
      for (const key of ['instructions', 'stack', 'cms', 'candidates'])
        console.log(key, '—', info[key].join(', ') || 'unknown')
      console.log('Cloudflare —', info.cloudflare)
      for (const p of presets)
        console.log('-', p.name, '—', p.stack, '—', p.fit, '| preview, source, restore:', p.preview, '| deployment:', p.deployment)
      console.log('Original skill references', info.originalSkills)
      console.log(...info.warnings, info.limits)
    }
  } catch {
    console.error('Could not inspect directory. Check the path and local read permissions.')
    process.exitCode = 1
  }
}
