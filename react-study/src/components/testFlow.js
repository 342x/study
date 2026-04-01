import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';

const FlowDemo = observer(({ store }) => {
  console.log("🚀 ~ store:", store)
  const [resourceId, setResourceId] = useState('doc-123');
  const [flowType, setFlowType] = useState('basic');
  
  const handleLoad = () => {
    if (flowType === 'basic') {
      // 基础flow - 支持自动取消
      store.activeFlow = store.loadWithFlow(resourceId);
    } else {
      // 高级flow - 返回可取消的promise
      store.startCancelableFlow(resourceId);
    }
  };
  
  const handleCancel = () => {
    if (store.activeFlow?.cancel) {
      store.activeFlow.cancel();
    }
  };
  
  return (
    <div style={{ padding: '20px' }}>
      <h2>🚀 Flow竞态处理Demo</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <select value={flowType} onChange={(e) => setFlowType(e.target.value)}>
          <option value="basic">基础Flow</option>
          <option value="advanced">高级Flow（多阶段取消）</option>
        </select>
        
        <input
          type="text"
          value={resourceId}
          onChange={(e) => setResourceId(e.target.value)}
          placeholder="资源ID"
          style={{ marginLeft: '10px', padding: '5px' }}
        />
        
        <button 
          onClick={handleLoad}
          disabled={store.loading}
          style={{ marginLeft: '10px', padding: '5px 15px' }}
        >
          {store.loading ? '加载中...' : '开始加载'}
        </button>
        
        {store.loading && (
          <button 
            onClick={handleCancel}
            style={{ marginLeft: '10px', padding: '5px 15px', background: '#dc3545', color: 'white' }}
          >
            取消
          </button>
        )}
      </div>
      
      {/* 日志面板 - 展示flow的分步执行 */}
      <div style={{
        marginTop: '20px',
        padding: '15px',
        background: '#f5f5f5',
        borderRadius: '4px',
        fontFamily: 'monospace',
        fontSize: '12px'
      }}>
        <div>📝 Flow执行日志：</div>
        <div style={{ marginTop: '10px', maxHeight: '200px', overflow: 'auto' }}>
          {/* 这里可以展示实时日志 */}
        </div>
      </div>
    </div>
  );
});
export default FlowDemo;