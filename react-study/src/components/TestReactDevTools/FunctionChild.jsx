import React ,{memo}from 'react';
import styles from "./styles";
const FunctionChild = React.memo(({ count, onClick }) => {
  console.log('🟡 函数组件渲染');
  return (
    <div style={{...styles.child, background: '#fff3e0'}}>
      <div>函数组件 - count: {count}</div>
      <button onClick={onClick}>点击</button>
    </div>
  );
});
export default FunctionChild;