import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  createAlertDialogController,
} from "@ui-sdk/react/alert-dialog";
import { Button } from "@ui-sdk/react/button";
import { Textarea } from "@ui-sdk/react/textarea";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import { CalendarPopup } from "../components/CalendarPopup";
import { formatEntryDate } from "../lib/date";
import { clearDraft, readDraft, shouldOfferRestore, writeDraft } from "../lib/draft";
import type { SavedEntry } from "../lib/draft";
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
  const [restoreDialog] = useState(() => createAlertDialogController());
  // The entry as opened: later loader refreshes (after a save) must not re-offer the draft.
  const openedEntry = useRef(entry);

  useEffect(() => {
    const draft = readDraft(date);
    if (!shouldOfferRestore(draft, openedEntry.current)) {
      clearDraft(date);
      return;
    }
    // Aborted on cleanup, so StrictMode's second mount doesn't queue the question twice.
    const asking = new AbortController();
    void restoreDialog.open({ signal: asking.signal }).then((result) => {
      if (result.returnValue === "restore") {
        setBody(draft.body);
      } else if (result.returnValue === "discard") {
        clearDraft(date);
      }
    });
    return () => asking.abort();
  }, [date, restoreDialog]);

  useEffect(() => {
    if (status !== "saved") {
      return;
    }
    const timer = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "saving") {
      return;
    }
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
        <Button
          type="submit"
          className="save-button"
          disabled={!hydrated || status === "saving"}
          // aria-disabled only once hydrated: the server render needs the native attribute.
          focusableWhenDisabled={hydrated}
        >
          {status === "saving" ? "保存中…" : status === "saved" ? "保存しました" : "保存"}
        </Button>
      </header>
      {saveError !== null && (
        <p className="error" role="alert">
          保存できませんでした: {saveError}
        </p>
      )}
      <Textarea
        className="body"
        name="body"
        aria-label="本文"
        placeholder="今日のこと"
        submitShortcut="mod+enter"
        value={body}
        onValueChange={(value) => {
          setBody(value);
          writeDraft(date, value);
        }}
      />
      {/* Only the two answers close it, so the draft is cleared only on an explicit discard. */}
      <AlertDialog controller={restoreDialog} dismissible={false}>
        <AlertDialogBackdrop className="dialog-backdrop" />
        <AlertDialogContent className="dialog">
          <AlertDialogTitle className="dialog-title">書きかけがあります</AlertDialogTitle>
          <AlertDialogDescription className="dialog-description">
            保存していない書きかけを復元しますか？
          </AlertDialogDescription>
          <div className="dialog-actions">
            <AlertDialogClose className="text-button" value="discard">
              破棄
            </AlertDialogClose>
            <AlertDialogClose className="save-button" value="restore">
              復元
            </AlertDialogClose>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
}
