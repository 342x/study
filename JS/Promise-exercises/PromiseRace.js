import CustomPromise from "./Promise";

const CustomPromiseRace = (promises) => {
  return new CustomPromise((resolve, reject) => {
    promises.forEach((promise, index) => {
      Promise.resolve(promise).then(resolve).catch(reject);
    });
  });
};
