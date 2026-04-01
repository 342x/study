/**
 * 实现带优先级的任务队列
 * @param {number} limit - 最大并发数
 * @returns {Object} { add, start }
 *
 * 要求：
 * 1. add(task, priority): 添加任务，优先级数字越小越先执行（1最高）
 * 2. 高优先级任务可以"插队"到等待队列前面
 * 3. 正在执行的任务不受影响（不能中断）
 * 4. start(): 开始执行队列
 * 5. 支持动态添加任务（调用 add 后，如果当前执行数 < limit，立即执行）
 *
 * 示例：
 * const queue = priorityQueue(2);
 * queue.add(() => delay(1000, 'low'), 3);   // 低优先级
 * queue.add(() => delay(500, 'high'), 1);   // 高优先级插队
 * queue.add(() => delay(800, 'medium'), 2);
 * queue.start().then(console.log);
 * // 执行顺序：high, medium, low
 */
function priorityQueue(limit) {
  /** 任务队列 */
  let tasksQueue = [];
  let countIndex = 0;
  // 当前在执行的任务数量
  let running = 0;
  // 已完成的任务数量
  let completed = 0;
  // 总任务数
  let totalTasks = 0;
  //  开始任务的resolve 和 reject
  let resolveAll = null,
    rejectAll = null;
  const results = [];

  /** 任务队列排序 */
  function sortTaskQueue() {
    return tasksQueue.sort((a, b) => {
      if (a.priority != b.priority) {
        return a.priority - b.priority;
      }
      return a.index - b.index;
    });
  }

  /**
   * 添加任务
   * @param {Function} task 任务
   * @param {Number} priority  优先级
   */
  function add(task, priority) {
    const index = countIndex++;
    totalTasks++;
    const taskPromise = new Promise((resolve, reject) => {
      tasksQueue.push({
        task,
        priority,
        index,
        resolve,
        reject,
      });
    });
    sortTaskQueue();
    return taskPromise;
  }
  function schedule() {
    while (running < limit && tasksQueue.length) {
      const { task, resolve, reject, index } = tasksQueue.shift();
      running++;
      Promise.resolve(task())
        .then((res) => {
          results[index] = res;
          resolve(res);
        })
        .catch((err) => {
          results[index] = err;
          reject(err);
        })
        .finally(() => {
          running--;
          completed++;
          // 如果执行完 抛出结果
          if (completed == totalTasks) {
            resolveAll?.(results);
          }
          schedule();
        });
    }
  }

  /** 开始执行队列 */
  function start() {
    return new Promise((resolve, reject) => {
      resolveAll = resolve;
      rejectAll = reject;
      schedule();
    });
  }

  return { add, start };
}
// 测试
const queue = priorityQueue(2);
queue.add(() => delay(1000, "低"), 3);
queue.add(() => delay(500, "高"), 1);
queue.add(() => delay(800, "中"), 2);

queue.start().then((results) => {
  console.log("正确版本结果:", results); // ['高', '中', '低']
});
