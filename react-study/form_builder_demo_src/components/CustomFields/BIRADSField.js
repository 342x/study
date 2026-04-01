// src/components/CustomFields/BIRADSField.jsx
import React, { useState } from 'react';
import './BIRADSField.css';

const BIRADSField = ({ value, onChange, onBlur, error, config }) => {
  const [hoveredValue, setHoveredValue] = useState(null);
  
  const biradsOptions = config.biradsOptions || [
    { value: 0, label: '0 - 需要补充影像', description: '需要额外影像检查' },
    { value: 1, label: '1 - 阴性', description: '无异常发现' },
    { value: 2, label: '2 - 良性发现', description: '良性改变，建议常规随访' },
    { value: 3, label: '3 - 可能良性', description: '短期随访（6个月）' },
    { value: 4, label: '4 - 可疑恶性', description: '建议活检' },
    { value: 5, label: '5 - 高度怀疑恶性', description: '强烈建议活检' },
    { value: 6, label: '6 - 已活检证实恶性', description: '已病理证实' }
  ];
  
  const getRiskLevel = (value) => {
    if (value <= 2) return 'low';
    if (value <= 3) return 'medium';
    if (value <= 4) return 'high';
    return 'critical';
  };
  
  return (
    <div className="birads-field">
      <div className="birads-options">
        {biradsOptions.map(option => (
          <div
            key={option.value}
            className={`birads-option ${value === option.value ? 'selected' : ''} 
                        ${hoveredValue === option.value ? 'hovered' : ''}
                        risk-${getRiskLevel(option.value)}`}
            onClick={() => onChange(option.value)}
            onMouseEnter={() => setHoveredValue(option.value)}
            onMouseLeave={() => setHoveredValue(null)}
            onBlur={onBlur}
          >
            <div className="birads-value">{option.value}</div>
            <div className="birads-label">{option.label}</div>
            {(hoveredValue === option.value || value === option.value) && (
              <div className="birads-description">{option.description}</div>
            )}
          </div>
        ))}
      </div>
      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default BIRADSField;