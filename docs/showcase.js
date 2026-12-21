// Editable adaptations of licensed landing pages. Source revisions and notices are in the footer.
// No remote scripts, tracking pixels, active downloads, forms or third-party services.
const art = (file, name, group) =>
  `<img alt="${name}" data-edit="${name}" data-group="${group}" src="assets/parallax/${file}.png">`

export const showcase = {
  lenis: {
    colors: ['#ff98a2', '#262024', '#140e10', '#ff98a2', '#efefef', '#140e10'],
    markup: `<section class="lenis-intro pitch" data-edit="Banner" data-zone="hero">
      <div class="type-lockup" data-edit="Title group">
       <img class="lenis-type" src="assets/lenis/wordmark.svg" alt="Lenis" data-edit="Wordmark">
       <h2 data-edit="Headline">Smooth Scroll</h2>
      </div>
      <div class="lenis-row" data-edit="Intro layout">
       <span data-edit="Scroll cue">↓  Scroll to explore</span>
       <p data-edit="Description"><span data-edit="Library">A smooth scroll library</span><br><span data-edit="Studio">by darkroom.engineering</span></p>
       <span class="buy" data-edit="Button" data-group="Button">Check it out on GitHub   ↗</span>
      </div>
     </section>
     <section class="offer more-lenis" data-edit="Overview" data-zone="features">
      <h3 data-edit="Section heading">Why smooth scroll?</h3>
      <div data-edit="Feature list">
       ${['Keep motion in sync', 'Unify input devices', 'Control the pace'].map((t, i) => `<div class="feature-line" data-edit="Feature ${i + 1}" data-group="Feature"><span data-edit="Number ${i + 1}">0${i + 1}</span><strong data-edit="Title ${i + 1}">${t}</strong></div>`).join('')}
      </div>
     </section>`,
  },
  parallax: {
    colors: ['#ffffff', '#2b202a', '#111116', '#ffffff', '#ebebee', '#17171a'],
    markup: `<section class="scene pitch" data-zone="theater" data-edit="Stage">
     <img class="backdrop" data-edit="Backdrop" src="assets/parallax/background.jpg" alt="A painted wave on dark wood">
     <div class="hangers" data-edit="Sky">
       ${['cloud-1', 'birds', 'cloud-3', 'cloud-2', 'cloud-4'].map((name, i) => art('board-' + name, name === 'birds' ? 'Birds' : 'Cloud ' + (i + 1), 'Hanging props')).join('')}
     </div>
     <h2 data-edit="Headline"><span data-edit="Name">parallax</span><em data-edit="Suffix">.js</em></h2>
     <div class="sea" data-edit="Sea">${[1, 2, 3].map((i) => art('wave-plain', 'Wave ' + i, 'Wave')).join('')}</div>
     <div class="beacon" data-edit="Beacon">${art('lighthouse', 'Lighthouse', 'Scenery')}</div>
     <div class="foreground" data-edit="Foreground">${art('wave-paint', 'Painted wave', 'Wave')}</div>
     <span class="buy" data-edit="Button" data-group="Button">i</span>
    </section>
    <section class="offer scene-info" data-edit="About" data-zone="about">
     <h3 data-edit="Section heading">How it works</h3><p data-edit="Description">As your point of view changes, nearby layers move farther than the horizon. Select a cloud, wave or lighthouse to explore the scene.</p>
     <div class="scene-links" data-edit="Actions"><span class="buy" data-edit="Download" data-group="Button">Download</span><span class="buy" data-edit="Repository" data-group="Button">GitHub</span></div>
    </section>`,
  },
  bootstrap: {
    colors: ['#702bf7', '#f6f7f9', '#ffffff', '#161719', '#444b52', '#ffffff'],
    markup: `<div class="samplebar bs-nav" data-edit="Navigation" data-zone="navigation">
     <img class="bs-mark" data-edit="Brand icon" src="assets/bootstrap-logo.svg" alt="Bootstrap">
     <div class="slinks" data-edit="Links">${['Docs', 'Examples', 'Icons', 'Blog'].map((text, i) => `<span data-edit="Nav ${i + 1}" data-group="Link">${text}</span>`).join('')}</div>
     <span class="bs-search widget" data-edit="Search">⌕　Search docs…　　 ⌘ K</span>
     <span data-edit="Version">v6.0 ⌄　 ◐</span>
    </div>
    <section class="pitch bd-masthead" data-edit="Banner" data-zone="hero">
      <span data-edit="Announcement" class="bs-badge widget">Bootstrap 6 preview →</span>
      <div data-edit="Intro">
        <h2 data-edit="Headline">Bootstrap is the open source design system for everyone</h2>
        <p data-edit="Description">Build responsive websites with a toolkit that works across frameworks. Explore updated components, customize themes in CSS and add interactive behavior with JavaScript.</p>
        <span data-edit="Blog link" class="bs-link">Read the release notes</span>
      </div>
      <div class="bs-actions" data-edit="Actions">
       <code data-edit="Install command" class="widget">npm i bootstrap@6.0.0-alpha.2</code>
       <span class="buy" data-edit="Agents" data-group="Button">For Agents  ⌄</span>
       <span class="buy" data-edit="Button" data-group="Button">Read the docs</span>
      </div>
      <div class="versions" data-edit="Version links"><span data-edit="Current version">v6.0.0-alpha.2</span> · <span data-edit="Previous version">Bootstrap 5 docs</span> · <span data-edit="All versions">All releases</span></div>
    </section>`,
  },
}
