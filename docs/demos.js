import { showcase } from './showcase.js'
// Only authored demo content is rendered here. Visitors' changes use textContent in play.js.
export const photos = ['headphones', 'studio', 'speaker', 'earbuds', 'workspace'].map(
  (file) => 'assets/' + file + '.webp',
)
function nav(items) {
  return items.map((name, i) => `<span data-edit="Nav ${i + 1}" data-group="Link">${name}</span>`).join('')
}
const examples = {
  ...showcase,
  framework: {
    colors: ['#20201e', '#f8f8f6', '#fcfcfb', '#222220', '#454541', '#ffffff'],
    intro: `<div class="release-note" data-edit="Announcement" data-zone="announcement">
      <span data-edit="Update">Ruby on Rails is now available on Laravel Cloud.</span>
      <span data-edit="Announcement action">Explore Cloud</span>
      <span data-edit="Dismiss">×</span>
    </div>
    <div class="samplebar" data-zone="navigation" data-edit="Navigation">
      <img data-edit="Brand" src="assets/laravel-mark.svg" alt="Laravel">
      <div class="slinks" data-edit="Links">${nav(['Cloud', 'Frameworks', 'Docs', 'Community', 'Blog'])}</div>
      <span class="cloud-search widget" data-edit="Search">⌕　Search　　 ⌘K</span>
      <span class="bag" data-edit="Account">Deploy on Cloud　›</span>
    </div>
    <section class="pitch" data-edit="Banner" data-zone="banner">
      <article data-edit="Hero layout">
        <h2 data-edit="Headline">Laravel helps you build and scale ambitious applications.</h2>
        <p data-edit="Description">With Laravel Cloud, you can deploy, manage and scale apps built with Laravel, Rails, Python, Node, Go or Rust.</p>
        <p data-edit="Frameworks">We build open-source tools for developers, including Laravel Rust, Laravel Go, Laravel PHP and Inertia.</p>
        <p data-edit="Closing note">Spend more time building your application and less time managing infrastructure.</p>
        <span class="buy" data-group="Button" data-edit="Button">Deploy on Cloud　›</span>
      </article>
    </section>`,
    title: 'Frameworks',
    cards: [
      ['Laravel PHP', 'Start a PHP project with routing, queues and database tools.'],
      ['Laravel Rust', 'Build a full-stack Rust application with familiar Laravel conventions.'],
      ['Laravel Go', 'Bring the Laravel development experience to Go.'],
    ],
    action: 'Read the docs  ›',
  },
  research: {
    colors: ['#faf9f5', '#f3f2ed', '#faf9f5', '#525250', '#525250', '#141413'],
    intro: `<div class="samplebar" data-zone="navigation" data-edit="Navigation">
       <img data-edit="Brand" src="assets/anthropic-mark.svg" alt="Anthropic">
       <div class="slinks" data-edit="Links">${nav(['News', 'Research', 'Policy', 'Commitments', 'Company', 'Try Claude'])}</div>
       <span class="bag" data-edit="Search">⌕</span>
       <span class="bag" data-edit="Menu">☰</span>
    </div>
    <section class="pitch" data-zone="banner" data-edit="Banner">
      <article data-edit="Hero layout"><h2 data-edit="Headline">AI research and products that put safety at the frontier.</h2> <p data-edit="Description">AI will change the world. As a public benefit corporation, Anthropic works to ensure that people benefit from AI while reducing its risks.</p></article>
      <div class="journal-cover" data-edit="Feature">
        <small data-edit="Label">Introducing</small>
        <strong data-edit="Feature title"><span data-edit="Title line">Claude</span><br><span data-edit="Subtitle">Conjectures</span></strong>
        <div class="rule" data-edit="Divider"></div>
        <span class="buy" data-group="Button" data-edit="Button">Learn more  →</span>
      </div>
    </section>`,
    title: 'Announcements',
    cards: [
      ['Fable 5.2 and Mythos 5.2', 'Explore the two models and their technical capabilities.'],
      ['Claude Opus 5.5', 'See how Opus approaches software development and knowledge work.'],
      ['Claude Sonnet 5.5', 'Learn about the latest changes to the Sonnet model family.'],
    ],
    action: 'Read announcement  →',
  },
  shop: {
    brand: 'Hiwave',
    nav: ['Headphones', 'Speakers', 'Earbuds', 'Support'],
    end: 'Bag (0)',
    label: 'New release  /  H1',
    headline: 'Room for\nsound.',
    copy: 'Wireless headphones with soft cushions and 40 hours of listening.',
    cta: 'Shop H1   ↗',
    title: 'Explore the range.',
    cards: [
      ['H1 Studio', 'Over-ear   ·   $249', 'studio', 'Black over-ear headphones on yellow'],
      ['Mesa', 'Desk speaker   ·   $169', 'speaker', 'Speaker with a yellow cone against deep blue'],
      ['Minis', 'In-ear   ·   $59', 'earbuds', 'White earbuds with pink tips'],
    ],
    colors: ['#171717', '#ffffff', '#f5f5f7', '#161616', '#222222', '#ffffff'],
    visual:
      '<img class="feature-photo" data-edit="Product image" src="assets/headphones.webp" alt="Black wireless headphones on a yellow background">',
  },
  pay: {
    brand: 'Fluxpay',
    nav: ['Platform', 'Developers', 'Pricing'],
    end: 'Talk to sales  ↗',
    label: 'Payments for growing businesses',
    headline: 'Sell in every\ncurrency.',
    copy: 'Give buyers a local checkout and bring every payout into one account.',
    cta: 'Create an account  →',
    title: 'One account, three ways to get paid',
    cards: [
      ['Checkout', 'Accept cards and digital wallets.'],
      ['Payment links', 'Share a checkout link in a message.'],
      ['Recurring billing', 'Collect subscriptions on your schedule.'],
    ],
    colors: ['#532fd8', '#f2efff', '#ffffff', '#161344', '#393554', '#ffffff'],
    visual: `<div class="payments-art" data-edit="Payment artwork">
    <div class="receipt widget" data-edit="Payment summary"><small data-edit="Balance label">Net payments</small><strong data-edit="Balance">$62,840.00</strong>
    <span data-edit="Growth">↗ 14.2% this month</span>
    <div class="sparkline" data-edit="Payment chart"><svg viewBox="0 0 260 88" aria-hidden="true"><path d="M0 75L22 58 44 65 64 34 81 41 103 26 121 44 140 35 157 42 182 12 203 26 225 6 242 15 260 2" stroke="currentColor" stroke-width="4" fill="none"/></svg></div></div>
    <div class="paid widget" data-edit="Payment alert"><b data-edit="Check mark">✓</b><span data-edit="Payment status">Payment received</span><strong data-edit="Amount">€340</strong></div></div>`,
  },
  tasks: {
    brand: 'Pinboard',
    nav: ['How it works', 'Templates', 'Plans'],
    end: 'Sign in',
    label: 'Team workspaces',
    headline: 'Find your next\nsmall win.',
    copy: 'Turn scattered ideas into a shared to-do list. See who’s doing what, and what’s ready to ship.',
    cta: 'Start a board  →',
    title: 'Pick a starting point',
    cards: [
      ['Launch week', 'Plan the last details with your team.'],
      ['Content calendar', 'Schedule posts from draft to publish.'],
      ['Weekly reset', 'Set priorities before Monday morning.'],
    ],
    colors: ['#114add', '#eaf2ff', '#f6f9ff', '#122858', '#1e3452', '#ffffff'],
    visual: `<div class="board-scene" data-edit="Task illustration"><div class="task-phone widget" data-edit="Mobile board">
     <small data-edit="Day label">Tuesday, May 12</small><strong data-edit="Inbox">Today</strong>
     ${['Review sketches', 'Share the brief', 'Record a demo'].map((t, i) => `<div class="task widget" data-edit="Task ${i + 1}" data-group="Task"><span data-edit="Task name ${i + 1}">${t}</span><small data-edit="Team ${i + 1}">${['Design', 'Strategy', 'Video'][i]}</small></div>`).join('')}
     <b data-edit="New task">＋ Add a task</b></div><span class="sticker" data-edit="Progress">✓  Done!</span></div>`,
  },
  bills: {
    brand: 'Clearbill',
    nav: ['Approvals', 'Payments', 'Resources'],
    end: 'Contact us  ↗',
    label: 'Accounts payable',
    headline: 'Know which bills\nneed you.',
    copy: 'See what’s waiting for approval, who’s responsible and when to pay each invoice.',
    cta: 'Book a demo  →',
    title: 'From inbox to payment',
    cards: [
      ['Capture', 'Match incoming invoices to suppliers.'],
      ['Review', 'Route each bill to the right approver.'],
      ['Pay', 'Schedule transfers and track receipts.'],
    ],
    colors: ['#9bffce', '#184c50', '#07383c', '#ffffff', '#f5ffff', '#052d32'],
    visual: `<div class="office" data-edit="Office scene"><img class="feature-photo" data-edit="Office photo" src="assets/workspace.webp" alt="A professional working on a laptop in a bright office"><div class="approval widget" data-edit="Approval notice"><b data-edit="Check mark">✓</b><div data-edit="Notice text"><strong data-edit="Notice title">Invoice approved</strong><p data-edit="Notice detail">Scheduled for Friday</p></div></div></div>`,
  },
  agency: {
    brand: 'Fieldwork',
    nav: ['Workshops', 'Advisory', 'Journal'],
    end: 'Get in touch  ↗',
    label: 'Organizational design studio',
    headline: 'How do we want to work together?',
    copy: 'We help schools and nonprofits rethink the meetings, habits and decisions that shape an ordinary workday.',
    cta: 'Meet our facilitators  ↗',
    title: 'Upcoming workshops',
    cards: [
      ['01   Listening lab', 'May 14   /   Online'],
      ['02   Decision design', 'June 18   /   Boston'],
      ['03   Creative practice', 'July 22   /   Portland'],
    ],
    colors: ['#24192e', '#f5f1e9', '#fffcf6', '#24192e', '#24192e', '#ffffff'],
    visual: `<div class="print" data-edit="Workshop print">${['#f85a37', '#f4be25', '#1f7160', '#d5baff'].map((color, i) => `<div class="tile" data-edit="Print tile ${i + 1}" data-group="Artwork" style="background-color:${color}"><i aria-hidden="true"></i></div>`).join('')}</div>`,
  },
  app: {
    brand: 'Orbitline',
    nav: ['Product', 'Changelog', 'Pricing'],
    end: 'Log in  ↗',
    label: 'Product development',
    headline: 'A clearer path from\nissue to release.',
    copy: 'Connect decisions, tasks and releases in one workspace for product teams.',
    cta: 'Open workspace  ↗',
    title: 'Choose your workspace',
    cards: [
      ['Personal', 'Free for individual projects.'],
      ['Team', '$9 per person each month.'],
      ['Scale', 'Custom access and support.'],
    ],
    colors: ['#e4e5ff', '#1b1c24', '#0b0c11', '#ffffff', '#d4d5dd', '#141423'],
    visual: `<div class="sprint widget" data-edit="Project dashboard">
    <div class="sprint-nav" data-edit="Sidebar"><strong data-edit="Team">Studio</strong><span data-edit="Inbox">Inbox</span><span data-edit="My tasks">My tasks</span><span data-edit="Projects">Projects</span></div>
    <div class="issues" data-edit="Issue list"><div class="release" data-edit="Release header"><strong data-edit="Sprint name">Mobile release</strong><small data-edit="Sprint date">Cycle 08</small></div>
    ${['Polish onboarding', 'Test offline mode', 'Review app icons', 'Publish release notes'].map((t, i) => `<div data-edit="Issue ${i + 1}" data-group="Issue" class="issue widget"><span data-edit="Issue ID ${i + 1}">MOB-${96 - i}</span><i data-edit="Status ${i + 1}" data-group="Status" aria-hidden="true"></i><strong data-edit="Issue name ${i + 1}">${t}</strong><small data-edit="Owner ${i + 1}">${['AK', 'MS', 'JD', 'AO'][i]}</small></div>`).join('')}</div></div>`,
  },
}
export { examples }

export function sample(s) {
  if (s.markup) return `<div class="sample">${s.markup}</div>`
  const intro =
    s.intro ??
    `  <div class="samplebar" data-zone="navigation" data-edit="Navigation">
   <strong data-edit="Brand">${s.brand}</strong><div class="slinks" data-edit="Links">${nav(s.nav)}</div><span class="bag" data-edit="Account">${s.end}</span>
  </div>
  <section class="pitch" data-zone="banner" data-edit="Banner">
    <article data-edit="Hero layout"><small data-edit="Label">${s.label}</small><h2 data-edit="Headline">${s.headline}</h2><p data-edit="Description">${s.copy}</p><span class="buy" data-group="Button" data-edit="Button">${s.cta}</span></article>
    ${s.visual}
  </section>
`
  return `<div class="sample">${intro}
  <section class="offer" data-zone="cards" data-edit="Collection">
    <h3 data-edit="Section heading">${s.title}</h3><div class="items" data-edit="Card layout">
    ${s.cards
      .map(
        ([title, copy, photo, alt], i) => `<article data-edit="Card ${i + 1}" data-group="Card" class="item">
     ${photo ? `<img src="assets/${photo}.webp" data-edit="Photo ${i + 1}" data-group="Photo" alt="${alt}">` : ''}
     <strong data-edit="Title ${i + 1}" data-group="Title">${title}</strong>
     <p data-edit="Copy ${i + 1}">${copy}</p>
     <span data-edit="Action ${i + 1}" data-group="Button" class="buy">${photo ? 'Shop now  ↗' : (s.action ?? 'Learn more  →')}</span></article>`,
      )
      .join('')}
    </div>
  </section></div>`
}
