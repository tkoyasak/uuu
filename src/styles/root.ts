import { create } from "@stylexjs/stylex";
import { colors } from "./tokens.stylex";

export const rootStyles = create({
  html: {
    color: colors.fg,
    backgroundColor: colors.bg,
  },
});
