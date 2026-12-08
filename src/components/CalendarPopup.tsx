import { DatePicker, useDatePicker } from "@ark-ui/solid/date-picker";
import { parseDate } from "@internationalized/date";
import { useRouter } from "@void/solid";
import { fetch } from "void/client";
import { routeUrl } from "void/routes";
import { createEffect, createSignal, Index, on } from "solid-js";
import { Portal } from "solid-js/web";
import { TIME_ZONE } from "../lib/date";

interface Props {
  /** The open entry date. */
  date: string;
  today: string;
}

/** Top-bar button that opens a month calendar; days with an entry get a dot, future days are disabled. */
export function CalendarPopup(props: Props) {
  const router = useRouter();
  const [marked, setMarked] = createSignal<ReadonlySet<string>>(new Set());

  const datePicker = useDatePicker(() => ({
    locale: "ja-JP",
    timeZone: TIME_ZONE,
    value: [parseDate(props.date)],
    max: parseDate(props.today),
    positioning: { placement: "bottom-end" },
    onValueChange: (details) => {
      const picked = details.value[0]?.toString();
      if (picked && picked !== props.date) {
        void router.visit(routeUrl("/[date]", { params: { date: picked } }));
      }
    },
  }));

  // Load the dots for the month on screen whenever the popup is open.
  createEffect(
    on(
      () => {
        const api = datePicker();
        return api.open ? `${api.visibleRange.start}..${api.visibleRange.end}` : null;
      },
      (range) => {
        if (range === null) {
          return;
        }
        const [from, to] = range.split("..");
        fetch("/api/entry-dates", { query: { from, to } })
          .then((result) => setMarked(new Set(result.dates)))
          .catch(() => setMarked(new Set<string>()));
      },
    ),
  );

  return (
    <DatePicker.RootProvider value={datePicker}>
      <DatePicker.Control>
        <DatePicker.Trigger class="icon-button" aria-label="カレンダーを開く">
          <CalendarIcon />
        </DatePicker.Trigger>
      </DatePicker.Control>
      <Portal>
        <DatePicker.Positioner>
          <DatePicker.Content class="calendar">
            <DatePicker.View view="day">
              <DatePicker.Context>
                {(context) => (
                  <>
                    <DatePicker.ViewControl class="calendar-nav">
                      <DatePicker.PrevTrigger class="icon-button" aria-label="前の月">
                        ‹
                      </DatePicker.PrevTrigger>
                      <DatePicker.RangeText class="calendar-title" />
                      <DatePicker.NextTrigger class="icon-button" aria-label="次の月">
                        ›
                      </DatePicker.NextTrigger>
                    </DatePicker.ViewControl>
                    <DatePicker.Table class="calendar-table">
                      <DatePicker.TableHead>
                        <DatePicker.TableRow>
                          <Index each={context().weekDays}>
                            {(weekDay) => (
                              <DatePicker.TableHeader>{weekDay().narrow}</DatePicker.TableHeader>
                            )}
                          </Index>
                        </DatePicker.TableRow>
                      </DatePicker.TableHead>
                      <DatePicker.TableBody>
                        <Index each={context().weeks}>
                          {(week) => (
                            <DatePicker.TableRow>
                              <Index each={week()}>
                                {(day) => (
                                  <DatePicker.TableCell value={day()}>
                                    <DatePicker.TableCellTrigger
                                      class="calendar-day"
                                      data-marked={marked().has(day().toString()) ? "" : undefined}
                                    >
                                      {day().day}
                                    </DatePicker.TableCellTrigger>
                                  </DatePicker.TableCell>
                                )}
                              </Index>
                            </DatePicker.TableRow>
                          )}
                        </Index>
                      </DatePicker.TableBody>
                    </DatePicker.Table>
                  </>
                )}
              </DatePicker.Context>
            </DatePicker.View>
          </DatePicker.Content>
        </DatePicker.Positioner>
      </Portal>
    </DatePicker.RootProvider>
  );
}

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}
