import { HTTPException } from "hono/http-exception";
import { defineHandler, defineHead } from "void";
import type { InferProps } from "void";
import { routeUrl } from "void/routes";
import { z } from "zod";
import { formatEntryDate, isOpenableDate, todayIn } from "../src/lib/date";
import { getEntry, saveEntry } from "../src/lib/entries";

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
  const date = c.req.param("date");
  const today = todayIn();
  if (date === undefined || !isOpenableDate(date, today)) {
    throw new HTTPException(302, {
      res: c.redirect(routeUrl("/[date]", { params: { date: today } })),
    });
  }
  return { date, today, entry: await getEntry(date) };
});

export const head = defineHead<Props>((_c, props) => ({
  title: formatEntryDate(props.date),
}));

export const action = defineHandler.withValidator({
  body: z.object({ body: z.string().max(200_000) }),
})(async (c, { body }) => {
  const date = c.req.param("date");
  if (date === undefined || !isOpenableDate(date, todayIn())) {
    throw new HTTPException(400, { message: "この日付には保存できません" });
  }
  await saveEntry(date, body.body);
});
