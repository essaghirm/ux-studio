# Included components

- The offline HTML parser in scripts/parser.mjs bundles parse5 7.3.0 and entities 6.0.1. License notices are in scripts/parser.LICENSE. Its only exports are parse and parseFragment. To reproduce it in a disposable build directory, install those exact packages and esbuild 0.25.12. Bundle an entry containing `export {parse,parseFragment} from 'parse5'` with esbuild using --platform=node --format=esm --bundle --minify.
- The [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/52f80ca2a9afda6bd8496ef2dfc51185c6f89034/src/ui-ux-pro-max) Python scripts and lookup data live in vendor/ui-ux-pro-max with their MIT license and data provenance. Original providers retain their rights in external assets. Review applicable font and icon terms before projects ship.
- [Impeccable](https://github.com/pbakaus/impeccable) is used through its own installation when available. Its plugin and engine are separate from this package.
