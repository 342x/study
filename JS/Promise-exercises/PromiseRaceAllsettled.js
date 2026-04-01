import CustomPromise from "./Promise";

const CustomPromiseAllsettled = (promises) => {
  let results = [];
  let completed = 0;
  return new CustomPromise((resolve, reject) => {
    promises.forEach((promise, index) => {
      Promise.resolve(promise).then((value) => {
        results[index] = {
          status: "fulfilled",
          value,
        };
      }).catch(reason => {
        results[index] = {
          status: "rejected",
          reason,
        };
      }).finally(() => {
        completed++;
        if (completed === promises.length) {
          resolve(results);
        }
      });
    });
  });
};
