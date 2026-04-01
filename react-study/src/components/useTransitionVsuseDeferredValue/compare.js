import React, { useState, useTransition, useDeferredValue, memo } from 'react';

// 1. useTransition Demo - 标记整个状态更新为"过渡"
const TransitionDemo = () => {
  const [searchText, setSearchText] = useState('');
  const [filteredList, setFilteredList] = useState([]);
  const [isPending, startTransition] = useTransition();
  
  // 模拟大数据列表
  const allItems = Array.from({ length: 20000 }, (_, i) => `项目 ${i + 1}`);
  
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchText(value); // 紧急更新：输入框要立即响应
    
    // 过渡更新：过滤列表可以慢一点
    startTransition(() => {
      const filtered = allItems.filter(item => 
        item.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredList(filtered);
    });
  };
  
  return (
    <div style={{ padding: 20 }}>
      <h2>1. useTransition 示例</h2>
      <input
        type="text"
        value={searchText}
        onChange={handleSearch}
        placeholder="搜索..."
        style={{ width: 300, padding: 8 }}
      />
      
      {/* isPending 表示过渡更新正在进行 */}
      {isPending && <div style={{ color: 'blue' }}>正在更新列表...</div>}
      
      <div style={{ 
        marginTop: 20, 
        height: 300, 
        overflow: 'auto',
        border: '1px solid #ccc',
        padding: 10
      }}>
        {filteredList.map(item => (
          <div key={item}>{item}</div>
        ))}
      </div>
    </div>
  );
};

// 2. useDeferredValue Demo - 延迟某个值的更新
const DeferredValueDemo = () => {
  const [searchText, setSearchText] = useState('');
  
  // 延迟更新 searchText
  const deferredSearchText = useDeferredValue(searchText);
  
  // 模拟大数据列表
  const allItems = Array.from({ length: 20000 }, (_, i) => `项目 ${i + 1}`);
  
  // 使用延迟后的值进行过滤
  const filteredList = allItems.filter(item => 
    item.toLowerCase().includes(deferredSearchText.toLowerCase())
  );
  
  // 判断是否在延迟中
  const isStale = deferredSearchText !== searchText;
  
  return (
    <div style={{ padding: 20 }}>
      <h2>2. useDeferredValue 示例</h2>
      <input
        type="text"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        placeholder="搜索..."
        style={{ width: 300, padding: 8 }}
      />
      
      {/* 显示旧值时的提示 */}
      {isStale && <div style={{ color: 'orange' }}>列表正在后台更新...</div>}
      
      <div style={{ 
        marginTop: 20, 
        height: 300, 
        overflow: 'auto',
        border: '1px solid #ccc',
        padding: 10,
        opacity: isStale ? 0.7 : 1
      }}>
        {filteredList.map(item => (
          <div key={item}>{item}</div>
        ))}
      </div>
    </div>
  );
};

// 3. 复杂组件 + memo 配合 useDeferredValue
const HeavyList = memo(({ text }) => {
  console.log('HeavyList 渲染, text:', text);
  
  // 模拟耗时渲染
  const items = Array.from({ length: 5000 }, (_, i) => `${text} - 结果 ${i}`);
  
  return (
    <ul style={{ height: 200, overflow: 'auto', border: '1px solid #eee' }}>
      {items.map(item => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
});

const AdvancedDemo = () => {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  
  return (
    <div style={{ padding: 20 }}>
      <h2>3. 结合 memo 的高级用法</h2>
      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="输入搜索内容..."
        style={{ width: 300, padding: 8 }}
      />
      
      <p>当前输入: {query}</p>
      <p>延迟后的值: {deferredQuery}</p>
      
      {/* 只有 deferredQuery 变化时 HeavyList 才会重新渲染 */}
      <HeavyList text={deferredQuery} />
      
      <div style={{ marginTop: 10, fontSize: 12, color: '#666' }}>
        <div>✅ 输入框立即响应</div>
        <div>✅ HeavyList 只会在延迟值变化时重新渲染</div>
        <div>✅ 输入过程中列表不会卡顿</div>
      </div>
    </div>
  );
};

// 4. 对比演示 - 没有优化的版本
const BadDemo = () => {
  const [searchText, setSearchText] = useState('');
  
  // 直接过滤 - 会导致输入卡顿
  const allItems = Array.from({ length: 20000 }, (_, i) => `项目 ${i + 1}`);
  const filteredList = allItems.filter(item => 
    item.toLowerCase().includes(searchText.toLowerCase())
  );
  
  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ color: 'red' }}>❌ 没有优化的版本</h2>
      <input
        type="text"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        placeholder="试试输入，会很卡..."
        style={{ width: 300, padding: 8 }}
      />
      
      <div style={{ 
        marginTop: 20, 
        height: 300, 
        overflow: 'auto',
        border: '1px solid red',
        padding: 10
      }}>
        {filteredList.map(item => (
          <div key={item}>{item}</div>
        ))}
      </div>
      
      <p style={{ color: 'red' }}>
        ⚠️ 每次输入都会重新过滤20000条数据，导致输入卡顿
      </p>
    </div>
  );
};
export {TransitionDemo,DeferredValueDemo,AdvancedDemo,BadDemo}