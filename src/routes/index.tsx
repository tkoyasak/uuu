import { createFileRoute } from "@tanstack/solid-router";
import { redirectToToday } from "../features/entries/entries.functions";

export const Route = createFileRoute("/")({
  loader: () => redirectToToday(),
});
