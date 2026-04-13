import Styles from "./moreViewPort.module.less";
import { UseCreateRenderingEngine } from "../../hooks/useCreateRenderingEngine";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import ItemViewPort from "../itemViewPort/itemViewPort";
import { cache, imageLoader, utilities } from "@cornerstonejs/core";

const dicomUrlModules = import.meta.glob("../../dicom/*.dcm", {
  eager: true,
  query: "?url",
  import: "default",
});
const DICOM_URLS = Object.values(dicomUrlModules).sort();

const MoreViewPort = () => {
  const renderingEngineId = "moreViewPortRenderingEngine";
  const viewPortRef = useRef(null);
  const rowInputRef = useRef(null);
  const colInputRef = useRef(null);
  const [grid, setGrid] = useState({ row: 1, col: 1 });
  const [viewPortMap, setViewPortMap] = useState({});
  const viewPortMapRef = useRef(viewPortMap);
  const urlToImageIdRef = useRef(new Map());
  const urlToVoiRangeRef = useRef(new Map());
  const hasPurgedFileManagerRef = useRef(false);
  const prevItemCountRef = useRef(1);

  const {
    renderingEngineInstance: _renderingEngineInstance,
    dicomImageLoaderInstance: _dicomImageLoaderInstance,
    destroyRenderingEngine: _destroyRenderingEngine,
  } = UseCreateRenderingEngine(renderingEngineId);
  const itemCount = useMemo(() => {
    return Math.max(1, grid.row) * Math.max(1, grid.col);
  }, [grid]);

  useEffect(() => {
    viewPortMapRef.current = viewPortMap;
  }, [viewPortMap]);

  useEffect(() => {
    const prevItemCount = prevItemCountRef.current;
    prevItemCountRef.current = itemCount;

    if (prevItemCount <= itemCount) return;

    const mapSnapshot = viewPortMapRef.current || {};
    const stillUsedImageIds = new Set();
    for (let i = 0; i < itemCount; i += 1) {
      const viewportId = `itemViewPort_${i}`;
      const imageId = mapSnapshot[viewportId]?.imageId;
      if (imageId) stillUsedImageIds.add(imageId);
    }

    for (let i = itemCount; i < prevItemCount; i += 1) {
      const viewportId = `itemViewPort_${i}`;
      const removedImageId = mapSnapshot[viewportId]?.imageId;

      try {
        _renderingEngineInstance?.disableElement(viewportId);
      } catch {
        // ignore
      }

      if (!removedImageId || stillUsedImageIds.has(removedImageId)) {
        continue;
      }

      try {
        cache.removeImageLoadObject(removedImageId, { force: true });
      } catch {
        // ignore
      }

      for (const [url, imageId] of urlToImageIdRef.current.entries()) {
        if (imageId === removedImageId) {
          urlToImageIdRef.current.delete(url);
          urlToVoiRangeRef.current.delete(url);
        }
      }
    }
  }, [_renderingEngineInstance, itemCount]);

  useEffect(() => {
    let cancelled = false;
    if (!_dicomImageLoaderInstance) return;
    if (DICOM_URLS.length === 0) return;

    if (!hasPurgedFileManagerRef.current) {
      _dicomImageLoaderInstance.wadouri.fileManager.purge();
      hasPurgedFileManagerRef.current = true;
    }

    (async () => {
      const currentMap = viewPortMapRef.current || {};
      const nextMap = { ...currentMap };

      for (let i = 0; i < itemCount; i += 1) {
        const viewportId = `itemViewPort_${i}`;
        if (nextMap[viewportId]) continue;

        const url = DICOM_URLS[i % DICOM_URLS.length];
        let imageId = urlToImageIdRef.current.get(url);
        if (!imageId) {
          const response = await fetch(url);
          if (!response.ok) {
            continue;
          }

          const arrayBuffer = await response.arrayBuffer();
          const filename = url.split("/").pop()?.split("?")[0] || `${i}.dcm`;
          const dicomFile = new File([arrayBuffer], filename);
          imageId = _dicomImageLoaderInstance.wadouri.fileManager.add(dicomFile);
          urlToImageIdRef.current.set(url, imageId);
        }

        let voiRange = urlToVoiRangeRef.current.get(url);
        if (!voiRange) {
          const image = await imageLoader.loadAndCacheImage(imageId);
          if (cancelled) return;

          let windowWidth = Array.isArray(image.windowWidth)
            ? image.windowWidth[0]
            : image.windowWidth;
          let windowCenter = Array.isArray(image.windowCenter)
            ? image.windowCenter[0]
            : image.windowCenter;

          if (windowWidth == null || windowCenter == null) {
            const minValue = image.minPixelValue ?? 0;
            const maxValue = image.maxPixelValue ?? 255;
            windowWidth = maxValue - minValue;
            windowCenter = (maxValue + minValue) / 2;
          }

          if (windowWidth <= 0) windowWidth = 1;

          voiRange = utilities.windowLevel.toWindowLevel(windowWidth, windowCenter);
          urlToVoiRangeRef.current.set(url, voiRange);
        }

        nextMap[viewportId] = { imageId, voiRange };
      }

      const trimmedMap = {};
      for (let i = 0; i < itemCount; i += 1) {
        const viewportId = `itemViewPort_${i}`;
        if (nextMap[viewportId]) {
          trimmedMap[viewportId] = nextMap[viewportId];
        }
      }

      setViewPortMap(trimmedMap);
    })();

    return () => {
      cancelled = true;
    };
  }, [_dicomImageLoaderInstance, itemCount]);

  return (
    <div className={Styles.container}>
      <h3>More ViewPort</h3>
      <div className={Styles.layoutMethodsBox}>
        <input type="number" placeholder="请输入行数" ref={rowInputRef} />行
        <input type="number" placeholder="请输入列数" ref={colInputRef} />列
        <span>dicom: {DICOM_URLS.length}</span>
        <button
          type="button"
          onClick={() => {
            const row = Number(rowInputRef.current?.value);
            const col = Number(colInputRef.current?.value);

            setGrid({
              row: Number.isFinite(row) && row > 0 ? Math.floor(row) : 1,
              col: Number.isFinite(col) && col > 0 ? Math.floor(col) : 1,
            });
          }}
        >
          创建
        </button>
      </div>
      <div
        className={Styles.viewBox}
        ref={viewPortRef}
        style={{
          gridTemplateColumns: `repeat(${Math.max(1, grid.col)}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${Math.max(1, grid.row)}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: itemCount }).map((_, index) => (
          <Fragment key={`itemViewPort_${index}`}>
            <ItemViewPort
              renderingEngine={_renderingEngineInstance}
              itemViewIdx={index}
              imageId={viewPortMap[`itemViewPort_${index}`]?.imageId}
              voiRange={viewPortMap[`itemViewPort_${index}`]?.voiRange}
            />
          </Fragment>
        ))}
      </div>
    </div>
  );
};
export default MoreViewPort;
