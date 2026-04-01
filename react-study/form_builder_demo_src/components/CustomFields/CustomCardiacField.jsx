// src/components/CustomFields/CustomCardiacField.jsx
import React from 'react';
import CustomSlider from './CustomSlider';

const CustomCardiacField = ({ value, onChange, onBlur, error, config }) => {
  const [selectedMetric, setSelectedMetric] = React.useState('ef');
  
  const metrics = {
    ef: {
      label: '射血分数 (EF)',
      min: 0,
      max: 100,
      normalRange: [50, 70],
      unit: '%'
    },
    lvdd: {
      label: '左室舒张末期内径 (LVDD)',
      min: 30,
      max: 70,
      normalRange: [35, 55],
      unit: 'mm'
    },
    ivs: {
      label: '室间隔厚度 (IVS)',
      min: 6,
      max: 15,
      normalRange: [6, 11],
      unit: 'mm'
    }
  };
  
  const currentMetric = metrics[selectedMetric];
  
  return (
    <div className="cardiac-field">
      <div className="metric-selector">
        {Object.keys(metrics).map(key => (
          <button
            key={key}
            type="button"
            className={`metric-btn ${selectedMetric === key ? 'active' : ''}`}
            onClick={() => setSelectedMetric(key)}
          >
            {metrics[key].label}
          </button>
        ))}
      </div>
      
      <CustomSlider
        value={value?.[selectedMetric]}
        onChange={(newValue) => {
          onChange({
            ...value,
            [selectedMetric]: newValue
          })
        }}
        onBlur={onBlur}
        config={{
          ...currentMetric,
          normalRange: currentMetric.normalRange
        }}
      />
    </div>
  );
};

export default CustomCardiacField;