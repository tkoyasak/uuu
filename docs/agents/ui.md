# UI

Mobile-first (iPhone Safari / home-screen web app), also used on a Mac browser.

## Routes

- `/` → redirect to today's entry page (`Asia/Tokyo`).
- `/[date]` (`YYYY-MM-DD`) → the entry page for that date. Malformed or future
  dates redirect to today.

## Entry page

- A fixed top bar: the entry date, a calendar button, a save button. It stays
  visible when the iPhone keyboard is open.
- Below it, a full-height plain `<textarea>` showing the raw body. No
  Markdown rendering, no preview.
- Opening a date with no entry shows an empty textarea; saving creates it.
- Save is explicit (button → page `action`). No autosave.

## Draft

- While typing, the current text is kept in `localStorage` per date (a
  draft). A successful save clears it.
- On opening a date, if the draft is newer than the server's `updated_at`,
  ask whether to restore it.
- Drafts are per device; they are never synced.

## Calendar popup

- Ark UI Solid DatePicker in its popover, opened by the top-bar button.
- Days with an entry show a dot (custom day-cell rendering), loaded per
  displayed month.
- Future days are disabled (`max` = today).
- Tapping a day navigates to `/[date]`.

## Home-screen install

- A web app manifest and icons so the app opens full-screen from the iPhone
  home screen. No service worker, no offline support.
