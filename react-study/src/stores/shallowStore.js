import { createContext, useContext } from "react";
import { observable, makeObservable } from "mobx";

class ShallowStore {
  constructor(parent) {
    this.parent = parent;
    makeObservable(this);
  }
  @observable accessor parent;
  // ❌ 默认深度观察，任何嵌套属性变化都触发
  @observable accessor deepConfig = {
    theme: { color: "red", size: "large" },
  };

  // ✅ 浅层观察，只有顶层属性变化才触发
  @observable.shallow accessor shallowConfig = {
    theme: { color: "red", size: "large" },
  };
}
const ShallowStoreContext = createContext(null);
const useShallowStore = () => {
  const store = useContext(ShallowStoreContext);
  if (!store) throw Error("未传入Store");
  return store;
};
const createShallowStore = () => new ShallowStore();

export {
  ShallowStore,
  ShallowStoreContext,
  useShallowStore,
  createShallowStore,
};

// const store = new ShallowStore();

// // 深度观察会触发
// store.deepConfig.theme.color = "blue"; // ✅ 触发更新

// // 浅层观察不会触发
// store.shallowConfig.theme.color = "blue"; // ❌ 不触发更新
// store.shallowConfig.theme = { color: "blue", size: "large" }; // ✅ 触发更新

// export default ShallowStore;
