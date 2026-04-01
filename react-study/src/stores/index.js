import { makeAutoObservable,autorun } from "mobx";
import UserStore from "./userStore";
import { createContext, useContext } from "react";
import {ClockDemo} from "./atom";
import CdnStore from "./CdnStore";

class RootStore {
  constructor() {

    makeAutoObservable(this, {}, { autoBind: true });
  }
  userStore = new UserStore(this);
  atom = new ClockDemo();
  cdnStoreInstance = new CdnStore(this);
  
}
// import { Clock } from "./atom";
// const _rootStore = new RootStore();

// 创建上下文
const RootStoreContext = createContext(null);

// Hooks获取上下文
const useRootStore = () => {
  const store = useContext(RootStoreContext);
  if (!store) throw new Error("Store未提供");
  return store;
};
const createRootStore = () => new RootStore();

export { RootStore, RootStoreContext, useRootStore, createRootStore };
