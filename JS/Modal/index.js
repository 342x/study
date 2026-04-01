// components/Modal/index.js
import React, { useEffect, useState, useRef } from 'react';
import ReactDOM from 'react-dom';
import './style.css';

const Modal = ({ 
  visible, 
  children, 
  zIndex = 1000,
  onClose,
  maskClosable = true,
  title,
  footer,
  okText = '确定',
  cancelText = '取消',
  onOk,
  width = 520,
  closeIcon = true
}) => {
  // 动画处理
  const [shouldRender, setShouldRender] = useState(visible);
  const modalRef = useRef(null);
  
  useEffect(() => {
    if (visible) {
      setShouldRender(true);
    } else {
      const timer = setTimeout(() => setShouldRender(false), 300);
      return () => clearTimeout(timer);
    }
  }, [visible]);
  
  // ESC 关闭
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && visible && onClose) {
        onClose();
      }
    };
    
    if (visible) {
      window.addEventListener('keydown', handleKeyDown);
    }
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [visible, onClose]);
  
  // 锁定 body 滚动
  useEffect(() => {
    if (visible) {
      document.body.style.overflow = 'hidden';
      // 焦点管理
      if (modalRef.current) {
        modalRef.current.focus();
      }
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [visible]);
  
  if (!shouldRender) return null;
  
  const modalContent = (
    <div 
      className={`modal-container ${visible ? 'modal-show' : 'modal-hide'}`}
      style={{ zIndex }}
      ref={modalRef}
      tabIndex={-1}
    >
      {/* 遮罩层 */}
      <div 
        className="modal-mask" 
        onClick={maskClosable ? onClose : undefined}
      />
      
      {/* 内容区 */}
      <div className="modal-content" style={{ width }}>
        {/* 标题区 */}
        {title && (
          <div className="modal-header">
            <div className="modal-title">{title}</div>
            {closeIcon && (
              <button className="modal-close" onClick={onClose}>×</button>
            )}
          </div>
        )}
        
        {/* 主体内容 */}
        <div className="modal-body">
          {children}
        </div>
        
        {/* 底部按钮 */}
        {footer !== false && (
          <div className="modal-footer">
            {footer ? footer : (
              <>
                <button className="modal-btn modal-btn-cancel" onClick={onClose}>
                  {cancelText}
                </button>
                <button className="modal-btn modal-btn-ok" onClick={onOk}>
                  {okText}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
  
  return ReactDOM.createPortal(modalContent, document.body);
};

export default Modal;