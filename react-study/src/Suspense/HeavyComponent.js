// HeavyComponent.js
import React from 'react';

const HeavyComponent = () => {
  // 模拟重量级计算
  const items = Array.from({ length: 1000 }, (_, i) => ({
    id: i,
    text: `项目 ${i + 1}`,
    value: Math.random() * 100
  }));

  return (
    <div style={styles.container}>
      <h2>重量级组件</h2>
      <p>这个组件包含了大量数据，使用懒加载来优化性能</p>
      <div style={styles.grid}>
        {items.map(item => (
          <div key={item.id} style={styles.card}>
            <h3>{item.text}</h3>
            <p>值: {item.value.toFixed(2)}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    marginTop: '20px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '10px',
    marginTop: '20px'
  },
  card: {
    padding: '10px',
    backgroundColor: 'white',
    borderRadius: '4px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  }
};

export default HeavyComponent;