import React from "react";
import { createRoot } from "react-dom/client";
import RemotePanel from "./RemotePanel";

createRoot(document.getElementById("app")).render(
  <div style={{ fontFamily: "system-ui", padding: 16 }}>
    <h2>Remote 独立页面（React + MobX）</h2>
    <RemotePanel />
  </div>
);
