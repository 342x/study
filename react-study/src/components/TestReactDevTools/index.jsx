import React, { useState } from "react";
import RegularChild from "./ChildWithoutMemo";
import MemoChild from "./ChildWithMemo";
import FunctionChild from "./FunctionChild";
import styles from "./styles";


const TestReactDevTools = (props) => {


  const [count1, setCount1] = useState(0);
  const [count2, setCount2] = useState(0);
  const [text, setText] = useState("");
  // 每次渲染都创建新函数
  const handleClick = () => {
    console.log("按钮点击");
  };
  return (
    <div style={styles.container}>
      <h2>React DevTools 检测练习</h2>

      <div style={styles.controls}>
        <button onClick={() => setCount1((c) => c + 1)}>
          更新 count1: {count1}
        </button>
        <button onClick={() => setCount2((c) => c + 1)}>
          更新 count2: {count2}
        </button>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="输入文本..."
        />
      </div>

      <div style={styles.components}>
        <RegularChild count={count1} />
        <MemoChild count={count2} />
        <FunctionChild count={count1} onClick={handleClick} />
      </div>
    </div>
  );
};
export default TestReactDevTools;
