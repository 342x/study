// 领域层 - 应该只能导入自己
// ✅ 这个导入是允许的（领域层导入领域层）
import { validateEmail } from './utils.js';

export class User {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }
  
  validate() {
    return validateEmail(this.email);
  }
}

// ❌ 取消注释下面任意一行都会报错
// import { userService } from '../application/userService';  // 违规
// import { api } from '../infrastructure/api';               // 违规