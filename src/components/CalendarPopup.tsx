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
} from "@ui-sdk/react/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { fetchEntryDates } from "../server/entries";

interface Props {
  /** The open entry date. */
  date: string;
  today: string;
}

const monthOf = (date: string) => date.slice(0, 7);

/** Top-bar button that opens a month calendar; days with an entry get a dot, future days are disabled. */
export function CalendarPopup({ date, today }: Props) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => monthOf(date));
  const [marked, setMarked] = useState<ReadonlySet<string>>(new Set());

  // Load the dots for the month on screen whenever the popup is open.
  useEffect(() => {
    if (!open) {
      return;
    }
    let current = true;
    const first = `${month}-01`;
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
  }, [open, month]);

  return (
    <Popover
      presentation="auto"
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setMonth(monthOf(date));
        }
        setOpen(next);
      }}
    >
      <PopoverTrigger className="icon-button" aria-label="カレンダーを開く">
        <CalendarIcon />
      </PopoverTrigger>
      <PopoverContent
        className="calendar"
        side="bottom"
        align="end"
        sideOffset={8}
        aria-label="カレンダー"
      >
        <Calendar
          value={date}
          onValueChange={(picked) => {
            setOpen(false);
            if (typeof picked === "string" && picked !== date) {
              void navigate({ to: "/$date", params: { date: picked } });
            }
          }}
          month={month}
          onMonthChange={setMonth}
          today={today}
          max={today}
          locale="ja-JP"
          weekStartsOn={0}
          weekdayFormat="narrow"
          showOutsideDays={false}
        >
          <div className="calendar-nav">
            <CalendarPrevious className="icon-button" aria-label="前の月">
              ‹
            </CalendarPrevious>
            <CalendarHeading className="calendar-title" />
            <CalendarNext className="icon-button" aria-label="次の月">
              ›
            </CalendarNext>
          </div>
          <CalendarGrid className="calendar-grid">
            <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
            <CalendarWeeks>
              {(cell) => (
                <CalendarDay
                  value={cell.date}
                  className="calendar-day"
                  data-marked={marked.has(cell.date) ? "" : undefined}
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
      strokeWidth="2"
      strokeLinecap="round"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}
