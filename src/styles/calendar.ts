import { create } from "@stylexjs/stylex";
import { colors, radii, shadows } from "./tokens.stylex";

export const calendarStyles = create({
  popup: {
    padding: 12,
    paddingBottom: {
      default: 12,
      "[data-presentation='sheet']": "calc(env(safe-area-inset-bottom) + 12px)",
    },
    color: colors.fg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: colors.line,
    borderRadius: {
      default: radii.card,
      "[data-presentation='sheet']": `${radii.card} ${radii.card} 0 0`,
    },
    boxShadow: shadows.popup,
  },
  nav: {
    display: "flex",
    alignItems: "center",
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
    fontSize: 12,
    fontWeight: 500,
    color: colors.muted,
  },
  day: {
    position: "relative",
    width: 40,
    height: 40,
    padding: 0,
    textAlign: "center",
    borderRadius: "50%",
    cursor: { default: "pointer", "[data-disabled]": "default" },
    fontVariantNumeric: "tabular-nums",
    fontWeight: { default: null, "[data-today]": 700 },
    color: { default: null, "[data-selected]": colors.bg, "[data-disabled]": colors.muted },
    backgroundColor: {
      default: null,
      ":hover:not([data-disabled])": colors.line,
      "[data-selected]": colors.fg,
    },
    opacity: { default: null, "[data-disabled]": 0.4 },
    outline: { default: null, ":focus-visible": `2px solid ${colors.fg}` },
    outlineOffset: { default: null, ":focus-visible": -2 },
  },
  marked: {
    "::after": {
      content: '""',
      position: "absolute",
      bottom: 5,
      left: "50%",
      translate: "-50%",
      width: 5,
      height: 5,
      borderRadius: "50%",
      backgroundColor: colors.accent,
    },
  },
  markedSelected: {
    "::after": {
      backgroundColor: colors.bg,
    },
  },
});
