import "./App.css";
import { useEffect, useMemo, useState } from "react";
import Demo01 from "./components/demo01/demo1";
import MoreViewPort from "./components/moreViewPort";

function App() {
  const [route, setRoute] = useState(() => window.location.hash || "#/demo01");

  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = route;
    }

    const onHashChange = () => {
      setRoute(window.location.hash || "#/demo01");
    };

    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [route]);

  const activeKey = useMemo(() => {
    const key = (route || "").replace(/^#\//, "");
    return key || "demo01";
  }, [route]);

  const activeView = useMemo(() => {
    if (activeKey === "moreViewPort") return <MoreViewPort />;
    return <Demo01 />;
  }, [activeKey]);

  return (
    <div style={{ padding: 12,flex:1,display:"flex",flexDirection:"column" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button
          type="button"
          onClick={() => {
            window.location.hash = "#/demo01";
          }}
          disabled={activeKey === "demo01"}
        >
          Demo01
        </button>
        <button
          type="button"
          onClick={() => {
            window.location.hash = "#/moreViewPort";
          }}
          disabled={activeKey === "moreViewPort"}
        >
          MoreViewPort
        </button>
      </div>
      <div style={{ flex: 1 ,display:"flex"}}>
        {activeView}
      </div>
    </div>
  );
}

export default App;
