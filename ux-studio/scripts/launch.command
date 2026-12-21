#!/bin/zsh
set -eu
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
base="${0:A:h}"
if [[ ! -e "$base/studio.mjs" ]]; then
  base="${CODEX_HOME:-$HOME/.codex}/skills/ux-studio/scripts"
fi
if [[ ! -f "$base/studio.mjs" ]]; then
  base="$HOME/.agents/skills/ux-studio/scripts"
fi
if [[ ! -f "$base/studio.mjs" ]]; then
  echo "Install UX Studio first, or run launch.command from the extracted scripts folder."
  exit 1
fi
if ! command -v node >/dev/null; then
  echo "UX Studio requires Node.js 22.12 or newer."
  exit 1
fi
if [[ $# -gt 0 ]]; then
  file="$1"
else
  choice=$(/usr/bin/osascript -e 'button returned of (display dialog "Try a disposable gallery or open a local HTML source file. Only Apply writes edits to your source." with title "UX Studio" buttons {"Cancel", "Open HTML…", "Try demo"} default button "Try demo" cancel button "Cancel")') || exit 0
  if [[ "$choice" == "Try demo" ]]; then
    exec node "$base/demo.mjs"
  fi
  file=$(/usr/bin/osascript -e 'POSIX path of (choose file with prompt "Choose a local HTML file" of type {"public.html"})') || exit 0
fi
exec node "$base/studio.mjs" "$file" --open
