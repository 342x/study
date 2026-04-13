import { useEffect, useRef, useState } from "react";
import {
  Enums,
  init,
  RenderingEngine,
  imageLoader,
  utilities,
  getRenderingEngine,
} from "@cornerstonejs/core";
import dicomImageLoader from "@cornerstonejs/dicom-image-loader";
import dicomFileUrl from "../../dicom/99943.dcm?url";
import Styles from "./index.module.less";

const Demo01 = () => {
  // 用于指向真正的容器
  const viewBoxRef = useRef(null);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    let cancelled = false;
    // 用户在内部注册/查找 引擎的实力
    const renderingEngineId = "myRenderingEngine";
    // viewPort 的具体渲染区域 用于enableElement /getViewPort等关联操作
    const viewportId = "CT_AXIAL_STACK";

    async function run() {
      const element = viewBoxRef.current;
      if (!element) return;

      setStatus("init");
      // 初始化 Cornerstone3D 渲染核心（WebGL/CPU 渲染选择、webWorker 管理器、全局配置等
      await init();
      // 初始化 @cornerstonejs/dicom-image-loader 。
      // - 包括：
      // - 注册 wadouri/dicomfile/... 等 scheme 的 imageLoader
      // - 注册解码 worker（decodeImageFrameWorker）
      // - 没有这一步，你后面 imageLoader.loadAndCacheImage(imageId) 可能找不到对应 scheme 的 loader
      dicomImageLoader.init();
      // 创建一个 Cornerstone3D 渲染引擎实例。 它负责管理一个或多个 viewport，并调度渲染。
      const renderingEngine = new RenderingEngine(renderingEngineId);
      console.log(
        "🚀 ~ run ~ Enums.ViewportType.STACK:",
        Enums.ViewportType.STACK,
      );
      // enableElement 的意思是：把一个 DOM 容器启用为某种类型的 viewport。
      //- 传入参数：
      // - viewportId : 这个 viewport 的 ID
      // - element : DOM 容器
      // - type: STACK : 表示“单张/序列图像堆栈”的 viewport（最适合从 DICOM 文件显示一张或多张 slice）
      // - 执行后，Cornerstone 通常会在 element 内创建 canvas，并把 viewport 注册到引擎里。
      renderingEngine.enableElement({
        viewportId,
        element,
        type: Enums.ViewportType.STACK,
      });
      // 从引擎里取回刚才创建的 viewport 实例。
      const viewport = renderingEngine.getViewport(viewportId);
      if (!viewport) {
        setStatus("viewport error");
        return;
      }

      setStatus("load file");
      // 数据格式转换，转为二进制数据
      const response = await fetch(dicomFileUrl);
      if (!response.ok) {
        setStatus(`fetch error: ${response.status}`);
        return;
      }

      const arrayBuffer = await response.arrayBuffer();
      // 把这这段二进制数据包装成浏览器 File 对象。 这样就可以走 dicomfile: 这条本地文件加载路径（不再依赖 wadouri 的 HTTP 解析细节）。
      const dicomFile = new File([arrayBuffer], "99943.dcm");
      // - 清空 fileManager 里记录的历史 File 列表。
      // - 避免多次加载时 file index 不断增长、或者引用到旧文件。
      dicomImageLoader.wadouri.fileManager.purge();
      // File 放进 fileManager，并返回一个 imageId
      //  这个 imageId 就是 Cornerstone3D 里加载图片的“唯一地址”
      const imageId = dicomImageLoader.wadouri.fileManager.add(dicomFile);
      //开始解码（解析 DICOM header、pixel data，必要时走 wasm 解码器/worker）。
      setStatus("decode");
      //- loadAndCacheImage(imageId) 会：
      // - 根据 imageId 的 scheme（这里是 dicomfile: ）找到 dicom-image-loader 注册的 loader
      // - 加载并解码像素数据
      // - 生成 cornerstone image 对象（包含 rows/columns、windowWidth/windowCenter、pixel data 等）
      // - 缓存起来，避免重复解码
      // - 返回的 image 是后面设置窗宽窗位、或者检查元信息的关键对象。
      const image = await imageLoader.loadAndCacheImage(imageId);
      // 如果组件在等待解码期间已经卸载（cleanup 触发，把 cancelled=true ），这里就中断流程。
      if (cancelled) return;

      setStatus("render");
      // 开始把 imageId 放进 viewport 并渲染。
      // - setStack(imageIds, currentIndex) ：
      // - imageIds : 一个 imageId 数组（可以是多张 slice 的序列）
      // - 0 : 当前显示第 0 张
      // - 即使只有一张 DICOM，也按“stack”方式处理最直观。
      await viewport.setStack([imageId], 0);

      //DICOM 的窗宽/窗位（WW/WC）有时是单值，有时是多值数组（多种预设窗口）。
      let windowWidth = Array.isArray(image.windowWidth)
        ? image.windowWidth[0]
        : image.windowWidth;
      let windowCenter = Array.isArray(image.windowCenter)
        ? image.windowCenter[0]
        : image.windowCenter;
      //- 如果 DICOM 没有提供窗宽窗位，就用 min/max 像素值兜底算一套窗口：
      // - WW = max - min
      // - WC = (max + min) / 2
      // - 这是为了避免“明明解码成功但显示全黑/全白”的常见情况。
      if (windowWidth == null || windowCenter == null) {
        const minValue = image.minPixelValue ?? 0;
        const maxValue = image.maxPixelValue ?? 255;
        windowWidth = maxValue - minValue;
        windowCenter = (maxValue + minValue) / 2;
      }
      // voiRange 决定如何把原始像素映射到屏幕灰度（窗口）。
      // - 决定如何把原始像素映射到屏幕灰度（窗口）。
      // - utilities.windowLevel.toWindowLevel(ww, wc) 会把 WW/WC 转成一个 VOI 范围（通常是 { lower, upper } ）。
      // - 这一步非常关键：不设窗口，很容易“有图但看起来像黑屏”。
      viewport.setProperties({
        voiRange: utilities.windowLevel.toWindowLevel(
          windowWidth,
          windowCenter,
        ),
      });
    // 触发真正绘制。
      viewport.render();
      setStatus("done");
    }

    run().catch((e) => {
      setStatus(e?.message || "error");
    });

    return () => {
      cancelled = true;
      const renderingEngine = getRenderingEngine(renderingEngineId);
      renderingEngine?.destroy();
    };
  }, []);
  return (
    <div style={{ padding: 20 }}>
      <h1>demo01</h1>
      <div style={{ marginBottom: 8 }}>status: {status}</div>
      <div
        className={Styles.viewBox}
        ref={viewBoxRef}
        style={{ backgroundColor: "#000" }}
      />
    </div>
  );
};
export default Demo01;
