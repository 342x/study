// src/components/FormBuilder/index.jsx
import React, { useState } from 'react';
import { FormProvider } from './context';
import FieldRenderer from './FieldRenderer';
import './styles.css';

const FormBuilder = ({ 
  schema, 
  initialValues, 
  customComponents = {},
  onSubmit,
  onCancel,
  submitText = '提交',
  cancelText = '取消'
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async (validateAll, values) => {
    const isValid = validateAll();
    if (!isValid) {
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <FormProvider initialValues={initialValues} schema={schema}>
      {({ values, errors, validateAll, resetForm }) => (
        <form className="form-builder" onSubmit={(e) => {
          e.preventDefault();
          handleSubmit(validateAll, values);
        }}>
          {schema.sections.map((section) => (
            <div key={section.id} className="form-section">
              <h3 className="section-title">{section.title}</h3>
              <div className="section-fields">
                {section.fields.map((field) => (
                  <FieldRenderer
                    key={field.id}
                    field={field}
                    customComponents={customComponents}
                  />
                ))}
              </div>
            </div>
          ))}
          
          <div className="form-actions">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="submit-btn"
            >
              {isSubmitting ? '提交中...' : submitText}
            </button>
            {onCancel && (
              <button 
                type="button" 
                onClick={() => onCancel(resetForm)}
                className="cancel-btn"
              >
                {cancelText}
              </button>
            )}
          </div>
        </form>
      )}
    </FormProvider>
  );
};

export default FormBuilder;