# Upgrade from Site Studio

The public beta has a new name. **UX Studio** uses `ux-studio` for the installer, `$ux-studio` in Codex and `/ux-studio` in Claude Code. The old commands are retired. Your website paths and HTML stay the same.

1. Stop the old editor with Control-C. Keep your website and a private backup of the existing draft directory, usually `~/.local/state/site-studio`. Keep any folder supplied with `--data`. Do not commit these folders.
2. Install the new skill alongside the previous one with the [installation guide](guide.md). For a first UX Studio installation in both assistants, run the following command.

```sh
npx --yes skills@1.12.1 add essaghirm/ux-studio --skill ux-studio -g -a codex -a claude-code -y
```

3. Start a fresh assistant session. Ask it to open the same source file with the same options. Projects that already have a state directory under `~/.local/state/site-studio` continue using it in place. New projects use `~/.local/state/ux-studio`. If you previously used `SITE_STUDIO_DATA`, you may keep it or set `UX_STUDIO_DATA` to the same path. An explicit `--data` takes priority. If the app reports a conflict, stop and check the source path, flags and backup before using `--fresh`.
4. In **Changes**, check your pending edits and named snapshots. Confirm the source file is unchanged. If you use an [MCP client](../ux-studio/references/assistant.md), update its script path to the new `ux-studio/scripts/mcp.mjs` and keep the original file argument. Restart the client and test a queued request.
5. After verification, remove the old **skill** from your assistant using the same method you used to install it. For a global Skills CLI install, run `npx skills@1.12.1 remove site-studio -g` and check the selected targets. For a manual install, archive the old skill directory outside the assistant's search path. Keep the old **state** directory for existing projects.

The [previous beta](https://github.com/essaghirm/ux-studio/releases/tag/v0.1.0-beta.1) remains available for recovery. Never run both versions against the same file. If you cloned the repository, point your remote to `https://github.com/essaghirm/ux-studio.git`.
