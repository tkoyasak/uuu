import { createFileRoute } from "@tanstack/solid-router";
import { redirectToToday } from "../server/entries";

export const Route = createFileRoute("/")({
  loader: () => redirectToToday(),
});
