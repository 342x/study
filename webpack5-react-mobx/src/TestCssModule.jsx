import React from 'react';
import styles from './styles/app.module.less';

console.log('=== TestCssModule 调试信息 ===');
console.log('styles 对象:', styles);
console.log('styles 类型:', typeof styles);
console.log('styles.app:', styles?.app);
console.log('styles 的所有键:', styles ? Object.keys(styles) : '无');

const TestCssModule = () => {
  console.log('TestCssModule 渲染中...');
  console.log('应用的 className:', styles.app);
  
  return (
    <div style={{ padding: '20px', border: '2px solid blue', margin: '20px' }}>
      <h2>CSS Modules 测试组件</h2>
      <div 
        className={styles.app} 
        style={{ 
          backgroundColor: 'lightblue',
          padding: '20px',
          margin: '10px',
          border: '1px solid red'
        }}
      >
        这个 div 应该有 styles.app 的样式
        <br />
        className 值: {styles.app || 'undefined'}
      </div>
    </div>
  );
};

export default TestCssModule;
