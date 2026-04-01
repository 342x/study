const { merge } = require("webpack-merge");
const common = require("./webpack.common.js");
const dev = require('./webpack.dev.js');
const mergeList = merge(common, dev);

console.log('Webpack配置加载成功');

// 检查 CSS 规则
const cssRule = mergeList.module.rules.find(r => 
  r.test && r.test.toString().includes('css')
);

console.log('CSS 规则结构:');
console.log('- 是否有 oneOf:', Array.isArray(cssRule.oneOf));
if (cssRule.oneOf) {
  console.log('- oneOf 规则数量:', cssRule.oneOf.length);
  cssRule.oneOf.forEach((rule, index) => {
    console.log(`  [${index}] test:`, rule.test ? rule.test.toString() : '无');
    const hasModules = rule.use && rule.use.some(u => 
      u.loader === 'css-loader' && u.options?.modules
    );
    console.log(`  [${index}] 是否启用 CSS Modules:`, hasModules);
  });
}