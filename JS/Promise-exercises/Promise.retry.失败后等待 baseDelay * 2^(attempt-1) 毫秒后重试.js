/**
 * 实现异步任务重试（指数退避）
 * @param {Function} fn - 返回 Promise 的函数
 * @param {Object} options - 配置选项
 * @param {number} options.maxRetries - 最大重试次数（默认3）
 * @param {number} options.baseDelay - 基础延迟（毫秒，默认1000）
 * @param {boolean} options.jitter - 是否添加随机抖动（默认true）
 * @param {Function} options.onRetry - 每次重试前的回调 (error, attempt) => {}
 * @returns {Promise} - 最终结果
 *
 * 要求：
 * 1. 失败后等待 baseDelay * 2^(attempt-1) 毫秒后重试
 * 2. 如果 jitter=true，延迟时间增加 ±50% 的随机抖动
 * 3. 达到最大重试次数后，抛出最后一次的错误
 * 4. 支持 onRetry 回调，用于日志记录
 *
 * 示例：
 * await retry(
 *   () => fetch('/api/unstable'),
 *   { maxRetries: 5, baseDelay: 1000, jitter: true }
 * );
 */
function retry(fn, options = {}) {
  const {
    maxRetries = 3,
    baseDelay = 1000,
    jitter = false,
    onRetry = () => {},
  } = options;
  return new Promise((resolve, reject) => {
    // 重试次数
    let retries = 0;
    let timer;
    function running() {
      if (timer) clearTimeout(timer);
      return Promise.resolve(fn())
        .then(resolve)
        .catch((error) => {
          let delayTime;
          if (retries < maxRetries) {
            retries++;
            delayTime = baseDelay * Math.pow(2, retries - 1);
            delayTime = jitter ? delayTime * (0.5 + Math.random()) : delayTime;
            onRetry?.(error, retries);
            timer = setTimeout(() => {
              running();
            }, delayTime);
          } else {
            reject(error);
          }
        });
    }
    running();
  });
}

// 测试1：基本重试（成功）
let attempt1 = 0;
const fn1 = async () => {
  attempt1++;
  console.log(`尝试第 ${attempt1} 次`);
  if (attempt1 < 3) {
    throw new Error(`失败 ${attempt1}`);
  }
  return "成功";
};

retry(fn1, { maxRetries: 5, baseDelay: 500 })
  .then((res) => console.log("测试1结果:", res))
  .catch((err) => console.log("测试1错误:", err));
// 预期：尝试3次后成功

// 测试2：超过最大重试次数
let attempt2 = 0;
const fn2 = async () => {
  attempt2++;
  console.log(`尝试第 ${attempt2} 次`);
  throw new Error(`失败 ${attempt2}`);
};

retry(fn2, { maxRetries: 3, baseDelay: 500 })
  .then((res) => console.log("不应该成功"))
  .catch((err) => console.log("测试2错误:", err.message));
// 预期：尝试3次后抛出最后一次错误

// 测试3：指数退避验证
let attempt3 = 0;
const fn3 = async () => {
  attempt3++;
  console.log(`尝试第 ${attempt3} 次`, new Date().toISOString());
  if (attempt3 < 4) {
    throw new Error(`失败 ${attempt3}`);
  }
  return "成功";
};

retry(fn3, { maxRetries: 5, baseDelay: 1000, jitter: false }).then((res) =>
  console.log("测试3结果:", res),
);
// 预期：等待时间 0s, 1s, 2s, 4s, 8s

// 测试4：抖动验证
let attempt4 = 0;
const fn4 = async () => {
  attempt4++;
  console.log(`尝试第 ${attempt4} 次`);
  throw new Error(`失败 ${attempt4}`);
};

retry(fn4, { maxRetries: 3, baseDelay: 1000, jitter: true }).catch(() => {});
// 预期：每次等待时间在 500-1500ms, 1000-3000ms, 2000-6000ms 之间

// 测试5：onRetry 回调
let attempt5 = 0;
const fn5 = async () => {
  attempt5++;
  if (attempt5 < 3) {
    throw new Error(`失败 ${attempt5}`);
  }
  return "成功";
};

retry(fn5, {
  maxRetries: 3,
  baseDelay: 500,
  onRetry: (err, attempt) => {
    console.log(`第 ${attempt} 次重试，错误:`, err.message);
  },
}).then((res) => console.log("测试5结果:", res));
// 预期：打印两次重试日志
