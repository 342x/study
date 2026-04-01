// App.js
import React, { Suspense, lazy, useState } from 'react';

// 懒加载组件
const HeavyComponent = lazy(() => import('./HeavyComponent'));
const UserProfile = lazy(() => import('./UserProfile'));

// 加载中组件
const LoadingFallback = () => (
  <div style={styles.loadingContainer}>
    <div style={styles.spinner} />
    <p>加载中，请稍候...</p>
  </div>
);

// 错误边界组件
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={styles.errorContainer}>
          <h2>出错了！</h2>
          <p>组件加载失败，请刷新页面重试。</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function SuspenseCom() {
  const [showHeavy, setShowHeavy] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <ErrorBoundary>
      <div style={styles.app}>
        <h1>React Suspense 示例</h1>
        
        <div style={styles.buttonGroup}>
          <button 
            onClick={() => setShowHeavy(!showHeavy)}
            style={styles.button}
          >
            {showHeavy ? '隐藏' : '显示'} 重量级组件
          </button>
          
          <button 
            onClick={() => setShowProfile(!showProfile)}
            style={styles.button}
          >
            {showProfile ? '隐藏' : '显示'} 用户资料
          </button>
        </div>

        {/* 懒加载示例 */}
        <div style={styles.componentArea}>
          {showHeavy && (
            <Suspense fallback={<LoadingFallback />}>
              <HeavyComponent />
            </Suspense>
          )}

          {showProfile && (
            <Suspense fallback={<LoadingFallback />}>
              <UserProfile userId={1} />
            </Suspense>
          )}
        </div>
      </div>
    </ErrorBoundary>
  );
}

const styles = {
  app: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: 'Arial, sans-serif'
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px'
  },
  button: {
    padding: '10px 20px',
    fontSize: '16px',
    cursor: 'pointer',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '40px'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #3498db',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  errorContainer: {
    padding: '20px',
    backgroundColor: '#ffebee',
    color: '#c62828',
    borderRadius: '4px',
    textAlign: 'center'
  }
};

// 添加全局样式
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);

export default SuspenseCom;