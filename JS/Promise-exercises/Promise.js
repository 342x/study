class CustomPromise {
  constructor(excutor) {
    // 状态 初始为pending 成功为： fulfilled 失败为： rejected
    this.state = "pending";
    //  成功的值
    this.result = undefined;
    // 失败的原因
    this.reason = undefined;

    resolve = (result) => {
      if (this.state === "pending") {
        this.state = "fulfilled";
        this.result = result;
      }
    };
    reject = (reason) => {
      if (this.state === "pending") {
        this.state = "rejected";
        this.reason = reason;
      }
    };
    try {
      excutor(resolve, reject);
    } catch (e) {
      reject(e);
    }
  }
}
export default CustomPromise;
