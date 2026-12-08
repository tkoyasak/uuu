import { useForm } from "@void/solid";
import { onMount, Show } from "solid-js";
import { CalendarPopup } from "../src/components/CalendarPopup";
import { formatEntryDate } from "../src/lib/date";
import { clearDraft, readDraft, shouldOfferRestore, writeDraft } from "../src/lib/draft";
import "../src/styles.css";
import type { Props } from "./[date].server";

export default function EntryPage(props: Props) {
  // Remount per date so the form and draft belong to exactly one entry date.
  return (
    <Show when={props.date} keyed>
      {(date) => <Editor {...props} date={date} />}
    </Show>
  );
}

function Editor(props: Props) {
  const form = useForm(
    "/[date]",
    { body: props.entry?.body ?? "" },
    { params: { date: props.date }, throwOnError: false },
  );

  onMount(() => {
    const draft = readDraft(props.date);
    if (!shouldOfferRestore(draft, props.entry)) {
      clearDraft(props.date);
      return;
    }
    if (confirm("保存していない書きかけがあります。復元しますか？")) {
      form.setData("body", draft.body);
    } else {
      clearDraft(props.date);
    }
  });

  const save = async (event: SubmitEvent) => {
    event.preventDefault();
    await form.post();
    if (form.wasSuccessful && !form.error) {
      clearDraft(props.date);
    }
  };

  return (
    <form class="entry" onSubmit={(event) => void save(event)}>
      <header class="topbar">
        <h1 class="topbar-date">{formatEntryDate(props.date)}</h1>
        <CalendarPopup date={props.date} today={props.today} />
        <button type="submit" class="save-button" disabled={form.pending}>
          {form.pending ? "保存中…" : form.recentlySuccessful ? "保存しました" : "保存"}
        </button>
      </header>
      <Show when={form.error}>
        {(error) => (
          <p class="error" role="alert">
            保存できませんでした: {error().message}
          </p>
        )}
      </Show>
      <textarea
        class="body"
        name="body"
        aria-label="本文"
        placeholder="今日のこと"
        // SSR writes `value` as an attribute, which <textarea> ignores: set the property, and send the text as content.
        prop:value={form.data.body}
        onInput={(event) => {
          form.setData("body", event.currentTarget.value);
          writeDraft(props.date, event.currentTarget.value);
        }}
      >
        {props.entry?.body ?? ""}
      </textarea>
    </form>
  );
}
