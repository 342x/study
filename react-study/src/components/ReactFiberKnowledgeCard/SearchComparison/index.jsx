import React, { useState } from 'react';
import './SearchComparison.css';
import BadSearch from './BadSearch';
import GoodSearchWithTransition from './GoodSearchWithTransition';

const SearchComparison = () => {
  const [testInput, setTestInput] = useState('');
  
  // 快速输入测试
  const runTest = () => {
    const input = document.querySelector('.test-input');
    if (!input) return;
    
    const text = '手机电脑服装食品家居';
    let index = 0;
    
    const timer = setInterval(() => {
      if (index < text.length) {
        setTestInput(text[index]);
        index++;
      } else {
        clearInterval(timer);
        setTestInput('');
      }
    }, 100);
  };

  return (
    <div className="comparison-container">
      <h1>React useTransition 实战对比</h1>
      
      {/* 测试控制台 */}
      <div className="test-console">
        <h3>🎮 测试控制台</h3>
        <div className="test-controls">
          <button onClick={runTest} className="test-btn">
            模拟快速输入
          </button>
          <span className="current-input">
            当前输入: "{testInput}"
          </span>
        </div>
        <div className="test-instructions">
          <p>💡 分别在两个输入框中快速输入文字，感受区别：</p>
          <ul>
            <li><span className="badge">左侧</span> 直接更新 - 输入会卡顿</li>
            <li><span className="badge">右侧</span> useTransition - 输入流畅，搜索异步</li>
          </ul>
        </div>
      </div>

      <div className="comparison-grid">
        <BadSearch />
        <GoodSearchWithTransition />
      </div>
    </div>
  );
};

export default SearchComparison;