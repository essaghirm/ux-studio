# Using UX Studio

[Overview](../README.md) · [Feature list](features.md) · [Report a problem](https://github.com/essaghirm/ux-studio/issues/new/choose)

**Upgrading from Site Studio?** Follow the [migration guide](migration.md) before installing.

## Select elements in the playground

The [public playground](https://essaghirm.github.io/ux-studio/#playground) has 11 English examples. The featured tabs open a Bootstrap adaptation and editable excerpts of the Laravel and Anthropic homepages. The previews use local markup and assets in an iframe that blocks scripts and external assets. Your changes only affect the preview. Choose **All 11 sites** to explore Lenis, parallax.js, Store, Payments, Tasks, Invoices, Consulting and Projects. Each example keeps a separate draft until you refresh. Reference links and photography credits are in the footer. No installation is needed.

- Click or tap text, a photo, a card or a dashboard item. Double-click text to select its copy in the inspector.
- Use the path above the selected element to choose its parent card, grid or section. Option-click on Mac or Alt-click on Windows selects the immediate parent.
- Open **Layers** to search for a layer by name or visible text. This also works for small or covered items.
- Focus the preview with Tab. Up selects the parent, Down its first visible child, and Left or Right the previous or next sibling.
- Use **Open full editor** to edit in a second tab. The preview width in each tab is independent.

## Open another website

Choose **Open URL**, enter a website address and click **Open**. In the new tab, activate the [Chrome extension](chrome.md) to select an element. The address opens directly in your browser. UX Studio does not download a copy of that site.

## Try global styles

Open the [playground](https://essaghirm.github.io/ux-studio/), pick an example and choose **Theme**. Set **Devices** to **All** for shared values. Change the primary color, then adjust margins, padding and gaps under **Spacing & layout**. Section, card and button padding can override general padding. Inspect multiple widths and review **Changes**. The public demo keeps edits in your browser. Its AI suggestions are simulated.

In the installed editor, **Theme** also accepts project CSS variables such as `--brand`. Check which components use the variable. Presets target common HTML elements and classes. Existing inline rules and project styles may take precedence. Use **Apply** to write the reviewed result to your local file.

## Choose your setup

The editor runs locally with Node.js 22.12 or newer. The beta was tested on macOS with Chrome and Playwright WebKit. Start with a disposable copy of your page. The visual editor writes to the selected file when you click **Apply**.

### Codex or Claude Code

For a new installation, choose **one** command. You need Node.js, npm and Git. These commands install for your user account. Remove `-g` to install inside the current project. Omit `-y` to review choices interactively.

**Codex**

```sh
npx --yes skills@1.12.1 add essaghirm/ux-studio --skill ux-studio -g -a codex -y
```

**Claude Code**

```sh
npx --yes skills@1.12.1 add essaghirm/ux-studio --skill ux-studio -g -a claude-code -y
```

**Both**

```sh
npx --yes skills@1.12.1 add essaghirm/ux-studio --skill ux-studio -g -a codex -a claude-code -y
```

The [Skills CLI](https://github.com/vercel-labs/skills) retrieves the current repository version. To opt out of its telemetry, run `export DISABLE_TELEMETRY=1` first in a macOS or Linux shell. For a fixed version, use the ZIP below.

Start a new conversation after installing. Copy one of these requests.

```text
$ux-studio Open the disposable demo. Keep the local editor running. Show me how to change the main button and review the source diff.
```

```text
/ux-studio Inspect this project and tell me which source file owns the homepage. Open a local copy if it is static HTML. For a framework, explain the source changes separately.
```

See [Codex skill locations](https://developers.openai.com/codex/skills/) and [Claude Code skills](https://code.claude.com/docs/en/skills) for manual setup. If the assistant lacks shell access, use the standalone method.

### Standalone editor

1. Download [ux-studio.zip](https://github.com/essaghirm/ux-studio/releases/download/v0.2.0-beta.1/ux-studio.zip). Review the files, then extract the archive.
2. Open a terminal in the folder containing `SKILL.md` and `scripts`. Run `node scripts/demo.mjs`. On macOS you can also use `scripts/launch.command` and choose **Try demo**.
3. Keep the terminal open. If your browser does not launch automatically, open the local `launch.html` file printed in the terminal. The address is private. Stop the server with Control-C.

## Try the gallery

![The sample gallery with the Explore the prints button selected, Layers on the left and Inspector on the right](editor.png)

1. Select **Explore the prints**. Change **Corner radius** to `8px` and press Tab. The preview changes and the source stays untouched.
2. Click **Open full editor**. Keep the first tab wide. In the new tab choose **Phone** in the top toolbar. Both views show the same draft.
3. Under **Device override**, choose **Phone** and change **Text** to “Explore”. The wider view should keep its original label. Switch the override back to **All devices** for shared edits.
4. In **Changes**, name a snapshot “Small corners” and click **Save snapshot**. Try **+** and add an FAQ. Undo the insertion or restore your snapshot.
5. Choose **Source diff** and review the changes. Press **Apply** to save to the temporary gallery. Open the printed gallery file separately to see the result without the inspector. Each demo launch creates a new copy.

## Edit a project

From the skill directory, substitute your own paths. The first command inspects project markers. The second opens the chosen local HTML file.

```sh
node scripts/inspect.mjs "/path/to/project" --json
node scripts/studio.mjs "/path/to/project/index.html" --open
```

Only add `--single-page` when the whole site is one file. Relaunch with the same file and flags to resume a draft. Test the actual site in its own development environment after applying. Scripts, remote assets, forms and embeds are restricted inside Studio.

### Work with an assistant

**Active local agent** · Select an element, open **AI**, write “Make the button navy with white text and 12 px corners”, then choose **Queue request**. Ask the assistant that opened the file to process it.

```text
Use UX Studio to read my pending request for the current project, propose a change in the shared draft and leave Apply to me.
```

The assistant must be active and able to read the local session. Queueing a request does not wake a closed chat. For the gallery demo, the agent should use the printed gallery file path and its sibling `private` folder as `--data`. [Agent commands](../ux-studio/references/editor.md) · [MCP setup](../ux-studio/references/assistant.md)

**ChatGPT, Claude and other chats** · If [ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt) or [Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude) allows custom uploads in your workspace, import [ux-studio-chat.zip](https://github.com/essaghirm/ux-studio/releases/download/v0.2.0-beta.1/ux-studio-chat.zip). Otherwise paste the [portable instructions](chat-prompt.md). The visual editor still runs on your computer.

1. In **AI**, describe your edit, choose **Copy prompt**, review the selection and remove private information before sharing.
2. Paste the prompt into chat. Copy the JSON reply into **Paste proposal** in the editor.
3. Check the preview and source diff. Use **Apply** to accept. If the draft changed during the conversation, copy a fresh prompt.

### Start a new site

```text
Use UX Studio to plan a bilingual portfolio for an architecture practice. Ask which parts of my reference and brand guide to follow. Recommend a stack, draft the sitemap and homepage copy, then make an editable static prototype. Keep it local.
```

## Troubleshooting

| Symptom | Next step |
| --- | --- |
| Missing fonts or images | Place local assets under the HTML directory and use file-relative paths such as ./media/logo.webp. Root-relative paths like /media/logo.webp do not resolve in the private preview. |
| A text field is missing | Select a simple text element in Layers. Rich content with nested tags requires a source edit. |
| A change affects too many items | Undo it and switch Scope to Element. Check Device override separately from the viewport. |
| No reply after queuing | Ask an active local assistant to read the queue for this file, or use Copy prompt. |
| File changed on disk | Keep both versions. Stop Studio and reconcile the edits. Use `--fresh` to archive old session data and restart from the current file when ready. |
| The page depends on JavaScript | Test it separately in the project's own dev server. Never edit generated build output as the source of a framework app. |

### Update or remove

Stop running sessions and back up local changes inside the installed skill. To update a CLI install, repeat its install command without `-y` and review any replacement prompt. To remove it, run `npx skills@1.12.1 remove ux-studio -g` and review the selected agents. Omit `-g` for a project install. For a manual installation, remove only the skill folder you added.

Regular project drafts and snapshots live in `~/.local/state/ux-studio` by default. Upgraded projects keep their previous state directory. The demo uses a temporary directory. Removing the skill leaves project files and draft data in place. Keep session addresses, files, private launchers and source content out of screenshots and public issues.
