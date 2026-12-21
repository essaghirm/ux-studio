# Local editor

Requires Node.js 22.12 or newer and a modern browser. Tested on macOS with Node 26, Chrome and Playwright WebKit. Resolve all scripts relative to the installed skill. Use an authorized regular UTF-8 HTML source file under 4 MB. The project’s files stay on this computer. The editor has a dedicated loopback origin. Do not expose it through a tunnel, shared network or deployment.

```sh
node scripts/studio.mjs "/project/index.html"
```

Use `--single-page` only when this one file represents the entire site and Global scope is meaningful. Pass `--data "/private/drafts"` to keep state in a particular private directory outside the web root. Reuse those flags on later launches. Start one process per file. Open the printed local launch.html file in a browser. Its private session address must stay on this computer. Never send the address, screenshots of the address bar, session state or launcher contents to a chat. On macOS use scripts/launch.command or the --open flag to open the session automatically. Stop with Ctrl-C. A private URL can remain in browser history and expires when the process stops. For a disposable practice run, use `node scripts/demo.mjs`. It copies the gallery to a separate temporary folder and opens the inspector. Use --no-open to print the private launcher file path without opening a browser.

## Interaction

- Select a page element. Choose the element, matching component, same tag in section, same tag on the page, or Global for declared single-page sites. Component uses an explicit data-studio-component or the same tag and first class. Review the diff before accepting broad matches.
- The two tabs share one selection, draft, requests, undo history and snapshots. Viewport width is independent. Hiding the inspector keeps the draft and leaves an Edit button. Use **Open full editor** for layers. Use **Changes** for source review, snapshots and restore.
- All widths share content and style by default. Phone is through 767 px, tablet 768–1023, desktop from 1024. Text overrides require a simple leaf. Link destinations, image sources and alt text are shared only. Source sets, picture elements, rich text and application state need separate source review. Pseudo-state controls apply to CSS.
- Apply verifies the disk version and writes the local HTML atomically. A local deterministic adapter performs these constrained edits even when an assistant is offline. It adds scoped CSS and attributes for modified items. The served inspector, agent token and preview selection attributes stay out of the file. Snapshot restore previews first. Inspect the deployed cascade separately, especially for inline CSS restrictions and existing important declarations.
- The static preview restricts scripts, remote assets, forms, nested frames and connections. Use file-relative asset paths such as ./styles.css within the HTML directory. Root-relative paths such as /styles.css cannot load through the private session URL. Use an isolated app build to test behavior. Do not attach to compiled output as a substitute for editing its source.
- Sessions retain the private source, requests, snapshots and up to 80 undo entries. The default is ~/.local/state/ux-studio, keyed by source path. Existing Site Studio projects continue using ~/.local/state/site-studio in place. Keep that folder. With a custom location, reuse --data or UX_STUDIO_DATA. The previous SITE_STUDIO_DATA setting also works. If the file changes externally, retain the draft and reconcile manually. After review, `--fresh` archives the old JSON and starts a new history from disk. Never copy session state into a repository. Stop the server before archiving or removing its data.

## Local agent connection

The **AI** panel has two paths. For hosted chats, use [Copy prompt and Paste proposal](assistant.md). For local agents, **Queue request** adds a pending task. While assisting, read the inbox on request or use wait for one bounded 60-second interval. This is a pull connection. It does not wake a closed chat.

```sh
node scripts/agent.mjs inbox "/project/index.html"
node scripts/agent.mjs wait "/project/index.html"
node scripts/agent.mjs context "/project/index.html"
node scripts/agent.mjs propose "/project/index.html" "/private/proposal.json"
```

Pass the identical --data directory when using a custom location. For demo.mjs use the printed gallery.html path and add `--data "/path/to/its/folder/private"` for every agent or MCP command. The demo’s private directory is next to gallery.html. Context includes preview HTML. Filter locally to the selected ID and avoid printing private HTML or session files. Use the [proposal format](assistant.md) with a top-level request field equal to the queued UUID and the current rev. A trusted local agent can also insert one validated static section with `{"type":"insert","id":"e84","kind":"custom","html":"<section><h2>Services</h2></section>"}`. New scripts, forms and apps need separate implementation. Proposals stage changes only. The user controls Apply. If the revision has changed, reread and reconcile rather than resubmitting blindly.
