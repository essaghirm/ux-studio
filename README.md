# UX Studio

Owned by [Mouhcine Essaghir](https://github.com/essaghirm) · Built by [Innovancy](https://innovancy.com/en/)

**Select an element in your browser, preview a change, and decide when to write it to your HTML.** UX Studio is a local visual editor and website design skill for developers and designers.

[Interactive playground](https://essaghirm.github.io/ux-studio/) · [Migration guide](docs/migration.md) · [Get started](docs/guide.md) · [Features and limits](docs/features.md) · [Download beta](https://github.com/essaghirm/ux-studio/releases/tag/v0.2.0-beta.1) · [Send feedback](https://github.com/essaghirm/ux-studio/issues/new/choose)

![UX Studio previewing a 12 px corner radius on the Shop Women button in a local Allbirds homepage snapshot](docs/allbirds.png)

*E-commerce example from [Allbirds](https://www.allbirds.com/). The blue outline marks the selected button. One change is waiting for review.*

## Install

For a first install of **Codex and Claude Code** on a Mac with [Node.js](https://nodejs.org/) 22.12+ and Git, run this in Terminal. It uses the [Skills CLI](https://github.com/vercel-labs/skills) and accepts the installation prompts. If you already have a copy, [read the migration guide](docs/migration.md) first.

```sh
npx --yes skills@1.12.1 add essaghirm/ux-studio --skill ux-studio -g -a codex -a claude-code -y
```

**Prefer to ask your AI app?** Paste this into a local coding assistant with terminal access.

```text
Install the ux-studio skill from https://github.com/essaghirm/ux-studio for this assistant. Review it first and preserve existing installations. Run its disposable gallery demo and open the editor locally. Leave my projects untouched.
```

Start a fresh session. In Codex try `$ux-studio Open the gallery demo`. In Claude Code try `/ux-studio Open the gallery demo`.

**Try it without an assistant** by extracting [ux-studio.zip](https://github.com/essaghirm/ux-studio/releases/download/v0.2.0-beta.1/ux-studio.zip). From the extracted `ux-studio` directory run `node scripts/demo.mjs`. No API key is needed for the editor.

**ChatGPT, Claude and other chats** can use the [chat companion](https://github.com/essaghirm/ux-studio/releases/download/v0.2.0-beta.1/ux-studio-chat.zip) where skill uploads are enabled, or the [portable prompt](docs/chat-prompt.md). Copy the selected element's prompt into chat and paste its proposal back into the local editor.

[Download the Chrome beta](https://essaghirm.github.io/ux-studio/assets/ux-studio-chrome.zip) to preview edits on a website in your own tab. [Installation and privacy](docs/chrome.md).

The [browser playground](https://essaghirm.github.io/ux-studio/) has 11 editable examples. Start with [Bootstrap](https://essaghirm.github.io/ux-studio/?demo=bootstrap#playground) or try the [Laravel](https://essaghirm.github.io/ux-studio/?demo=framework#playground) and [Anthropic](https://essaghirm.github.io/ux-studio/?demo=research#playground) homepage excerpts. Select a card, edit its text or use the inspector path to choose the entire section. [Try the selection shortcuts](docs/guide.md#select-elements-in-the-playground). Only the installed editor writes to a local project.

## What you can try

| Workflow | What happens |
| --- | --- |
| Design in the browser | Select text, links and images. Edit typography, colors, borders, spacing, layout and interaction states. |
| Theme | Change the palette, typography, margins, padding, gaps, borders, radii, shadows and CSS variables across matching components. |
| Compare sizes | Open the full editor in another tab. Keep one view on desktop and the other on phone. Both share the draft. |
| Control the scope | Start with one element, broaden the change to matching elements or add an override for one device. |
| Extend a page | Insert services, pricing, contact, FAQ or a call to action. Ask a local agent for a custom static section. |
| Review before saving | Compare the draft and source, undo, redo, save named snapshots and restore a prior design. **Apply** writes the local file. |
| Plan a site | Give the assistant a brief, reference or brand guide. Compare six stack presets, plan content and review design alternatives. |

**Beta scope** · The visual editor works on one local static HTML file at a time. It disables site scripts and remote assets. Framework source editing, live CMS synchronization, checkout and deployment automation are outside this release. [See the full feature list](docs/features.md).

## Ask for a change

![UX Studio AI panel with a draft request about the Deploy now button in a local Vercel homepage snapshot](docs/vercel.png)

*Corporate example from [Vercel](https://vercel.com/). The request is still in the AI panel. Queue it for an active local assistant or choose Copy prompt for chat.*

Both screenshots show UX Studio running on prepared, local static snapshots of public pages. The originals were unchanged. The screenshots illustrate the workflow and imply no affiliation or endorsement. The downloads include a separate practice gallery. They contain no third-party website snapshots.

## Help test the beta

[Follow the gallery walkthrough](docs/guide.md#try-the-gallery) and [report what happened](https://github.com/essaghirm/ux-studio/issues/new/choose). Include your OS, browser, assistant and steps. Keep private launch links, credentials, source files and client content out of public reports.

[Developer checks](docs/testing.md) · [Local editor details](ux-studio/references/editor.md) · [Optional MCP connection](ux-studio/references/assistant.md) · [Third-party notices](ux-studio/references/dependencies.md)

You can download, run and test UX Studio locally and share feedback. Bundled third-party components retain their own licenses. UI UX Pro Max search and data are included. Impeccable is an optional separate installation.
