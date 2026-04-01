import { makeAutoObservable,action,computed } from 'mobx';

class CounterStore {
  count = 0;
  loading = false;

  constructor() {
    makeAutoObservable(this);
  }

  // 使用装饰器语法（需要在 Babel 中配置）
  @action
  increment = () => {
    this.count++;
  };

  @action
  decrement = () => {
    this.count--;
  };

  @action
  incrementAsync = () => {
    this.loading = true;
    setTimeout(() => {
      this.count++;
      this.loading = false;
    }, 1000);
  };

  @computed
  get doubleCount() {
    return this.count * 2;
  }
}

// 由于装饰器还在提案阶段，如果不想使用装饰器，可以使用 makeAutoObservable
// 上面的代码等价于：
/*
class CounterStore {
  count = 0;
  loading = false;

  constructor() {
    makeAutoObservable(this);
  }

  increment() {
    this.count++;
  }

  decrement() {
    this.count--;
  }

  incrementAsync() {
    this.loading = true;
    setTimeout(() => {
      this.count++;
      this.loading = false;
    }, 1000);
  }

  get doubleCount() {
    return this.count * 2;
  }
}
*/

export default new CounterStore();