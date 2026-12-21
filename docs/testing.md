# Testing the public beta

## Manual check

Use the [gallery walkthrough](guide.md#try-the-gallery). Confirm that a single selection is shared between tabs, a phone override leaves desktop unchanged, a restored snapshot does not save until Apply, and the saved gallery opens on its own. Include the beta version and your setup in [feedback](https://github.com/essaghirm/ux-studio/issues/new/choose).

## Developer checks

From the repository root with Node.js 22.12+ run the core tests.

```sh
node --test tests/*.test.mjs
```

To test the UI, use an isolated checkout with Chrome, Playwright and its WebKit browser installed. The browser scripts also accept an absolute Playwright module path in `PLAYWRIGHT_PATH`.

```sh
node --test tests/editor-races.mjs tests/editor-flow.mjs
WEBKIT=1 node tests/editor-flow.mjs
```

Build the downloads in `dist/` using Git and Python 3.10+ from a clean checkout. The builder uses tracked paths in `ux-studio/`, an explicit list of references for the companion and a portable Markdown prompt. The archive contains no screenshots or development sessions.

```sh
python3 tools/package.py
cd dist
shasum -a 256 -c SHA256SUMS.txt
```

The browser tests exercise local requests and sample proposals. They do not sign in to hosted assistants, publish a site or contact a CMS.

For the global theme and the browser playground, start a static server with `python3 -m http.server 57261 --bind 127.0.0.1 --directory docs`. Run these checks in a second terminal.

```sh
node tests/theme.mjs
WEBKIT=1 node tests/theme.mjs
node tests/playground.mjs
WEBKIT=1 node tests/playground.mjs
FIREFOX=1 node tests/playground.mjs
```

Set `PLAYGROUND` to the published URL for deployment checks. Set `PREVIOUS_STUDIO` to the absolute path of the previous beta's `scripts/session.mjs` to exercise draft migration.
