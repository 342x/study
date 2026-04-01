import { observer } from "mobx-react";
import React from "react";
import { useRootStore } from "../stores";

const MobxCom = observer(() => {
  const rootStore = useRootStore();
  return (
    <div>
      <p>MobxCom</p>
      {/* <div>usersStore-数量:{rootStore.userStore.getCount}</div>
      <button onClick={rootStore.userStore.addCount}>
        Add UserStore Count
      </button>
            <button onClick={()=>rootStore.userStore.addUser()}>
        Add UserStore Count
      </button> */}
      <div>
        <p>使用结构共享避免不必要的依赖</p>
        <div>name：{rootStore.userStore.getUserProfile}</div>
        {/* <div>name：{rootStore.userStore.cacheUserId()}</div> */}
      </div>
    </div>
  );
});
export default MobxCom;
