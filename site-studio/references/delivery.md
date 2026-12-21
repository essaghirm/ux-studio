# Verification and release

Run these checks per integration. Keep all required project tests. Record build/version, environment, route, locale, browser, width, steps, expected and observed behavior, evidence and limitations. Use passed, failed, simulated or untested per check. A discovery marker never qualifies as runtime evidence.

## Local gates

- Build from the intended inputs in isolation. Compare Chromium, Firefox and WebKit at phone, tablet and desktop widths, including both sides of breakpoints. Report emulation separately from physical-device tests. Check long copy, RTL, zoom, overflow, images, links and navigation.
- Check keyboard order, visible focus, accessible names, forms, contrast, reduced motion and error announcements manually. Record automated accessibility findings separately. Compare local Lighthouse results under the same conditions. Keep field metrics unknown without real data.
- Complete a localized booking journey with disposable data. Test invalid date, network failure, retry and success without sending real messages. Deliberately break a test in a disposable copy and ensure release is blocked. Fix and rerun.
- Verify synchronized selection, undo, snapshots, independent widths, stale edits and simultaneous Apply producing a single write. Confirm foreign origins and missing session authorization cannot mutate the project. Verify the rebuilt page without the editor.
- Inspect clean staging and production artifacts, routes, network requests and source maps. Exclude inspector assets, preview instrumentation, agent connections, private data, draft assets and development endpoints. Confirm both editor views and state or action endpoints are unavailable on the release server.

## Separately authorized release

Confirm environment, account, hostname, indexing intent, known-good release, database backup, migration compatibility and rollback owner. Use the project's release process. On Cloudflare use the cf CLI unless the project has a Wrangler configuration. Verify the intended application and target before deploying. No publishing from an audit or local Apply.

Rehearse rollback in authorized staging. Verify critical pages, assets, locale links, CMS rendering and safe form behavior on the deployed URL. Stop on a failed gate. Follow the agreed rollback plan, coordinate data recovery separately to preserve new records and repeat smoke tests. Record release ID, evidence, last working version and remaining risks. Deployment automation is untested across all presets.
