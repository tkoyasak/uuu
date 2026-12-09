import { create } from "@stylexjs/stylex";
import { colors, radii } from "./tokens.stylex";

export const buttons = create({
  base: {
    WebkitTapHighlightColor: "transparent",
    font: "inherit",
    borderColor: "transparent",
    borderRadius: radii.control,
    borderStyle: "solid",
    borderWidth: 1,
    alignItems: "center",
    backgroundColor: "transparent",
    color: colors.fg,
    cursor: "pointer",
    display: "inline-flex",
    justifyContent: "center",
    minHeight: 40,
    minWidth: 40,
  },
  icon: {
    backgroundColor: {
      default: "transparent",
      ":hover:not(:disabled, [aria-disabled='true'])": colors.line,
    },
    cursor: { "[aria-disabled='true']": "default", default: "pointer", ":disabled": "default" },
    opacity: { "[aria-disabled='true']": 0.3, default: null, ":disabled": 0.3 },
  },
  save: {
    paddingBlock: 0,
    paddingInline: 16,
    backgroundColor: colors.fg,
    color: colors.bg,
    cursor: { "[aria-disabled='true']": "progress", default: "pointer", ":disabled": "progress" },
    fontWeight: 600,
    opacity: { "[aria-disabled='true']": 0.6, default: null, ":disabled": 0.6 },
  },
  text: {
    font: "inherit",
    borderRadius: radii.control,
    borderWidth: 0,
    paddingBlock: 0,
    paddingInline: 16,
    backgroundColor: "transparent",
    color: colors.fg,
    cursor: "pointer",
    minHeight: 40,
  },
});
