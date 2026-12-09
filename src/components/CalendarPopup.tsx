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
import { attrs, create } from "@stylexjs/stylex";
import { formatEntryDate } from "../lib/date";
import { fetchEntryDates } from "../server/entries";
import { colors, radii, shadows } from "../styles/tokens.stylex";
import { buttons } from "../styles/buttons";

interface Props {
  /** The open entry date. */
  date: string;
  today: string;
}

const monthOf = (date: string) => date.slice(0, 7);

/** The entry date as a heading whose button opens a month calendar; days with an entry get a dot, future days are disabled. */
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
    <h1 {...attrs(styles.heading)}>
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
        <PopoverTrigger {...attrs(styles.trigger)} aria-label="カレンダーを開く">
          {formatEntryDate(props.date)}
        </PopoverTrigger>
        <PopoverContent
          {...attrs(styles.popup)}
          side="bottom"
          align="start"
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
            <div {...attrs(styles.nav)}>
              <CalendarPrevious {...attrs(buttons.base, buttons.icon)} aria-label="前の月">
                ‹
              </CalendarPrevious>
              <CalendarHeading {...attrs(styles.title)} />
              <CalendarNext {...attrs(buttons.base, buttons.icon)} aria-label="次の月">
                ›
              </CalendarNext>
            </div>
            <CalendarGrid {...attrs(styles.grid)}>
              <CalendarWeekdays>
                {(index) => <CalendarWeekday index={index} {...attrs(styles.weekday)} />}
              </CalendarWeekdays>
              <CalendarWeeks>
                {(cell) => (
                  <CalendarDay
                    value={cell.date}
                    {...attrs(
                      styles.day,
                      marked().has(cell.date) && styles.marked,
                      marked().has(cell.date) && cell.date === props.date && styles.markedSelected,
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
    </h1>
  );
}

const styles = create({
  heading: {
    margin: 0,
    flex: "1",
    fontSize: 17,
    fontWeight: 600,
  },
  trigger: {
    WebkitTapHighlightColor: "transparent",
    font: "inherit",
    borderRadius: radii.control,
    borderWidth: 0,
    marginInline: -8,
    paddingBlock: 0,
    paddingInline: 8,
    backgroundColor: {
      "[data-open]": colors.line,
      default: "transparent",
      ":hover": colors.line,
    },
    color: "inherit",
    cursor: "pointer",
    minHeight: 40,
  },
  popup: {
    padding: 12,
    borderColor: colors.line,
    borderRadius: {
      "[data-presentation='sheet']": `${radii.card} ${radii.card} 0 0`,
      default: radii.card,
    },
    borderStyle: "solid",
    borderWidth: 1,
    backgroundColor: colors.surface,
    boxShadow: shadows.popup,
    color: colors.fg,
    paddingBottom: {
      "[data-presentation='sheet']": "calc(env(safe-area-inset-bottom) + 12px)",
      default: 12,
    },
  },
  nav: {
    alignItems: "center",
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  title: {
    margin: 0,
    fontSize: 17,
    fontWeight: 600,
  },
  grid: {
    marginInline: "auto",
    borderCollapse: "separate",
    borderSpacing: 2,
  },
  weekday: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: 500,
  },
  day: {
    padding: 0,
    borderRadius: "50%",
    outline: { default: null, ":focus-visible": `2px solid ${colors.fg}` },
    backgroundColor: {
      "[data-selected]": colors.fg,
      default: null,
      ":hover:not([data-disabled])": colors.line,
    },
    color: { "[data-disabled]": colors.muted, "[data-selected]": colors.bg, default: null },
    cursor: { "[data-disabled]": "default", default: "pointer" },
    fontVariantNumeric: "tabular-nums",
    fontWeight: { "[data-today]": 700, default: null },
    opacity: { "[data-disabled]": 0.4, default: null },
    outlineOffset: { default: null, ":focus-visible": -2 },
    position: "relative",
    textAlign: "center",
    height: 40,
    width: 40,
  },
  marked: {
    "::after": {
      borderRadius: "50%",
      backgroundColor: colors.accent,
      content: '""',
      position: "absolute",
      translate: "-50%",
      bottom: 5,
      height: 5,
      left: "50%",
      width: 5,
    },
  },
  markedSelected: {
    "::after": {
      backgroundColor: colors.bg,
    },
  },
});
