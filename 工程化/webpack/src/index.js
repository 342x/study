// src/index.js - 入口文件
import { add } from './math.js';

console.log('App started');

// 异步加载
import('./async-module.js').then(module => {
  console.log('Async loaded:', module.default);
});

const result = add(5, 3);
console.log('Result:', result);