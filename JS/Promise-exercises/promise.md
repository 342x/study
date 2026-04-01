
1.  简单解释一下，为什么我们需要 Promise？它解决了什么问题？
- 在过往的编程中有一些嵌套的回调函数，容易总成回调地狱。Promise就是一个状态机，它有三个状态，pending/fulillied/rejected，且状态是不可逆的。主要解决了回掉地狱的问题，能够让代码更加的清晰和易于维护。

2. 假设我们有一个 Promise 对象，已经在代码执行过程中变成了 fulfilled 状态。此时，如果再调用这个 Promise 的 reject 方法，会发生什么？或者说，状态不可逆在实际代码中意味着什么？ 

 - 静默失败——后续的 resolve 或 reject 会被忽略，不会抛出错误，但也不再产生任何效果。

 3. 假设有一个已经 resolve 的 Promise，如果在它后面调用 .catch 方法，会触发吗？为什么？
  - 会触发catch方法，但是不会触发catch的回调函数。.catch方法 = .then(undefined, onRejected),resolve会直接跳过当前的onRejected 直接进入下一个.then的onFulfilled,所以.catch不会执行

4. 看一段代码，会输出什么？为什么？
```js
console.log(1);
new Promise((resolve, reject) => {
  console.log(2);

  resolve();
  console.log(3);
}).then(() => {
  console.log(4);
});
console.log(5);
```
 - 输出顺序为：  1 2 3 5 4 ，Promise构造函数内部是同步的，所以会立即执行，然后输出5，最后执行.then（微任务） 4 
 5.  Promise.all、Promise.race、Promise.allSettled 和 Promise.any 有什么区别？分别在什么场景下使用？
 - 
    1. Promise.all 会等待所有的promise都resolve之后才会有结果，如果有一个失败的则就会变为失败。
    2. Promise.race 是会看哪个promise先改变状态的，哪个先改变用哪个的
    3. Promise.allSettled 会等待所有的promise都有结果之后才会结束，他是不管状态的成功和失败的
    4. Promise.any 会等待第一个成功的promise，失败的promise会被忽略。
  6. 请写一段代码，使用 Promise.all 模拟一个场景：需要同时请求用户信息和用户设置，两者都成功后才进行下一步处理（比如渲染页面），如果任何一个失败，则捕获错误并提示用户。
  你可以假设有两个现成的函数： 
    1. fetchUserInfo() 返回一个 Promise，模拟获取用户信息
    2. fetchUserSettings() 返回一个 Promise，模拟获取用户设置
```js
Promise.all([fetchUserInfo(),fetchUserSettings()])
.then(([userInfo,userSettings])=>{
  console.log(userInfo,userSettings);  
})
.catch((err)=>{
    console.log(err);
})
```
7. 使用 Promise.race 如果用它来实现一个请求超时控制，你会怎么写？比如：一个 AJAX 请求如果在 3 秒内没有返回，就视为超时并提示用户。

```js
Promise.race([
    fetchInfo(),
    new Promise((resolve,reject)=>{
        setTimeout(()=>reject(new Error('超时')),3000)
    })
]).then(res=>{
    console.log(res)
}).cath(err){
    // 超时提示
    console.log(err)
    alert('超时')
}
```
8. 手写一个简单的 Promise.all 吗？不需要考虑全部细节（比如传入空数组、传入非 Promise 项等边界情况可以忽略），但核心逻辑要体现出来：接收一个 Promise 数组，返回一个新的 Promise，全部成功则 resolve 结果数组，任一失败则 reject 第一个错误
```js
const CustomPromiseAll = (promises) =>{

    return new Promise((resolve,reject)=>{

        let results = [];
        let completed = 0 ;
        promises.forEatch((promise,index)=>{
            Promise.resolve(promise).then(res=>{
                results[index] = res;
                complted++;
                  if (completed === promises.length) {
                    resolve(results);  // 所有成功才 resolve
                }
            }).catch(err=>{
                reject(err)
            })
        })
    })
}




```
9. 假设有8个异步请求需要发送，但为了不给服务器造成太大压力，我们希望最多同时并发3个。当其中任何一个请求完成后，就立即从剩下的请求中取出下一个开始执行。你能用 Promise 实现一个这样的调度器吗？可以简单描述一下思路，或者写伪代码。
函数签名大概是这样的：

```js
function concurrentControl(tasks, limit) {
  // tasks: 一个数组，每个元素是一个返回 Promise 的函数
  // limit: 最大并发数
  // 返回一个 Promise，当所有任务完成后 resolve 所有结果
}

```
 - 答：
 ```js
 function concurrentControl(tasks, limit) {
   // 当前正在执行任务的数量
    return  new Promise((resovle,rejected)=>{
        // 结果列表
     const results = [];
     // 当前在执行的任务长度
     const runingLen = 0 ;
    //  下一个要执行的任务的索引
     const nextIndex = 0 ;
     // 封装一个方法 当一个执行完之后执行另外一个
     function runOneTask(){
        // //   要执行的任务
        while(runingLen < limit && nextIndex < tasks.length){
            const runintTaskIndex = nextIndex++;
             const runingTaskDetail  = tasks[nextIndex];
            runningLen++;
            Promise.resolve(runingTaskDetail())
            .then(res=>results[runintTaskIndex] = {state:'fuilflled',value:res})
            .catch(err=> results[runintTaskIndex] = {state:'rejected',err:err})
            .finally(()=>{runinngLen--;run();})
        }
     }
     run();

    })

}

 ```
10. 在一个复杂的异步流程中，如果多个 then 里都有可能抛出错误，你会如何集中处理这些错误？then 的第二个参数（onRejected）和 .catch 有什么区别？你更推荐使用哪种方式？ 
 - 答： 
     1. 如何集中处理这些错误，可在刚才的回答中将results拆为2个状态，一个成功的一个失败的，最后在统一处理失败的逻辑。
     2. 区别：两者其实没有根本的区别，因为.catch其实就是.then(undefined,rejected)的写法。 更推荐第二种写法，因为第二种写法更加清晰，更容易梳理。

11. 并发控制场景，一个 Promise 链的场景下如何处理多错误？这段代码会输出什么？为什么？
```js
doSomething()
  .then(() => {
    throw new Error('错误1');
  })
  .then(() => {
    throw new Error('错误2');
  })
  .then(() => {
    throw new Error('错误3');
  })
  .catch(err => {
    console.log('捕获到:', err.message);
  });
```
 - 答： 会输出 错误1 ，因为会直接rejected掉，忽略23 。

12. 如果我想在捕获错误后还能继续执行后面的 .then，应该怎么做？比如：
```js
doSomething()
  .then(() => {
    throw new Error('错误1');
  })
  .catch(err => {
    console.log('修复错误');
    // 在这里做什么可以让后面的 .then 继续执行？
  })
  .then(() => {
    console.log('这个还能执行吗？');
  });
  ```
  - 答：
    1.  .catch 回调中 返回一个值（或 Promise.resolve），则新的 Promise 变为 fulfilled，后续的 .then 会执行

    2.  .catch 回调中 抛出错误 或 返回一个 rejected Promise，则新的 Promise 变为 rejected，后续的 .then 不会执行，继续进入下一个 .catch

    3.  .catch 回调中 没有 return（即返回 undefined），相当于返回 undefined，也是一个普通值，所以也会变为 fulfilled

13. ```js
function fetchUserData(userId) {
  return fetch(`/api/users/${userId}`)
    .then(response => {
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      return response.json();
    })
    .catch(err => {
      // 这里应该怎么写？
      // 1. 如果是 404，返回 null（用户不存在）
        if(err.sattus == 404){
            return null ;
        }

      // 2. 如果是 500，记录日志并重新抛出
             if(err.status == 500){
            logInfo(err)
        }

    });
}
```

// 练习实现：
- Promise.all/race/any/allSettled
- 并发控制（带取消功能）
- Promise 链的中断和恢复
- 带超时的 fetch 封装
// 掌握：
- 区分 Error 类型（TypeError, RangeError, 自定义错误）
- 错误监控和上报的最佳实践
- 重试策略（指数退避、最大重试次数）
- 错误恢复模式（降级方案）
// 理解并实现：
- 异步队列（生产者-消费者）
- 限流/节流/防抖的 Promise 版本
- 可暂停/可取消的异步任务
- 请求缓存和去重

