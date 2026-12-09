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
import { loadEntryPage, saveEntryBody } from "../server/entries";

const saveButton =
  "inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-control border border-transparent bg-fg px-4 font-semibold text-bg [-webkit-tap-highlight-color:transparent] disabled:cursor-progress disabled:opacity-60 aria-disabled:cursor-progress aria-disabled:opacity-60";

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
      class="flex h-dvh flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <header class="sticky top-0 z-1 flex items-center gap-2 border-b border-line bg-bg pt-[calc(env(safe-area-inset-top)+8px)] pr-[calc(env(safe-area-inset-right)+12px)] pb-2 pl-[calc(env(safe-area-inset-left)+16px)]">
        <h1 class="flex-1 text-[17px] font-semibold">{formatEntryDate(props.date)}</h1>
        <CalendarPopup date={props.date} today={props.today} />
        <Button
          type="submit"
          class={saveButton}
          disabled={!hydrated() || status() === "saving"}
          // aria-disabled only once hydrated: the server render needs the native attribute.
          focusableWhenDisabled={hydrated()}
        >
          {status() === "saving" ? "保存中…" : status() === "saved" ? "保存しました" : "保存"}
        </Button>
      </header>
      <Show when={saveError() !== null}>
        <p class="border-b border-line px-4 py-2 text-accent" role="alert">
          保存できませんでした: {saveError()}
        </p>
      </Show>
      <Textarea
        // 16px+ keeps iOS Safari from zooming in on focus.
        class="w-full flex-1 resize-none bg-transparent pt-4 pr-[calc(env(safe-area-inset-right)+16px)] pb-[calc(env(safe-area-inset-bottom)+16px)] pl-[calc(env(safe-area-inset-left)+16px)] text-[length:max(16px,1rem)] outline-none placeholder:text-muted"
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
        <AlertDialogBackdrop class="fixed inset-0 bg-black/30" />
        <AlertDialogContent class="fixed top-[30%] left-1/2 w-[min(360px,calc(100vw-32px))] -translate-1/2 rounded-card border border-line bg-surface p-5 shadow-popup">
          <AlertDialogTitle class="mb-1 text-[17px] font-bold">書きかけがあります</AlertDialogTitle>
          <AlertDialogDescription class="mb-4 text-muted">
            保存していない書きかけを復元しますか？
          </AlertDialogDescription>
          <div class="flex justify-end gap-2">
            <AlertDialogClose class="min-h-10 cursor-pointer rounded-control px-4" value="discard">
              破棄
            </AlertDialogClose>
            <AlertDialogClose class={saveButton} value="restore">
              復元
            </AlertDialogClose>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
}
