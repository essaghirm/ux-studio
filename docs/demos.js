import { showcase } from './showcase.js'
// Only authored demo content is rendered here. Visitors' changes use textContent in play.js.
export const photos = ['headphones', 'studio', 'speaker', 'earbuds', 'workspace'].map(
  (file) => 'assets/' + file + '.webp',
)
const examples = {
  ...showcase,
  framework: {
    brand: 'Forgebay',
    nav: ['Cloud', 'Frameworks', 'Docs', 'Community'],
    end: 'Deploy on Cloud  ↗',
    label: 'New release   /   Deploy Python and Node apps from one dashboard   →',
    headline: 'Build your application.\nWe’ll run the servers.',
    copy: 'Connect a repository, choose a region and push your first build. Forgebay handles the web servers, queues and database.',
    cta: 'Deploy an app   ↗',
    title: 'From local to live',
    cards: [
      ['Frameworks', 'Start with the tools your team already knows.'],
      ['Cloud', 'Deploy each branch to its own environment.'],
      ['Observability', 'Trace slow requests and check queue times.'],
    ],
    colors: ['#20201e', '#f8f8f6', '#fdfdfc', '#222220', '#454541', '#ffffff'],
    visual: `<div class="dev-notes" data-edit="Developer notes">
    <p data-edit="Framework note">Our open-source tools include a router, a test runner and a command line for local development.</p>
    <p data-edit="Closing note">Start on your laptop. Scale when you’re ready.</p></div>`,
  },
  research: {
    brand: 'MERIDIAN',
    nav: ['News', 'Research', 'Policy', 'Company'],
    end: 'Explore our work   ↗',
    label: 'Field notes   /   01',
    headline: 'Research for a changing planet.',
    copy: 'We bring scientists and communities together to understand how a warmer world is reshaping the places we call home.',
    cta: 'Read the report  →',
    title: 'Latest research',
    cards: [
      ['Living shorelines', 'How coastal forests adapt to rising tides.'],
      ['Night heat', 'Mapping the warmest blocks after sunset.'],
      ['High water', 'A field guide to river restoration.'],
    ],
    colors: ['#faf8f3', '#efeee9', '#faf9f5', '#25251f', '#423f3a', '#131411'],
    visual: `<div class="journal-cover" data-edit="Report cover">
     <small data-edit="Report series">New report</small><strong data-edit="Report title"><span data-edit="Title line">The shape</span><br><span data-edit="Subtitle">of winter</span></strong></div>`,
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
  const framework = s === examples.framework
  const label = `<small data-edit="Label">${s.label}</small>`
  return `<div class="sample">${framework ? label : ''}
  <div class="samplebar" data-zone="navigation" data-edit="Navigation">
   <strong data-edit="Brand">${s.brand}</strong><div class="slinks" data-edit="Links">${s.nav.map((v, i) => `<span data-edit="Nav ${i + 1}" data-group="Link">${v}</span>`).join('')}</div><span class="bag" data-edit="Account">${s.end}</span>
  </div>
  <section class="pitch" data-zone="banner" data-edit="Banner">
    <article data-edit="Hero layout">${framework ? '' : label}<h2 data-edit="Headline">${s.headline}</h2><p data-edit="Description">${s.copy}</p>${framework ? s.visual : ''}<span class="buy" data-group="Button" data-edit="Button">${s.cta}</span></article>
    ${framework ? '' : s.visual}
  </section>
  <section class="offer" data-zone="cards" data-edit="Collection">
    <h3 data-edit="Section heading">${s.title}</h3><div class="items" data-edit="Card layout">
    ${s.cards
      .map(
        ([title, copy, photo, alt], i) => `<article data-edit="Card ${i + 1}" data-group="Card" class="item">
     ${photo ? `<img src="assets/${photo}.webp" data-edit="Photo ${i + 1}" data-group="Photo" alt="${alt}">` : ''}
     <strong data-edit="Title ${i + 1}" data-group="Title">${title}</strong>
     <p data-edit="Copy ${i + 1}">${copy}</p>
     <span data-edit="Action ${i + 1}" data-group="Button" class="buy">${photo ? 'Shop now  ↗' : 'Learn more  →'}</span></article>`,
      )
      .join('')}
    </div>
  </section></div>`
}
