# 同图 · Tongtu

和 AI 围绕同一张图，讨论、梳理和修改软件模块与程序流程。

当前版本为本地 HTML 交互原型（0.1.0），用于确认产品交互。尚未连接 AI 或安装到 Codex。

## 打开原型

用浏览器打开 `outputs/module-canvas.html`。无需安装依赖或构建。

右上角提供组件、大纲、批注、全屏和菜单。菜单中包含中英文界面、浅色 / 深色 / 跟随系统主题，以及两份内置说明书。

## 当前功能

- 开始 / 结束、处理、判断、输入 / 输出、子流程和存储六种固定形状。
- 节点拖动、有向连线、画布平移和缩放。
- 默认居中的可拖动属性模态框。
- 独立的组件、大纲按钮；大纲支持层级缩进、收起和节点定位。
- 按节点或连线批注，生成包含图快照的本地 AI 修改请求。
- JSON 导入、导出与会话内撤销。
- 项目文件夹中的 `workspace.tongtu` 自动保存与恢复。

## 工作区

在菜单中选择“打开项目文件夹”。首次打开会创建 `workspace.tongtu`，已有文件则读取恢复。文件采用版本化 JSON，保存图、备注、批注、批注草稿、视图和本地 AI 请求。

文件夹读写依赖浏览器 File System Access 支持、运行环境和用户授权。独立 HTML 不能自动获取 Codex 当前目录，重新打开页面后需重新选择文件夹。不支持目录访问时使用 JSON 导入、导出。

工作区文件默认被本仓库忽略，避免把使用者项目内容误提交。以后如需版本管理自己的图，可在具体项目中单独配置 Git。

## 验证

需要 Node.js，无第三方依赖：

```sh
npm test
```

检查使用模拟 DOM 与文件系统句柄，覆盖流程图逻辑、侧栏切换、模态框定位、批注请求、工作区隔离、恢复及覆盖保护、语言与主题逻辑。它们不代替真实浏览器渲染、拖拽、权限、全屏和磁盘落盘验收。

## 尚未实现

- AI / Codex 插件连接和自动执行 AI 修改。
- 模块容器折叠、嵌套子图、模块聚焦和多画板。
- 多人实时协作。

目前“大纲层级”根据连线生成，仅用于浏览，不表示模块包含关系。子流程目前只是图形符号。

## 目录

- `outputs/module-canvas.html`：可直接打开的完整原型。
- `tests/`：无需第三方依赖的逻辑检查。
- `work/`：本地迭代临时文件，不纳入版本管理。

## English

Tongtu is a local flowchart prototype for discussing software with AI. Open `outputs/module-canvas.html` in a browser and use Menu → Appearance to switch to English. AI integration is not connected yet; annotations prepare local change requests. Run `npm test` for mocked logic checks.
