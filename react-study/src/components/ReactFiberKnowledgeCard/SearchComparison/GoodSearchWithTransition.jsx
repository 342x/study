import React, { useState, useTransition, useMemo } from 'react';
import { generateLargeDataset, slowSearch } from '../utils/searchData';
import './SearchStyles.css';

const GoodSearchWithTransition = () => {
  const [dataset] = useState(generateLargeDataset);
  
  // 状态分离：输入框状态 vs 搜索结果状态
  const [inputValue, setInputValue] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  
  // useTransition 核心
  const [isPending, startTransition] = useTransition({
    timeoutMs: 3000 // 超时时间
  });
  
  // 性能监控
  const [metrics, setMetrics] = useState({
    inputUpdates: 0,
    searchUpdates: 0,
    lastSearchTime: 0
  });

  // 处理输入变化
  const handleInputChange = (e) => {
    const newValue = e.target.value;
    
    // ✅ 高优更新：立即更新输入框
    setInputValue(newValue);
    setMetrics(prev => ({
      ...prev,
      inputUpdates: prev.inputUpdates + 1
    }));
    
    // ✅ 低优更新：将搜索放入过渡
    startTransition(() => {
      const start = performance.now();
      const results = slowSearch(dataset, newValue);
      const end = performance.now();
      
      setSearchResults(results);
      setMetrics(prev => ({
        ...prev,
        searchUpdates: prev.searchUpdates + 1,
        lastSearchTime: end - start
      }));
    });
  };

  // 使用 useMemo 缓存搜索结果统计
  const stats = useMemo(() => {
    const results = searchResults;
    return {
      total: results.length,
      avgPrice: results.reduce((acc, cur) => acc + cur.price, 0) / (results.length || 1),
      maxPrice: Math.max(...results.map(r => r.price), 0),
      minPrice: Math.min(...results.map(r => r.price), Infinity),
      categories: [...new Set(results.map(r => r.category))].length
    };
  }, [searchResults]);

  return (
    <div className="search-container good">
      <h2>✅ useTransition 优化版</h2>
      <div className="info">输入流畅，搜索可中断</div>
      
      {/* 输入区域 */}
      <div className="input-wrapper">
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder="输入搜索关键词..."
          className="search-input"
          style={{
            borderColor: isPending ? '#faad14' : '#40a9ff'
          }}
        />
        
        {/* 状态指示器 */}
        <div className="status-indicator">
          {isPending ? (
            <span className="pending">
              <span className="spinner"></span>
              搜索中...
            </span>
          ) : (
            <span className="ready">✓ 就绪</span>
          )}
        </div>
        
        <span className="result-count">
          结果: {searchResults.length}
        </span>
      </div>

      {/* 性能指标 */}
      <div className="metrics-panel">
        <h4>📊 性能指标</h4>
        <div className="metrics-grid">
          <div className="metric">
            <label>输入更新次数:</label>
            <span className="value">{metrics.inputUpdates}</span>
          </div>
          <div className="metric">
            <label>搜索更新次数:</label>
            <span className="value">{metrics.searchUpdates}</span>
          </div>
          <div className="metric">
            <label>末次搜索耗时:</label>
            <span className="value">{metrics.lastSearchTime.toFixed(2)}ms</span>
          </div>
          <div className="metric">
            <label>当前过渡状态:</label>
            <span className={`value ${isPending ? 'pending' : 'ready'}`}>
              {isPending ? '过渡中' : '空闲'}
            </span>
          </div>
        </div>
      </div>

      {/* 统计信息 */}
      {searchResults.length > 0 && (
        <div className="stats-panel">
          <h4>📈 搜索结果统计</h4>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">总数</div>
              <div className="stat-value">{stats.total}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">平均价</div>
              <div className="stat-value">¥{stats.avgPrice.toFixed(2)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">最高价</div>
              <div className="stat-value">¥{stats.maxPrice}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">最低价</div>
              <div className="stat-value">¥{stats.minPrice === Infinity ? 0 : stats.minPrice}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">分类数</div>
              <div className="stat-value">{stats.categories}</div>
            </div>
          </div>
        </div>
      )}

      {/* 搜索结果列表 */}
      <div className="results-list">
        {searchResults.length === 0 ? (
          <div className="empty-state">
            {inputValue ? '没有找到匹配的商品' : '输入关键词开始搜索'}
          </div>
        ) : (
          <>
            <div className="list-header">
              <span>名称</span>
              <span>分类</span>
              <span>价格</span>
              <span>库存</span>
              <span>标签</span>
            </div>
            {searchResults.slice(0, 30).map(item => (
              <div key={item.id} className="result-item">
                <span className="item-name" title={item.name}>
                  {item.name}
                </span>
                <span className="item-category">{item.category}</span>
                <span className="item-price">¥{item.price}</span>
                <span className="item-stock">{item.stock}</span>
                <span className="item-tags">
                  {item.tags.slice(0, 2).join(' ')}
                  {item.tags.length > 2 && '...'}
                </span>
              </div>
            ))}
            {searchResults.length > 30 && (
              <div className="more-hint">
                显示前30条，共{searchResults.length}条
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default GoodSearchWithTransition;