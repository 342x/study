/**
 * 带超时的 fetch 函数
 * @param {string} url - 请求地址
 * @param {Object} options - fetch 选项
 * @param {number} timeout - 超时时间（毫秒）
 * @returns {Promise} - 如果超时则 reject，否则返回 fetch 结果
 * 
 * 要求：
 * 1. 超时后应该取消请求（使用 AbortController）
 * 2. 超时错误信息：'Request timeout'
 * 3. 如果请求在超时前完成，要清除超时定时器
 */
function fetchWithTimeout(url, options = {}, timeout) {

    let controller = new  AbortController();

    let timer ;

     let timeoutPromise = new Promise((_,reject)=>{
        timer = setTimeout(()=>{
            controller.abort();
            reject('Request timeout')
        },timeout)
     })
     options ={...options,signal:controller.signal};
     return Promise.race([
                 fetch(url,options),
                 timeoutPromise]
        ).finally(()=>clearTimeout(timer))
}