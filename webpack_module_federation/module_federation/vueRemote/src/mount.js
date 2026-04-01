import { createApp, h } from "vue";
import { createPinia } from "pinia";
import { subscribe } from "@mf/shared";
import { useCountStore } from "./store";

export function mount(el) {
  const app = createApp({
    setup() {
      const store = useCountStore();
      return () =>
        h("div", { style: "font-family:system-ui;" }, [
          h("div", { style: "margin-bottom:8px;font-weight:600;" }, "VueRemote（Vue + Pinia）"),
          h("div", { style: "display:flex;gap:8px;align-items:center;" }, [
            h("button", { onClick: () => store.dec() }, "-"),
            h("div", { style: "min-width:160px;" }, ["count: ", h("b", String(store.count))]),
            h("button", { onClick: () => store.inc() }, "+")
          ]),
          h("div", { style: "margin-top:8px;color:#666;" }, `lastFrom: ${store.lastFrom}`)
        ]);
    }
  });

  const pinia = createPinia();
  app.use(pinia);
  app.mount(el);

  const store = useCountStore(pinia);
  const off = subscribe("count", (payload, from) => {
    if (!payload) return;
    if (from === store.source) return;
    store.setFromBus(payload.count, from);
  });

  return () => {
    off();
    app.unmount();
  };
}

