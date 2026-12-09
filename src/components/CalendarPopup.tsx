import { endOfMonth, startOfMonth } from "@ui-sdk/core/date";
import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from "@ui-sdk/solid/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/solid/popover";
import { useNavigate } from "@tanstack/solid-router";
import { createEffect, createSignal, onFlush } from "solid-js";
import { fetchEntryDates } from "../server/entries";

interface Props {
  /** The open entry date. */
  date: string;
  today: string;
}

const iconButton =
  "inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-control border border-transparent [-webkit-tap-highlight-color:transparent] not-disabled:not-aria-disabled:hover:bg-line disabled:cursor-default disabled:opacity-30 aria-disabled:cursor-default aria-disabled:opacity-30";

const monthOf = (date: string) => date.slice(0, 7);

/** Top-bar button that opens a month calendar; days with an entry get a dot, future days are disabled. */
export function CalendarPopup(props: Props) {
  const navigate = useNavigate();
  const [open, setOpen] = createSignal(false);
  const [month, setMonth] = createSignal(() => monthOf(props.date));
  const [marked, setMarked] = createSignal<ReadonlySet<string>>(new Set());

  // Load the dots for the month on screen whenever the popup is open.
  createEffect(
    () => (open() ? month() : null),
    (shown) => {
      if (shown === null) {
        return;
      }
      let current = true;
      const first = `${shown}-01`;
      void fetchEntryDates({ data: { from: startOfMonth(first), to: endOfMonth(first) } })
        .catch(() => [])
        .then((dates) => {
          if (current) {
            setMarked(new Set(dates));
          }
        });
      return () => {
        current = false;
      };
    },
  );

  return (
    <Popover
      presentation="auto"
      open={open()}
      onOpenChange={(next) => {
        if (next) {
          setMonth(monthOf(props.date));
        }
        setOpen(next);
      }}
    >
      <PopoverTrigger class={iconButton} aria-label="カレンダーを開く">
        <CalendarIcon />
      </PopoverTrigger>
      <PopoverContent
        class="rounded-card border border-line bg-surface p-3 text-fg shadow-popup data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[calc(env(safe-area-inset-bottom)+12px)]"
        side="bottom"
        align="end"
        sideOffset={8}
        aria-label="カレンダー"
      >
        <Calendar
          value={props.date}
          onValueChange={(picked) => {
            // Close now, not when the navigation it starts settles.
            onFlush(() => setOpen(false));
            if (typeof picked === "string" && picked !== props.date) {
              void navigate({ to: "/$date", params: { date: picked } });
            }
          }}
          month={month()}
          onMonthChange={setMonth}
          today={props.today}
          max={props.today}
          locale="ja-JP"
          weekStartsOn={0}
          weekdayFormat="narrow"
          showOutsideDays={false}
        >
          <div class="mb-1 flex items-center justify-between">
            <CalendarPrevious class={iconButton} aria-label="前の月">
              ‹
            </CalendarPrevious>
            <CalendarHeading class="text-[17px] font-semibold" />
            <CalendarNext class={iconButton} aria-label="次の月">
              ›
            </CalendarNext>
          </div>
          <CalendarGrid class="mx-auto border-separate border-spacing-0.5">
            <CalendarWeekdays>
              {(index) => (
                <CalendarWeekday index={index} class="text-[12px] font-medium text-muted" />
              )}
            </CalendarWeekdays>
            <CalendarWeeks>
              {(cell) => (
                <CalendarDay
                  value={cell.date}
                  class="relative size-10 cursor-pointer rounded-full p-0 text-center tabular-nums not-data-disabled:hover:bg-line focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-fg data-today:font-bold data-selected:bg-fg data-selected:text-bg data-disabled:cursor-default data-disabled:text-muted data-disabled:opacity-40 data-marked:after:absolute data-marked:after:bottom-[5px] data-marked:after:left-1/2 data-marked:after:size-[5px] data-marked:after:-translate-x-1/2 data-marked:after:rounded-full data-marked:after:bg-accent data-selected:data-marked:after:bg-bg"
                  data-marked={marked().has(cell.date) ? "" : undefined}
                >
                  {Number(cell.date.slice(8))}
                </CalendarDay>
              )}
            </CalendarWeeks>
          </CalendarGrid>
        </Calendar>
      </PopoverContent>
    </Popover>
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
