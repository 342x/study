//  字段渲染器
import React from 'react';
import { useFormContext } from './context';

const FieldRenderer = ({ field, customComponents = {} }) => {
  const { values, errors, touched, setValue, setTouchedField, isFieldVisible } = useFormContext();
  
  const value = values[field.id];
  const error = errors[field.id];
  const isTouched = touched[field.id];
  const showError = isTouched && error;
  
  // 检查字段是否可见
  if (!isFieldVisible(field, values)) {
    return null;
  }
  
  const handleChange = (newValue) => {
    setValue(field.id, newValue);
  };
  
  const handleBlur = () => {
    setTouchedField(field.id);
  };
  
  // 渲染自定义组件
  if (field.type === 'custom' && field.component) {
    const CustomComponent = customComponents[field.component];
    if (CustomComponent) {
      return (
        <div className="field-wrapper">
          <label className="field-label">
            {field.label}
            {field.required && <span className="required-mark">*</span>}
          </label>
          <CustomComponent
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            error={showError}
            config={field}
          />
          {showError && <div className="error-message">{error}</div>}
        </div>
      );
    }
    return <div>未找到组件: {field.component}</div>;
  }
  
  // 渲染内置字段类型
  const renderField = () => {
    const commonProps = {
      id: field.id,
      value: value || '',
      onChange: (e) => handleChange(e.target.value),
      onBlur: handleBlur,
      placeholder: field.placeholder,
      disabled: field.disabled,
      className: `form-input ${showError ? 'error' : ''}`
    };
    
    switch (field.type) {
      case 'text':
      case 'tel':
      case 'email':
        return <input type={field.type} {...commonProps} />;
        
      case 'number':
        return (
          <input
            type="number"
            {...commonProps}
            min={field.min}
            max={field.max}
            step={field.step}
          />
        );
        
      case 'textarea':
        return <textarea {...commonProps} rows={field.rows || 3} />;
        
      case 'select':
        return (
          <select {...commonProps}>
            <option value="">请选择</option>
            {field.options?.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );
        
      case 'radio':
        return (
          <div className="radio-group">
            {field.options?.map(opt => (
              <label key={opt.value} className="radio-label">
                <input
                  type="radio"
                  value={opt.value}
                  checked={value === opt.value}
                  onChange={(e) => handleChange(e.target.value)}
                  onBlur={handleBlur}
                />
                {opt.label}
              </label>
            ))}
          </div>
        );
        
      case 'checkbox':
        return (
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) => handleChange(e.target.checked)}
            onBlur={handleBlur}
          />
        );
        
      case 'checkbox-group':
        return (
          <div className="checkbox-group">
            {field.options?.map(opt => (
              <label key={opt.value} className="checkbox-label">
                <input
                  type="checkbox"
                  value={opt.value}
                  checked={(value || []).includes(opt.value)}
                  onChange={(e) => {
                    const currentValues = value || [];
                    if (e.target.checked) {
                      handleChange([...currentValues, opt.value]);
                    } else {
                      handleChange(currentValues.filter(v => v !== opt.value));
                    }
                  }}
                  onBlur={handleBlur}
                />
                {opt.label}
              </label>
            ))}
          </div>
        );
        
      case 'date':
        return <input type="date" {...commonProps} />;
        
      case 'slider':
        return (
          <div>
            <input
              type="range"
              min={field.min || 0}
              max={field.max || 100}
              step={field.step || 1}
              value={value || field.defaultValue || 0}
              onChange={(e) => handleChange(parseInt(e.target.value))}
              onBlur={handleBlur}
            />
            <span className="slider-value">{value || field.defaultValue || 0}</span>
          </div>
        );
        
      default:
        return <input type="text" {...commonProps} />;
    }
  };
  
  return (
    <div className="field-wrapper">
      <label className="field-label" htmlFor={field.id}>
        {field.label}
        {field.required && <span className="required-mark">*</span>}
      </label>
      {renderField()}
      {showError && <div className="error-message">{error}</div>}
      {field.helpText && <div className="help-text">{field.helpText}</div>}
    </div>
  );
};

export default FieldRenderer;