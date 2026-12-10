# UI

Mobile-first (iPhone Safari / home-screen web app), also used on a Mac browser.

## Routes

- `/` → redirect to today's entry page (`Asia/Tokyo`).
- `/$date` (`YYYY-MM-DD`) → the entry page for that date. Malformed or future
  dates redirect to today.

## Entry page

- At the top of the body, the date as a display-only `###### YYYY-MM-DD Day`
  heading (not part of the stored body), with the calendar icon button at the
  right of the same row. There is no saving indicator.
- Below it, a full-height CodeMirror 6 editor (`src/features/editor/components/MarkdownEditor.tsx`)
  showing the raw body with Markdown syntax highlighting only: headings and
  strong are bold, emphasis italic; syntax marks, URLs and quotes muted. No
  rendering, no preview, no lint or completion. It keeps the keyboard's
  autocorrect, autocapitalize and spellcheck on. There is no save button.
- Opening a date with no entry shows an empty editor; the first save creates
  it.
- Saving is automatic (`src/features/editor/autosave.ts`): about 1 s after the last
  keystroke the body goes to the `saveEntryBody` server function. One save runs
  at a time; edits made meanwhile are saved by a follow-up save. A failed save
  shows an error alert and stops; the next edit retries.
- The editor saves at once when the page becomes hidden (`visibilitychange`)
  and when it unmounts (picking another date).
- The route has `gcTime: 0`: the editor opens from the loader data and a
  cached copy of a date would be stale after its own saves.

## Draft

- While typing, the current text is kept in `localStorage` per date (a
  draft). A successful save clears it, unless more was typed meanwhile.
- On opening a date, if the draft is newer than the server's `updated_at`,
  ask whether to restore it (ui-sdk `AlertDialog`: 復元 / 破棄). Only those
  two answers close it (`dismissible={false}`); only 破棄 clears the draft.
  Restoring goes through autosave, so it is saved like any edit.
- Drafts are per device; they are never synced.

## Calendar popup

- ui-sdk `Popover` (`presentation="auto"`: a bottom sheet on small touch
  screens) opened by the calendar icon at the top right, holding a ui-sdk `Calendar`
  (`en-US`, short weekday and month names, weeks start on Sunday).
- Days with an entry show a dot, fetched with the `fetchEntryDates` server
  function for the visible month while the popup is open.
- Future days and months after today's are disabled.
- Tapping a day navigates to `/$date`.

## Home-screen install

- `public/app/manifest.webmanifest`, icons and `apple-touch-icon.png`, linked
  from the root route's `head` (`src/routes/__root.tsx`), so the app opens full-screen from the
  iPhone home screen. No service worker, no offline support.
