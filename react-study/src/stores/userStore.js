import {
  makeObservable,
  observable,
  action,
  computed,
  flow,
  trace,
  spy,
} from "mobx";
import { computedFn } from "mobx-utils";

// spy((event) => {
//   console.log(event, "===>");
// });
class UserStore {
  // 状态
  parent = null;
  users = [];
  count = 0;
  loading = false;
  error = null;
  filter = "";
  userInfo = {
    name: "机构共享库的使用",
    profile: {
      age: 25,
      city: "Beijing",
    },
  };

  constructor(parent) {
    this.parent = parent;
    makeObservable(this, {
      // 状态 - observable
      userInfo: observable,
      users: observable,
      loading: observable,
      error: observable,
      filter: observable,
      count: observable,

      // 派生值 - computed
      getUserProfile: computed,
      filteredUsers: computed,
      totalUsers: computed,
      getCount: computed,
      // 同步方法 - action
      setFilter: action,
      addUser: action,
      addCount: action.bound,
      updateUser: action.bound, // 绑定 this

      // 异步方法 - flow
      fetchUsers: flow,
    });
  }
  get getUserProfile() {
    console.log(
      "🚀 ~ UserStore ~ getUserProfile ~ this.userInfo:",
      this.userInfo,
    );
    return  this.userInfo.name;
  }
  cacheUserId = computedFn((name) => {
    return this.userInfo;
  });
  // computed
  get filteredUsers() {
    return this.users.filter((user) => user.name.includes(this.filter));
  }

  get totalUsers() {
    return this.users.length;
  }
  get getCount() {
    // trace();
    return this.count * 2 + this.users.length;
  }

  // action
  addCount() {
    this.count++;
  }
  setFilter(value) {
    this.filter = value;
  }

  addUser(user) {
    this.users.push(user);
  }

  updateUser(id, data) {
    const index = this.users.findIndex((u) => u.id === id);
    if (index !== -1) {
      this.users[index] = { ...this.users[index], ...data };
    }
  }

  // flow
  *fetchUsers() {
    this.loading = true;
    this.error = null;

    try {
      const response = yield fetch("/api/users");
      this.users = yield response.json();
    } catch (err) {
      this.error = err.message;
    } finally {
      this.loading = false;
    }
  }
}
export default UserStore;
