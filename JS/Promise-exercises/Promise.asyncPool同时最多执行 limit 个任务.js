/**
 * 实现并发控制函数
 * @param {Array<() => Promise>} tasks - 任务函数数组（每个任务是一个返回 Promise 的函数）
 * @param {number} limit - 最大并发数
 * @returns {Promise<Array>} - 所有任务的结果（按输入顺序）
 * 
 * 要求：
 * 1. 同时最多执行 limit 个任务
 * 2. 当有任务完成时，立即从剩余任务中取出下一个执行
 * 3. 任意任务失败，整体 reject（一旦失败就不再执行剩余任务）
 * 4. 结果数组的顺序必须和输入 tasks 的顺序一致
 * 5. 处理空数组的情况
 */

function concurrentLimit(tasks, limit) {
	return new Promise((resolve,reject)=>{
		//  用来储存结果
	    const results = [];
		// 下一个要执行的任务索引
	    let nextIndex = 0 ;
	    //  当前任务队列的数量
	    let running = 0;
	    //  表示已经完成的任务数量
	    let completed = 0 ;
	    //  空数组处理
	 	if(tasks.length === 0){
	 		resolve([])
	 	}

	    function run(){
	    	while(running < limit && nextIndex<tasks.length){
	    		let taskIndex = nextIndex++;
	    		// 当前任务：
	    		let task = tasks[taskIndex];
	    		Promise.resolve(task())
	    		.then(res=>{
	    			results[taskIndex] = res;
	    			running -- ;
	    			completed++
	    			if(completed == tasks.length){
	    				resolve(results)
	    			}
	    			run();

	    		}).catch(reason=>{
	    			reject(reason)
	    		})
	    	}
	    }
	    run();
	})

}

// 辅助函数：创建延迟任务
const createTask = (id, delay, shouldFail = false) => () => 
    new Promise((resolve, reject) => {
        console.log(`任务 ${id} 开始`);
        setTimeout(() => {
            if (shouldFail) {
                console.log(`任务 ${id} 失败`);
                reject(`任务 ${id} 失败`);
            } else {
                console.log(`任务 ${id} 完成`);
                resolve(id);
            }
        }, delay);
    });

// 测试1：基本并发控制
const tasks1 = [
    createTask(1, 1000),
    createTask(2, 500),
    createTask(3, 300),
    createTask(4, 700),
    createTask(5, 100)
];

console.log('测试1开始：并发数2');
concurrentLimit(tasks1, 2).then(results => {
    console.log('测试1结果:', results); // [1,2,3,4,5]
});
// 预期输出顺序：
// 任务 1 开始 (第1个)
// 任务 2 开始 (第2个)
// 任务 3 完成 (300ms) -> 任务 3 开始
// 任务 2 完成 (500ms) -> 任务 4 开始
// 任务 5 完成 (100ms? 任务3完成后启动，300+100=400ms)
// 任务 1 完成 (1000ms)
// 任务 4 完成 (500+700=1200ms)

// 测试2：错误处理 - 应该立即 reject，不再执行后续任务
const tasks2 = [
    createTask(1, 1000),
    createTask(2, 500, true), // 这个会失败
    createTask(3, 300),
    createTask(4, 700)
];

console.log('测试2开始：错误处理');
concurrentLimit(tasks2, 2).catch(err => {
    console.log('测试2捕获错误:', err); // '任务 2 失败'
});
// 预期：任务2失败后，任务3和4不应该执行

// 测试3：空数组
console.log('测试3开始：空数组');
concurrentLimit([], 3).then(results => {
    console.log('测试3结果:', results); // []
});

// 测试4：limit 大于任务数
const tasks4 = [
    createTask(1, 100),
    createTask(2, 200)
];
console.log('测试4开始：limit=5 > 任务数');
concurrentLimit(tasks4, 5).then(results => {
    console.log('测试4结果:', results); // [1,2]
});

// 测试5：验证顺序保持
const tasks5 = [
    createTask('A', 300),
    createTask('B', 100),
    createTask('C', 200)
];
console.log('测试5开始：验证顺序');
concurrentLimit(tasks5, 2).then(results => {
    console.log('测试5结果:', results); // ['A','B','C'] 注意顺序，不是完成顺序
});