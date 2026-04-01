// utils/searchData.js
export const generateLargeDataset = () => {
  console.time('生成数据集');
  const dataset = Array.from({ length: 100000 }, (_, i) => ({
    id: i,
    name: `商品${i} - ${['手机', '电脑', '服装', '食品', '家居'][i % 5]}`,
    category: ['电子产品', '数码', '服装', '食品', '家居'][i % 5],
    price: Math.floor(Math.random() * 9000) + 100,
    stock: Math.floor(Math.random() * 100),
    description: `这是第${i}个商品的详细描述，包含一些搜索关键词如${
      ['苹果', '华为', '小米', '联想', '美的'][i % 5]
    }等等`,
    tags: ['热销', '新品', '推荐', '特价', '限量'].filter(() => Math.random() > 0.5)
  }));
  console.timeEnd('生成数据集');
  return dataset;
};

// 模拟慢速搜索（50ms延迟）
export const slowSearch = (data, keyword) => {
  if (!keyword.trim()) return [];
  
  console.time(`搜索耗时: "${keyword}"`);
  
  // 模拟复杂搜索和排序
  const start = Date.now();
  while (Date.now() - start < 500) {
    // 阻塞50ms，模拟CPU密集型操作
  }
  
  const results = data.filter(item => 
    item.name.toLowerCase().includes(keyword.toLowerCase()) ||
    item.category.toLowerCase().includes(keyword.toLowerCase()) ||
    item.description.toLowerCase().includes(keyword.toLowerCase()) ||
    item.tags.some(tag => tag.includes(keyword))
  );
  
  // 模拟排序
  const sorted = results.sort((a, b) => b.price - a.price);
  
  console.timeEnd(`搜索耗时: "${keyword}"`);
  return sorted;
};