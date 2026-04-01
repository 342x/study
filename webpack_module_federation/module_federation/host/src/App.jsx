import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { observer } from "mobx-react-lite";
import { subscribe } from "@mf/shared";
import { HostStore } from "./store";

const RemotePanel = React.lazy(() => import("remote/RemotePanel"));

export default observer(function App() {
  const store = useMemo(() => new HostStore(), []);
  const vueMountRef = useRef(null);
  const [vueStatus, setVueStatus] = useState("loading");

  useEffect(() => {
    const off = subscribe("count", (payload, from) => {
      if (!payload) return;
      if (from === store.source) return;
      store.setFromBus(payload.count, from);
    });
    return off;
  }, [store]);

  useEffect(() => {
    let unmount = null;

    import("vueRemote/mount")
      .then((mod) => {
        if (!vueMountRef.current) return;
        unmount = mod.mount(vueMountRef.current, { source: store.source });
        setVueStatus("ready");
      })
      .catch((err) => {
        setVueStatus(String(err && err.message ? err.message : err));
      });

    return () => {
      if (typeof unmount === "function") unmount();
    };
  }, [store.source]);

  return (
    <div style={{ fontFamily: "system-ui", padding: 16 }}>
      <h2>Host（React + MobX）</h2>

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <button onClick={() => store.dec()}>-</button>
        <div style={{ minWidth: 160 }}>
          count: <b>{store.count}</b>
        </div>
        <button onClick={() => store.inc()}>+</button>
        <div style={{ color: "#666" }}>lastFrom: {store.lastFrom}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 }}>
        <div style={{ border: "1px solid #eee", borderRadius: 8, padding: 12 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Remote（React + MobX via Module Federation）</div>
          <Suspense fallback={<div>loading remote...</div>}>
            <RemotePanel hostSource={store.source} />
          </Suspense>
        </div>

        <div style={{ border: "1px solid #eee", borderRadius: 8, padding: 12 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>
            VueRemote（Vue + Pinia via Module Federation） - {vueStatus}
          </div>
          <div ref={vueMountRef} />
        </div>
      </div>
    </div>
  );
});
