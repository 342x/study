# webpack Module Federation 示例（React + MobX + Vue + Pinia）

这个目录里有三件事：

- `host`：React + MobX，运行时加载 `remote` 的 React 组件、加载 `vueRemote` 的 mount
- `remote`：React + MobX，通过 Module Federation 暴露 `remote/RemotePanel`
- `vueRemote`：Vue3 + Pinia，通过 Module Federation 暴露 `vueRemote/mount`

三者通过 `@mf/shared` 的 window 事件总线进行“传值交互”（这里同步的是 `count`）。

## 怎么跑

1. 安装依赖（在本目录）

```bash
npm i
```

2. 启动 React Remote（开一个终端）

```bash
npm run start:remote
```

访问 `http://localhost:3001/`（可选独立页），以及 `http://localhost:3001/remoteEntry.js`（关键产物）

3. 启动 Vue Remote（再开一个终端）

```bash
npm run start:vue
```

访问 `http://localhost:3002/`（可选独立页），以及 `http://localhost:3002/remoteEntry.js`（关键产物）

4. 启动 Host（再开一个终端）

```bash
npm run start:host
```

访问 `http://localhost:3100/`，你会看到：

- 一个 Host 自己的 `count`（MobX）
- 一个来自 `remote` 的 React 组件（MobX）
- 一个挂载进来的 Vue 应用（Pinia）

点击任意一边的 `+/-`，另外两边会同步更新。

## 你需要理解的 3 个点

1. 微前端不是“页面里放 iframe”，而是“运行时加载另一个独立构建产物的模块”
2. `remoteEntry.js` 是 Remote 的“模块清单 + 加载器”，Host 只要知道它的 URL 就能拿到暴露的模块
3. React Remote 被 Host 渲染时必须共享同一份 React（否则会出现 Hook/上下文问题），所以这里把 `react/react-dom` 配成了 singleton shared

## 关键文件

- Host 联邦配置：[host/webpack.config.js](./host/webpack.config.js)
- React Remote 联邦配置：[remote/webpack.config.js](./remote/webpack.config.js)
- Vue Remote 联邦配置：[vueRemote/webpack.config.js](./vueRemote/webpack.config.js)
- 三端通信总线：`shared/index.js`
- React Remote 暴露组件：`remote/src/RemotePanel.jsx`
- Vue Remote 暴露模块：`vueRemote/src/mount.js`
- Host 消费两端：`host/src/App.jsx`
