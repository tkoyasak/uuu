import { create } from "@stylexjs/stylex";
import { colors, radii } from "../styles/tokens.stylex";

export const buttons = create({
  base: {
    font: "inherit",
    color: colors.fg,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: radii.control,
    minWidth: 40,
    minHeight: 40,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    WebkitTapHighlightColor: "transparent",
  },
  icon: {
    backgroundColor: {
      default: "transparent",
      ":hover:not(:disabled, [aria-disabled='true'])": colors.line,
    },
    opacity: { default: null, ":disabled": 0.3, "[aria-disabled='true']": 0.3 },
    cursor: { default: "pointer", ":disabled": "default", "[aria-disabled='true']": "default" },
  },
  save: {
    paddingBlock: 0,
    paddingInline: 16,
    color: colors.bg,
    backgroundColor: colors.fg,
    fontWeight: 600,
    opacity: { default: null, ":disabled": 0.6, "[aria-disabled='true']": 0.6 },
    cursor: { default: "pointer", ":disabled": "progress", "[aria-disabled='true']": "progress" },
  },
  text: {
    font: "inherit",
    color: colors.fg,
    backgroundColor: "transparent",
    borderWidth: 0,
    borderRadius: radii.control,
    minHeight: 40,
    paddingBlock: 0,
    paddingInline: 16,
    cursor: "pointer",
  },
});
