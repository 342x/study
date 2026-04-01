/**
 * 实现 Promise.any
 * 要求：
 * 1. 返回第一个成功的 promise 的结果
 * 2. 如果全部失败，reject 一个 AggregateError（包含所有错误）
 * 3. 空数组时 reject AggregateError
 */
function myPromiseAny(promises) {
  // 统计失败的数量，如果全部失败则需要返回错误的信息
  let err_completed = 0;
  const AggregateErrorInfo =[];

  return new Promise((resolve,reject)=>{
     if(promises.length === 0){
      reject(new AggregateError([], 'All promises were rejected'));
    }
      promises.forEach((item,index)=>{
        Promise.resolve(item).then(res=>{
          resolve(res)
        }).catch(reason=>{
          err_completed++
          AggregateErrorInfo[index] =reason;
          if(err_completed == promises.length){
            reject(new AggregateError(AggregateErrorInfo,'All promise were rejected'))
          }
        })
      })
  })
}
