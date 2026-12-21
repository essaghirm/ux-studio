# UX Studio features

[Install](../README.md#install) · [Walkthrough](guide.md) · [Send feedback](https://github.com/essaghirm/ux-studio/issues/new/choose)

## Available in the local editor

| Area | Controls and behavior |
| --- | --- |
| Theme | Set primary and secondary colors, canvas, typography, margins, padding, layout, borders, shadows and custom CSS variables. Override one device or reset a group. |
| Selection | Pick an element on the page, move or hide the inspector, reopen it with Edit, search Layers in the full editor and inspect the HTML source location. |
| Appearance | Text color, fill, corner radius, opacity, shadow, border width, style and color. |
| Typography | Font family, size, weight, line height, tracking, alignment and case. Fonts need to be available to the preview. |
| Layout | Width, height, minimums, maximums, margins, padding, gap, display, position, flex direction, wrapping, alignment, grid columns, overflow and object fit. |
| Interaction | Style default, hover, focus and active states. Edit CSS transforms, transitions and animations. Verify actual interactions separately. |
| Content | Edit simple text, link destinations, image sources and alt text. Link and image attributes are shared across devices. |
| Sections | Add services, a call to action, FAQ, pricing or contact after a selected section or complete block. A connected local agent can propose constrained static HTML. |
| Two views | A floating inspector and a full editor in a separate tab share the selection, draft, queue, snapshots and undo history. Each keeps its own viewport. |
| Drafts and history | Original comparison, source diff, discard, up to 80 undo entries and 80 named snapshots per session, subject to storage limits. Restoring creates a draft. |
| Saving | Apply checks the current file and writes scoped CSS and HTML locally. A conflicting source edit stops the save. Review the diff before accepting a broad scope. |
| Assistants | Local queue, command-line client and optional MCP tools for reading requests and proposing changes. Hosted chats exchange reviewed text and JSON manually. |

### Which elements will change?

| Scope | Targets |
| --- | --- |
| Element, the default | Just the selected item |
| Component | Explicit `data-studio-component` group or matching tag and first class |
| Section | Same tag in the selected section |
| Page | Same tag on the current page |
| Global | Same tag on a site explicitly opened with `--single-page` |

### Which screen sizes will change?

**All devices** shares a property across widths unless you override it. Phone covers widths through 767 px. Tablet covers 768–1023 px. Desktop starts at 1024 px. The viewport menu changes what you see. **Device override** changes which widths receive your edit. Device-specific text works on simple text elements.

## Assistant-guided workflows

The skill gives your assistant procedures and reference material. The host's tools and access determine how far it can carry out each task.

- Identify visitors and key journeys, evaluate references, ask how closely to follow a brand guide, plan information architecture and write copy.
- Inspect project markers and compare six presets for quick prototypes, marketing, corporate websites, advanced CMS, commerce and SaaS. [Stack choices](../ux-studio/references/discovery.md)
- Explore style, typography and color choices with bundled UI UX Pro Max search using Python 3. Use Impeccable separately when installed. [Command coverage](../ux-studio/references/parity.md)
- Review multilingual layouts, accessibility, SEO, CMS field ownership, feature requirements, launch readiness and recovery steps.

## Current limits

- The editor takes one local UTF-8 HTML file under 4 MB. It has no URL importer or remote editing service. The real website screenshots in this project used separately prepared static snapshots.
- Site scripts, network integrations and embedded apps require testing outside Studio. A static form or pricing section provides no backend.
- Direct editing of React, Vue, Next.js and other framework sources, CMS synchronization, checkout and automated deployment are future work.
- Hosted skill availability depends on the provider and workspace. The chat companion cannot access local files or press Apply.
- The editor was tested on macOS with Chrome and Playwright WebKit. Linux and Windows remain unverified. The current implementation relies on POSIX file permissions and `/usr/bin/diff`.
