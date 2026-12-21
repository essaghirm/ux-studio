# CMS and commerce

Only discovery hints run here. The following steps guide the assistant in an isolated development environment. Field generation, two-way sync, migrations, commerce and CMS Apply are unverified integrations. Never treat a rendered HTML change as a record update.

1. **Identify ownership.** Confirm installation, version, locale, current user's permissions, draft status and local database. Map a service card to collection, stable record ID, field, locale, revision and component. Preserve existing bindings. If setup is requested, confirm the stack, use the project's installer in a disposable copy, a fresh local database and private local configuration. Disable external jobs, mail, analytics and payments. Check access and restore before importing fixtures.
2. **Propose fields.** Compare the existing schema by stable key and meaning. For a pricing block propose localized name, amount in minor units, currency, ordered features and validated CTA URL. Show required flags, editor controls, fallback, rendering and migration diff. Rerun generation to check zero duplicates. Review migrations separately before executing them.
3. **Test both directions.** Add a local fixture through the CMS, refresh both widths and confirm a single new card. Change its price in a draft. A future CMS Apply must check authorization, locks and expected revision atomically, update only selected fields, then read back the same ID and locale. For concurrent edits show baseline, current and proposed values. Keep pending until resolved. Test denied writes, stale revisions, partial failure and recovery. Restore by reviewing reverse code and data diffs together. No publishing.

## Platform checks

- **WordPress** — Identify the block, template or post meta owner. For [registered metadata](https://developer.wordpress.org/block-editor/how-to-guides/metabox/) check type, sanitization, capability checks, REST visibility where appropriate, custom-fields support and a real editing control. Save, reload the editor and compare frontend output.
- **Payload** — Trace collection and field access, hooks, locale and drafts. Use the current user with `overrideAccess: false` and enforce document locks with `overrideLock: false` on applicable [Local API writes](https://payloadcms.com/docs/local-api/overview). Test a second user with a locked document.
- **WooCommerce** — Distinguish product from variation ID and regular from sale price. Test stock, totals and errors in an isolated store with fake payment and no fulfillment.
- **Shopify** — Separate Liquid theme settings from hosted products, variants and metafields. Local theme preview proves presentation only. Require explicit authorization for development-store writes and test checkout. Never create a real order.
