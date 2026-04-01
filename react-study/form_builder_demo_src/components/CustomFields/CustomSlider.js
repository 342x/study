// src/components/CustomFields/CustomSlider.jsx
import React, { useState } from 'react';
import './CustomSlider.css';

const CustomSlider = ({ value, onChange, onBlur, error, config }) => {
  const [isDragging, setIsDragging] = useState(false);
  
  const min = config.min || 0;
  const max = config.max || 100;
  const step = config.step || 1;
  
  const percentage = ((value - min) / (max - min)) * 100;
  
  const handleChange = (e) => {
    const newValue = parseFloat(e.target.value);
    onChange(newValue);
  };
  
  const getColorByValue = (val) => {
    if (val < 30) return '#ff4444';
    if (val < 50) return '#ffaa44';
    if (val < 70) return '#44ff44';
    return '#44aa44';
  };
  
  return (
    <div className="custom-slider">
      <div className="slider-container">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value || min}
          onChange={handleChange}
          onBlur={onBlur}
          onMouseDown={() => setIsDragging(true)}
          onMouseUp={() => setIsDragging(false)}
          className="slider-input"
          style={{
            background: `linear-gradient(to right, ${getColorByValue(value)} 0%, ${getColorByValue(value)} ${percentage}%, #ddd ${percentage}%, #ddd 100%)`
          }}
        />
        <div className="slider-value" style={{ left: `${percentage}%` }}>
          {value || min}
        </div>
      </div>
      <div className="slider-labels">
        <span>{min}</span>
        <span>正常范围: {config.normalRange?.join(' - ')}</span>
        <span>{max}</span>
      </div>
      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default CustomSlider;