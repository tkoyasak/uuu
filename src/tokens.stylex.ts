import { defineVars } from "@stylexjs/stylex";

const DARK = "@media (prefers-color-scheme: dark)";

export const colors = defineVars({
  bg: { default: "#faf8f4", [DARK]: "#1b1a20" },
  fg: { default: "#24222b", [DARK]: "#ece8df" },
  muted: { default: "#8a8580", [DARK]: "#8d8893" },
  line: { default: "#e4dfd6", [DARK]: "#34313b" },
  accent: { default: "#b5543a", [DARK]: "#e08a6e" },
  surface: { default: "#ffffff", [DARK]: "#24222b" },
});

export const radii = defineVars({
  control: "10px",
  card: "14px",
});

export const shadows = defineVars({
  popup: "0 12px 32px rgb(0 0 0 / 18%)",
});
