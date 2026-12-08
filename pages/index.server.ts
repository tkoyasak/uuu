import { HTTPException } from "hono/http-exception";
import { defineHandler } from "void";
import { routeUrl } from "void/routes";
import { todayIn } from "../src/lib/date";

export const loader = defineHandler((c) => {
  throw new HTTPException(302, {
    res: c.redirect(routeUrl("/[date]", { params: { date: todayIn() } })),
  });
});
