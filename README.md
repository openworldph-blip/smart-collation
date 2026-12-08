# Smart Collation â€” shared branch requests

GitHub Pages serves the phone interface. A Google Apps Script web app authorizes every write and stores records in the private Google Sheet. Staff use branch passwords, with no Google or ChatGPT account required.

## Current release state

Apps Script version 2 is deployed and public browser reads have been verified. The release checker passes. The website is live at https://openworldph-blip.github.io/smart-collation/ . GitHub Pages deployment succeeded and public browser reads have been verified. Admin password is configured; Admin must assign branch passwords before staff order.

The old local preview and older GitHub apps are separate and unchanged.

## Private Google spreadsheet

Owner: openworldph@gmail.com

Workbook: https://docs.google.com/spreadsheets/d/13vUilTWqrAwUAZ9lcAoo7rnFoSrnhI8RlTGuccpLjWU/edit

Bound Apps Script: https://script.google.com/home/projects/1HWYTGKgj6f77KOUeTXgFsmXvTu5tIDRS6gQcmlxwSfq9UaPQAvDc4hRw/edit

Use the website to edit requests and the master checklist. `Request log` is an append-only human-readable history of submitted versions, not a table for directly editing live requests. `Heads` and `Records` hold canonical records and earlier revisions; do not sort, delete or edit them. The spreadsheet must remain private.

## Apps Script setup

1. The bound project contains the generated `Server.gs` content under `Code.gs`, plus `OwnerSetup.html`. When updating, use either generated `Server.gs` alone or `Code.gs` plus `Helpers.gs`. Never install both versions of the server.
2. Use `apps-script/appsscript.json` for the manifest. Runtime V8, time zone Asia/Manila.
3. As the spreadsheet owner, run `setup` once and authorize the requested Google permissions. Enter your own Admin password in the form that opens in the spreadsheet. The authoring assistant does not create or collect this credential.
4. Deploy a new **Web app**, execute as **Me**, who has access **Anyone**. The HTTP endpoint must be reachable without Google sign-in. Branch access is enforced by the server's own password and role checks. The spreadsheet remains private.
5. Copy the actual deployed `/exec` URL into `public/config.json` as `apiUrl`. Do not use an editor `/dev` URL.
6. Verify `GET` service health and a cross-origin browser request from the deployed GitHub origin. Cross-origin behavior and Google authorization cannot be established by local tests alone.

## GitHub deployment

Use a new repository for this app. Do not push into `snoweephPORTA/ramen-hack-UB`.

The currently connected GitHub account is `openworldph-blip`. The separate repository is https://github.com/openworldph-blip/smart-collation .

Run the checks and build locally, then copy the verified dist output into docs/ and commit source and docs together to main. In Settings â†’ Pages select Deploy from a branch, main, /docs. The optional workflow file is a future alternative and is not needed for branch publication. A relative Vite base supports project Pages paths.

Only create the QR after GitHub reports the actual published URL and the live phone flow is verified. Encode that canonical URL, not an expected or temporary preview URL.

## Staff flow

Choose a branch â†’ branch password â†’ choose tomorrow or a later Admin-open delivery date â†’ checkbox / item / optional quantity â†’ review â†’ submit â†’ submitted overview / Home.

`Clear request` clears only the current branch/date draft, after confirmation. It never deletes submitted requests. `Nothing needed` records an explicit response. Optional quantities remain blank or preserve free text such as `1 tab`.

The owner signs in as Admin and assigns passwords under **Branches**. Branch passwords should be different. Password reset invalidates older sessions for that branch. Admin alone can edit other requests, the checklist, visibility, routing and delivery dates.

## Storage and network behavior

- Branch records and credentials are not stored in localStorage, sessionStorage or IndexedDB. Admin BMP Notes and the gym QR are the only device-local saved values. Passwords and tokens stay in page memory. There is no service worker or installed app; the browser may keep its normal static-file cache.
- A small WebP mascot replaces the original large PNG for loading on phones.
- Draft autosave waits five seconds after typing, then saves centrally. A visible save status and retry control expose failures. Submission waits for pending draft saves.
- Reloading signs staff out. Saved server drafts return after login. If changes have not saved, the page warns before closing; they can be lost if the browser is forcibly closed or the phone shuts down.
- Status polling runs every 90 seconds only while visible, and on focus. Internet is required.
- Login sessions are memory-only tokens backed by Apps Script cache, at most six hours; Google may evict cache entries earlier. Staff can sign in again without downloading records.

## Data integrity and access

All mutations use a ScriptLock and expected revisions. A conflicting phone edit is rejected rather than silently overwriting another edit. New JSON chunks are written and flushed before one authoritative head changes, preserving the preceding revision if a write is interrupted. Requests are locked on submission; Admin corrections create a new receipt version. Public status responses exclude item details and submitter names. Branch responses include only their own drafts and receipt details.

PBKDF2-SHA256 derives a salted password proof in the browser. The server stores an HMAC of that proof with a script-only pepper. Neither plaintext passwords nor server verifiers are returned in public metadata. Login failures are throttled per branch. HTTPS is required. No secrets belong in GitHub or the spreadsheet cells.

Google Apps Script and Sheets have quotas. The full Google service, OAuth/deployment flow, cross-origin requests, multi-phone syncing and load behavior must be checked after deployment. The local tests simulate Apps Script services; they do not prove hosted behavior.

## Checks

```text
node scripts/build-server.mjs
node --test tests/*.test.js
node scripts/check-release.mjs
npm run build
```

The release checker passes. All 38 local tests pass. Hosted public reads and rejection of unauthenticated writes were verified. Check the first real staff submission on a second phone; no fictitious requests were added to production.

## November 22 update

Status reads do not acquire the shared write lock. Each execution reads its head index once; immutable revisions are cached for five minutes. Snapshots return details for the selected delivery date only. Login reuses the salt from loaded metadata to avoid the extra challenge request. No password verifiers are exposed. A live three-request concurrent status check completed successfully in 3.6â€“4.1 seconds; real authenticated phone login still needs confirmation.

All future dates are open automatically; today and earlier dates remain blocked for new branch requests. Historical requests remain available through date selection.

Market Summary omits its unit column. The new 58 mm receipt uses source headings, dotted guides, and item/total rows; separate unit groups are kept separate even though units are not printed. Save the 384-pixel JPEG for a 58 mm thermal printer app, or use the browser print action. Actual MP-210 hardware output is unverified.

Admin request entry now has a searchable, alphabetically sorted master-item list.

## X3 BMP downloads

The Send to X3 and Save sleep.bmp controls and reader-tool setup paragraph have been removed. BMP pages retain their ordinary date-first Save BMP, Share image and Open image actions. Transfer uses the reader file manager manually.

The approved BMP header omits the year on every page, enlarges the three puppies without stretching them, and enlarges the contact number. QR position and quiet zone, source/Notes bands, quantities and pagination are preserved. BMP remains 528 x 792, 24-bit uncompressed. The preview's QR decoded to the original payload. The optional reader tool remains archived in the source but has no link in the app.

BMP source and Notes headers now use solid black bands with white text and paw icons, including continuation pages. The export uses only black and white pixels, avoiding grayscale dependence on the reader. The QR and header layout remain unchanged.

## Compact medal BMP layout
The X3 BMP now uses two columns of source cards and Notes, a compact puppy/phone/date header, St Benedict medal artwork, and four Latin/English footer phrases. Gym QR upload/rendering has been removed and its obsolete local key is cleared when the BMP view opens. Notes keys are unchanged. Long source names, item names, quantities and Notes wrap; cards continue across columns/pages with repeated headings. Footer space is reserved on every page. BMP is still 528 x 792 uncompressed 24-bit with only black/white pixels. Ordinary receipt print/JPG, Market Summary, General Map, collation and purchasing records are unchanged.

BMP quantity columns have a 48-pixel minimum, grow to fit ordinary decimal totals (up to 92 pixels), and right-align values. Long quantities still wrap safely, and item names use the remaining width. Decimal/blank quantity and pagination checks pass.

## Minimal planner update
X3 now uses simple black source bands without enclosing boxes or quantity divider marks. A thin central divider separates source columns; Notes span the full page width below both columns and continue on extra pages if needed. The date and smaller phone number are centered above the puppies on the right, with the medal on the left. All generated prayer text is removed. The medal asset now comes directly from the user reference instead of the older reduced BMP crop. Decimal quantity measurement, date-first filenames, Notes local persistence, 528 x 792 pure black/white BMP export and JPG/print reports are preserved.

## Manga header update
The approved X3 header uses the user's high-resolution medal, tightly cropped and displayed at 170 x 170 pixels. The single-line delivery date uses SUN/MON/TUES/WED/THURS/FRI/SAT with a middle-dot separator, large Lilita One lettering in a slanted outline panel, small contact number and hanging puppies whose paws overlap the divider. Export waits for the date font and artwork; errors prevent a fallback-font download. Source columns, full-width Notes, decimal quantity spacing, pagination, and purchasing logic are preserved. No standalone prayer text.

The quest-sheet visual cleanup removes the extra sparkle/speed-line accents and uses an outlined Notes heading. Item rows have no checkbox bullets and keep the measured right-aligned quantity column. Header artwork, date typography, local Notes storage, totals and pagination are preserved.
