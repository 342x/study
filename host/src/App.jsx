import React, { useState, Suspense, lazy, useEffect } from "react";
import "./App.css";

// 动态导入远程组件
const RemoteButton = lazy(() => import("remote/Button"));
console.log("🚀 ~ RemoteButton:", RemoteButton);

// 本地组件
const LocalComponent = () => {
  const [count, setCount] = useState(0);
  return (
    <div className="local-component">
      <h3>Local Component (Host App)</h3>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
};

const App = () => {
  const [showRemote, setShowRemote] = useState(false);
  const [showTest, setShowTest] = useState(false);
  useEffect(() => {
    setShowTest(true);
  }, []);
  return (
    <div className="host-app">
      {/* <div className="controls">
        <button onClick={() => setShowRemote(!showRemote)}>
          {showRemote ? 'Hide' : 'Show'} Remote App
        </button>
      </div> */}

      <div className="demo-grid">
        {/* 本地组件 */}
        <div className="demo-card">
          <h2>📦 Local Component</h2>
          <LocalComponent />
        </div>

        {/* 远程组件 - Test */}
        <div className="demo-card">
          <h2>🔌 Remote Test (from Remote App)</h2>
          {showTest && (
            <Suspense fallback={<div>Loading Test...</div>}>
              <RemoteButton />
            </Suspense>
          )}
        </div>

        {/* 完整的远程应用 */}
        {/* {showRemote && (
          <div className="demo-card full-width">
            <h2>🎯 Full Remote App (Embedded)</h2>
            <Suspense fallback={<div>Loading Remote App...</div>}>
              <RemoteApp />
            </Suspense>
          </div>
        )} */}
      </div>
    </div>
  );
};

export default App;
