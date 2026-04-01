/**
 * 实现一个带缓存的请求函数
 * @param {Function} requestFn - 原请求函数（返回 Promise）
 * @param {number} ttl - 缓存有效期（毫秒）
 * @returns {Function} - 包装后的函数
 * 
 * 要求：
 * 1. 相同参数的请求在缓存有效期内只发一次
 * 2. 缓存过期后重新请求
 * 3. 并发请求相同参数时，只发一次，共享结果（请求合并）
 * 4. 考虑缓存清理（避免内存泄漏）
 * 
 * 示例：
 * const fetchUser = withCache(fetchUserFromAPI, 5000);
 * fetchUser(1) // 发请求
 * fetchUser(1) // 走缓存
 * fetchUser(2) // 发请求
 */
function withCache(requestFn, ttl) {
 	//  正在进行的请求
 	const pending = new Map();
 	const cacheMap = new Map();
 	return function (...args){
 		//  生成专属的key 
 		const key = JSON.stringfy(args);
 		//  检查是否有相同的请求正在进行
 		if(pending.has(key)){
 			return pending.get(key);
 		}

 		// 检查缓存是否有效
 		const cached = cacheMap.get(key);
 		const expireTime = Date.now();

 		if(cached&&cached.expiry > expireTime){
 			return Promise.resolve(cached);
 		}
 		//发起新的请求
 		const promise = requestFn(...args)
 		 .then(res=>{
 		 	cacheMap.set({
 		 		key,
 		 		expireTime:now+ttl
 		 	})
 		 	// 正在进行的删除
 		 	pedding.delete(key);
 		 	return result;
 		 }).catch(err=>{
 		 	pending.delete(key)
 		 	thorw(err)
 		 })
 		 pending.set(key,promise)
 		 return promise;
 	}
	

}



const mockRequest = (id, delay = 1000) => {
    return new Promise(resolve => {
        console.log(`[请求] 开始请求 id=${id}`);
        setTimeout(() => {
            console.log(`[请求] 完成 id=${id}`);
            resolve({ id, data: `user-${id}` });
        }, delay);
    });
};

// 测试1：基本缓存功能
const cachedRequest = withCache(mockRequest, 3000);

console.log('测试1开始：第一次请求');
cachedRequest(1).then(res => console.log('结果1:', res));

setTimeout(() => {
    console.log('测试1：第二次请求（应在缓存中）');
    cachedRequest(1).then(res => console.log('结果2:', res));
}, 500);
// 预期：只打印一次 "[请求] 开始请求 id=1"
