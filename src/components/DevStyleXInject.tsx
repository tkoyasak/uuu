import { onSettled } from "solid-js";

function DevStyleXInjectImpl() {
  onSettled(() => {
    if (import.meta.env.DEV) {
      void import("virtual:stylex:runtime");
    }
  });
  return <link rel="stylesheet" href="/virtual:stylex.css" />;
}

export function DevStyleXInject() {
  return import.meta.env.DEV ? <DevStyleXInjectImpl /> : null;
}
