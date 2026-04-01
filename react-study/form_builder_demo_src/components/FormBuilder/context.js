// src/components/FormBuilder/context.js
import React, { createContext, useContext, useState, useCallback } from 'react';

const FormContext = createContext();

export const useFormContext = () => {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useFormContext must be used within FormProvider');
  }
  return context;
};

export const FormProvider = ({ children, initialValues, schema }) => {
  const [values, setValues] = useState(initialValues || {});
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const setValue = useCallback((fieldId, value) => {
    setValues(prev => ({ ...prev, [fieldId]: value }));
    // 清除该字段的错误
    if (errors[fieldId]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[fieldId];
        return newErrors;
      });
    }
  }, [errors]);

  const setTouchedField = useCallback((fieldId) => {
    setTouched(prev => ({ ...prev, [fieldId]: true }));
  }, []);

  const validateField = useCallback((field, value) => {
    if (!field.validation) return null;

    for (const [ruleName, rule] of Object.entries(field.validation)) {
      let isValid = true;
      let errorMessage = rule.message || `验证失败: ${ruleName}`;

      switch (ruleName) {
        case 'required':
          if (rule.value) {
            isValid = value !== undefined && value !== null && value !== '';
            errorMessage = rule.message || '此字段为必填项';
          }
          break;
        case 'minLength':
          if (value && value.length < rule.value) {
            isValid = false;
            errorMessage = rule.message || `至少需要${rule.value}个字符`;
          }
          break;
        case 'maxLength':
          if (value && value.length > rule.value) {
            isValid = false;
            errorMessage = rule.message || `最多${rule.value}个字符`;
          }
          break;
        case 'pattern':
          if (value && !new RegExp(rule.value).test(value)) {
            isValid = false;
          }
          break;
        case 'min':
          if (value !== undefined && value !== null && value < rule.value) {
            isValid = false;
            errorMessage = rule.message || `最小值不能小于${rule.value}`;
          }
          break;
        case 'max':
          if (value !== undefined && value !== null && value > rule.value) {
            isValid = false;
            errorMessage = rule.message || `最大值不能大于${rule.value}`;
          }
          break;
        default:
          break;
      }

      if (!isValid) {
        return errorMessage;
      }
    }
    return null;
  }, []);

  const validateAll = useCallback(() => {
    const newErrors = {};
    const allFields = schema.sections.flatMap(section => section.fields);
    
    allFields.forEach(field => {
      if (isFieldVisible(field, values)) {
        const error = validateField(field, values[field.id]);
        if (error) {
          newErrors[field.id] = error;
        }
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [schema, values, validateField]);

  const isFieldVisible = useCallback((field, currentValues) => {
    if (field.visible === undefined || field.visible === true) {
      return true;
    }
    
    if (field.visible && field.visible.conditions) {
      return field.visible.conditions.every(condition => {
        const fieldValue = currentValues[condition.field];
        
        switch (condition.operator) {
          case '==':
            return fieldValue == condition.value;
          case '!=':
            return fieldValue != condition.value;
          case '>':
            return fieldValue > condition.value;
          case '>=':
            return fieldValue >= condition.value;
          case '<':
            return fieldValue < condition.value;
          case '<=':
            return fieldValue <= condition.value;
          case 'in':
            return condition.value.includes(fieldValue);
          default:
            return true;
        }
      });
    }
    
    return !!field.visible;
  }, []);

  const resetForm = useCallback(() => {
    setValues({});
    setErrors({});
    setTouched({});
  }, []);

  const value = {
    values,
    errors,
    touched,
    setValue,
    setTouchedField,
    validateField,
    validateAll,
    isFieldVisible,
    resetForm
  };

  return (
    <FormContext.Provider value={value}>
      {children}
    </FormContext.Provider>
  );
};