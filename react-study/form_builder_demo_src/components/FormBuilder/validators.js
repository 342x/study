// src/components/FormBuilder/validators.js
export const validators = {
  // 内置校验器
  required: (value, message = '此字段为必填项') => {
    if (!value && value !== 0) return message;
    return null;
  },
  
  email: (value, message = '请输入有效的邮箱地址') => {
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    if (value && !emailRegex.test(value)) return message;
    return null;
  },
  
  phone: (value, message = '请输入有效的手机号') => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (value && !phoneRegex.test(value)) return message;
    return null;
  },
  
  idCard: (value, message = '请输入有效的身份证号') => {
    const idRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
    if (value && !idRegex.test(value)) return message;
    return null;
  },
  
  min: (min, message) => (value) => {
    if (value !== undefined && value !== null && value < min) {
      return message || `最小值不能小于${min}`;
    }
    return null;
  },
  
  max: (max, message) => (value) => {
    if (value !== undefined && value !== null && value > max) {
      return message || `最大值不能大于${max}`;
    }
    return null;
  },
  
  minLength: (min, message) => (value) => {
    if (value && value.length < min) {
      return message || `至少需要${min}个字符`;
    }
    return null;
  },
  
  maxLength: (max, message) => (value) => {
    if (value && value.length > max) {
      return message || `最多${max}个字符`;
    }
    return null;
  },
  
  pattern: (regex, message) => (value) => {
    if (value && !regex.test(value)) {
      return message || '格式不正确';
    }
    return null;
  },
  
  // 组合校验器
  compose: (...validators) => (value) => {
    for (const validator of validators) {
      const error = validator(value);
      if (error) return error;
    }
    return null;
  }
};