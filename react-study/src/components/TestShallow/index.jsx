import { observer } from "mobx-react";
import React from "react";
import { useShallowStore } from "../../stores/shallowStore";

const TestShallowCom = observer(() => {
  const store = useShallowStore();
  console.log("🚀 ~ shallowStore:", store);
  return (
    <div>
      <div>Shallow Config</div>
      <div>---------------------</div>
      <div>{store.deepConfig.theme.color}</div>
      <div>{store.shallowConfig.theme.color}</div>
      <button onClick={() => (store.shallowConfig.theme.color = "blue")}>
        直接修改theme.color
      </button>
      <button
        onClick={() =>
          (store.shallowConfig.theme = { color: "blue", size: "large" })
        }
      >
        直接修改theme =Obj
      </button>
    </div>
  );
});

export default TestShallowCom;
