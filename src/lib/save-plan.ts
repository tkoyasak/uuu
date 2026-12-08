export type SavePlan = { kind: "delete" } | { kind: "upsert"; body: string };

/** Saving a blank body deletes the entry; anything else is stored verbatim. */
export function planSave(body: string): SavePlan {
  return body.trim() === "" ? { kind: "delete" } : { kind: "upsert", body };
}
