import { createFileRoute } from "@tanstack/react-router";
import { redirectToToday } from "../server/entries";

export const Route = createFileRoute("/")({
  loader: () => redirectToToday(),
});
