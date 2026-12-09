import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  createAlertDialogController,
} from "@ui-sdk/solid/alert-dialog";
import { Textarea } from "@ui-sdk/solid/textarea";
import { createFileRoute } from "@tanstack/solid-router";
import { Show, createSignal, onSettled, untrack } from "solid-js";
import { CalendarPopup } from "../components/CalendarPopup";
import { formatEntryDate } from "../lib/date";
import { createAutosave } from "../lib/autosave";
import { clearDraft, readDraft, shouldOfferRestore, writeDraft } from "../lib/draft";
import type { SavedEntry } from "../lib/draft";
import { attrs, create } from "@stylexjs/stylex";
import { buttons } from "../styles/buttons";
import { loadEntryPage, saveEntryBody } from "../server/entries";
import { colors, radii, shadows } from "../styles/tokens.stylex";

export const Route = createFileRoute("/$date")({
  loader: ({ params }) => loadEntryPage({ data: params.date }),
  // Never reuse a visited date's data: the editor opens from it, and the entry changes without the router knowing.
  gcTime: 0,
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `${formatEntryDate(loaderData.date)} | uuu` : "uuu" }],
  }),
  component: EntryPage,
});

function EntryPage() {
  const page = Route.useLoaderData();
  // Recreate per date so the text, error and draft belong to exactly one entry date.
  return (
    <Show when={page().date} keyed>
      {(date) => {
        // The entry as opened: later loader refreshes (after a save) must not re-offer the draft.
        const opened = untrack(() => page().entry);
        return <Editor date={date} today={page().today} opened={opened} />;
      }}
    </Show>
  );
}

interface EditorProps {
  date: string;
  today: string;
  opened: SavedEntry | null;
}

function Editor(props: EditorProps) {
  const [body, setBody] = createSignal(untrack(() => props.opened?.body ?? ""));
  const [saveError, setSaveError] = createSignal<string | null>(null);
  const restoreDialog = createAlertDialogController();

  const { date, opened } = untrack(() => props);
  const autosave = createAutosave({
    initial: opened?.body ?? "",
    save: (text) => saveEntryBody({ data: { date, body: text } }),
    onStatus: (next, error) => {
      setSaveError(
        next === "error" ? (error instanceof Error ? error.message : String(error)) : null,
      );
    },
    // Keep the draft if more was typed while this save was in flight.
    onSaved: (saved) => {
      if (body() === saved) {
        clearDraft(date);
      }
    },
  });

  const edit = (text: string) => {
    setBody(text);
    writeDraft(date, text);
    autosave.change(text);
  };

  onSettled(() => {
    const draft = readDraft(date);
    if (!shouldOfferRestore(draft, opened)) {
      clearDraft(date);
      return;
    }
    const asking = new AbortController();
    void restoreDialog.open({ signal: asking.signal }).then((result) => {
      if (result.returnValue === "restore") {
        edit(draft.body);
      } else if (result.returnValue === "discard") {
        clearDraft(date);
      }
    });
    return () => asking.abort();
  });

  // Leaving the date (the keyed editor unmounts) or hiding the page (iPhone backgrounding) saves at once.
  const flushWhenHidden = () => {
    if (document.visibilityState === "hidden") {
      void autosave.flush();
    }
  };
  onSettled(() => {
    document.addEventListener("visibilitychange", flushWhenHidden);
    return () => {
      document.removeEventListener("visibilitychange", flushWhenHidden);
      void autosave.flush();
    };
  });

  return (
    <div {...attrs(styles.entry)}>
      <h1 {...attrs(styles.heading)}>
        <span {...attrs(styles.muted)} aria-hidden="true">
          ######{" "}
        </span>
        {formatEntryDate(props.date)}
      </h1>
      <Show when={saveError() !== null}>
        <p {...attrs(styles.error)} role="alert">
          保存できませんでした: {saveError()}
        </p>
      </Show>
      <Textarea
        {...attrs(styles.body)}
        name="body"
        aria-label="本文"
        placeholder="今日のこと"
        value={body()}
        onValueChange={edit}
      />
      <footer {...attrs(styles.bottombar)}>
        <CalendarPopup date={props.date} today={props.today} />
      </footer>
      {/* Only the two answers close it, so the draft is cleared only on an explicit discard. */}
      <AlertDialog controller={restoreDialog} dismissible={false}>
        <AlertDialogBackdrop {...attrs(styles.backdrop)} />
        <AlertDialogContent {...attrs(styles.dialog)}>
          <AlertDialogTitle {...attrs(styles.dialogTitle)}>書きかけがあります</AlertDialogTitle>
          <AlertDialogDescription {...attrs(styles.dialogDescription)}>
            保存していない書きかけを復元しますか？
          </AlertDialogDescription>
          <div {...attrs(styles.dialogActions)}>
            <AlertDialogClose {...attrs(buttons.text)} value="discard">
              破棄
            </AlertDialogClose>
            <AlertDialogClose {...attrs(buttons.base, buttons.save)} value="restore">
              復元
            </AlertDialogClose>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

const styles = create({
  entry: {
    display: "flex",
    flexDirection: "column",
    height: "100dvh",
  },
  heading: {
    margin: 0,
    fontFamily: "inherit",
    fontSize: "max(16px, 1rem)",
    fontWeight: "inherit",
    paddingBottom: 0,
    paddingLeft: "calc(env(safe-area-inset-left) + 16px)",
    paddingRight: "calc(env(safe-area-inset-right) + 16px)",
    paddingTop: "calc(env(safe-area-inset-top) + 16px)",
  },
  muted: {
    color: colors.muted,
  },
  bottombar: {
    backgroundColor: colors.bg,
    borderTopColor: colors.line,
    borderTopStyle: "solid",
    borderTopWidth: 1,
    paddingBottom: "calc(env(safe-area-inset-bottom) + 8px)",
    paddingLeft: "calc(env(safe-area-inset-left) + 12px)",
    paddingRight: "calc(env(safe-area-inset-right) + 12px)",
    paddingTop: 8,
  },
  error: {
    margin: 0,
    paddingBlock: 8,
    paddingInline: 16,
    color: colors.accent,
    borderBottomColor: colors.line,
    borderBottomStyle: "solid",
    borderBottomWidth: 1,
  },
  body: {
    font: "inherit",
    margin: 0,
    borderStyle: "none",
    flex: "1",
    outline: "none",
    backgroundColor: "transparent",
    color: "inherit",
    fontSize: "max(16px, 1rem)",
    resize: "none",
    paddingBottom: 16,
    paddingLeft: "calc(env(safe-area-inset-left) + 16px)",
    paddingRight: "calc(env(safe-area-inset-right) + 16px)",
    paddingTop: 8,
    width: "100%",
    "::placeholder": {
      color: colors.muted,
    },
  },
  backdrop: {
    inset: 0,
    backgroundColor: "rgb(0 0 0 / 30%)",
    position: "fixed",
  },
  dialog: {
    padding: 20,
    borderColor: colors.line,
    borderRadius: radii.card,
    borderStyle: "solid",
    borderWidth: 1,
    backgroundColor: colors.surface,
    boxShadow: shadows.popup,
    color: colors.fg,
    position: "fixed",
    translate: "-50% -50%",
    left: "50%",
    top: "30%",
    width: "min(360px, calc(100vw - 32px))",
  },
  dialogTitle: {
    fontSize: 17,
    marginBottom: 4,
    marginTop: 0,
  },
  dialogDescription: {
    color: colors.muted,
    marginBottom: 16,
    marginTop: 0,
  },
  dialogActions: {
    gap: 8,
    display: "flex",
    justifyContent: "flex-end",
  },
});
