/**
 * 实现 Promise.allSettled
 * 要求：
 * 1. 返回所有 promise 的结果（包括成功和失败）
 * 2. 每个结果格式：{status: 'fulfilled', value} 或 {status: 'rejected', reason}
 * 3. 永不 reject，总是 resolve
 */
function myPromiseAllSettled(promises) {
 	//  存放结果
 	let completed = 0;
 	const results = [];
 	return new Promise((resolve,reject)=>{
 		promises.forEach((item,index)=>{
 			Promise.resolve(item).then(res=>{
 				results[index] = {status:'fulfilled',value:res};
 			}).catch(reason=>{
 				results[index] = {status:'rejected',reason};
 			}).finally(()=>{
 				completed++
 				if(completed == promises.length){
 					resolve(results)
 				}
 			})
 		})

 	})
}