import { RenderingEngine, init } from "@cornerstonejs/core";
import dicomImageLoader from "@cornerstonejs/dicom-image-loader";

// 创建渲染引擎
export const createRenderingEngine = async (renderingEngineId) => {
  await init();
  dicomImageLoader.init();
  // 创建渲染引擎
  const renderingEngine = new RenderingEngine(renderingEngineId);
  return { renderingEngine, dicomImageLoader };
};
/**
 * 销毁渲染引擎
 * @param {RenderingEngine} renderingEngine 渲染引擎实例
 */
export const destroyRenderingEngine = (renderingEngine) => {
  if (!renderingEngine) return;
  renderingEngine.destroy();
};