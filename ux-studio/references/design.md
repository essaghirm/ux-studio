# Design assistance and visual editing

Use [discovery](discovery.md) first. Use this workflow with any assistant. Check the editor guide for supported controls. Use isolated drafts for missing tools and keep unsupported writes pending.

## Compare directions

1. Separate refinement from redesign. Capture must-keep brand rules, task, existing content and baseline screenshots. For each URL, image or charte graphique, reuse known choices. Ask together what to borrow, how close to match and which source wins conflicts. Record approved exceptions.
2. Compare two or three alternatives with the same copy, imagery, actions and widths. For example, contrast a services-first list with an appointment-first page. Explain the tradeoff for returning visitors and first-time visitors. Use [original tools](parity.md) in isolation when available.
3. Anchor each critique to the rendered selection, route, state and width. Pair a measured failure such as clipped Arabic text with reproduction steps. Label taste separately. Propose a specific change and check. Record accept or dismiss per suggestion.
4. Adopt only the chosen button from the alternative. Compare the pending diff and both widths. Confirm unchanged wording, surrounding list and original project files. Carry approved typography, spacing, colors, states and page exceptions into a proposed update to the existing design system.

## Edit a selection

- In the local page choose Home › Services › Card › Button. Use layers and inspect ancestors for overlapping controls. Trace shared rule, local override and field owner. Check the affected set before expanding Element to Component, Section, Page or Global. A repeated CSS class can be accidental. Reject ambiguous matches.
- Keep widths independent. Adjust shared spacing, flex or grid, alignment, dimensions, type, border, contrast, radius and image crop as needed. Inspect computed units, wrapping and inherited values. Preview a single-property reset by removing its draft change and comparing against inheritance.
- Open the full editor in a second tab. Change shared type and label. Override only the phone label, then change shared label and color. Both colors must follow, phone text must remain overridden and siblings must retain distinct copy. Try undo from the other tab, hide and reopen, refresh, save and restore a snapshot, and compare before Apply.
- For a section, select its predecessor and choose a library block or describe the desired content to the active agent. Preview proposed markup in context. Reuse project components where possible. For reorder, duplication, advanced motion or functional behavior outside the adapter, use the [developer workflow](developer.md). Static preview cannot prove JavaScript behavior.
- Inspect hover, pressed, keyboard focus, disabled, loading, empty, error and success states. Test interruption and reduced motion in a running isolated app. Verify focus and layout after rebuilding. Label every simulated state.
