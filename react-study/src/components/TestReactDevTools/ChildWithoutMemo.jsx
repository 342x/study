import React from 'react';
import styles from "./styles";
const RegularChild = ({ count }) => {
  console.log('🔴 普通子组件渲染');
  return <div style={styles.child}>普通组件 - count: {count}</div>;
};
export default RegularChild;