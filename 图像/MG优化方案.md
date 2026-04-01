SOLO Coder

下面给你一套“可以直接做成课件”的完整讲解：为什么 2400×2400 的乳腺钼靶图在 10×10（100 张）同时渲染时必炸，以及工程上如何系统性优化（从数据结构、渲染链路、缓存策略到交互体验）。

## 1）先算清楚：为什么必崩（内存账本）
以 2400×2400 为例：
 像素数 N = 2400 * 2400 = 5,760,000

### 1.1 你现在这条链路里，主图一张至少有哪些内存块？
以我们当前实现为例（从 image.js 的数据结构）：

- pixelData16 ：Uint16Array，2 字节/像素
  - 约 N * 2 = 11.5 MB
- pixelDataRaw ：Float32Array，4 字节/像素
  - 约 N * 4 = 23.0 MB
- pixelData8 ：Uint8ClampedArray，1 字节/像素
  - 约 N * 1 = 5.8 MB
- Canvas 的 ImageData.data （RGBA），4 字节/像素（每次 putImageData / createImageBitmap 前后都会出现）
  - 约 N * 4 = 23.0 MB
- ImageBitmap （GPU 纹理/显存占用，通常也接近 RGBA 大小，且可能有额外开销）
  - 粗略可按 N * 4 = 23.0 MB 估算
仅 CPU 内存（不算 GPU）就已经：
 11.5 + 23 + 5.8 + 23 ≈ 63.3 MB / 张

100 张同时：
 ~ 6.3 GB （还没算 JS 引擎开销、对象、缓存、解码中的临时对象、GPU 纹理等）

所以结论很简单：
 10×10 同时显示“原始分辨率主图”，不做策略控制，必崩。

## 2）核心原则：100 张同时渲染不等于 100 张都要“主图级质量”
你真正想要的是“同时看 100 张”，但用户视觉上只需要：

- 100 张里每张只占 1/100 的屏幕面积
- 绝大多数时候用户只会关注某 1~4 张（或鼠标所在那张）
因此优化的总原则是：

### 把“像素预算”绑定到“屏幕像素”
- 每个格子（cell）在屏幕上只有 cw × ch 像素
- 你只需要生成接近 cw × ch 的显示像素即可
- 不需要为每个格子都解码/生成 2400×2400 的 8-bit 显示数据，更不需要创建同尺寸的 GPU 纹理
## 3）最有效的工程方案（按优先级给你）
下面这些是工业级阅片器常用的组合拳，你可以按课件结构逐章讲。

### 方案 A：分层解码（Thumbnail / Preview / Full-res）——最重要
思想 ：同一张影像提供多层分辨率（类似地图瓦片：缩略图、预览图、原图）。

- Thumbnail（用于 10×10、序列列表）：比如 160×160 或 256×256
- Preview（用于 2×2、3×3）：比如 512×512 或 1024×1024
- Full-res（用于单窗或放大后）：2400×2400 原始
你们后端已经有 .thumbnail.png ，这就是“分层”的第一层。
 我们现在也已经让缩略图走 .thumbnail.png 解码（见 image.js 的 decodePngPackedThumbnail ）。

课件要点 ：

- 10×10 只能用 thumbnail 或 preview
- Full-res 只给“active window”或少数窗口
### 方案 B：只对“可见区域/可见窗口”做重计算（Viewport-aware / Visibility-aware）
对于 10×10 网格：

- 屏幕上可见的也许只有 30 张（列表滚动时更明显）
- 甚至可见也不代表需要 full-res
策略 ：

1. 只有进入可视区的格子才解码（IntersectionObserver）
2. 只对 active window 做 full-res，其它窗口最多 preview
3. 离开可视区立即释放重资源（只保留 thumbnail bitmap）
课件要点 ：
 “懒加载 + 可见性裁剪”是所有图片墙/瀑布流的根基。

### 方案 C：像素数据不存 Float32（去掉 pixelDataRaw）——直接省 40% 左右 CPU 内存
当前我们存了 pixelDataRaw = Float32Array ，这在“需要高精度物理值参与复杂计算”时有价值。
 但对绝大多数显示场景，你并不需要长期保留 Float32 的物理值数组。

替代做法 ：

- 永远保留 pixelData16 （存储值）
- VOI 映射时用 LUT： 灰度 = LUT[storedValue]
   LUT 内部再做 slope/intercept + windowing
这样你可以 不保存 pixelDataRaw ，立刻省掉：

- N * 4 字节/张（2400×2400 直接省 23MB/张）
- 100 张就是 2.3GB 的差距
你现在的 applyVOI 已经有这条 LUT 路径（见 image.js:applyVOI ），所以这条优化是“顺势而为”。

### 方案 D：避免生成 RGBA 的 ImageData（4倍膨胀）——改用 WebGL 或者更少的中间态
Canvas 2D 的 ImageData 必然是 RGBA（4B/像素），灰度图也一样要展开成 RGBA。
 这对 2400×2400 是巨大的临时内存压力。

两条路线 ：

1）Canvas 2D 继续用，但：

- 只对 active window 使用 full-res ImageData
- 其它窗口只画 preview（512~1024），ImageData 小很多
- 严格复用 ImageData、offscreen canvas（我们已经做了一部分）
2）上 WebGL（工业级方案）：

- 纹理可以用单通道（R8/R16）或用 RG 通道打包
- windowing 在 shader 中完成（每帧不需要重新生成 pixelData8）
- GPU 擅长缩放、平移、对比度调整
课件要点 ：

- Canvas2D：CPU 生成像素 → 复制到 GPU
- WebGL：GPU 直接算灰度映射与缩放，CPU 不再做每帧大数组运算
### 方案 E：缓存策略（LRU + 分级缓存）——防止“看过就常驻”
你已经遇到“切换越多内存越涨”的问题，这本质就是缺少缓存淘汰策略。

正确做法 ：
 建立多级缓存 + LRU 淘汰：

- L0：thumbnail bitmap（可常驻，尺寸小）
- L1：preview（只保留最近 N 张，例如 20）
- L2：full-res（只保留 active window 的 1~4 张）
当超过上限：

- 对最久未使用的图调用 destroy({ keepThumb: true }) （你们现在已经有 destroy）
课件要点 ：
 “缓存不是越多越好，缓存必须可控、可淘汰。”

### 方案 F：把 windowing 从“生成 pixelData8”改成“参数驱动渲染”——避免频繁重算
当前模式：
 windowCenter/windowWidth 改变 → applyVOI → 写 pixelData8 → 再画

对于 full-res 这是昂贵的：每次拖动都要遍历 576 万像素。

更高级模式（WebGL 最适合）：

- 保持源数据纹理不变（16-bit）
- WC/WW 只是 shader 的 uniform 参数
- 拖动时只更新参数，不重建整张图的 8-bit 数组
Canvas 2D 也能做折中：

- 拖动 WC/WW 时临时用低分辨率 preview 更新（流畅）
- 松开鼠标再算 full-res（最终清晰）
课件要点 ：
 “交互期间用近似，交互结束再精确。”

## 4）回答你的场景：10×10 同时渲染 100 张，推荐组合方案
如果你的目标是“10×10 同屏”且稳定不崩，推荐如下“工程配方”：

1. 10×10 只用 thumbnail 或 preview （强制限制最大解码尺寸）
2. 只保留 active window 的 full-res （其余窗口最多 preview）
3. 禁止保存 pixelDataRaw（Float32） （只用 pixelData16 + LUT）
4. LRU 缓存 ：preview 只保留最近 20 张，full-res 只保留 1~4 张
5. 可见性加载 ：滚动/翻页时只解码可视区格子
这套组合在浏览器里是可行的，并且是医学影像 Web viewer 的常见路线。

## 5）你提到的“image.js 过于庞大”的课件角度怎么讲？
你可以这样组织架构：

- View（CanvasImage） ：只负责把“可显示的 bitmap/texture”画到屏幕；处理交互（缩放平移）
- Controller（Viewport/Selection/Layout Store） ：只负责窗口管理、选中窗口、布局、哪张图在哪个窗口
- Model（ImageData Pipeline） ：负责解码、LUT/windowing、缓存、释放策略（LRU、destroy）
这样讲课时，学生能明白：
 “显示层不应该承担解码计算，解码和缓存属于数据层/服务层。”