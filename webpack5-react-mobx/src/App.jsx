import React from 'react';
import Counter from './components/Counter';
import styles from './styles/app.module.less';
import TestCssModule from './TestCssModule';
console.log("🚀 ~ Styles:", TestCssModule)

const App = () => {
  return (
    <div className={styles.app}>
      <h1>Webpack 5 + React + MobX 学习项目</h1>
      <p>演示特性：</p>
      <ul>
        <li>✅ Webpack 5 持久化缓存</li>
        <li>✅ 内置资源模块处理</li>
        <li>✅ 确定性模块 ID</li>
        <li>✅ 代码分割优化</li>
        <li>✅ Less 支持</li>
        <li>✅ CSS Modules</li>
        <li>✅ MobX 状态管理</li>
        <li>✅ 装饰器语法支持</li>
      </ul>
      <Counter />
    </div>
  );
};

export default App;