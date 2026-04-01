/**
 * 实现 Promise.all
 * 要求：
 * 1. 返回一个新的 Promise
 * 2. 所有 promise 成功时，返回结果数组（顺序对应输入顺序）
 * 3. 任意一个失败时，reject 第一个失败的错误
 * 4. 处理空数组：Promise.all([]) 应该 resolve([])
 * 5. 处理非 Promise 值：直接作为成功值
 */

function myPromiseAll (promises){
	return new Promise((resolve,reject)=>{
		if(promises.length === 0){
			resolve([]);
		}
		// 存放结果
		const results = [];
		// 统计已经计算的数量
		let completed = 0;
		promises.forEach((promise,index)=>{
			
			Promise.resolve(promise)
			.then(value=>{
				results[index]=value;
			}).catch(err=>{
				reject(err);
			}).finally(()=>{
				completed++;
				if(completed ==promises.length){
					resolve(results);
				}
			})

		})

	})
}

const p1 = Promise.resolve(1);
const p2 = 2;
const p3 = new Promise((resolve) => setTimeout(() => resolve(3), 100));

myPromiseAll([p1, p2, p3]).then(console.log); // [1, 2, 3]
myPromiseAll([]).then(console.log); // []
myPromiseAll([p1, Promise.reject('error'), p3]).catch(console.log); // 'error'