import { getRenderingEngine, RenderingEngine, init } from "@cornerstonejs/core";
import dicomImageLoader from "@cornerstonejs/dicom-image-loader";

import { useCallback, useEffect, useState } from "react";

export const UseCreateRenderingEngine = (renderingEngineId) => {
  const [renderingEngineInstance, setRenderingEngineInstance] = useState(null);
  const [dicomImageLoaderInstance, setDicomImageLoaderInstance] = useState(null);

  const destroyRenderingEngine = useCallback(() => {
    getRenderingEngine(renderingEngineId)?.destroy();
    setRenderingEngineInstance(null);
  }, [renderingEngineId]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      await init();
      dicomImageLoader.init();
      if (cancelled) return;

      const renderingEngine = new RenderingEngine(renderingEngineId);
      setRenderingEngineInstance(renderingEngine);
      setDicomImageLoaderInstance(dicomImageLoader);
    })();

    return () => {
      cancelled = true;
      getRenderingEngine(renderingEngineId)?.destroy();
    };
  }, [renderingEngineId]);

  return { renderingEngineInstance, dicomImageLoaderInstance, destroyRenderingEngine };
};
