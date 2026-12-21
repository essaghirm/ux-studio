# UX Studio for Chrome

[Download the beta ZIP](https://essaghirm.github.io/ux-studio/assets/ux-studio-chrome.zip) · [Source](../chrome-extension) · [Report a bug](https://github.com/essaghirm/ux-studio/issues/new/choose)

Try a change on the page you are viewing. The extension adds a visual inspector to the active tab and keeps the edits in that page until you reset, reload or leave. No project files or deployment credentials are needed.

![The UX Studio panel editing a heading on the UX Studio website](assets/chrome-preview.png)

## Install the unpacked beta in desktop Chrome

1. Download the ZIP above. Extract it to a folder you can keep in place.
2. Enter `chrome://extensions` in the address bar and enable **Developer mode**.
3. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Pin **UX Studio – Visual Inspector** from Chrome’s Extensions menu for easy access.

To update, replace the files in that folder with the newer version, click **Reload** on the extension card, and refresh any previously edited tabs. To uninstall, click **Remove** and refresh the tabs.

## Try it

1. Visit a regular website, or choose **Open URL** in the [playground](https://essaghirm.github.io/ux-studio/#playground) and enter a web address.
2. On that site, click the UX Studio toolbar icon. You can also use **Alt+Shift+U** or **Option+Shift+U** if the shortcut is available.
3. Select a headline. Change its text, size or color. Use **Parent** to move from the text to the card around it. Click **Select** to pick another element.
4. Use **Move** to switch sides. **Hide** keeps the draft and leaves a small button for reopening. **Undo**, **Redo** and **Reset** work within the current page.
5. The close button reverts edits and removes the panel. Reload for a clean page.

The extension previews changes to the top-level page. It skips editable fields and nested frames. Simple text editing requires a single text node. Browser settings, the Chrome Web Store and some protected documents are unavailable. A site that redraws its interface can replace selected elements or overwrite edits. Use the [local project editor](guide.md) for source changes.

## Privacy policy

UX Studio – Visual Inspector uses the current page address to check whether the tab is an HTTP or HTTPS page. When activated, it reads the selected element’s visible text and styling to populate the inspector. It keeps edited values and undo history in memory on that page. The extension sends no data to UX Studio, analytics providers or AI services. It has no remote code, account, telemetry, cookies or persistent storage.

The extension uses `activeTab` for temporary access when invoked and `scripting` to run its bundled interface. It does not request persistent access to all sites. The website still runs its own scripts and can observe changes to its page. Avoid confidential pages, live editors, forms and sensitive information. The playground’s **Open URL** sends you directly to the address through your browser. The destination site receives an ordinary visit.

For questions, [contact the project maintainer](https://github.com/essaghirm/ux-studio/issues/new/choose). Omit private URLs, page content and credentials from public reports.
