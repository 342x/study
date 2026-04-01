// loaders/remove-console-loader.js
/**
 * Loader 本质就是一个函数
 * 接收源文件内容，返回处理后的内容
 */
module.exports = function(source) {
  console.log('🔧 Loader 正在处理文件...');
  // 移除所有 console.log 语句
  const processed = source.replace(/console\.log\([^;]+\);?/g, '');
  
  return processed;
};