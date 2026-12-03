# Robobox Teacher Excellence Portal

A mobile-first web app for the Robobox teacher network. **TypeScript, no runtime
dependencies, no framework, no bundler** — compiles to plain classic scripts with `tsc`.
Drop `index.html` + `dist/` + `styles.css` on any static host (or the Robobox website) and it runs.

## Build & run
```bash
npm install     # one dev dependency: typescript
npm run build   # tsc  →  src/*.ts  compiles to  dist/*.js
npm run check   # build + run the geofence/RAG self-check
```
Then serve over http(s) (geolocation needs a secure origin — `localhost` or `https`, not `file://`):
```bash
python3 -m http.server   # visit http://localhost:8000
```
`dist/` is committed so the site also hosts as-is without a build; re-run `npm run build` after editing `src/`.

## Deploying (Hostinger or any PHP host)
Upload a zip of the live files only — `index.html`, `styles.css`, `api.php`, `.htaccess`, `robots.txt`, `sw.js`, `manifest.webmanifest`,
`assets/`, and `dist/seed.js` `dist/config.js` `dist/store.js` `dist/app.js` — into the site's `public_html`
and extract it (on Hostinger: File Manager, or *Deploy static site archive*). Source files are never needed on
the server. `.htaccess` forces HTTPS (GPS and camera need it) and keeps app files fresh after each deploy.

## Source layout (`src/`, TypeScript)
- `types.ts` — the shared data model (interfaces, type-only)
- `seed.ts` — master data, generated from the Excel (do not hand-edit)
- `config.ts` — feedback-form spec + RAG + dropdown lists
- `store.ts` — **the only persistence layer** (localStorage)
- `app.ts` — geofence, attendance, RAG engine, all role views
- `selfcheck.ts` — `npm run check` verifies the haversine geofence + RAG averaging

The files are **classic scripts** (no `import`/`export`): `SEED`, `CONFIG`, `STORE` and the
view functions are globals, so the generated HTML's inline `on*` handlers resolve to them —
no module graph, no build tooling beyond `tsc`. Load order (set in `index.html`):
`seed → config → store → app`.

## Design
Matches the **Robobox Connect** platform (`mrhulka/Connect`): same tokens (charcoal `#23262C` + yellow
`#F2BE14` on paper `#F4F1EA`, red only for problems), Bricolage Grotesque / Inter, pill buttons with the
yellow glow, frosted top bar and floating tab bar, calendar day-cells (today ringed, picked day charcoal),
and the same motion curve and keyframes (`rb-rise`, `rb-pop`, `rb-shake`…). It's the last block of
`styles.css`; respects reduced motion and reduced transparency.

## Roles & permissions
| Sign-in | What they get | Sees scores? |
|---------|---------------|--------------|
| **Teacher** | Geofenced check-in/out (200 m; can check in at one school, out at another), weekly **lesson plans** with progress updates, attendance calendar (present / late / absent / leave / holiday) + leave, component requests with delivery tracking, school events, updates. | **No** |
| **Coordinator** | Their teachers only: scores, trend, action plans, lesson-plan compliance; **check in at the school** on arrival (geofenced; records the date and time reached) → only then the review form opens, for as many teachers as they observe there (action plan + next visit required, follow-up added to the calendar); calendar; **own leave** + their teachers' leave (view only); school events on the dashboard; updates. | Their teachers' — not their own |
| **Parth (CEO) / Manish** | Overview (incl. Operations KPI and school events), all teachers, coordinator scores, **leave approvals for teachers and coordinators**, lesson-plan loading (Excel upload), reports. **Parth only:** the profile repository + birthday calendar (*Teachers → Profiles*, Excel download). | Everything |
| **Sajesh / Yash (Outsight team)** | Everything Parth sees — overview, schools, teachers, profiles, coordinators, leave, reports and downloads — but **no decisions**: no leave approval, lesson-plan loading, adding coordinators or moving school pins. | Everything |
| **Operations** | All component requests: confirm an expected date (the teacher sees it), mark fulfilled, Excel export, fulfilment KPI. | No |
| **HR** | Publishes official updates, the holiday list and the library (handbook). | No |

Leadership lives in `CONFIG.leaders`: `top` = decides (Parth, Manish), `full` = sees everything, `profiles` = the profile repository (Parth, Sajesh, Yash). The same names are listed in `LEADERS` in `api.php` — keep the two in step. Operations and HR are one shared sign-in each.

## Adding people
**Parth / Manish** (Teachers → *Add member*) add a **teacher** (name, school, grades, phone) or a **coordinator**
(name, the schools they take over — those schools' teachers move with them). A **coordinator** (My teachers →
*Add teacher*) adds teachers to their own schools only. New people appear everywhere at once, including the
sign-in suggestions on any phone; they sign in with their name, and their first password is that name.
A teacher's coordinator is always their school's coordinator; leadership can change a school's coordinator on
its school page. Only real people can sign in — the server checks the name against the staff list.

## Schools, attendance and coordinator visits
- Overview → **Schools** (tap the tile): every school with its coordinator, teachers and who's present today →
  a school: present today, visits, lesson-plan progress, each teacher's check-in, average lateness and score.
- Overview shows teachers, coordinators, **present today** (teachers checked in at school) and each coordinator's
  **visits this month** against the target of **one visit per school per month**.
- A coordinator's school check-in counts as that school's visit. Leadership sees each coordinator's latest check-in, and the visit log export has a *School check-ins* sheet (date, time reached, distance).
- Coordinators see their own target on *My teachers*. On the month's last day, if schools are still unvisited,
  they must give a reason; a month that ended short keeps asking until they do. Leadership sees the reasons.
  Tracking starts in `CONFIG.visitsFrom` (November 2026).
- **All schools (Excel)** on the Schools page: one workbook with *Schools*, *Teachers* (lesson-plan progress,
  scores, reporting time, average check-in time, average lateness, days present, leave) and *Coordinators*
  (visits vs target, last month's reason).

## Signing in
One screen: **Name** and **Password**. Typing a name lists everyone who matches (login name or profile full
name, any word) with their role and school — e.g. *Mayuri · Teacher · Harmony*; arrow keys + Enter or a tap
picks one. People who share a name (e.g. Manisha the teacher and Manisha the coordinator) must pick from the
list. The **default password is the person's name** (any capitalisation); anyone can change it under *My
profile → Password* (min 6 characters, not their name). Operations and HR sign in as "Operations" / "HR".
Changed passwords are stored as salted SHA-256 hashes **on the device** — a prototype convenience; real
sign-in moves to the backend with the data (see the end of this file).

## My profile & birthdays
Every user can open **My profile** by tapping their name in the top bar. For **teachers and coordinators it is
compulsory**: until a **photo** (a selfie or one from the phone's library), full name, education, birthday and location are saved, the app shows only the profile form.
Education and location are prefilled for the 37 teachers listed in `TEACHERS.xlsx` (training sheet) — they just
check, add their birthday and a photo. The photo is cropped and shrunk on the phone (320 px JPEG,
~20 KB) and shows as their avatar for coordinators and Parth. Coordinators see their teachers' upcoming birthdays on *My teachers*, as pink dots
on the *Calendar*, and each teacher's profile on their detail page. Parth sees birthdays on the Overview, and
*Teachers → Profiles* holds the whole repository (completion count, missing profiles, birthday calendar for the
year ahead) with an `.xlsx` download.

## Lesson plans
The plan comes from Robobox's lesson plan Excel (one sheet per month, June 2026 – March 2027): for each standard
I–X a module and 4 weeks, each week a **Theory** and an **Activity** part. `tools/make_curriculum.py` turns the
Excel into `src/curriculum.ts` (holiday/exam weeks that span the whole sheet become "no lessons" weeks).

- Teachers pick the standards they teach once (Lessons tab), then tap each Theory / Activity as they finish it
  (tap again to undo). Weeks are 1–7, 8–14, 15–21, 22–end of the month.
- A part that can't be finished can be **carried forward** to next month with a reason; the teacher's coordinator
  approves or declines it (Teachers tab). Approved parts show in the next month under "Carried forward".
- Months before `PLAN_FROM` (November 2026) count as complete.
- Progress (done · carried · overdue · not due yet) shows to teachers, coordinators and leadership, in the
  monthly report and the teacher Excel.

## School timings, working days and late working
The regular week is **Monday–Friday**. Each teacher sends her timings from My profile: for each of her schools (pick
it from the dropdown) she ticks **Days I am working**, then sets the in/out time for just those days; a day can hold two schools as long as the times don't overlap. Her coordinator approves.
Approved timings decide her **working days** (the month's total is calculated automatically, minus company holidays),
late (against that school's in-time) and early-leaving. Without approved timings she counts Monday–Friday from
`CONFIG.expectedStart`. Signing out more than `CONFIG.overtimeGraceMin` (15) minutes after her out-time asks why she
worked late; the minutes and reason are kept on the record, shown on her teacher page and in the Excel.
**Saturday work**: Saturdays are worked only when a coordinator (or Parth/Manish) assigns it from the Teachers tab —
teachers, school, the Saturday, in/out times and a reason. That Saturday becomes a working day for those teachers.

## Menu (tap your photo)
Everyone: **Lesson Plan** (the whole plan, any month and standard, read only), **Settings** (photo, profile details,
password, notifications), **Sign out**. Teachers also get **School Timings**; coordinators and Parth/Manish get **Assign
Saturday work** and **Modules** (add, edit, delete); Parth and Manish get **Teacher Scores** (every teacher's average
overall and per heading, tap for every visit, plus the scores Excel). Coordinators edit/delete their team's modules;
Parth and Manish any.

## Visit scores
On each teacher's page (her coordinator and leadership) every visit, newest first, shows the overall score and one
score per heading (Academic & Syllabus, Practical Learning, Overall Experience = the average of its points, N/A left
out). "Download scores" (teacher page: that teacher · coordinator's Teachers tab: her teachers · leadership: everyone)
takes a From/To date and gives three sheets: scores by heading, every parameter and sub-point, and averages per teacher.

## Current lesson plan (editable)
Menu → Modules starts with the current plan: pick the month and grade to see the module and each week's Theory and
Activity, then Edit. Coordinators' edits wait for Parth/Manish (Now vs Proposed, only the changed weeks); theirs apply at
once. Edits are stored per month and grade (`planEdits`) and laid over the Excel plan in `planRows()`, so teachers' ticks
stay with the same week.

## Modules & lessons (added in the app)
Coordinators (for their teachers) and Parth/Manish add a module from the menu (Modules): name, start date,
optional teachers (else every teacher of that standard in the coordinator's team, or everyone for Manish/Parth), the
number of lessons and, for each, its name and its Theory weeks and Practical weeks, then the grades it applies to (one or more)
(Theory first, then Practical; 0 = none). A coordinator's edit waits for Parth/Manish to approve. Lessons run one after
another from the start date. They join the teachers' lesson plan (`planModules` → `customRows()`): ticked, carried
forward and reported exactly like the Excel plan, and they still show in a holiday week.

## Component requests
Projects and components come from `Robobox_Kits.xlsx` (sheet "ROBOBOX KIT") in `CONFIG.kits`. A teacher
picks a project and quantities and gets a `REQ-yymmdd-NNN` reference. Requests go to **Operations**, who
confirm an expected date (shown to the teacher with an optional note) and mark them fulfilled; the
teacher sees *placed → expected by → fulfilled (N days)*. The Operations KPI — average days to fulfil,
share within `CONFIG.opsSlaDays` (default 3), expected dates kept, open/overdue — is shown to Operations
and on the leadership overview.
Requests are open from the 1st to the 5th of each month. After that a request is a **special case**: the
teacher gives a reason and it waits for Parth or Manish (`top`) to approve it before Operations sees it. The
overview lists special cases per month (asked · approved · fulfilled, by teacher).

## Cover at another school
Coordinators (for their teachers) and Parth/Manish assign teachers to another school for a date range, with a
reason (`assignments`). On those days that school appears first in the teacher's check-in list.

## Home-screen app and phone notifications
`manifest.webmanifest` + `sw.js` make the site installable; after sign-in a card asks people to add it to the
home screen (Chrome's own prompt on Android, Share → Add to Home Screen steps on iPhone) and to turn on
notifications. Notifications are Web Push with no payload: `notify()` in `app.ts` names who should hear about
an action, `api.php?a=notify` stores the note and wakes their phones, and `sw.js` fetches the note
(`a=inbox`) and shows it. VAPID keys are created on first use in `robobox-data/vapid.pem`. On iPhone,
notifications work only once the app has been added to the home screen (iOS 16.4+).

## Updates tab (every role)
- **Official** — communications, posted by **HR, coordinators, Parth, Manish and Sajesh** (`canComms`; leaders need `posts: true`). Coordinators, Parth, Manish and Sajesh can delete any update or library item (`canDelete`); authors, HR, Parth and Manish can pin; HR, Parth and Manish keep the yearly holiday list (holidays change working days). Updates can carry an attachment (≤20 MB). Everyone else reads;
  Holidays also appear on coordinators'
  calendars and on the teacher's home screen.
- **School events** — teachers add exhibitions, PTAs, exams etc. for their own schools
  (`CONFIG.eventTypes`). Their coordinator sees them in Updates, on the calendar and on the Visit
  screen ("Today at your schools"); leadership sees all schools.
- **Library** — handbook, curriculum and other resources (published by HR).

New updates and library items show a count bubble on the Updates tab until it is opened.

## Reports
All downloads are real Excel `.xlsx` files (bold, frozen header; numbers stored as numbers), written
in `downloadXLSX()` with no library — a single-sheet SpreadsheetML workbook in an uncompressed zip.

## Geofence (200 m) + Google Maps
Check-in/out and coordinator visits read the phone's GPS (browser Geolocation) and are allowed only within
`CONFIG.geofenceMeters` (200 m) of the school's pin. Each school's pin is set by its coordinator (*Visit →
School locations*) or by Parth/Manish (*Coordinators → School locations*): paste the school's **Google Maps
link** (or `lat, lng`) — `parseLatLng()` reads the place pin from it — or stand at the gate and tap *Use my
current location*. **Check-in map:** on the teacher's Home (and the coordinator's Visit screen) the selected school shows on an
**OpenStreetMap** map (free, no API key, no billing) with its 200 m fence as a circle, the school as a pin and
the user as a blue dot with a GPS-accuracy halo, plus "Inside the fence · 40 m" / "Outside · 300 m away". It
drags and pinch-zooms like any map app and the fence and dot stay on it; *Re-centre* frames the school (and you,
if you're nearby but outside). Built with [Leaflet](https://leafletjs.com) 1.9.4, vendored in
`assets/lib/leaflet/` (BSD-2, licence included) — no CDN. Tiles come from `tile.openstreetmap.org`, which is
fine at Robobox's volume; for heavy use point `OSM_TILES` in `src/app.ts` at a tile provider (MapTiler, Stadia…)
per the [OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/).

The sheet's `maps.app.goo.gl` short links were resolved once to coordinates and are built into `seed.ts`
(all 29 schools; HARMONY, G D Somani, Ideal and RIS from Robobox's corrected links). When a school's link
changes in `seed.ts`, devices pick up the new pin on next load.
Short links can't be read inside a browser; to change a pin, open the link and paste the full address-bar link.

## Data
Seeded from the uploaded School–Teacher sheet (29 schools, 61 teachers, 3 coordinators) and
the Teacher Visit Feedback Form (20 ratings, 9 critical standards). RAG is auto-computed in
`computeRag()` — the single place to tune thresholds.

## Shared data (`api.php`)
On the hosted site everyone works on **one shared record**: a teacher's check-in, leave, lesson update or
request, a coordinator's visit or school pin, Parth's approval, HR's update — each reaches every other phone.

- `api.php` (plain PHP, no database server) keeps the data in `../robobox-data/` — **outside the web root**, so a
  browser can never fetch it and deploying a new version never touches it. Set `ROBOBOX_DATA` to move it.
- Sign-in is checked by the server (default password = the person's name; changed passwords stored with
  `password_hash`) and returns a signed 30-day token; every data call needs it.
- Each phone applies its own changes at once, queues them, sends them, and pulls everyone else's changes every
  15 s and whenever the app is reopened. Offline changes stay queued and go when the phone is back online.
  Screens refresh with others' changes, but never while someone is typing or moving the map.
- Library files and update attachments (≤ 20 MB) are stored by the server too.
- Without a server (the Claude preview, a copy opened from disk) the app runs on-device only, as before.

**Backups.** `robobox-data/` *is* the data (state.json, passwords.json, secret.key, files/).
- **Daily copies, automatic:** the first request each day (India time) copies `state.json` and `passwords.json` to
  `robobox-data/backups/<date>/`; copies older than 30 days are deleted. To restore a day, copy its `state.json` over
  `robobox-data/state.json`. Uploaded files are never changed or deleted by the app, so they aren't copied.
- **Parth's downloads** (Overview → *Data & backups*): **Full backup** = the server's `state.json` exactly as stored
  (restorable; no password hashes) and **All data (Excel)** = every record, one sheet per kind. Keep one offline now and then.
- Also include `robobox-data/` in the hosting account's own backups.

**Still to do:** the per-role rules (teachers don't see scores; coordinators see their own teachers) are enforced
in the app, not by `api.php`; any signed-in person could read the raw data with the right tools. Fine for an
internal pilot; move them server-side (or to MySQL with per-role queries) before wider use.
