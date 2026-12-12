# NovaTime360 V1.2 — Share Experience

28 free browser-based time, work, income and life-decision tools, plus My Workspace (a private, non-indexed dashboard). Static HTML/CSS/JavaScript hosted on Cloudflare Pages. No required account, backend, paid API or enabled ad script. Cloudflare Web Analytics is included. Currency codes label amounts; they do not perform FX conversion. All amounts are estimates, not actual pay deposits or statutory advice.

## Deploy to the existing repository

1. Extract the incremental V1.2 ZIP. Upload its files and folders into the root of `novawork360-hub/novatime360`, replacing matching paths only. Keep existing files, including verification HTML/XML, IndexNow, `ads.txt`, robots and sitemap. Commit as `V1.2 Share Experience`.
2. Cloudflare Pages builds from the repository root (`.`) with no build command or framework. Check deployment status and open https://novatime360.com/ with a hard refresh.
3. **Do not run the historical generators (`planner_pages.py`, `v05_pages.py`, `v06_pages.py`).** The website is now maintained as static HTML and assets. `build.py` deliberately exits rather than regenerate outdated pages. Use a local HTTP server for development, not `file://`; service workers require a secure context or localhost.
4. Confirm Google Search Console, Bing and Cloudflare Analytics separately. AdSense account/website approval, consent setup and ad activation are not included. Check the deployed verification files and ads.txt before proceeding.

## V1.0 features

- Keeps all 28 existing calculator URLs and the original NovaTime360 logo. Theme choices remain Nova Purple and Dark. The approved ecosystem card is on the home page above the footer; the NovaWork360 icon is extracted from the supplied brand board (not a freshly retrieved production logo). Link: https://novawork360-tools.pages.dev/. Reciprocal link on NovaWork360 needs a separate release.
- Six share-card tools retain 1080×1920 and 1080×1080 PNG outputs, with fixed website address, original stacked logo and brand, date near results, adaptive placement and dots-only privacy. Additional rows are limited to six for legibility; multi-item Time Price cards display the combined total and selected details.
- Time Price supports up to 12 additional purchases with shared currency and hourly rate. The single-purchase savings calculation remains for the primary item. Optional local draft.
- Job Offer Comparison supports additional named annual cash/non-cash benefits, charts and optional drafts; don't enter the same benefit twice. No automatic tax or exchange-rate calculation.
- My Workspace can reorder or hide the five existing summary cards. Private values are hidden by default. Backup/Restore exports supported NovaTime360 local storage keys in an unencrypted JSON file, with per-key selection, validation and attempted rollback on storage errors. Close all other tabs; pause/finish sessions before restore. Saved records from before the upgrade remain under their original keys. Session-only data and browser caches are not backed up. Verify restored values in their original tools; export is not encrypted cloud sync.
- Tracker manual input uses local date/time in the selected reporting zone; repeated DST hours have explicit earlier/later choices, nonexistent local times are rejected. Stored timestamps remain UTC. Time Card can explicitly import compatible completed shifts: one currency, hourly rate and zone, Monday-based weekly/biweekly, at most two shifts/day, whole-minute non-overlapping records shorter than 24 hours and no mismatch between wall-clock and elapsed duration. Other records should use Paycheck Checker or manual review. No automatic overtime policy.
- Offline holiday data covers Johor, Singapore, US federal, England & Wales, NSW (Australia) and national observed dates (New Zealand), 2026–2027. Source URLs appear in the holiday manager. It remains a dated snapshot; use custom dates and review employer-specific days and substitutes. No paid API; full worldwide coverage is not claimed. Holiday-manager integration remains in Working Days, Smart Leave and Payday.
- Updated privacy disclosure, PWA cache name, documentation and backlog. No change to Income Clock timestamp calculation logic.

## Release checks and remaining acceptance

Local Chromium direct-source test harness (simulated browser storage) verified 28 tool-page loads without script errors, six share tools in both image sizes, two recent calculators, multi-item purchase comparison, custom benefits, rate transfer receipt, dashboard display and layout, 8-hour manual shift in Kuala Lumpur and import to Time Card, selective backup restore and invalid tracker backup rejection, NZ holiday import, and 390px workspace/home/job page width. Static audit verifies JS syntax, internal resource paths, unique titles/canonical/descriptions for all 33 sitemap URLs. This does not establish full edge-case correctness of every calculator. Real HTTPS navigation, mobile sharing, PWA install/offline cache, physical shutdown/restart, accessibility and production analytics/SEO/ads approval remain to be checked. See `V1.0-ACCEPTANCE.md` and `PRODUCT-BACKLOG.md`.

## V1.1 — Everyday Experience
Search-first homepage with six featured tools, local favorites/recent shown only when populated, and all 28 existing tool links. Share cards support four presets plus locally selected JPEG/PNG/WebP backgrounds, fit, position, blur and dark overlay. Photos are transient and not uploaded or saved; inspect the photo before sharing even in result privacy mode. Existing URLs, calculators, data keys and branding are retained. Real-device PWA and native share remain to be verified.

## V1.1.1 — Share & Mobile Polish
Short Share buttons with curved arrow; Custom background and explicit Choose photo. Mobile header controls, single-column long fields, consistent controls and Income Clock advanced options. Dedicated opaque Apple touch/PWA icons, original website logo unchanged. Existing storage keys and calculator scripts unchanged. Actual iOS icon rendering and real-device offline/reboot tests remain pending.

## V1.2 — Share Experience
- Keeps 28 tools; 12 now support locally generated branded shares. Minimal, Time Value, Goal Progress and Personal Achievement are available where the underlying data supports them; calendar (first visible month) and comparison layouts serve specialized tools. The original full-photo dark-overlay layout remains default; Photo feature and Photo card are optional. Custom background, size, caption, content selection, precision for Income Clock, preset layout preference and date controls are independent. The brand and URL are fixed. Privacy mode on the live page is retained: financial fields begin unselected when that mode is on, with explicit per-field opt-in. No income, captions, image or selected data are saved by the share editor. Native sharing is capability-dependent.
- Shared time-zone/currency pickers open without focusing the search box; the two share dropdowns use single-click menus. Keyboard focus indicators remain. Fixed historical time zones and currencies remain locked.
- Income Clock shows the running estimated result above the monthly-source editor. Editable recurring income is a draft until Apply changes; Now preserves history, initial estimate is an explicit confirmed recalculation. New monthly baseline is zero; old records are unchanged. A one-off payment ledger is not part of this release. Same local storage schema and timestamp math; rate-history audit does not establish the correctness of previously entered amounts.
- Real iOS touch, native sharing and actual shutdown/PWA acceptance remain pending. See V1.2-ACCEPTANCE.md.

## V1.2.1 — Share Simplification Patch
- 12 share tools, same styles and fixed brand. Removed precision, photo layout, text color, overlay, fit, blur and position controls; custom photos center-crop to fill the card with fixed 60% black overlay and white text. Only Choose/Change/Remove photo remain. Customize content starts collapsed unless no result is selected. Income Clock money uses two decimals; nonzero values rounding to zero display a less-than-one-cent threshold. No change to calculator precision or storage.
- Canvas layout uses measured text bounds and explicit vertical gaps, including single results, goals, captions, and brand. Both PNG sizes retained. PWA cache version bumped.

### V1.3 Connected Time Experience
One scheduled shift with fixed or hourly pay, optional timed unpaid break, explicit save and timestamp recovery using existing Remember settings. Overnight shifts supported; ambiguous/nonexistent DST times rejected. Mobile Focus mode uses a page overlay, desktop native fullscreen where available. Optional Time Cost panel transfers a purchase and rate reference to Time Price via one-time sessionStorage; calendar-income hours are not working hours. No cloud account or new core tool.

## V1.3.1 — Official Domain & Brand Identity
Deploy this patch only after https://novatime360.com/ is attached to the existing Pages project and HTTPS works. See DOMAIN-MIGRATION.md for the ordered cutover and private local-data backup/restore. All 28 tools and 12 share entries are unchanged except public domain branding. Keep existing Google/Bing/IndexNow verification files and ads.txt. The legacy iCalendar UID namespace in work-v5.js remains unchanged for event identity compatibility. No redirect is activated by this patch.

## V1.3.2 — Brand Alignment
Static light/dark responsive footer on all existing site pages, category links, public changelog, contact anchors for suggestions and issues, and removal of the About contact arrow. Keeps 28 calculators, 12 share-enabled tools, existing storage and domain configuration. Changelog is a support page, not a calculator. Upload incremental ZIP to existing main branch; no generator run.

## V1.3.3 — Visual Cleanup
Removed decorative navigation arrows and the founder portrait caption. Functional navigation controls and Share icon remain. No calculator, storage schema, domain or logo changes.

## V1.3.4 — Share Polish & UI Cleanup
Simplified home search, live monthly status, data-first share layout and compact brand signature. Nonzero tiny income rates retain precision; other amounts retain two-decimal display. Retired public changelog: remove changelog/index.html from the deployed repository after uploading the patch.
