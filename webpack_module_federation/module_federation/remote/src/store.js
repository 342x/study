import { makeAutoObservable } from "mobx";
import { publish } from "@mf/shared";

export class RemoteStore {
  count = 0;
  lastFrom = "self";
  source = "remote";

  constructor() {
    makeAutoObservable(this);
  }

  inc() {
    this.count += 1;
    this.lastFrom = "self";
    publish("count", { count: this.count }, this.source);
  }

  dec() {
    this.count -= 1;
    this.lastFrom = "self";
    publish("count", { count: this.count }, this.source);
  }

  setFromBus(count, from) {
    this.count = count;
    this.lastFrom = from;
  }
}
