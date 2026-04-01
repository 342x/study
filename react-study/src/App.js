import FlowDemo from "./components/testFlow";
import TestShallowCom from "./components/TestShallow";
import MobxCom from "./mobx";
import { _rootStore, createRootStore, RootStoreContext } from "./stores";
import { createShallowStore, ShallowStoreContext, useShallowStore } from "./stores/shallowStore";
import SuspenseCom from "./Suspense";
const rootStore = createRootStore();
const shallowStore = createShallowStore();
function App() {
  return (
    <div className="App">
      <RootStoreContext.Provider value={rootStore}>
        <MobxCom />
        <ShallowStoreContext.Provider value={shallowStore}>
          <TestShallowCom />
        </ShallowStoreContext.Provider>
        {/* <FlowDemo store={rootStore.cdnStoreInstance} /> */}
        {/* <SuspenseCom/> */}
      </RootStoreContext.Provider>
    </div>
  );
}

export default App;
