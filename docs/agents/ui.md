# UI

Mobile-first (iPhone Safari / home-screen web app), also used on a Mac browser.

## Routes

- `/` → redirect to today's entry page (`Asia/Tokyo`).
- `/$date` (`YYYY-MM-DD`) → the entry page for that date. Malformed or future
  dates redirect to today.

## Entry page

- A fixed top bar: the entry date, a calendar button, a save button. It stays
  visible when the iPhone keyboard is open.
- Below it, a full-height plain textarea (ui-sdk `Textarea`) showing the raw
  body. No Markdown rendering, no preview. ⌘/Ctrl+Enter saves.
- Opening a date with no entry shows an empty textarea; saving creates it.
- Save is explicit (button → `saveEntryBody` server function). No autosave.
- The save button stays natively `disabled` until hydration: before it, a
  click would submit the form natively as a GET, putting the body in the URL.
  After hydration, a disabled save button uses `aria-disabled` instead
  (`focusableWhenDisabled`), so focus stays on it while saving.

## Draft

- While typing, the current text is kept in `localStorage` per date (a
  draft). A successful save clears it.
- On opening a date, if the draft is newer than the server's `updated_at`,
  ask whether to restore it (ui-sdk `AlertDialog`: 復元 / 破棄). Only those
  two answers close it (`dismissible={false}`); only 破棄 clears the draft.
- Drafts are per device; they are never synced.

## Calendar popup

- ui-sdk `Popover` (`presentation="auto"`: a bottom sheet on small touch
  screens) opened by the top-bar button, holding a ui-sdk `Calendar`
  (`ja-JP`, weeks start on Sunday).
- Days with an entry show a dot, fetched with the `fetchEntryDates` server
  function for the visible month while the popup is open.
- Future days and months after today's are disabled.
- Tapping a day navigates to `/$date`.

## Home-screen install

- `public/app/manifest.webmanifest`, icons and `apple-touch-icon.png`, linked
  from the root route's `head` (`src/routes/__root.tsx`), so the app opens full-screen from the
  iPhone home screen. No service worker, no offline support.
