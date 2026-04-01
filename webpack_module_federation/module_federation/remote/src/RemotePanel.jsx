import React, { useEffect, useMemo } from "react";
import { observer } from "mobx-react-lite";
import { subscribe } from "@mf/shared";
import { RemoteStore } from "./store";

export default observer(function RemotePanel({ hostSource }) {
  const store = useMemo(() => new RemoteStore(), []);

  useEffect(() => {
    const off = subscribe("count", (payload, from) => {
      if (!payload) return;
      if (from === store.source) return;
      store.setFromBus(payload.count, from);
    });
    return off;
  }, [store]);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <button onClick={() => store.dec()}>-</button>
        <div style={{ minWidth: 160 }}>
          count: <b>{store.count}</b>
        </div>
        <button onClick={() => store.inc()}>+</button>
      </div>
      <div style={{ marginTop: 8, color: "#666" }}>
        lastFrom: {store.lastFrom} | hostSource: {hostSource}
      </div>
    </div>
  );
});
