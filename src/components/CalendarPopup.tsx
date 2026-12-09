import { Popover } from "@base-ui/react/popover";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { WEEKDAYS, formatMonth, monthGrid, monthOf, monthRange, shiftMonth } from "../lib/calendar";
import { fetchEntryDates } from "../server/entries";

interface Props {
  /** The open entry date. */
  date: string;
  today: string;
}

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
    void fetchEntryDates({ data: monthRange(month) })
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

  const pick = (picked: string) => {
    setOpen(false);
    if (picked !== date) {
      void navigate({ to: "/$date", params: { date: picked } });
    }
  };

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setMonth(monthOf(date));
        }
        setOpen(next);
      }}
    >
      <Popover.Trigger className="icon-button" aria-label="カレンダーを開く">
        <CalendarIcon />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={8}>
          <Popover.Popup className="calendar">
            <div className="calendar-nav">
              <button
                type="button"
                className="icon-button"
                aria-label="前の月"
                onClick={() => setMonth(shiftMonth(month, -1))}
              >
                ‹
              </button>
              <Popover.Title className="calendar-title">{formatMonth(month)}</Popover.Title>
              <button
                type="button"
                className="icon-button"
                aria-label="次の月"
                disabled={month >= monthOf(today)}
                onClick={() => setMonth(shiftMonth(month, 1))}
              >
                ›
              </button>
            </div>
            <table className="calendar-table">
              <thead>
                <tr>
                  {WEEKDAYS.map((weekday) => (
                    <th key={weekday} scope="col">
                      {weekday}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthGrid(month).map((week) => (
                  <tr key={week.find((day) => day !== null)}>
                    {week.map((day, index) => (
                      <td key={day ?? `pad-${index}`}>
                        {day !== null && (
                          <button
                            type="button"
                            className="calendar-day"
                            disabled={day > today}
                            aria-current={day === date ? "date" : undefined}
                            data-today={day === today ? "" : undefined}
                            data-selected={day === date ? "" : undefined}
                            data-marked={marked.has(day) ? "" : undefined}
                            onClick={() => pick(day)}
                          >
                            {Number(day.slice(8))}
                          </button>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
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
