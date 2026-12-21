# Original skill inventory

This checklist records inspected sources. The installed Impeccable context command resolved a local example. The bundled UI UX Pro Max engine produced React guidance, an RTL search result, a saved design system, an Arabic preview and token exports. Full parity is unverified. Site Studio leaves both command paths intact. Use originals only when installed and requested or applicable. Run anything that can write, including Live previews and design exports, in an isolated draft. Do not auto-install missing tools or bypass Apply.

## Impeccable 4.13.8

Local Codex plugin inspected via `skills/impeccable/SKILL.md`, `scripts/command-metadata.json`, launcher and playbooks. Engine 0.1.42 present in the versioned cache at review time. [Upstream](https://github.com/pbakaus/impeccable). Use `$impeccable <command> <target>` in Codex, for example `$impeccable critique Services`. These are skill commands. Use its own instructions for launcher verbs such as `"$I/scripts/impeccable" context`, where I is the installed skill directory.

All 24 commands below remain original-skill capabilities. The last column gives the closest Studio workflow, with no implied equivalence.

| Original command | Use | Studio coverage |
|---|---|---|
| init (teach alias), shape, craft (deprecated) | Capture product intent, plan flow, start new work | Manual brief and design directions |
| document, extract | Record system, consolidate tokens and components | Manual token and caller review |
| critique, audit | Heuristic assessment, technical checks | Rendered critique and release checklist |
| polish, distill, bolder, quieter | Refine, simplify, increase or reduce emphasis | Compare isolated variants |
| colorize, typeset, layout | Color, typography, composition | Static style controls plus manual review |
| animate, delight, overdrive | Motion, memorable details, ambitious effects | Limited CSS edits. Verify behavior separately |
| clarify, onboard, harden | Copy, first use, errors and edge cases | Leaf text edits and manual scenarios |
| adapt, optimize | Responsive UI and performance | Width previews and separate lab checks |
| live, generate | Pick in browser or request named variants | Own static editor and queued requests. Original HMR and variant bridge untested |

No argument opens original routing. General new work uses its new-work playbook. Native guidance, pin/unpin, hooks and doctor remain upstream only. Live needs its engine and a compatible local site. Check dependencies before invoking the launcher, which can download an engine.

## UI UX Pro Max

The portable package includes the upstream Python search scripts, data and MIT license. Source baseline [52f80ca](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/52f80ca2a9afda6bd8496ef2dfc51185c6f89034/src/ui-ux-pro-max) with [CLI package 2.5.0](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/52f80ca2a9afda6bd8496ef2dfc51185c6f89034/cli/package.json). Match the search results against the project brief before adopting them. A filtered query can return a nearby industry. Requires Python 3. Set S to vendor/ui-ux-pro-max/scripts/search.py inside this skill. Alternatively use an installed `.agents/skills/ui-ux-pro-max/scripts/search.py` per the [Codex template](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/52f80ca2a9afda6bd8496ef2dfc51185c6f89034/src/ui-ux-pro-max/templates/platforms/codex.json). Set DRAFT to an empty isolated output directory.

```sh
python3 "$S" "clinic services" --json
python3 "$S" "clinic" --domain product --rtl=full --full
python3 "$S" "form errors" --stack react -n 5
python3 "$S" "clinic" --design-system -p Clinic -f markdown --variance 4 --motion 2 --density 5
python3 "$S" "clinic" --design-system -p Clinic --persist --output-dir "${DRAFT:?}" --page booking --preview --lang ar --direction rtl --tokens css
python3 "$S" "clinic" --design-system --tokens dtcg
```

- Search automatically or choose one domain from style, product, color, typography, google-fonts, icons, landing, chart, ux, gsap, react and web. RTL filters apply to style and product. Report no hits honestly.
- Run stack guidance separately. Check `--help` for the installed list. The inspected core lists 23 stacks including nextjs, react and html-tailwind. These are independent of Studio's six presets.
- Compare generated systems and adjust dials from 1–10. Inspect localized previews with optional `--ui-direction`. Read `design-system/<slug>/MASTER.md` then layer only explicit `pages/` exceptions. Preserve existing decisions and avoid forced overwrites. CSS and DTCG exports are master-level. Review generated tokens against project conventions.
- Use the bundled Python commands with an isolated output directory. They run separately from the browser panel. Chat hosts that cannot run Python can still review provided design materials and draft proposals.

For upgrades compare installed metadata and [search flags](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/52f80ca2a9afda6bd8496ef2dfc51185c6f89034/src/ui-ux-pro-max/scripts/search.py), rerun representative commands in isolation and record versions, observed results and unsupported gaps separately from stack verification.
