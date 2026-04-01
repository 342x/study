### 一、手写实现篇（基础必会）

#### 1. 手写 Promise.all
**难度：** ⭐⭐  
**时间：** 20分钟  
**考察点：** 计数器、结果数组、错误处理、空数组  
**题目：**
```javascript
/**
 * 实现 Promise.all
 * 要求：
 * 1. 返回一个新的 Promise
 * 2. 所有 promise 成功时，返回结果数组（顺序对应输入顺序）
 * 3. 任意一个失败时，reject 第一个失败的错误
 * 4. 处理空数组：Promise.all([]) 应该 resolve([])
 * 5. 处理非 Promise 值：直接作为成功值
 */
function myPromiseAll(promises) {
  // 你的代码
  return New Promise
}

// 测试用例
const p1 = Promise.resolve(1);
const p2 = 2;
const p3 = new Promise((resolve) => setTimeout(() => resolve(3), 100));

myPromiseAll([p1, p2, p3]).then(console.log); // [1, 2, 3]
myPromiseAll([]).then(console.log); // []
myPromiseAll([p1, Promise.reject('error'), p3]).catch(console.log); // 'error'
```

#### 2. 手写 Promise.race
**难度：** ⭐⭐  
**时间：** 15分钟  
**考察点：** 竞态条件、空数组  
**题目：**
```javascript
/**
 * 实现 Promise.race
 * 要求：
 * 1. 返回第一个改变状态的 promise 的结果
 * 2. 传入空数组时，永远不改变状态（保持 pending）
 * 3. 处理非 Promise 值
 */
function myPromiseRace(promises) {
  // 你的代码
}

// 测试用例
const slow = new Promise(resolve => setTimeout(() => resolve('slow'), 1000));
const fast = new Promise(resolve => setTimeout(() => resolve('fast'), 100));
myPromiseRace([slow, fast]).then(console.log); // 'fast' (100ms后)

myPromiseRace([]).then(() => console.log('永远不会执行'));
```

#### 3. 手写 Promise.allSettled
**难度：** ⭐⭐⭐  
**时间：** 25分钟  
**考察点：** 状态记录、永不 reject  
**题目：**
```javascript
/**
 * 实现 Promise.allSettled
 * 要求：
 * 1. 返回所有 promise 的结果（包括成功和失败）
 * 2. 每个结果格式：{status: 'fulfilled', value} 或 {status: 'rejected', reason}
 * 3. 永不 reject，总是 resolve
 */
function myPromiseAllSettled(promises) {
  // 你的代码
}

// 测试用例
const p1 = Promise.resolve(1);
const p2 = Promise.reject('error');
const p3 = new Promise(resolve => setTimeout(() => resolve(3), 100));

myPromiseAllSettled([p1, p2, p3]).then(console.log);
// [
//   {status: 'fulfilled', value: 1},
//   {status: 'rejected', reason: 'error'},
//   {status: 'fulfilled', value: 3}
// ]
```

#### 4. 手写 Promise.any
**难度：** ⭐⭐⭐  
**时间：** 30分钟  
**考察点：** AggregateError、全部失败  
**题目：**
```javascript
/**
 * 实现 Promise.any
 * 要求：
 * 1. 返回第一个成功的 promise 的结果
 * 2. 如果全部失败，reject 一个 AggregateError（包含所有错误）
 * 3. 空数组时 reject AggregateError
 */
function myPromiseAny(promises) {
  // 你的代码
}

// 测试用例
const p1 = Promise.reject('err1');
const p2 = Promise.reject('err2');
const p3 = Promise.resolve('success');

myPromiseAny([p1, p2, p3]).then(console.log); // 'success'

myPromiseAny([p1, p2]).catch(err => {
  console.log(err instanceof AggregateError); // true
  console.log(err.errors); // ['err1', 'err2']
});
```

---

### 二、并发控制篇（核心能力）

#### 5. 并发限制调度器
**难度：** ⭐⭐⭐⭐  
**时间：** 45分钟  
**考察点：** 递归、计数器、错误处理  
**题目：**
```javascript
/**
 * 实现并发控制函数
 * @param {Array<() => Promise>} tasks - 任务函数数组
 * @param {number} limit - 最大并发数
 * @returns {Promise<Array>} - 所有任务的结果（按输入顺序）
 * 
 * 要求：
 * 1. 同时最多执行 limit 个任务
 * 2. 任意任务失败，整体 reject
 * 3. 结果顺序必须和输入顺序一致
 */
function concurrentLimit(tasks, limit) {
  // 你的代码
}

// 测试用例
const createTask = (id, delay) => () => 
  new Promise(resolve => setTimeout(() => {
    console.log(`task ${id} done`);
    resolve(id);
  }, delay));

const tasks = [
  createTask(1, 1000),
  createTask(2, 500),
  createTask(3, 300),
  createTask(4, 700),
  createTask(5, 100)
];

concurrentLimit(tasks, 2).then(results => {
  console.log(results); // [1,2,3,4,5]（但执行顺序是并发的）
});
// 预期输出顺序：
// task 3 done (300ms)
// task 2 done (500ms)  
// task 5 done (100ms? 注意：任务5在任务3完成后才启动，所以是300+100=400ms)
// task 1 done (1000ms)
// task 4 done (500+700=1200ms)
```

#### 6. 带重试的并发控制
**难度：** ⭐⭐⭐⭐  
**时间：** 40分钟  
**考察点：** 重试策略、错误隔离  
**题目：**
```javascript
/**
 * 实现带重试的并发控制
 * @param {Array<() => Promise>} tasks
 * @param {number} limit - 并发数
 * @param {number} retries - 每个任务最大重试次数
 * @returns {Promise<Array>} - 结果数组
 * 
 * 要求：
 * 1. 任务失败时自动重试，最多 retries 次
 * 2. 重试次数用尽后，该任务标记为失败，但不影响其他任务
 * 3. 最终返回所有任务的结果（包含成功和失败信息）
 */
function concurrentWithRetry(tasks, limit, retries) {
  // 你的代码
}

// 测试用例
let attemptCount = 0;
const flakyTask = () => new Promise((resolve, reject) => {
  attemptCount++;
  if (attemptCount < 3) {
    reject('fail');
  } else {
    resolve('success');
  }
});

concurrentWithRetry([flakyTask], 1, 3).then(console.log);
// 第1次：fail -> 重试
// 第2次：fail -> 重试
// 第3次：success -> [{status: 'fulfilled', value: 'success'}]
```

#### 7. 可取消的并发队列
**难度：** ⭐⭐⭐⭐⭐  
**时间：** 60分钟  
**考察点：** AbortController、取消传播  
**题目：**
```javascript
/**
 * 实现可取消的并发队列
 * @returns {Object} { add, start, cancel }
 * 
 * 要求：
 * 1. add(task): 添加任务到队列
 * 2. start(limit): 开始执行，并发数 limit
 * 3. cancel(): 取消所有正在执行和等待的任务
 * 4. 取消的任务应该 reject 一个 'Canceled' 错误
 */
function createCancelableQueue() {
  // 你的代码
}

// 测试用例
const queue = createCancelableQueue();
queue.add(() => fetch('/api/1'));
queue.add(() => fetch('/api/2'));
queue.add(() => fetch('/api/3'));

const promise = queue.start(2);

setTimeout(() => {
  queue.cancel(); // 2秒后取消所有任务
}, 2000);

promise.catch(err => {
  console.log(err.message); // 'Canceled'
});
```

---

### 三、实际场景篇（工程能力）

#### 8. 请求缓存（带过期时间）
**难度：** ⭐⭐⭐  
**时间：** 30分钟  
**考察点：** 缓存策略、并发请求合并  
**题目：**
```javascript
/**
 * 实现一个带缓存的请求函数
 * @param {Function} requestFn - 原请求函数
 * @param {number} ttl - 缓存有效期（毫秒）
 * @returns {Function} - 包装后的函数
 * 
 * 要求：
 * 1. 相同参数的请求在缓存有效期内只发一次
 * 2. 缓存过期后重新请求
 * 3. 并发请求相同参数时，只发一次，共享结果
 */
function withCache(requestFn, ttl) {
  // 你的代码
}

// 测试用例
const fetchUser = withCache(async (id) => {
  console.log(`fetching user ${id}`);
  return { id, name: `User${id}` };
}, 5000);

// 第一次调用，发请求
fetchUser(1).then(console.log); // fetching user 1

// 第二次调用，走缓存
fetchUser(1).then(console.log); // 不打印 fetching

// 并发调用，只发一次
Promise.all([
  fetchUser(2),
  fetchUser(2),
  fetchUser(2)
]); // 只打印一次 fetching user 2
```

#### 9. Promise 超时包装器
**难度：** ⭐⭐  
**时间：** 20分钟  
**考察点：** race、超时清理  
**题目：**
```javascript
/**
 * 为 Promise 添加超时功能
 * @param {Promise} promise - 原始 Promise
 * @param {number} timeout - 超时时间（毫秒）
 * @param {string} errorMsg - 超时错误信息
 * @returns {Promise}
 * 
 * 要求：
 * 1. 超时后 reject，错误信息为 errorMsg
 * 2. 超时后要清除定时器，避免内存泄漏
 * 3. 原始 promise 完成后要清除超时定时器
 */
function timeoutWrapper(promise, timeout, errorMsg = 'timeout') {
  // 你的代码
}

// 测试用例
const slowPromise = new Promise(resolve => setTimeout(() => resolve('done'), 2000));
timeoutWrapper(slowPromise, 1000, '请求超时')
  .catch(err => console.log(err)); // '请求超时'
```

#### 10. Promise 队列（串行执行）
**难度：** ⭐⭐⭐  
**时间：** 25分钟  
**考察点：** reduce、异步迭代  
**题目：**
```javascript
/**
 * 实现一个串行执行队列
 * @param {Array<() => Promise>} tasks
 * @returns {Promise<Array>} - 按顺序返回所有结果
 * 
 * 要求：
 * 1. 任务一个一个执行，前一个完成才执行下一个
 * 2. 任意任务失败，整体 reject，后续任务不执行
 * 3. 结果顺序与任务顺序一致
 */
function serialQueue(tasks) {
  // 你的代码
}

// 测试用例
const tasks = [
  () => Promise.resolve(1),
  () => new Promise(resolve => setTimeout(() => resolve(2), 100)),
  () => Promise.resolve(3)
];

serialQueue(tasks).then(console.log); // [1,2,3] (耗时100ms)
```

#### 11. 可暂停的 Promise
**难度：** ⭐⭐⭐⭐  
**时间：** 40分钟  
**考察点：** 状态控制、事件监听  
**题目：**
```javascript
/**
 * 创建一个可暂停的 Promise
 * @param {Function} executor - 标准的 Promise executor
 * @returns {Object} { promise, pause, resume }
 * 
 * 要求：
 * 1. pause(): 暂停 Promise 执行（不 resolve 也不 reject）
 * 2. resume(): 恢复执行
 * 3. 暂停期间不消耗资源（不占用事件循环）
 */
function createPausablePromise(executor) {
  // 你的代码
}

// 测试用例
const { promise, pause, resume } = createPausablePromise((resolve) => {
  setTimeout(() => {
    resolve('done');
  }, 3000);
});

pause(); // 暂停
setTimeout(() => resume(), 5000); // 5秒后恢复
promise.then(console.log); // 8秒后输出 'done'
```

#### 12. 带优先级的 Promise 队列
**难度：** ⭐⭐⭐⭐⭐  
**时间：** 50分钟  
**考察点：** 优先级队列、调度算法  
**题目：**
```javascript
/**
 * 实现带优先级的任务队列
 * @param {number} limit - 并发数
 * @returns {Object} { add, start }
 * 
 * 要求：
 * 1. add(task, priority): 添加任务，优先级数字越小越先执行
 * 2. 高优先级任务可以"插队"到等待队列前面
 * 3. 正在执行的任务不受影响
 */
function priorityQueue(limit) {
  // 你的代码
}

// 测试用例
const queue = priorityQueue(2);
queue.add(() => delay(1000, 'low'), 3);   // 低优先级
queue.add(() => delay(500, 'medium'), 2); // 中优先级
queue.add(() => delay(100, 'high'), 1);   // 高优先级

queue.start().then(console.log);
// 执行顺序：
// 1. high (优先级1)
// 2. medium (优先级2) 或 high 完成后启动
// 3. low (优先级3)
```

---

### 四、错误处理篇（进阶能力）

#### 13. 自动重试（指数退避）
**难度：** ⭐⭐⭐  
**时间：** 30分钟  
**考察点：** 重试策略、延迟计算  
**题目：**
```javascript
/**
 * 实现指数退避重试
 * @param {Function} fn - 返回 Promise 的函数
 * @param {Object} options
 * @param {number} options.maxRetries - 最大重试次数
 * @param {number} options.baseDelay - 基础延迟（毫秒）
 * @param {boolean} options.jitter - 是否添加随机抖动
 * @returns {Promise}
 * 
 * 要求：
 * 1. 失败后等待 baseDelay * 2^尝试次数
 * 2. 如果 jitter=true，延迟时间增加随机值
 */
function retryWithBackoff(fn, options) {
  // 你的代码
}

// 测试用例
let attempt = 0;
const flakyFn = () => {
  attempt++;
  if (attempt < 4) {
    return Promise.reject('fail');
  }
  return Promise.resolve('success');
};

retryWithBackoff(flakyFn, { maxRetries: 5, baseDelay: 100, jitter: true })
  .then(console.log); // 'success'
// 重试时间：100ms, 200ms, 400ms, 800ms...
```

#### 14. 错误分类处理
**难度：** ⭐⭐⭐  
**时间：** 25分钟  
**考察点：** 错误类型判断、策略模式  
**题目：**
```javascript
/**
 * 实现错误分类处理器
 * @param {Promise} promise
 * @param {Object} handlers - 不同类型的错误处理函数
 * @returns {Promise}
 * 
 * 要求：
 * 1. 根据错误类型调用对应的 handler
 * 2. 未匹配的错误走默认 handler
 * 3. handler 可以返回值或抛出错误
 */
function handleErrors(promise, handlers) {
  // 你的代码
}

// 测试用例
class NetworkError extends Error {}
class AuthError extends Error {}
class ValidationError extends Error {}

const apiCall = Promise.reject(new AuthError('token expired'));

handleErrors(apiCall, {
  [NetworkError.name]: (err) => 'network fallback',
  [AuthError.name]: (err) => {
    console.log('redirect to login');
    throw err; // 重新抛出
  },
  default: (err) => 'unknown error'
}).catch(err => {
  console.log(err.message); // 'token expired'
});
```

#### 15. 全局未捕获 Promise 错误监控
**难度：** ⭐⭐  
**时间：** 15分钟  
**考察点：** 事件监听、错误上报  
**题目：**
```javascript
/**
 * 实现全局未捕获 Promise 错误监控
 * @param {Function} reportFn - 上报函数
 * @returns {Function} - 取消监听的函数
 * 
 * 要求：
 * 1. 捕获所有未处理的 Promise rejection
 * 2. 调用 reportFn 上报错误信息
 * 3. 返回一个函数，调用后取消监听
 */
function monitorUnhandledRejections(reportFn) {
  // 你的代码
}

// 测试用例
const cancel = monitorUnhandledRejections((err) => {
  console.log('上报错误:', err);
});

// 一个没有被 catch 的 rejection
Promise.reject('some error');

cancel(); // 取消监听
Promise.reject('this will not be reported');
```

---

