/**
 * 创建一个可取消的 Promise 包装器
 * @param {Promise} promise - 原始 Promise
 * @returns {Object} { promise, cancel }
 * 
 * 要求：
 * 1. 返回一个对象，包含 promise 和 cancel 方法
 * 2. 调用 cancel() 时，返回的 promise 应该 reject 一个 'Canceled' 错误
 * 3. 如果原始 promise 已经完成，cancel 不应该再产生效果
 * 4. 取消后，原始 promise 应该被忽略（不改变状态，不占用内存）
 * 5. 考虑内存泄漏问题（取消后要清理引用）
 */
function makeCancelable(promise) {
	//  是否取消，默认为false  不取消
	let canceldState = false;
	const wrapedPromise = new Promise((resolve,reject)=>{
		promise
		.then(res=>{
			if(canceldState) return;
			resolve(res)
		}).catch(reason=>{
			if (canceled) return; 
			reject(reason)
		})
	})
	const cancel = ()=>{
		canceldState = true;
	}
	return {promise:wrapedPromise,cancel}
}






// 测试1：基本取消功能
const asyncTask = new Promise(resolve => 
    setTimeout(() => resolve('完成'), 2000)
);

const { promise, cancel } = makeCancelable(asyncTask);

promise
    .then(res => console.log('测试1:', res))
    .catch(err => console.log('测试1 取消:', err.message));

setTimeout(() => {
    cancel(); // 1秒后取消
}, 1000);
// 预期：1秒后输出 "测试1 取消: Canceled"








// 测试2：取消后不应该再执行 then
const { promise: p2, cancel: c2 } = makeCancelable(
    new Promise(resolve => setTimeout(() => resolve('完成'), 2000))
);

p2.then(res => console.log('测试2: 不应该执行'));

c2(); // 立即取消
setTimeout(() => {
    console.log('测试2: 2秒后检查 - 应该没有输出');
}, 2000);
// 预期：没有任何输出

// 测试3：重复取消无效
const { promise: p3, cancel: c3 } = makeCancelable(
    new Promise(resolve => setTimeout(() => resolve('完成'), 2000))
);

p3.catch(err => console.log('测试3:', err.message));

c3(); // 第一次取消
c3(); // 第二次取消无效
// 预期：只输出一次 "测试3: Canceled"

// 测试4：已经完成的 Promise 不能被取消
const completedPromise = Promise.resolve('已完成');
const { promise: p4, cancel: c4 } = makeCancelable(completedPromise);

p4.then(res => console.log('测试4:', res));
c4(); // 取消无效
// 预期：输出 "测试4: 已完成"

// 测试5：取消后清理资源（验证内存泄漏）
const bigData = new Array(1000000).fill('data');
const leakPromise = new Promise(resolve => 
    setTimeout(() => resolve(bigData), 2000)
);

const { promise: p5, cancel: c5 } = makeCancelable(leakPromise);
p5.catch(() => console.log('测试5: 已取消'));
c5(); // 取消后，bigData 应该可以被垃圾回收
// 预期：没有内存泄漏