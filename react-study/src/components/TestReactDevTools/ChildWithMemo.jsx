import React,{memo, useEffect} from 'react';import styles from "./styles";

const MemoChild = React.memo(({ count }) => {
  console.log('🟢 Memo子组件渲染');
  useEffect(()=>{
    console.log('===>')
  },[])
  return <div style={{...styles.child, background: '#e8f5e8'}}>Memo组件 - count: {count}</div>;
});
export default MemoChild;