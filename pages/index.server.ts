import { defineHandler } from "void";
import { routeUrl } from "void/routes";
import { todayIn } from "../src/lib/date";

export const loader = defineHandler((c) => {
  return c.redirect(routeUrl("/[date]", { params: { date: todayIn() } }));
});
