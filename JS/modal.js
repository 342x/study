// hooks/useModal.js
import { useState, useCallback } from 'react';

// 自定义 Hook - 只返回状态和方法
const useModal = (options = {}) => {
  const { 
    defaultVisible = false, 
    zIndex: initialZIndex = 1000,
    onOpen,
    onClose,
    duration = 300
  } = options;
  
  const [visible, setVisible] = useState(defaultVisible);
  const [zIndex] = useState(initialZIndex);
  
  const show = useCallback(() => {
    setVisible(true);
    if (onOpen) onOpen();
  }, [onOpen]);
  
  const hide = useCallback(() => {
    setVisible(false);
    // 动画结束后执行回调
    setTimeout(() => {
      if (onClose) onClose();
    }, duration);
  }, [onClose, duration]);
  
  const toggle = useCallback(() => {
    if (visible) {
      hide();
    } else {
      show();
    }
  }, [visible, show, hide]);
  
  return {
    visible,
    show,
    hide,
    toggle,
    zIndex
  };
};

export default useModal;

