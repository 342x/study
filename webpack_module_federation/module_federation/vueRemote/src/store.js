import { defineStore } from "pinia";
import { publish } from "@mf/shared";

export const useCountStore = defineStore("count", {
  state: () => ({
    count: 0,
    lastFrom: "self",
    source: "vueRemote"
  }),
  actions: {
    inc() {
      this.count += 1;
      this.lastFrom = "self";
      publish("count", { count: this.count }, this.source);
    },
    dec() {
      this.count -= 1;
      this.lastFrom = "self";
      publish("count", { count: this.count }, this.source);
    },
    setFromBus(count, from) {
      this.count = count;
      this.lastFrom = from;
    }
  }
});
