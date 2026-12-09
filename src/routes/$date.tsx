import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  createAlertDialogController,
} from "@ui-sdk/solid/alert-dialog";
import { Button } from "@ui-sdk/solid/button";
import { Textarea } from "@ui-sdk/solid/textarea";
import { createFileRoute, useRouter } from "@tanstack/solid-router";
import { Show, createEffect, createSignal, onSettled, untrack } from "solid-js";
import { CalendarPopup } from "../components/CalendarPopup";
import { formatEntryDate } from "../lib/date";
import { clearDraft, readDraft, shouldOfferRestore, writeDraft } from "../lib/draft";
import type { SavedEntry } from "../lib/draft";
import { attrs, create } from "@stylexjs/stylex";
import { buttons } from "../styles/buttons.stylex";
import { loadEntryPage, saveEntryBody } from "../server/entries";
import { colors, radii, shadows } from "../styles/tokens.stylex";

export const Route = createFileRoute("/$date")({
  loader: ({ params }) => loadEntryPage({ data: params.date }),
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `${formatEntryDate(loaderData.date)} | uuu` : "uuu" }],
  }),
  component: EntryPage,
});

function EntryPage() {
  const page = Route.useLoaderData();
  // Recreate per date so the text, status and draft belong to exactly one entry date.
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

type Status = "idle" | "saving" | "saved";

function Editor(props: EditorProps) {
  const router = useRouter();
  // Before hydration a click would submit the form natively, as a GET with the body in the URL.
  const [hydrated, setHydrated] = createSignal(false);
  const [body, setBody] = createSignal(untrack(() => props.opened?.body ?? ""));
  const [status, setStatus] = createSignal<Status>("idle");
  const [saveError, setSaveError] = createSignal<string | null>(null);
  const restoreDialog = createAlertDialogController();

  onSettled(() => {
    setHydrated(true);
    const { date, opened } = props;
    const draft = readDraft(date);
    if (!shouldOfferRestore(draft, opened)) {
      clearDraft(date);
      return;
    }
    const asking = new AbortController();
    void restoreDialog.open({ signal: asking.signal }).then((result) => {
      if (result.returnValue === "restore") {
        setBody(draft.body);
      } else if (result.returnValue === "discard") {
        clearDraft(date);
      }
    });
    return () => asking.abort();
  });

  createEffect(
    () => status(),
    (current) => {
      if (current !== "saved") {
        return;
      }
      const timer = setTimeout(() => setStatus("idle"), 2000);
      return () => clearTimeout(timer);
    },
  );

  const save = async () => {
    if (status() === "saving") {
      return;
    }
    const { date } = props;
    setStatus("saving");
    setSaveError(null);
    try {
      await saveEntryBody({ data: { date, body: body() } });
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
    <form
      {...attrs(styles.entry)}
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <header {...attrs(styles.topbar)}>
        <h1 {...attrs(styles.date)}>{formatEntryDate(props.date)}</h1>
        <CalendarPopup date={props.date} today={props.today} />
        <Button
          type="submit"
          {...attrs(buttons.base, buttons.save)}
          disabled={!hydrated() || status() === "saving"}
          // aria-disabled only once hydrated: the server render needs the native attribute.
          focusableWhenDisabled={hydrated()}
        >
          {status() === "saving" ? "保存中…" : status() === "saved" ? "保存しました" : "保存"}
        </Button>
      </header>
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
        submitShortcut="mod+enter"
        value={body()}
        onValueChange={(value) => {
          setBody(value);
          writeDraft(props.date, value);
        }}
      />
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
    </form>
  );
}

const styles = create({
  entry: {
    display: "flex",
    flexDirection: "column",
    height: "100dvh",
  },
  topbar: {
    position: "sticky",
    top: 0,
    zIndex: 1,
    display: "flex",
    alignItems: "center",
    gap: 8,
    paddingTop: "calc(env(safe-area-inset-top) + 8px)",
    paddingRight: "calc(env(safe-area-inset-right) + 12px)",
    paddingBottom: 8,
    paddingLeft: "calc(env(safe-area-inset-left) + 16px)",
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: colors.line,
  },
  date: {
    flex: 1,
    margin: 0,
    fontSize: 17,
    fontWeight: 600,
  },
  error: {
    margin: 0,
    paddingBlock: 8,
    paddingInline: 16,
    color: colors.accent,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: colors.line,
  },
  body: {
    flex: 1,
    width: "100%",
    margin: 0,
    paddingTop: 16,
    paddingRight: "calc(env(safe-area-inset-right) + 16px)",
    paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)",
    paddingLeft: "calc(env(safe-area-inset-left) + 16px)",
    font: "inherit",
    fontSize: "max(16px, 1rem)",
    color: "inherit",
    backgroundColor: "transparent",
    borderStyle: "none",
    outline: "none",
    resize: "none",
    "::placeholder": {
      color: colors.muted,
    },
  },
  backdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgb(0 0 0 / 30%)",
  },
  dialog: {
    position: "fixed",
    top: "30%",
    left: "50%",
    translate: "-50% -50%",
    width: "min(360px, calc(100vw - 32px))",
    padding: 20,
    color: colors.fg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.line,
    borderRadius: radii.card,
    boxShadow: shadows.popup,
  },
  dialogTitle: {
    marginTop: 0,
    marginBottom: 4,
    fontSize: 17,
  },
  dialogDescription: {
    marginTop: 0,
    marginBottom: 16,
    color: colors.muted,
  },
  dialogActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 8,
  },
});
