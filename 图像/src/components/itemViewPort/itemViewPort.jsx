import { useEffect, useRef, useState } from "react";
import { Enums } from "@cornerstonejs/core";
import Styles from "./itemViewPort.module.less";

const ItemViewPort = ({ renderingEngine, itemViewIdx, imageId, voiRange }) => {
  const itemViewRef = useRef(null);
  const [errorInfo, setErrorInfo] = useState(undefined);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const element = itemViewRef.current;
      if (!element) return;
      if (!renderingEngine) return;
      if (!imageId) return;

      const viewportId = `itemViewPort_${itemViewIdx}`;
      element.id = viewportId;

      renderingEngine.enableElement({
        viewportId,
        element,
        type: Enums.ViewportType.STACK,
      });

      const viewport = renderingEngine.getViewport(viewportId);
      if (!viewport) {
        setErrorInfo("创建视口失败，请检查 viewportId 是否重复");
        return;
      }

      await viewport.setStack([imageId], 0);
      if (cancelled) return;

      if (voiRange) {
        viewport.setProperties({ voiRange });
      }

      viewport.render();
    })().catch((error) => {
      setErrorInfo(error?.message || String(error));
    });

    return () => {
      cancelled = true;
      if (!renderingEngine) return;
      const viewportId = `itemViewPort_${itemViewIdx}`;
      try {
        renderingEngine.disableElement(viewportId);
      } catch {
        // ignore - engine may already be destroyed
      }
    };
  }, [imageId, itemViewIdx, renderingEngine, voiRange]);

  return (
    <div ref={itemViewRef} className={Styles.itemViewPort}>
      {errorInfo ? (
        <div style={{ color: "#f66", fontSize: 12, padding: 6 }}>
          {errorInfo}
        </div>
      ) : null}
    </div>
  );
};
export default ItemViewPort;
