# Changelog

## 2.2.2

### A plain click on a form field in the preview leaves it without the focus

On a form field or a control that acts on the press (`input`, `textarea`,
`select`, `contenteditable`, the ARIA roles `combobox`, `checkbox`, `radio`,
`slider`, `spinbutton`, `switch`, `textbox`), the inspector now takes the press
as well as the click: `pointerdown` is kept from the page's listeners,
`mousedown` is prevented. Until now the field took the focus on the press and
kept it for the moment before the reveal moved it to the admin, and a select
that opens on `pointerdown` (Radix) opened in the preview while its field was
revealed in the form. With the modifier (⌥ by default) both work as before.
The README now also says that a page handler on `mouseup` is not stopped: a
whole-card link should follow its address on `click`.

### A click on a block as a whole focuses none of its fields

A click that resolves to a row itself - a block's padding, its background, a
picture that is no field - opens and marks the row in the form and leaves the
focus where it was. It used to focus the row's first field; on a block whose
first field is a select or a relationship, what the editor typed next went
into its search. A click on a field (a heading, a text) still focuses that
field, and a block added from the preview still gets the cursor.

## 2.2.1

### An upload's file name stays as it is in stega mode

`filename` joins `id`, `blockType`, `blockName` and `slug` among the keys stega
mode never encodes, at every depth (`sizes.small.filename` too). A file name
with a space - `Team photo-1.png` - passed the two-word rule and got the
invisible characters appended; code builds file addresses from it, and on a
customer site a crop address became too long for the server (414), so the
picture was missing in the preview. `alt` is still encoded.

## 2.2.0

### Other code in the admin hears where the editor is, and can ask to show a place

Two DOM events on the admin's `window`, names and types in the new subpath
`/events`. `payload-live-preview-inspector:selection` is sent when the editor
chooses a place - a click in the preview, the outline, the path bar or the
block toolbar - with the document, the rows the place is in, the field and the
clicked text; `null` when the editor goes away.
`payload-live-preview-inspector:show` asks the editor to take the form and the
preview to a field or a row; it answers through `preventDefault()` and
`onStatus('done' | 'not-found')`, and a row the form does not have is
`not-found` rather than its list. Written for an assistant panel that should
know what "this" means and point at a place in its answer; nothing in the
plugin knows about one. See "Other code in the admin" in the README.

## 2.1.4

### Focus mode after another page of the same collection

2.1.3 found the form on screen, but not the rows in it. Payload's ids are
paths - `sections-row-2`, `field-title` - the same in every edit view of a
collection, and the edit view of the page opened before, kept hidden for the
way back (`cacheComponents`), comes first in the document. Every lookup by id
found the row there: focus mode set nothing aside, and the reveal opened and
scrolled to rows nobody could see. Found on a customer site: an image in a
carousel clicked, the path bar right, the form showing every row from the top
until a scroll or a second click. Rows, fields, collapsibles and tabs are now looked for outside a kept
view only (`elementByID` and `querySelectorOnScreen` in
`utilities/payloadAdmin.ts`).

## 2.1.3

### Focus mode in a document opened after another one

On a site with Next's `cacheComponents` - every site of
`@raffiniert-media-ag/payload-theme` - the edit view navigated away from stays
in the document, hidden by React's `<Activity>` for the way back. The editor
kept the form column it had found in the document opened before and took it
for the one on screen: focus mode set nothing aside in the form on screen but
flattened the rows around the selected one, and the path bar and the screen
widths went into the hidden view. Found on a customer site, with a plan five
rows deep - section, row, column, block, plan - selected, and every row around
it shown without spacing. Payload's landmarks are now looked for outside such a
kept view only (`isStashed` in `utilities/payloadAdmin.ts`), and focus mode
flattens nothing in a form it sets nothing aside in.

### A full list says so

Duplicate and add below in the preview's block toolbar are off while a list
holds as many rows as its `maxRows` allows - and now say why, as a tooltip and
as the buttons' description for assistive technology: "Höchstens 8 Angebote",
"At most 8 Plans", by the field's plural label ("Höchstzahl erreicht",
"Maximum reached" without one). The two buttons stay focusable
(`aria-disabled`), so the keyboard reaches the reason too; a click does
nothing.

## 2.1.2

### A click below a field's description reaches what was clicked

The whole description of the field in use (`editor.compactDescriptions`)
closed on mousedown, where focus moves, so everything below a long description
moved up before the mouse came back up and the click landed on whatever was
now under the pointer. In the theme's admin: type a new page's title, click
the first section - nothing; the second click opened it. The description now
closes only after the click (`editor/openDescription.ts`); measured in the
theme's playground, the first click opened the section three times out of
three, where it had failed every time.

## 2.1.1

### A rich-text block no longer breaks the focus sync

With a block inside a rich-text field — a note, a code listing, a picture in
the text — every focus or click on a control outside the fields (a tab, the
outline button, the publish button) threw `TypeError: t.id.startsWith is not a
function` in the admin console, and the preview did not follow that focus.

The cause was a property, not the plugin's logic: each Lexical block renders a
hidden `<input name="id">` into Payload's edit form, and a form's named
controls shadow its own properties, so `form.id` was that input (or a list of
them). The upward walk from the focused control reached the form and called a
string method on an element. Ids are now read as the attribute everywhere the
plugin walks the admin's DOM (`elementID` in `utilities/payloadAdmin.ts`).
Found while testing theme 7 of `@raffiniert-media-ag/payload-theme`, whose Text
component holds such blocks on every page.

## 2.1.0

### Another document, at the field clicked

A click on what another document puts on the page - a post in a carousel, a
person in a team grid, a document a relationship points at - opens that
document in Payload's own drawer, at the field clicked (`editor.relatedDocuments`,
on by default). Asked for on the first customer site, where testimonials are
posts in a carousel and the click went to the carousel.

- **Where the form was**, wherever the preview stands beside it: the preview
  stays in view and clickable - another field, another post, one click - and a
  field focused in the drawer scrolls the preview to it. Payload renders every
  modal into one layer over the whole window; while the drawer is beside the
  preview, that layer lets the pointer through to it.
- **Saved by Payload**: the drawer is Payload's document view - locking,
  validation, autosave, publishing - and every save in it is reported to the
  live preview by Payload, which refreshes.
- **A relationship's document needs nothing**: its populated value is part of
  the page's data, and the admin follows the path through the relationship
  field into it. **A document the page queried itself** is wrapped with the new
  `inspectableDocument(within, { collection, id }, doc)`, which encodes it like
  the page - in the preview only - and keeps its own path for `pathOf()` after
  it reached a client component. `isInspecting(node)` asks a node whether the
  preview is on.
- **Only for its reader**: after a real click, for a collection the admin shows
  the user and they may read; Payload's access control for everything in the
  drawer. A relationship's document they may not open goes to the relationship
  field, as before.
- **One thing at a time**: another document, or the page's own content,
  clicked while a document is open closes it - unless it has changes not saved
  yet, when the click is declined ("save first"). In a drawer of a registered
  collection the plugin's listener hands the drawer's form over, so the jump
  reads its state and its `modified` flag as in the page's own form.
- **The document from its beginning**: the drawer opens at the first tab -
  Payload would open the one its user had last ("Suchmaschinen", on the first
  customer site) - unless the field clicked is behind another.
- **The page stays where it was.** The drawer's document suspends while it
  renders, and with no boundary of its own that hid the whole edit view for a
  third of a second - the preview with it, which lost its scroll position and
  came back at the top. The drawer has its own Suspense boundary, and Payload's
  loading overlay stands in its place for that moment.
- **On a narrow screen** page mode hid every `collection-edit__main` while its
  sheet was down - the drawer's too, which opened empty. Page mode's rules now
  stop at Payload's modal layer.
- **A field in a drawer was taken for the page's.** Focus in any drawer - a
  relationship's, an upload's - was reported to the preview as the edited
  document's field of the same path: the title of a post in a drawer flashed
  the page's title. A drawer's fields now speak only for the document the
  drawer belongs to, and only when it is one the page shows.

### Page mode: the page is where the editor works

While the live preview is open, Payload's frame steps back (`editor.pageMode`,
on by default, switched per browser):

- **On a wide screen** Payload's header and the document's title bar fold into
  the bar with the save buttons, which carries the title, the way back to the
  list, the status - with Payload's way back to the published version - and
  the versions, with their count: 180 px of chrome above the work became 56.
  Payload's size, zoom and breakpoint controls make way for the screen widths.
- **On a phone** the preview fills the screen under the buttons and one short
  line with the status and the versions - measured on a customer site at
  390 × 844: 299 px of preview before, about 770 now. A tap
  brings the form up from below with only that block, the page keeping the
  upper part; the path bar's close button puts it away again.
- **A button at the bottom right** holds the editor's switches - page mode,
  focus mode, the outline - named, each with a line on what it does. Payload's
  colours and nothing of its own; 48 px, the size of an icon button in
  Payload's admin.

### Defaults that changed

- **Focus mode starts on**, on every screen; the switch stays. `focusMode:
  true` now means "offered, starting on" - `'off'` offers it starting off.
- **The hint above the preview** is a sentence until the editor has clicked
  their way to a field once, then its icon.
- **Payload's pencil on an upload's file is off** (`editUploadInLibrary`). It
  edits the file's own document - a change there changes it on every page
  that uses it - which on a page reads as "edit this image here".

### Smaller

- **Replace** on an upload field with a file (`replaceUpload`): another one
  from Payload's library in one step, instead of remove-then-choose.
- **Field descriptions are one line** until the field is in use
  (`compactDescriptions`).
- **A block added below gets its cursor** with focus mode on. It came closed
  and still loading, and its fields only arrived when the reveal opened it
  four seconds later - the cursor then landing in the block's name. Also in
  2.0.0, where focus mode started off on a wide screen and nobody met it.
- **Every mark is drawn in the browser's top layer** - the hover frame, the
  click mark, the flash after a reveal, the block toolbar - where dialogs and
  popovers are, above whatever the page draws. The hover outline used to sit
  on the page's own element: on the first customer site a rounded box of a
  before/after picture's own size cut it away with `overflow: hidden`, and
  drawn inside instead, the two pictures in the block covered it. A page's
  `overflow`, `z-index`, `transform` or a dialog it opened can no longer hide
  a mark; the frame covers the part of the element the page shows, and follows
  it while it moves. The hovered element keeps its classes
  (`LIVE_PREVIEW_HOVER_CLASS_NAME`, the cursor) but draws nothing itself. A
  browser without popovers gets the same layer at the highest `z-index`.
- **A one-word heading in rich text is clickable, whatever else on the page
  says the same.** Stega encodes only prose (two words or more), so single
  words - which are what select values look like - were left to value
  matching, and value matching gave up on a value two fields share: on the
  first customer site a carousel card titled "Personaltraining" beside a price
  plan of the same name, and a click on the card's title went to the
  carousel. A rich-text text node (`{ type: 'text', text }`) is always display
  text, so it is encoded even when it is one word; and a value several fields
  share is matched inside the tagged block that holds exactly one of them -
  the price plan's name in its plan, the card's heading in its card.
- **A two-digit number is clickable in its own block.** Value matching took
  nothing shorter than three characters, so in a stats block "450" and "2018"
  reached their fields and "12" and "98" did not. A short value is still never
  matched anywhere on the page - "12" could be a date, a price, a step - but
  inside a tagged block that holds exactly one field with that value, it is.

## 2.0.0

Not published on its own: it ships inside 2.1.0.

### What breaks

- **`targetOrigin` defaults to the page's own origin.** The preview half used
  to take the origin of whatever framed it on its word - so a page that framed
  a public site could receive the paths and text of what was clicked there.
  It now talks only to its own origin unless `targetOrigin` names the admin's,
  and does not start at all in a frame the browser says is another origin.
  Sites where Payload and the frontend are one app need nothing; a split
  setup passes `targetOrigin`.

### From click-to-field to an editor around the form

Payload's edit view with live preview is a fixed 40/60 split, a form nested as
deep as the content (section → row → column → component, up to eight levels in
accordions and tabs), and on a phone the preview *or* the form. This release
builds the missing editor around the form,
on top of what the plugin already does - finding any field from a click - and
every part of it can be turned off (`editor` option, see `EditorFeatures`).

- **A divider between form and preview.** Drag it, or use the arrow keys;
  double-click (or Enter) puts Payload's 40/60 back. Remembered per browser as
  a share, applied in pixels, and neither side gets narrower than 320 px.
  While it is dragged only a line moves, with both widths on it; the panes are
  resized once, on release - resizing them on every frame laid out the whole
  site and the whole form each time, and the divider trailed the pointer.
- **An outline of the document** beside the form: every Array and Blocks row
  as a tree, named the way the form names it (`Section 3`) and recognisable by
  what it holds (its block name, or the first words inside it), with rows that
  fail validation marked. Built from the field config and the form state, so a
  row closed three levels down is in it. A click goes there in the form and in
  the preview; hovering marks the row in the preview. Filter, and the arrow
  keys of an ARIA tree.
- **The editor's own bars.** Above the form: the outline and focus mode, and
  the path - `Section 3 › Row 1 › Column 2 › Text 1`, every crumb a way back
  up. In Payload's bar above the preview: the screen widths and the hint.
  Both as high as Payload's preview bar and level with it, so they read as one
  bar across the screen; Payload's document controls are left to Payload's
  status, dates and buttons, which did not fit beside the editor's.
- **Focus mode.** The form shows only the block chosen in the preview, the
  outline or the path bar - everything else is set aside (attributes on
  Payload's markup, nothing in the form state, nothing saved), and so is the
  space around it: no frames, indents or margins of the rows and tabs it sits
  in, so it starts right under the bar at full width. "All fields" shows
  everything again. Off by default on a wide screen, on by default on a narrow
  one.
- **One change instead of stages, where the form jumps.** With
  `scrollBehavior: 'instant'` a reveal that has to open rows or switch tabs
  fades the form out, does all of it unseen, and fades it back in at the field
  - instead of a header lighting up, a row sliding open empty, fields popping
  in and the page leaping, one after the other. A field in plain view is
  flashed where it is. With `'smooth'` the motion is the point and stays.
- **A block toolbar in the preview.** The block the editor is at - clicked in
  the preview, or the one whose field has focus in the form - is framed, with
  its name and buttons to step out to the block around it, move it up or down,
  duplicate it, add one below (Payload's own block drawer, the keyboard in its
  search) and remove it. The admin decides what each row allows (`minRows`,
  `maxRows`, `isSortable`, read-only) and does the work through Payload's form
  API, so it is marked changed and saved like any edit. A move, a duplicate
  and a removal each show a toast with **Undo**. The toolbar is drawn in its own layer, never on the
  page's markup, and keeps clear of the site's sticky header.
- **Screen widths.** Phone, tablet and desktop buttons lay the page out at
  390, 768 or 1440 px (configurable), shrunk to fit the panel and refitted as
  the divider moves, through Payload's own preview size and zoom - its toolbar
  shows the same numbers and can take over.
- **A layout for a narrow screen.** At and below Payload's 1024 px break the
  preview sits above the form, with a divider between them to drag (touch
  included), instead of the form disappearing. The outline opens as a sheet.
- **German and English** for everything the editor says, by the admin's
  language - the preview gets its words from the admin.

### Payload's internal markup, in one place

What the plugin reads of Payload's rendered admin - class names, ids,
attributes - lives in `payloadAdmin.ts`, and `payloadAdmin.test.ts` checks
every name against the installed `@payloadcms/ui`. An upgrade that renames one
fails there by name instead of a reveal quietly finding nothing.

The tests run against Payload 3.90.1 - the version the sites using this plugin
are on - and CI checks the names, types and unit tests against the oldest
version the peer range admits (3.84.1) as well.

### When Payload changes underneath

- **A failure stays in the plugin.** The editor in the admin and the
  inspector in the preview each sit behind an error boundary: if either
  throws, it disappears and logs why, and Payload's edit view - or the site's
  page - carries on as without the plugin. Taken down with it, the editor
  lifts any fade it had put on the form; a jump to a field that throws ends
  like one that found nothing, everything it hid shown again.
- **A Payload the plugin does not know says so.** When the parts of the edit
  view the editor hangs on are not there - renamed in a Payload release - the
  console names them once, instead of pieces of the editor quietly missing.

### Smaller changes

- The hint is in the admin's language and in the bar above the preview: the
  sentence where it fits, an icon carrying it where not. In the document
  controls it used to push Payload's own buttons off screen on a phone.
- A row that is not displayed is no longer taken for one Payload failed to
  render: in focus mode every reveal spent 0.9 s healing hidden rows.
- Nothing of the plugin runs in a document drawer opened on top of a document;
  two listeners answered every click twice there.
- Choices remembered in the browser are read after hydration, so the document
  controls render the same on server and client.
- **The bar above the preview folds instead of overlapping.** Dragged narrow,
  it gives up, in this order, the hint's sentence for its icon, Payload's
  width and height fields, and Payload's breakpoint menu (only beside the
  editor's screen widths, which do what it does) - measured, so it holds for
  any language's labels. Screen widths, zoom and "open in new window" stay.
  The hint shows whole or as the icon, never cut off; a status during a jump
  covers it without moving the bar.
- **The preview's toolbar rests with the page.** It followed its block every
  frame for as long as one was selected - about 13 ms of main thread a second
  on a page at rest, measured; now it looks a few times a second and changes
  nothing until something moves, and a scroll wakes it at once (about 2 ms).

### Hardening

- Block actions that change the document - move, duplicate, add, remove - are
  taken from the preview only right after a click or key press (the browser's
  user activation, which a click in the preview frame gives the admin too). A
  script the site loads can post as the preview; it can no longer rearrange
  the document behind the editor's back.
- Those actions run one at a time, each checked against the form as the last
  one left it (`minRows`, `maxRows`, read-only - read at that moment, not from
  the last render), so a burst of them can neither pass a row limit nor take
  the wrong row.
- Read-only reaches the rows inside: an array in a read-only group,
  collapsible, row or array offers no move, duplicate, add or remove.
- The accent colour the admin sends the preview is used only if it is a
  colour; paths in CSS selectors have line breaks escaped too (a path with one
  threw).
- The click mark's layer is removed with the component.
- The outline - and with it the block toolbar - reads the user's field
  permissions (`docPermissions`): rows of a field they may not update offer
  nothing. Payload enforced it on save; now the buttons say so first.
- An auth collection's `password`, `confirm-password` and `apiKey` are never
  sent to the preview for value matching.

### Lighter while typing

- The document's values go to the preview 600 ms after typing pauses, not
  200 ms after every change (the outline still catches up after 200 ms), a
  rich-text value nobody changed is not walked again, and the preview checks
  what re-rendered against new values at once and the rest of the page once
  typing stops - the walk over every text node used to run on every pause.
- The editor's watchers share one observer of the admin instead of one each,
  and Payload's landmark elements are kept rather than searched for on every
  frame the form changes in.
- A reveal waiting for a field searches only that field's row, and a row that
  is not rendered answers at once; it used to search the whole form several
  times a frame.
- Focus mode is applied where it stands when the outline changes, instead of
  being taken apart and put back; with focus mode off it does nothing at all.

### Smoother reveals

- A tab switch no longer jerks the page: Payload renders the new tab's fields
  a few frames after the switch, and in between the page could be shorter
  than the place it was scrolled to - pulled back 21 px and pushed down 20 px
  again, measured. The tab's area holds the height the scroll position needs
  until the reveal ends.

## 1.13.0

### Preview → admin: one motion, and nothing popping in

On large, nested pages a reveal still read as jumpy: it travelled, halted,
opened something, halted again and travelled on, while rows and tabs filled
in visible bursts. On a customer page the scrolling itself also stuttered.

- **Scrolling runs off the main thread.** The admin is now scrolled by the
  browser's own smooth scrolling instead of frame by frame from script.
  Measured in Chrome: through a 300 ms block of the main thread, a smooth
  scroll went on and covered 1562 px, where the script-driven one stood
  still. A reveal blocks the main thread constantly, since every row it opens
  renders fields and every rich-text editor starts up. That was the stutter.
- **One camera per reveal** (`createCamera`). A new aim is handed to the
  browser while the page is still moving, and the speed carries over into it
  (178 → 153 → 124 px per frame, no stop). The page opens a row as it
  arrives at its header, not after it has stopped. Tabs are the exception:
  switching one replaces everything beneath it, so it waits until the page
  is still.
- **No chasing a header the page can't reach yet.** Near the end of a list,
  the page is too short to bring a header all the way up until the rows
  below it have rendered. The camera used to follow it as the page grew, a
  motion of its own before the one to the field. Once opened, the header is
  let go.
- **One motion to the field, or none.** Payload renders a deep path level by
  level. The page now waits, unseen, until the target has appeared and holds
  still, then travels once. If the field is already in plain view after
  opening, the page doesn't move at all. Before, it nudged the field up to
  the offset after nearly every row.
- **Curtains** (`drawCurtain`). While Payload renders into a row, a
  collapsible or a switched tab, that area is invisible, and it fades in
  (220 ms) once finished. The rows below an opening row step aside the same
  way, instead of being pushed down in bursts. Only closed rows do that: an
  open row is content the editor may just have looked at (a second click in
  the same section, opening the column next to the one revealed before), and
  fading it out and in replayed an animation for something that never
  changed. What is already open isn't touched: a click on a field whose way
  is open is a single glide, or nothing at all when the field is in view. Only opacity changes, which
  runs on the compositor, and Payload's IntersectionObservers ignore it.
  Curtains are always lifted before the page travels and when a reveal ends
  or is aborted.

Measured on the complex dev page, including at 4× CPU throttling: at most
two motions per reveal (was up to four, with a halt between each), and
layout shift at 0.02 or less (was up to 0.087). The e2e test now fails on more
than two motions. It measures what can be seen: the field once it is
visible, otherwise content on screen, but nothing behind a curtain.


### Opening a row in the admin no longer sends the preview to the top

A row's header (its toggle, its label, the block name input) sits inside the
row but inside none of its fields. Looking for the field that had focus, the
listener climbed past the row to the whole Array/Blocks field, and the preview
went to that field's first row: the top of the page, whichever row had been
opened. The header now resolves to its row, and the preview glides to that
section (unless it is in view already; a section taller than the viewport
counts as in view once it fills it). The Array/Blocks field itself ("Add
block") has no one place on the page, so it no longer moves the preview at
all.

### A row that opens empty is rendered anyway

On a customer page, a row a reveal had opened sometimes stayed empty: open,
no fields, until the editor closed and reopened it by hand. Payload renders a
row's fields only once an IntersectionObserver reports them near the viewport
(`RenderIfInViewport`), and for those rows the report never came. Every open
row near the viewport is now checked after a reveal, not only the ones it opened
itself: the row found stuck on that page had been open all along (Payload
remembered it) inside a section the reveal opened. If a row is open and in
rendering range, but still empty after a moment, its empty fields container is hidden for two
frames (invisible, since it is empty), which has the observer report again.
If even that doesn't help, the row is closed and reopened, which is what the
editor did by hand. Both steps are logged in development. The e2e suite
recreates the missing report by swallowing the observer's callbacks for a
moment. Without this, the reveal never reaches the field.

An Array row's header also carries a second id of the row-id shape
(`scroll-<react id>-row-<index>`); the header detection above no longer
takes it for a path.

### Preview → admin: go there, open it, then light it up

Recorded frame by frame on the complex dev page, a reveal lit the field up
and then moved the page under it: by 448 px for a named tab inside a collapsed
row, and a tab switched out of sight dropped the page by 2914 px in a single
frame. It now works in the same order an editor would:

- **Go to where things open first.** Before a row is expanded, a tab switched
  or a collapsible opened, the page glides to its header or tab bar if that
  isn't in view. It then opens where the editor is looking, and the page holds
  still while it does, instead of a row growing under a page in motion.
- **Let it render before moving on.** After opening, the reveal waits for the
  admin to render smoothly again (a few frames in a row within budget, 400 ms
  at most). The fields a row mounts and the rich-text editors they start no
  longer drop frames out of the next scroll.
- **Stay put when the field is in view.** A field opened in plain view isn't
  moved to the scroll offset any more.
- **Light it up last.** The flash waits until the page has stopped, the
  caret scroll into a long rich text included.
- **No waiting on a scroll that can't happen.** A target past the top or end
  of the document used to animate for the full duration without anything
  moving.

Measured on the complex page: nothing moves after the flash in any case (was
up to 448 px), and the largest single-frame step is 291 px (was 2914 px). The
reveal takes somewhat longer where it now travels to a header first (up to
~1.9 s for a collapsible in the last tab), in exchange for one calm motion per
step.

### Measuring smoothness

- Every reveal's `performance.measure` entry now also carries `longestFrames`,
  the longest gap between two frames per phase; the dev console flags a phase
  over 50 ms.
- The complex-page e2e test records the admin's motion frame by frame and
  fails on movement after the flash or a jump. `CPU_THROTTLE=4` runs it on a
  simulated slower machine, and the sections now include a rich-text field,
  as real ones do.
- `PORT=3100 pnpm test:e2e` runs the suite on another port than 3000.

## 1.12.0

### One click reaches any field, on complex pages too

Measured on the new complex-page fixture (`dev/collections/Pages.ts`: forty
collapsed sections, tabs inside block rows, arrays in collapsed rows in
collapsed rows, a collapsible in the last tab), click to flash, one click each:

| Target | Before | After |
| --- | --- | --- |
| Field in collapsed section 31 of 40, other tab | 2903 ms | 940 ms |
| Array item three collapsed levels deep | 2904 ms | 982 ms |
| Array row inside a collapsed collapsible, last tab | **not reached** | 398 ms |
| Named tab | 1972 ms | 183 ms |

(Wall-clock time as seen by Playwright, including its own polling. The reveal
itself, per its `performance.measure` entry, took 583 ms for the deepest case.)

- **The route comes from the field config.** The listener used to find a
  field's tab by clicking through tabs and waiting up to `tabSwitchWaitMs` on
  each one. It now plans the route from the collection's client field config
  and the form state: which tab of which tabs field (nested tabs inside block
  rows included, told apart per row), which collapsible fields to open and
  which rows to expand. The tab search is left as a fallback for what the
  config can't explain.
- **Rows expand in one step.** Every collapsed row on the way is expanded
  through the form state (`SET_ROW_COLLAPSED`) at once, not one toggle click
  per level, each waiting for the previous one to render.
- **Collapsible fields open.** A closed collapsible keeps its content at
  `display: none`, so Payload never mounted the fields inside it, and a reveal
  had nothing to find. Its toggle is now part of the plan.
- **A second click cancels the first.** Each reveal gets an `AbortController`.
  Before, an older reveal's tab search went on clicking tabs underneath the
  newer one, and finally "restored" the original tab over it.
- **The scroll follows the field.** The browser's smooth scroll took up to
  ~0.9 s over long distances and aimed at a position fixed at the start, which
  Payload then moved by mounting fields on the way, so a second scroll was
  needed after it. The scroll is now a short, capped animation (250-550 ms)
  that re-measures its target on every frame and steers toward the deepest
  part of the path that has mounted so far. The editor's own wheel, touch or
  key input ends it.
- **Reveals are measurable.** Each reveal leaves a `performance.measure`
  entry with per-phase timings, logged in development.

### A click is answered the moment it happens

Before, the first ~250 ms after a click showed nothing - the admin was switching
tabs and expanding rows, often out of view, before anything moved.

- **In the preview, at once:** the element is framed and tinted, a ripple
  spreads from the pointer, and a chip names the field by the label the admin
  shows for it (`→ Überschrift`), sent back with the admin's first reply. Drawn
  in an overlay layer of its own, never onto the page's markup.
- **In the admin, at once:** when the field is in the current tab, the scroll
  starts with the click and bends onto the field as it mounts, instead of
  waiting for the rows to expand first. Each tab switched to and row expanded
  glows briefly, the hint names the target, and the field arrives with a glow.
- **In the admin's colours:** the preview's marks and the admin flash take
  Payload's accent (`--theme-success-500`, light or dark theme) unless
  `hoverColor` / `flashColor` are set.

### Both directions glide, without a jolt at the end

Traced frame by frame on the complex page:

- **Preview: no more header jump.** The preview scrolled to the element and
  *then* out from under the sticky header - a 570px leap after the page had
  stopped. It now asks the page for the header's height on every frame of the
  scroll (`topInset`, bars stacked on top of each other included) and lands
  clear of it in one motion. An element already fully in view stays put.
- **Admin: no catch-up leaps.** A frame Payload spends rendering (mounting a
  row's fields mid-scroll) used to be caught up in one jump of up to 184px;
  animation time is now capped per frame, so the motion slows for a moment
  instead (largest frame-to-frame change on the grid target: 184px → 47px).
- **Moves by what is left, not along a fixed curve.** Every frame covers a
  share of the distance still remaining, re-measured then, so a target that
  shifts bends the motion instead of teleporting it.
- **Corrections glide.** A shift after the scroll (a field mounting right
  after arrival) is taken up by a short glide instead of a jump.

### A click answers at once, and says so when it can't

- The clicked element pulses while the admin reveals its field. When there is
  no field to go to (a row deleted after the preview rendered), it shakes red
  and the admin's hint says why, instead of nothing happening at all.
  (`REVEAL_STATUS_MESSAGE_TYPE`; an older admin simply sends no status and the
  mark goes after 400 ms.)

### Auto-tagging is incremental

- After the first pass, only what a mutation touched is tagged again: added
  subtrees are scanned, elements whose text changed have their own tag
  re-judged. That also fixes **stale tags**: React reuses DOM nodes, so an
  element kept the stega/match tag of its *old* text after an edit.
- The admin pushes document values when they change (debounced, only when
  different) instead of the preview requesting the whole form after every
  render batch. `blockType` and `id` are no longer sent: they are never
  content, and every block type was logged as an ambiguous value.
- Container inference is linear in tags × depth instead of rows × tags, and
  recomputed from scratch so a container can't outlive the leaves it came from.
- Measured while typing 32 characters on the complex page, script time went
  from ~462 ms to ~425 ms. On that page the typing cost is mostly Payload and
  React; larger preview DOMs are where the difference grows.

## 1.11.1

### The preview no longer parks a field behind the site's sticky header

Reported from a real site. `scrollIntoView({ block: 'nearest' })` moves the
minimum amount, so an element approached from below aligns to the *top* of the
iframe — and on a site with a sticky header, the top of the iframe is the
header. Measured in the theme playground: focusing a field in the admin put its
element at **y=-154** with the header occupying 0-99. With the correction it
lands at y=110, clear.

The plugin now asks the page what is painted just above and just inside the
element's top edge after the scroll settles, and scrolls it out from under
anything `sticky` or `fixed`. A number would have been the wrong shape: the
height of a site's header is not something this plugin can know, at a width it
cannot predict.

Two details, both measured rather than reasoned:

- **It loops.** A header that hides on scroll reappears when the page scrolls
  up, taking back most of the first correction — one round left the element
  flush against the bar at a one-pixel overlap.
- **It probes just *above* the element too.** Probing only inside it is
  systematically optimistic: at a one-pixel overlap the point two pixels into
  the element is already clear of the bar, and the check reported nothing wrong.

A backdrop that reaches the bottom of the viewport is ignored: it covers the
element wherever it is put, and scrolling can only burn the correction budget.

### Not shipped, and worth saying

The same correction was first written for the *admin* side, on the theory that
the document controls bar hides revealed fields there too. It could not be
demonstrated: with the correction removed, fields still landed clear, because a
reveal deep in a long form ends up well below that bar anyway. The first
version of the guard for it stayed green with both halves of the fix removed —
so the guard went, and the admin-side correction with it. `hiddenBehindOverlay`
is exported for the day that case turns up with a measurement behind it.

## 1.11.0

### The suppression now actually wins

Reported from a real site: popups still opened on a plain click in the preview.
They did, and the reason is ordering. The interception was a capture-phase
listener on `document`, and the theme that reported it opens a popup from its
own capture-phase listener on `document` — for the same node the DOM runs those
in **registration** order, so the winner was whichever component mounted first,
which neither of them controls. Measured against that theme: a popup link inside
a tagged section opened its popup *and* revealed the field.

The listener moved to `window`. The capture phase descends Window → Document, so
it now runs before any capture listener on `document` no matter when either was
added — measured rather than assumed: registering document-capture first and
window-capture second still runs window-capture first.

### And the modifier can now reach an in-page control

Links stayed blocked under the modifier, which was right for a link that leaves
the page and wrong for one that does not. A popup trigger is an `<a href="#…">`,
so with the rule as it was there was no way to open a popup in the preview at
all.

Now a **same-page fragment** link is handed to the page under the modifier, with
`preventDefault` so the browser does nothing of its own — no jump, and no
alt-click download. A link that leaves the page is unchanged: blocked either
way.

Both are asserted in `dev/e2e.spec.ts` against a host-style capture listener
registered at module scope — before every effect, so it is genuinely first, the
way the real one was.

## 1.10.0

### A click in the preview does one thing

A click that resolves to a field now **only** reveals that field: the page's own
handler no longer runs, so a card does not open its dialog, a popup trigger does
not open its popup and a carousel arrow does not advance. Reported from a real
site — reaching for a field put a modal over the page being edited, because the
click did both.

**Hold ⌥/Alt to operate the page instead.** The click is then an ordinary click
and reveals nothing, which is how an editor opens a dialog, steps a carousel or
expands an accordion to look at what is inside it — and the only way to reach
that content in order to click into *it*. `interactionModifier` picks the key
(`'alt' | 'ctrl' | 'meta' | 'shift' | 'none'`), `disableInteractions={false}`
restores the previous behaviour entirely.

Two things this deliberately does not do:

- **A click that resolves to no field is never taken.** A header, a cookie
  banner, anything outside the edited document keeps working exactly as it does
  for a visitor. The inspector only claims a click it can answer with a field,
  and `dev/e2e.spec.ts` asserts that half too — without it, the preview would
  stop being usable as a page at all.
- **The modifier does not release a link.** `disableLinks` still wins, because
  every browser gives alt-, meta- and shift-click on a link its own meaning
  (download, new tab, new window) — passing one on would not mean "navigate",
  and leaving the preview is never what the click was for.

The hint in the document controls now names the configured key. It has to be
asked for rather than assumed: the admin half of this plugin is configured
through `clientProps` and the iframe half by whoever renders
`LivePreviewInspectorClient`, so the iframe reports its setting over a new
`SETTINGS_MESSAGE_TYPE` message. A listener that mounts too late to hear it
keeps the shorter sentence, which is the right way for this to fail — what is
left is still true.

Also corrected in the README: it claimed Cmd/Ctrl-clicks bypassed the link
interception. They never did — `preventDefault` on a click stops the new-tab
open as surely as it stops navigation.

## 1.9.0

- **A reveal is about four times faster, and nothing about it changed except what it stops waiting for.** Measured against a twelve-section page in the theme playground, five reveals of increasing depth: 3078/1266/3100/3353/3519 ms before, 1025/134/721/722/724 ms after. Three separate things were being paid for:
  - **A timeout that always expired.** Every reveal ends by asking "did anything deeper mount after that scroll?" - and when the answer is no, it used to keep asking once per frame until the full `tabSwitchWaitMs` ran out. In five reveals out of five, the last thing before the flash was 1200-1440 ms of that: 45% of the whole reveal, spent re-evaluating a pure function of a DOM that had stopped changing. `waitForElement` can now give up on inactivity, so that wait ends ~140 ms after the page goes quiet instead of at its 1500 ms ceiling.
    - Opt-in per call site, and that is the whole point. A caller that just *clicked* a tab button is waiting for a reaction, and Payload really does mount a tab's fields a few hundred silent milliseconds later - reading silence as "nothing is coming" there is the regression 1.5.2 shipped. Only the one wait that triggered nothing at all uses it.
    - "Inactivity" covers finished resource loads as well as DOM mutations, so a field whose chunk is still downloading - placeholder rendered, then quiet for as long as the network takes - is not cut off mid-flight.
  - **Animated scroll corrections.** A correction compensates for layout that shifted *during* the scroll, so the element is already on screen and the delta is small; animating it added another few hundred ms of waiting on `scrollend` for motion nobody was following. Corrections are now instant even when the journey was smooth.
  - **The scroll animation itself, now optional.** It was the largest remaining cost - 0.9-1.3 s of a ~1.8 s reveal, because the flash and the caret only land once the page stops moving. New `scrollBehavior: 'instant' | 'smooth'` option (default `'smooth'`, unchanged). `'instant'` took the same five reveals to 134-1025 ms; the flash is what orients an editor either way. A reduced-motion preference still wins over both.
- **The auto-tag scan no longer reads script and style contents.** A Next.js page carries its RSC flight payload in inline `<script>` tags - measured at 452 KB on one twelve-section page, over 99% of all text in the document - and value matching was normalizing every one of those characters (a regex pass plus two string allocations) on every render batch of a live preview, several times a second, to throw the result away. Nothing was ever tagged there: `isTaggable` already refuses those elements. Same outcome, none of the work.

## 1.8.0

- **Registering is idempotent.** A plugin edits the collection objects in the config it is handed, and those objects can be *shared*: a theme exports one collection config and one `plugins` array, and a repository can build a second config from both — a localized variant for its test suite, a reference config, a script importing one config while the app holds the other. This function then ran twice over the same object and appended a second listener to the first config's collection. Two listeners are two message handlers on one window: a single click reveals twice, and the hint renders twice in the document controls. It now recognises *its own* registration by path and skips it, so a collection that already carries a custom control still gets the listener beside it.
- **`isInspectable(node)`, exported from `/path`** — the silent counterpart to `pathOf()`. `pathOf()` warns in development when handed data that never went through `inspectable()`, which is the right answer for a component that expected a wrapped node and got a raw one. It is the wrong answer for a *shared* renderer called with both: a theme's block renderer tags the page's layout, and the same function renders a block list read by a separate query, a global, and a public page that wraps nothing at all. There the warning fires on every block of every render, forever, about nothing — and the only way to avoid it was to reach into the internal path symbol.
  - A tree wrapped with `{ enabled: false }` reports `true`. The guard exists to separate "nobody wrapped this" from "wrapped and switched off", and only the first is a mistake worth reporting — the second is what a public page looks like by design.
  - Recognises a node that crossed a serialization boundary with `serializable: true`, on the same fallback `pathOf()` uses.

## 1.7.2

- **The preview now follows the caret, not just the field.** Every run of a rich-text field is tagged with a path *under* that field, so a focused editor - which only ever knew its own path - always pointed the preview at the first of them: editing paragraph twelve scrolled the preview to paragraph one. The focus message now carries where in the value the cursor sits, and the preview scrolls to the element rendering exactly that text.
  - It travels as the same *collapsed text* window the click direction already uses (stega characters removed, whitespace runs reduced to one space), built by the same code on both sides - so it survives the preview splitting a paragraph across its own inline markup, and works no matter which tagging layer covered the run. The preview prefers the outermost element containing the window, and where the caret's paragraph is wider than anything tagged in it (stega only encodes the runs it can), the widest tagged run inside the window. With no match - a stale preview, a value edited since - it falls back to the previous behavior.
  - Clicks are now a trigger of their own, not just focus. A pointer places the caret only *after* moving focus, so a hint read during `focusin` would still describe the field being left; and moving the caret *within* an already-focused editor fires no focus event at all, which is exactly the case of clicking from one paragraph to another. Pointer-driven focus is therefore reported from the click that completes the same interaction - one message per interaction either way, and keyboard focus (tabbing into a field) is unaffected.
- Single-input fields are deliberately left alone: their whole value is one tagged element in the preview, so the field's path already points at exactly the right one.
- Matching a caret against a field's tagged runs compares collapsed *text* only, so it no longer builds the per-character DOM index the caret placement needs - that index costs one object per character, and for a book-length rich text they were all thrown away again.

## 1.7.1

- **Fixed: clicking in the preview made the preview scroll away again.** Revealing a field ends by focusing it, and that focus fires `focusin` in the admin exactly like a real one - which 1.7.0's new reverse direction then sent straight back to the preview. On a long rich-text field the effect was clearly wrong: the admin scrolled to the clicked paragraph, and the preview immediately scrolled back to the field's first one, because a `focusin` only ever carries the field's own path. A reveal's own focus is no longer treated as user focus, so each direction now moves only the *other* side.

## 1.7.0

- **New: the reveal now works the other way round too.** Focusing a field in the admin form scrolls to and flashes the matching element in the Live Preview - the reverse of clicking a component to reveal its field. No new prop: `LivePreviewInspectorListener` already listens on the admin document, and `LivePreviewInspectorClient` already knows how to find a tagged element by path.
  - The admin side needs no new tagging either - every field Payload renders already carries its own path, either as its `id` (`field-<path>`, with dots doubled up as underscores - the same scheme this plugin's own `resolveFieldElement` already reads) or, for Lexical rich text, a `data-field-path` attribute. Focusing anywhere inside a field walks up to whichever of those is closest and reads the path straight off it, then converts numeric row indexes to the same stable `$rowId` form a click already resolves to, so reordering rows doesn't break the mapping mid-session.
  - A rich-text field's own path never tags a single element in the preview - only stega paths deep inside its Lexical JSON tree (one per rendered paragraph) or, for a run stega skips, an exact match from value matching. Landing on the first real paragraph is more useful than an arbitrary value-matched word, so the preview looks for a deeper path first and only falls back to an exact match, then a tagged ancestor, when nothing deeper exists.
- **New: the caret lands where you clicked, not at the top of the field.** Revealing a field ended in a plain `focus()`, which in a Lexical editor always puts the cursor at the very beginning - so on a long rich-text field the editor still had to find the clicked spot by hand. The click now carries the text position with it, and the listener places a real caret there; `text`/`textarea` inputs get their selection set the same way. When the position can't be resolved (a stale preview, a value edited since the click, a field that isn't editable text), focusing falls back to the previous behavior.
  - The two sides never share the same markup - the preview splits text across its own inline tags and template whitespace and, with stega tagging on, hides path characters inside it, while the admin renders Lexical's element tree - so a raw DOM offset means nothing across the boundary. The position travels as *collapsed text* (stega blocks removed, whitespace runs reduced to one space) plus an offset into it, built by the same code on both sides, with every collapsed character keeping the DOM position it came from. That makes it independent of which tagging layer (`pathOf`, stega, value matching) resolved the click.
  - The caret is set through the native selection rather than Lexical's API, so no editor instance is needed and nested Lexical block editors (which own their own contenteditable) are focused correctly.
  - The browser's caret-from-point answers for whatever paints on top, which under a full-card overlay link (`<a class="absolute inset-0">`) is an element with no text at all - the position is then measured from the tagged element's own character rects instead, mirroring how targeting already resolves clicks *through* such overlays. That fallback also covers clicks on a block's padding (nearest character wins) and browsers without a caret-from-point API.
- **New: the reveal scrolls the caret into view.** Scrolling positions the *field* at `scrollOffset`, which in a long rich text can leave the clicked position far below the fold. The caret is now scrolled into view afterwards - but only when it actually is off screen, so short fields don't get scrolled twice.

## 1.6.1

- README: added a link back to [raffiniert.biz](https://raffiniert.biz) and our blog post about the plugin. No code changes.

## 1.6.0

- **Reworked the reveal into two phases: reach the subtree, then scroll and settle.** Payload mounts tab panels in stages - rich-text editors load lazily, below-viewport fields render deferred - so after a tab switch the block row exists a moment before the field inside it, and 1.5.2 settled on the row: it flashed and focused the *parent* instead of the clicked field. Scrolling toward the deepest resolved element is itself what mounts the deferred fields, so after each scroll settles the reveal now waits for the exact target (or a deeper ancestor) to mount and continues to it - expanding and re-scrolling as needed. Already-exact targets skip the wait entirely, so the common case stays as fast as before.
- **Fixed: the scroll could stop short of the target when the admin form kept shifting.** Corrections were measured immediately after the scroll settled - exactly when Payload mounts its deferred fields, so the measurement was stale a frame later and the small correction budget (2) ran out chasing a moving target. Corrections now wait for the target's position to hold still across a few frames before measuring, the budget is 6, and a correction that produces no actual movement (the target physically can't reach the offset, e.g. near the document bottom) stops immediately instead of retrying against the scrollend fallback.

## 1.5.2

- **Fixed: a field behind a collapsed row inside another tab was never found** (`Could not resolve path … to a field`). The tab sweep only accepted the *exact* target element, but a collapsed row's fields stay unmounted even in the correct tab - so the sweep reached the right tab, saw nothing, and reverted. The reveal now runs as a step-by-step loop where each step (a tab switch, an accordion expansion) also counts a **deeper prefix resolving** as progress: the row wrapper appearing in a just-activated tab locks the sweep onto that tab, subsequent steps expand the collapsed rows (nested ones too), and the exact field is resolved once it mounts.
- **New: value matching explains itself in development.** When a value is skipped because several fields share it (by design - a match would be ambiguous), the preview's console now logs which fields collide and what to do about it (`pathOf()` or the stega proxy), once per value. Previously the element just silently stayed untagged - e.g. a hero H1 whose text also sits in the document's `title` and the SEO `meta.title`.
- The dev demo's contentBlock now nests a rich-text field inside the (collapsible) block row, and the Meta tab gained a `metaSections` array - with e2e coverage asserting a field behind a collapsed row in the Meta tab is revealed via switch-then-expand.

## 1.5.1

- **Fixed: clicking rich text still swept the tab bar even though the correct tab was already active.** Two remaining causes of 1.5.0's symptom, both hit on real sites:
  - After expanding a collapsed accordion, the listener waited only `accordionAnimationMs` (350ms) for the target field to appear - a Lexical editor mounting inside a just-expanded block row comfortably outlives that, so the timeout was misread as "must be another tab" and triggered a visible sweep. The post-expand wait now uses the `tabSwitchWaitMs` budget (1500ms default), which exists for exactly this kind of mount.
  - The sweep ignored that a rendered ancestor of the target (its block row, its array field) already pins the target to the active tab - every DOM ancestor of a field lives in the same tab panel. When prefix fallback resolves such an ancestor, the sweep is now scoped to tab buttons *inside* it (nested tabs only) - which in the common case means no tab is touched at all. This also covers Payload versions whose Lexical field renders no `data-field-path` attribute, where the exact-element check can never succeed and every rich-text click used to sweep the whole bar before settling on the ancestor it already had.
- The dev demo's contentBlock now nests a rich-text field inside the (collapsible) block row, with e2e coverage asserting a rich-text click in the active tab never activates any tab.

## 1.5.0

Rich-text matching fixes and a tab-switch fix, all reported from real consuming sites.

### Rich text

- **Fixed: clicking rich-text content did nothing.** Payload's Lexical field renders no `field-<path>` id at all - only a `data-field-path` attribute - so even a correctly resolved path (e.g. `body`) found no DOM element: the click warned "could not resolve" and, worse, first triggered a pointless tab sweep because the "is the field rendered?" check failed too. Field resolution now falls back to `[data-field-path="…"]` after the id lookups, so rich-text fields scroll/flash/focus like any other field.
- **Fixed: stega paths into rich-text values containing id-bearing nodes resolved to nothing.** A stega path pointing inside a Lexical tree whose nodes carry their own `id`s (blocks, uploads) produced `$rowId` segments that aren't rows of any real Array/Blocks field - `resolveRowIDs` returned `null` and the click was dropped entirely. Such paths are now truncated at the first non-row `$rowId` segment, so the owning rich-text field still resolves via the usual prefix fallback. Genuinely deleted rows of real array fields still return `null`.
- **New: value matching now covers rich text.** The admin's leaf collection previously skipped every non-string field value, so text rendered from a rich-text field could never be value-matched. Object-shaped field values now contribute the string values under their `text` keys (where Lexical and Slate keep their text runs - structural strings like `type: 'paragraph'` are never collected), each addressed by the owning field's path. This also covers what stega's two-word prose rule skips inside rich text (single bolded words, short runs) - those now match back to their editor too.
- The dev demo page renders a rich-text `body` field through the stega proxy, exercising both layers (deep Lexical stega paths + value-matched single-word runs), with e2e coverage.

### Admin

- **Fixed: the tab sweep ran (visibly switching tabs) even though the correct tab was already active**, whenever the target field sat inside a closed accordion (Collapsible field or Array/Blocks row) that was collapsed from the initial render - Payload never mounts such a row's fields, so the "is the field in the DOM?" check misread the situation as "must be another tab". The listener now expands collapsed ancestors resolved via prefix fallback *first*, waits for the row's fields to mount, and only sweeps tabs if the target is still missing - so a click on a field behind a closed accordion in the active tab never touches the tab bar at all.

## 1.4.2

- Fixed: 1.4.1's overlay-targeting fix picked the smallest tagged element at a point, but broke ties (equal-sized boxes - e.g. a wrapper that tightly hugs its only child, so parent and child share the same rect) by stack order, which doesn't reliably track specificity for *siblings* (an overlay `<a>` and the content `<p>` it covers are siblings, not ancestor/descendant). In practice this could still resolve a click to a same-sized container instead of the more specific field beneath a card-covering overlay. Ties now go to the element with the **deeper path** instead - a leaf field's path is always at least as long as its containing row's, so the more specific target wins regardless of paint/DOM order.
- Fixed: with several tabs, the tab sweep from 1.4.0 could intermittently "flip through tabs and revert" without ever landing on the field - it gave up on each candidate tab after only 250ms, too little time for a heavier tab (a rich-text editor, deeply nested blocks) to finish rendering its fields, so it moved on and eventually reverted having found nothing. The per-tab wait is now 1500ms by default, and configurable via the new `tabSwitchWaitMs` plugin option (also on `LivePreviewInspectorListener`) for tabs that need even more headroom.

## 1.4.1

- Fixed: single-word image alt texts ("Acme") were never stega-encoded because of 1.3.1's two-word prose rule, so logo/image elements whose only taggable string is their `alt` stayed unclickable - while multi-word alts ("Acme Industries") worked. Attribute-only display text is now **force-encoded** regardless of word count: the built-in keys are `alt`, `ariaLabel`, and `placeholder` - values that only ever land in HTML attributes, which the value-matching layer (text nodes only) can't reach, and which consuming code practically never compares (shape-based skips - URLs, dates, etc. - still apply).
- New: `stega.encodeKeys` - declare your own always-encode display-text fields (e.g. a button's `label`), symmetric to `skipKeys` (which wins on conflict).
- Fixed: on cards with a full-card overlay link, hover/click always resolved to the link label ("read more") or the card container instead of the heading/text under the pointer. Cause: the overlay `<a>` itself gets stega-tagged through its `aria-label`, spans the whole card, and 1.4.0's point resolution picked the *topmost* tagged element - the overlay won everywhere. Point resolution now picks the **smallest** tagged element at the point (the visually most specific target); ties - the card-sized overlay vs. the equally-sized card container - go to the element lower in the stack, so padding clicks land on the container, not the cover. A tagged overlay still wins where nothing more specific is beneath it.

## 1.4.0

Three targeting fixes, all reported from real consuming sites:

- **Admin: tab switching.** Payload unmounts inactive tab panels, so clicking an element whose field lives in another tab used to scroll to the nearest rendered ancestor (the "scrolls to the parent instead of the field" symptom). The listener now checks whether the target's actual form field is in the DOM and, if not, sweeps through the form's tab buttons until it appears (nested tabs included), then scrolls/flashes as usual. When no tab contains it, the originally active tabs are restored and the old prefix fallback applies.
- **Admin: precise field anchoring via form state.** Before resolving, the clicked path is checked against the live form state to find its owning field (a stega path pointing inside a rich-text value collapses to the rich-text field itself). This prevents needless tab sweeps and makes the "is the real field rendered?" check exact.
- **Client: targeting through overlay links.** The full-card-link pattern (`<a class="absolute inset-0">` covering a card) swallowed every pointer event, so the tagged heading/text beneath it was neither hoverable nor clickable. Hover and click now resolve the topmost *tagged* element at the pointer position via `elementsFromPoint`, looking through untagged overlays; hover tracking moved from `mouseover`/`mouseout` to a frame-throttled `mousemove` so the highlight follows the pointer beneath an overlay (where the event target never changes).

## 1.3.1

Fixes a production-breaking flaw in stega mode: programmatic string values — Payload select/radio values, CSS-class-map keys, enum discriminants (e.g. `iconColorState: 'default'`) — were stega-encoded, so object-key lookups and strict comparisons in consuming code silently failed (`iconColorStates[value]` → `undefined` → TypeError). The hardcoded 4-key skip-list and shape heuristics couldn't catch plain words like `'default'`.

- **Changed default:** stega now only encodes prose-shaped strings — **two or more whitespace-separated words**. Single-token values are never encoded; they are exactly what consuming code compares against, and select/enum values practically never contain whitespace, so they're safe by construction instead of by audit. The trade-off: single-word *display* text (a `'Kontakt'` heading) is no longer stega-tagged — the value-matching layer or `pathOf()` covers those, and a missing tag is harmless while a corrupted enum is not.
- **New:** `stega` accepts an options object: `{ skipKeys: [...] }` excludes additional field names (e.g. a field storing a space-separated CSS class list), and `{ filter: ({ defaultEncode, key, path, value }) => boolean }` gets the final say per string — force-encode a known-rendered single-word field, or exclude more. `StegaOptions` is exported.
- README's stega section now documents the select/enum hazard explicitly, including how to opt fields in/out.

## 1.3.0

Two automatic tagging layers on top of explicit `pathOf()` tagging, a fix for the server/client component boundary caveat, and a bundle-size fix that splits the package into purpose-specific entry points.

### ⚠️ Action required when upgrading

- The admin listener moved from the `/client` barrel to its own `/listener` subpath, and the plugin now registers it under that path. **Regenerate your import map** after upgrading (`payload generate:importmap`; happens automatically on `next dev` in most setups), or the admin panel won't find the listener component.
- Change your `inspectable`/`pathOf`/`stegaClean` imports from `/client` to the new **`/path`** subpath everywhere except the file that mounts `LivePreviewInspectorClient`. `/client` still re-exports them, but importing them from `/client` inside any client component drags the entire inspector component into a shared chunk that **every page loads for every visitor** (measured: ~250 KB+ of plugin-attributable JS on unrelated public pages — bundlers treat `'use client'` barrels as indivisible units). `/path` contains no components and cannot leak anything.
- If you imported `LivePreviewInspectorListener` from `/client` directly (you shouldn't need to), import it from `/listener` now — it is no longer exported from `/client`, so its `@payloadcms/ui` dependency can never reach a frontend bundle again.

### Bundle hygiene

- New `/path` entry point: `inspectable`, `pathOf`, `stegaClean`, `InspectableOptions`, `LIVE_PREVIEW_PATH_ATTRIBUTE`, `LIVE_PREVIEW_AUTO_ATTRIBUTE`, `LIVE_PREVIEW_HOVER_CLASS_NAME`, `SERIALIZED_PATH_KEY` — pure data helpers with zero component code in the module graph.
- New `/listener` entry point: the admin-side component, isolated together with its `@payloadcms/ui` dependency.
- `/client` now contains only `LivePreviewInspectorClient` plus convenience re-exports of the pure helpers.

### Automatic tagging

Explicit tags always win; each layer only fills in what the previous one didn't cover. **Nothing new reaches public pages**: all data-side output (stega characters, serialized markers, path attributes) sits behind `inspectable()`'s existing `enabled` switch, and all client-side scanning only runs inside the Live Preview iframe.

- **Stega mode** (`inspectable(data, { stega: true })`): every string field's path is encoded into its value as invisible zero-width characters; `LivePreviewInspectorClient` decodes them from the rendered DOM (text nodes plus `alt`/`title`/`aria-label`/`placeholder`) and tags the containing elements — no `pathOf()` needed for text content, and the path survives any component or serialization boundary. Values that are compared or parsed programmatically are skipped by key (`id`, `blockType`, `blockName`, `slug`) and by shape (URLs, emails, ISO dates, numeric strings, hex colors, uuids); strings read out of arrays (`hasMany`) stay raw. New `stegaClean()` export strips the encoding wherever the raw value is needed (string or deep tree; emoji joiners are preserved).
- **Value matching** (zero-config, on by default): the client asks the admin listener for the document's current string field values (addressed by stable row ids) and tags any element whose whole text equals exactly one field's value — no frontend data changes needed at all. Conservative: ambiguous values (shared by several fields), values under 3 characters, and partial matches are never tagged. Disable with `valueMatching={false}`.
- **Block-container inference**: auto-tagged leaves sharing an Array/Blocks row path prefix vote for their common DOM ancestor as the row's container, so clicking a block's padding jumps to the whole row — skipped when the row is already tagged manually, when markup interleaves rows, or when the only candidate is `<body>`.
- **`serializable: true`** on `inspectable()`: embeds each object node's path as an enumerable `__payloadLivePreviewPath` property that survives JSON/RSC serialization, so `pathOf()` keeps working on nodes passed from Server to Client Components (the previously documented caveat).
- Auto-tagged elements carry `data-payload-live-preview-auto="stega" | "match" | "container"` for debuggability; auto-tagging never overwrites an existing path attribute.
- New exports (from `/path`, re-exported from `/client`): `stegaClean`, `LIVE_PREVIEW_AUTO_ATTRIBUTE`, `SERIALIZED_PATH_KEY`.

## 1.2.1

- Simplified `scrollToElement`'s correction logic from 1.2.0: instead of re-measuring every animation frame and tracking stall/retarget counters, it now waits for the `scrollend` event (as before 1.2.0) and, if the field is still short of `offset`, re-measures and issues up to 2 further corrections. Same fix for the "requires 2-3 clicks" issue, much less code to reason about.
- Fixed: those corrections now use the same `behavior` as the initial scroll (smooth, unless reduced motion is preferred) instead of always snapping instantly, so a correction never looks like an abrupt jump after a smooth animation.

## 1.2.0

- Fixed: on long pages, scrolling to a field could land short of it, requiring 2-3 clicks to converge. The target position was measured once up front, so content loading in above the field (rich-text editors hydrating, image previews) while the smooth scroll was in flight moved the field out from under the animation. `scrollToElement` now re-measures every animation frame and, whenever the scroll comes to rest short of the target, seamlessly re-aims at the field's current position until it converges and holds still. A user scroll (wheel/touch) or a newer click cancels the pending scroll, and flash/focus only fire when the field was actually reached.
- Changed: after expanding a collapsed accordion, the listener no longer waits a fixed `accordionAnimationMs` before scrolling - it now waits until the field actually has a layout box (collapsed content is `display: none` until React re-renders), which is both faster (typically 1-2 frames instead of 350ms) and correct regardless of the animation's real duration. `accordionAnimationMs` is now the maximum wait for that.
- Fixed: the reveal no longer depends on the `scrollend` event, which older Safari versions don't fire - there, every scroll used to sit out a 1s fallback timeout before flashing.
- Scrolls now respect `prefers-reduced-motion: reduce` by jumping instantly instead of animating.

## 1.1.0

- `disableLinks` (default `true`) on `LivePreviewInspectorClient`: blocks link navigation inside the iframe, including client-side router links (Next.js' `<Link>`, etc.), via a capture-phase click interceptor. If your preview page has links you rely on working as normal navigation, pass `disableLinks={false}`.
- Admin-side listener: flash/focus now wait for the scroll to actually finish (via the `scrollend` event, with a timeout fallback) instead of firing while the page is still moving. Fields already visible in the viewport still flash immediately, even if not pixel-perfect at `scrollOffset`.

## 1.0.0

Initial release.

- `payloadLivePreviewInspector()` plugin: registers the click-to-scroll listener on configured collections and globals.
- `LivePreviewInspectorClient` for the frontend: hover highlight + click-to-message inside the Live Preview iframe, with optional `hoverColor` and `targetOrigin` props.
- `inspectable()` / `pathOf()` helpers: path-tracking proxy with reorder-safe row-id addressing for Array/Blocks fields, with an `enabled` option to switch off attribute emission on public pages.
- Admin-side listener: resolves row ids against live form state, expands collapsed accordions, scrolls to, flashes, and focuses the matching field.
