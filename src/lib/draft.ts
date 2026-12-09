import { type } from "arktype";

/** Unsaved text for one entry date, kept in this device's localStorage. */
export interface Draft {
  body: string;
  /** ISO timestamp of the last keystroke. */
  savedAt: string;
}

/** What the server has for the entry date, or `null` when there is no entry. */
export interface SavedEntry {
  body: string;
  updatedAt: string;
}

const draftKey = (date: string) => `uuu:draft:${date}`;

const storedDraft = type("string.json.parse").to({
  body: "string",
  // Compared with updatedAt as text, which only orders ISO timestamps correctly.
  savedAt: "string.date.iso",
});

export function parseDraft(raw: string | null): Draft | null {
  if (raw === null) {
    return null;
  }
  try {
    return storedDraft.assert(raw);
  } catch {
    // Corrupt drafts (bad JSON or the wrong shape) are dropped.
    return null;
  }
}

/** Offer a restore only when the draft is newer than the last save and actually differs from it. */
export function shouldOfferRestore(draft: Draft | null, saved: SavedEntry | null): draft is Draft {
  if (draft === null) {
    return false;
  }
  if (draft.body === (saved?.body ?? "")) {
    return false;
  }
  return saved === null || draft.savedAt > saved.updatedAt;
}

export function readDraft(date: string): Draft | null {
  return parseDraft(localStorage.getItem(draftKey(date)));
}

export function writeDraft(date: string, body: string, now: Date = new Date()): void {
  const draft: Draft = { body, savedAt: now.toISOString() };
  localStorage.setItem(draftKey(date), JSON.stringify(draft));
}

export function clearDraft(date: string): void {
  localStorage.removeItem(draftKey(date));
}
