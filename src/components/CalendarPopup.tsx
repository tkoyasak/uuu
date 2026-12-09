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
import { attrs } from "@stylexjs/stylex";
import { calendarStyles } from "../styles/calendar";
import { fetchEntryDates } from "../server/entries";
import { buttons } from "../styles/buttons";

interface Props {
  /** The open entry date. */
  date: string;
  today: string;
}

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
      <PopoverTrigger {...attrs(buttons.base, buttons.icon)} aria-label="カレンダーを開く">
        <CalendarIcon />
      </PopoverTrigger>
      <PopoverContent
        {...attrs(calendarStyles.popup)}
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
          <div {...attrs(calendarStyles.nav)}>
            <CalendarPrevious {...attrs(buttons.base, buttons.icon)} aria-label="前の月">
              ‹
            </CalendarPrevious>
            <CalendarHeading {...attrs(calendarStyles.title)} />
            <CalendarNext {...attrs(buttons.base, buttons.icon)} aria-label="次の月">
              ›
            </CalendarNext>
          </div>
          <CalendarGrid {...attrs(calendarStyles.grid)}>
            <CalendarWeekdays>
              {(index) => <CalendarWeekday index={index} {...attrs(calendarStyles.weekday)} />}
            </CalendarWeekdays>
            <CalendarWeeks>
              {(cell) => (
                <CalendarDay
                  value={cell.date}
                  {...attrs(
                    calendarStyles.day,
                    marked().has(cell.date) && calendarStyles.marked,
                    marked().has(cell.date) &&
                      cell.date === props.date &&
                      calendarStyles.markedSelected,
                  )}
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
