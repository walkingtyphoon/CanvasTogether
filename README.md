# Canvas Together

[![CI](https://github.com/walkingtyphoon/CanvasTogether/actions/workflows/ci.yml/badge.svg)](https://github.com/walkingtyphoon/CanvasTogether/actions/workflows/ci.yml)

**Source-available · Noncommercial use only / 源码可见 · 非商业许可**

在 Codex 对话旁查看项目流程图，选择节点留下批注，让 AI 修改同一份 `.ctc` 文件。

当前版本：**0.2.1**，已应用 Canvas Together 品牌图标。

当前实现：本地 MCP 服务、MCP App 界面、Codex 插件配置、AI 使用 skill、版本冲突保护及 CI。**真实 Codex 宿主验收状态见下方，模拟宿主通过不等于安装验收通过。**

## 许可 / License

本项目采用 [PolyForm Noncommercial License 1.0.0](LICENSE)，版权声明见 [NOTICE](NOTICE)。完整条款直接使用官方原文。

- 允许许可规定范围内的非商业使用、修改与分发；须保留许可与版权声明。
- 商业用途不在此许可授权范围内，需要另行取得权利人的授权。许可对个人用途及特定非商业机构另有明确条款，具体以 LICENSE 原文为准。
- 禁止商业用途，因此本项目属于 **source-available（源码可见）**，不宣称是 OSI 意义上的开源软件。
- 第三方依赖仍适用各自原有许可。本项目不声明拥有用户自行创作的图、数据或备注。

Canvas Together's project-authored materials are licensed under **PolyForm-Noncommercial-1.0.0**. Commercial use is not granted by this license; contact the maintainer for separate authorization. See LICENSE for the exact permitted purposes, including its personal-use and noncommercial-organization provisions. Preserve the license and Required Notice when redistributing. Third-party dependencies retain their own licenses.

## 开发与验证

需要 Node.js 22+ 和 npm。

```sh
npm ci
npm test
npm run build
npm run check:package
npx playwright install chromium
npm run test:browser
```

`npm test` 包括原型逻辑、真实临时文件读写、同步竞争条件及真实 MCP stdio 客户端测试。`check:package` 还会从无关工作目录启动自包含打包服务，检查工具发现和 UI 资源。浏览器检查使用真正的 App SDK 桥梁、真实 DOM 与文件服务，但上层宿主是测试模拟器，不调用真实 AI。

`.github/workflows/ci.yml` 为 GitHub Actions 配置 Ubuntu 24.04 上的 Node 22 / 24 检查及浏览器测试。提交后由 push / pull_request 触发检查。最新结果见上方 CI 徽章和仓库 Actions 页面；市场上架是单独的发布流程。

## 本机验证记录（2026-12-02）

- 已通过 10 项服务 / 文件 / 同步 / MCP 协议测试，以及原型回归检查。
- 已通过 4 项 Chromium 浏览器场景：批注提交和落盘、外部更新、窄屏、冲突恢复、消息拒绝处理。
- 已验证打包服务可从无关 cwd 启动；安装缓存与构建的服务和 UI 一致。
- 本地插件 `canvas-together@canvas-together-dev` 已安装并启用。
- 首次本机验收时，聊天尚未发现新插件工具；真实 Codex 侧边 UI 与完整 AI 往返仍待宿主验收。远程 CI 的当前结果见仓库 Actions。

## 本地安装

`npm run build` 输出 `dist/plugin/`，其中包含打包后的 Node 服务、单文件画板、portable 清单、Codex 兼容清单与 skill。运行时不依赖源码目录或缓存内的 node_modules；插件主进程使用 PATH 中的 Node 22+。

安装脚本为构建产物创建一个独立的本地 marketplace，不修改其他 marketplace 的条目：

```sh
npm run install:local
```

它调用本机 `codex plugin marketplace add` 和 `codex plugin add`。之后需在支持 MCP Apps 的 Codex 桌面版启用插件；当前聊天可能需要重新加载插件或由用户在新聊天中选择插件，工具才会被发现。不要靠反复创建聊天刷新插件。

修改运行代码后需同步提升 package.json 与两份清单的版本，再构建、安装，避免宿主继续使用同版本缓存。

安装后验证：

1. `codex plugin list --json` 确认插件已安装。
2. 在有明确项目目录的对话中说：“用 Canvas Together 为当前项目建立模块图。”
3. AI 调用 `open_canvas`，只在该项目目录创建 `workspace.ctc`。
4. 在画板批注并提交；确认消息进入当前对话，AI 的 `patch_canvas` 结果保存成功，画板刷新。
5. 重开同一项目图，确认节点、备注和批注仍在。

**验收层级**：源码 / MCP 协议检查、模拟宿主浏览器检查、本机安装和真实 Codex UI 验收必须分别记录，不能互相替代。

## 使用方式

画板不提供设置菜单或文件夹选择器。AI 根据当前聊天的明确项目目录创建 / 打开 `.ctc`。语言、浅深色和样式跟随宿主；独立原型才回退到浏览器语言与系统主题。

- 右上角“组件”和“大纲”分别控制左侧栏。
- 选择模块或连线打开可拖动、默认居中的属性模态框。
- “批注”模式将要求绑定到对象 ID；提交前先保存批注，再通过宿主向当前聊天发送消息。
- AI 修改由 Codex 当前对话完成，不另外调用模型 API，不需要另一份 API Key。
- 宿主缺少消息能力、工具失败或保存冲突时会显示错误，不伪报已提交 / 已保存。

## 文件与并发

项目默认文件是 `workspace.ctc`：CTC = Canvas Together Configuration。

```json
{
  "format": "canvas-together-configuration",
  "version": 1,
  "revision": 0,
  "title": "Project name",
  "updatedAt": "ISO timestamp",
  "graph": {"version": 1, "nodes": [], "edges": [], "comments": []}
}
```

还可保存 `view`、`annotationDraft` 和 `aiRequest`。旧的 `tongtu-workspace` 格式只在下一次授权保存时迁移；不会仅因打开就重写。

每次写入都校验 revision + SHA-256，使用同目录锁和临时文件替换。检测到冲突会停止自动保存、保留当前画板并提供“下载未保存修改”和明确的“放弃本地修改并重新载入”。外部编辑器不遵循本插件锁时，不能承诺跨进程绝对事务隔离；仍应避免同时修改同一文件。

最多 300 节点、1000 连线、2000 批注，单文件 4 MiB。重复 ID、悬空引用、非法格式、文件符号链接和路径穿越被拒绝。只操作明确项目内的 `.ctc`，不扫描项目源码。

锁在正常退出路径清理；进程被强制终止时可能残留 `.ctc.lock`。确认没有其他写入后才能手动移除，插件不擅自删除未知进程的锁。

## 工具与 AI 文档

| 工具 | 用途 |
| --- | --- |
| `open_canvas` | 按明确项目路径打开图；显式 `create: true` 才初始化 |
| `read_canvas` | 读取图、批注、revision 和 contentHash |
| `patch_canvas` | AI 按 ID 执行节点、连线、批注操作 |
| `save_canvas` | 画板保存完整快照，面向 app 调用 |
| `bind_file_canvas` | 将宿主授权打开的 `.ctc` 文件绑定到项目会话 |

`skills/canvas-together/SKILL.md` 随插件安装，指导 AI 选择正确项目、读取再修改、保留无关内容、处理冲突和反馈真实状态。`AGENTS.md` 面向开发本项目的 AI，说明代码边界与验证要求。

`.ctc` 文件入口依赖宿主提供授权的文件路径元数据；不支持时应在聊天中以明确项目路径打开。服务不把 opaque resource URI 当磁盘路径。

## 项目结构

- `outputs/module-canvas.html`：经用户确认的独立原型，仍可直接浏览。
- `src/model.mjs`：数据校验与图操作。
- `src/store.mjs`：项目文件、原子替换和冲突保护。
- `src/server.mjs`：MCP 工具及 UI 资源。
- `ui/`：真实宿主 SDK、同步和批注消息桥梁。
- `scripts/`：构建、自检、本地安装。
- `tests/`：逻辑、文件系统、协议和浏览器检查。
- `dist/`：构建产物，不提交 Git。

## 当前限制

本地桌面插件，不是云服务；没有多人实时协作。模块容器折叠、嵌套子图、多画板尚未实现。源码实现或模拟宿主通过不代表 Codex 当前版本已完成显示、授权和刷新验收。

## English

Canvas Together is a local MCP App for project flowcharts and targeted AI annotations. Build with `npm run build`, verify with `npm test`, `npm run check:package` and `npm run test:browser`, then install with `npm run install:local`. The host supplies locale/theme. Project data lives in `workspace.ctc`; AI edits use revision/hash checks. There is no separate model API key. Browser tests use a simulated host; real Codex acceptance is a separate step.
