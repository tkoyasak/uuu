import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Button } from "@base-ui/react/button";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import { CalendarPopup } from "../components/CalendarPopup";
import { formatEntryDate } from "../lib/date";
import { clearDraft, readDraft, shouldOfferRestore, writeDraft } from "../lib/draft";
import type { Draft, SavedEntry } from "../lib/draft";
import { loadEntryPage, saveEntryBody } from "../server/entries";

export const Route = createFileRoute("/$date")({
  loader: ({ params }) => loadEntryPage({ data: params.date }),
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `${formatEntryDate(loaderData.date)} | uuu` : "uuu" }],
  }),
  component: EntryPage,
});

const subscribeNever = () => () => {};

/** False in the server render and during hydration, true once React runs on the client. */
function useHydrated() {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

function EntryPage() {
  const page = Route.useLoaderData();
  // Remount per date so the text, status and draft belong to exactly one entry date.
  return <Editor key={page.date} {...page} />;
}

interface EditorProps {
  date: string;
  today: string;
  entry: SavedEntry | null;
}

type Status = "idle" | "saving" | "saved";

function Editor({ date, today, entry }: EditorProps) {
  const router = useRouter();
  // Before hydration a click would submit the form natively, as a GET with the body in the URL.
  const hydrated = useHydrated();
  const [body, setBody] = useState(entry?.body ?? "");
  const [status, setStatus] = useState<Status>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [restorable, setRestorable] = useState<Draft | null>(null);
  // The entry as opened: later loader refreshes (after a save) must not re-offer the draft.
  const openedEntry = useRef(entry);

  useEffect(() => {
    const draft = readDraft(date);
    if (shouldOfferRestore(draft, openedEntry.current)) {
      setRestorable(draft);
    } else {
      clearDraft(date);
    }
  }, [date]);

  useEffect(() => {
    if (status !== "saved") {
      return;
    }
    const timer = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setStatus("saving");
    setSaveError(null);
    try {
      await saveEntryBody({ data: { date, body } });
      clearDraft(date);
      setStatus("saved");
      // Reload the entry so its updatedAt matches what was just saved.
      await router.invalidate();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error));
      setStatus("idle");
    }
  };

  return (
    <form className="entry" onSubmit={(event) => void save(event)}>
      <header className="topbar">
        <h1 className="topbar-date">{formatEntryDate(date)}</h1>
        <CalendarPopup date={date} today={today} />
        <Button type="submit" className="save-button" disabled={!hydrated || status === "saving"}>
          {status === "saving" ? "保存中…" : status === "saved" ? "保存しました" : "保存"}
        </Button>
      </header>
      {saveError !== null && (
        <p className="error" role="alert">
          保存できませんでした: {saveError}
        </p>
      )}
      <textarea
        className="body"
        name="body"
        aria-label="本文"
        placeholder="今日のこと"
        value={body}
        onChange={(event) => {
          setBody(event.currentTarget.value);
          writeDraft(date, event.currentTarget.value);
        }}
      />
      <AlertDialog.Root
        open={restorable !== null}
        onOpenChange={(open) => {
          if (!open) {
            setRestorable(null);
          }
        }}
      >
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="dialog-backdrop" />
          <AlertDialog.Popup className="dialog">
            <AlertDialog.Title className="dialog-title">書きかけがあります</AlertDialog.Title>
            <AlertDialog.Description className="dialog-description">
              保存していない書きかけを復元しますか？
            </AlertDialog.Description>
            <div className="dialog-actions">
              <AlertDialog.Close
                className="text-button"
                onClick={() => {
                  clearDraft(date);
                }}
              >
                破棄
              </AlertDialog.Close>
              <AlertDialog.Close
                className="save-button"
                onClick={() => {
                  if (restorable !== null) {
                    setBody(restorable.body);
                  }
                }}
              >
                復元
              </AlertDialog.Close>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </form>
  );
}
