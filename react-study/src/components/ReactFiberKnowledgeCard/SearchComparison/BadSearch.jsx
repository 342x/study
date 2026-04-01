// components/BadSearch.jsx
import React, { useState, useEffect } from 'react';
import { generateLargeDataset, slowSearch } from '../utils/searchData';
import './SearchStyles.css';

const BadSearch = () => {
  const [dataset] = useState(generateLargeDataset);
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [searchTime, setSearchTime] = useState(0);

  // 直接搜索 - 每次输入都会阻塞
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    const start = performance.now();
    const filtered = slowSearch(dataset, value);
    const end = performance.now();
    
    setResults(filtered);
    setSearchTime(end - start);
  };

  return (
    <div className="search-container bad">
      <h2>❌ 糟糕的搜索体验</h2>
      <div className="warning">每次输入都会卡顿！</div>
      
      <div className="input-wrapper">
        <input
          type="text"
          value={searchTerm}
          onChange={handleSearch}
          placeholder="输入搜索关键词..."
          className="search-input"
        />
        <span className="result-count">结果: {results.length}</span>
      </div>

      <div className="stats">
        <div className="stat-item">
          <span>搜索耗时:</span>
          <span className="badge">{searchTime.toFixed(2)}ms</span>
        </div>
        <div className="stat-item">
          <span>输入长度:</span>
          <span className="badge">{searchTerm.length}</span>
        </div>
      </div>

      <div className="results-list">
        {results.slice(0, 20).map(item => (
          <div key={item.id} className="result-item">
            <div className="item-header">
              <span className="item-name">{item.name}</span>
              <span className="item-price">¥{item.price}</span>
            </div>
            <div className="item-meta">
              <span className="item-category">{item.category}</span>
              <span className="item-stock">库存:{item.stock}</span>
            </div>
            <div className="item-tags">
              {item.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          </div>
        ))}
        {results.length > 20 && (
          <div className="more-hint">...等{results.length - 20}条</div>
        )}
      </div>
    </div>
  );
};

export default BadSearch;