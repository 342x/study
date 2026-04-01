import CustomPromise from "./Promise";

const promiseAll = (promises) =>{
    return new CustomPromise((resolve,reject)=>{
        let results = [];
        let completed = 0;
        if(promises.length === 0){
            resolve(results);
            return;
        }
        promises.forEach((promise,index)=>{
            Promise.resolve(promise).then(res=>{ 
                results[index] = res;
                completed++;
                if(completed === promises.length){
                    resolve(results);
                }
            }).catch(reject)
        })
    })
}