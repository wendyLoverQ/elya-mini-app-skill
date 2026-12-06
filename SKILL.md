---
name: elya-mini-app
description: Build or adapt Elya Mini Apps with the public runtime, manifest, interaction and storage contracts. Use for Mini App 开发 or 程序式桌宠. Do not use for Elya app releases.
---

# Elya Mini App 开发

为用户制作可直接导入 Elya 的完整 Mini App。可开发角色、桌面工具、计时器、小游戏、播放器或其他浏览器程序，也可适配已有项目。先按产品需求选择实现，不强套网页模板，不要求用户先决定框架术语。

## 先读取实际协议

阅读与当前需求相关的资料，不能凭其他桌宠系统或旧版本经验猜测：

- [中文作者协议](references/runtime-protocol.zh-CN.md) / [English runtime contract](references/runtime-protocol.en.md)：完整公开 API、权限、交互、呈现、存储和错误处理。
- [中文开发流程](references/development-guide.zh-CN.md) / [English development workflow](references/development-guide.en.md)：产品选择、实现要求与验收。
- [独立 TypeScript 类型](assets/elya-mini-app.d.ts)：可复制进作者项目，不依赖 Elya 源码或内部运行时。
- [机器可读协议](assets/mini-app-protocol.json)：API 清单、权限、配额与错误码。
- [简版 manifest Schema](assets/schemas/web-pet-manifest.v2.schema.json)、[统一包 web-pet Schema](assets/schemas/resource-package-web-pet.v2.schema.json)、[呈现策略 Schema](assets/schemas/web-pet-presentation.v2.schema.json)。

Skill 公共仓库为 `https://github.com/wendyLoverQ/elya-mini-app-skill`。读取最新版本并记录实际提交；现有项目用到的宿主能力以运行中 `window.elyaPet.protocol` 为准。发现宿主与资料不一致时指出具体 API 或字段，不伪造支持、不自行添加旧协议兼容层。

## 1. 理解用户要做什么

先询问希望实现的功能、桌面上的外观、用户怎样操作，以及现有项目或素材。沿用已给出的答案；信息充分时直接推进。只澄清会影响实现的缺口，不机械重复整张问题表。

选择适合实际需求的 DOM、React、Canvas、SVG、WebGL、WASM、媒体或组合方案。适配已有程序时保留可运行的技术和业务逻辑，不为接入 Elya 无故重写。

简短说明实现方案，包括视觉范围、交互责任、状态保存、所需权限及交付目录。普通细节自行选择合理默认值；只有需求冲突或关键能力不受支持时才停下澄清。

## 2. 建立完整作者项目

在用户指定目录开发；未指定时在 Elya 主仓库外建立独立 Mini App 目录。项目输出是实际运行资源，不是 Elya 宿主改动。

产物根目录包含 `manifest.json`、HTML 入口、真实预览图及全部资源。使用简版 `type: "web-pet"` manifest 时按对应 Schema 校验。`entry`、`preview` 和包内资源全部使用有效相对路径，不能引用开发者绝对路径或缺失文件。

明确写出 `presentation`、`storageScope`、实际需要的 `permissions`；按需求写 `settings` 和真实 `operationGuide`。界面、设置标签和操作说明应按用户要求本地化，保持稳定的设置 key。

依赖与素材随包提供。不能靠启动时临时下载脚本或 CDN 让一个缺文件的包看起来能运行；需要外部数据时使用下面的受控网络路径。

## 3. 正确接入桌面交互

只使用宿主注入的 `window.elyaPet`。不得重建宿主握手或私有通道，不访问父页面、Electron、Core IPC、宿主文件和其他资源数据。APP 自己的 Worker、WASM 和 MessageChannel 可按正常浏览器规则使用。

DOM 优先使用 `data-elya-hit="drag"` 与 `data-elya-hit="interactive"`；Canvas/WebGL 使用真实动态 InteractionSurface。视觉、布局或轮廓变化后更新表面，透明和未命中区域应点击穿透，不能用整屏透明矩形拦截输入。

内部按钮与宿主拖动分开。`hostGestures` 一旦指定便是完整允许列表；需要移动时包含 `move`。Ctrl+左键交互留给 APP，例如三维相机旋转。动态动画使用实际 `onDragGesture`、Reaction 与生命周期事件，不用固定延迟猜测宿主状态。

viewport 与宿主 visualScale 分开设计。桌面绝对位置、显示器工作区和边缘使用经授权的 `placement` 返回值，不自行用 DOM 或 Electron 坐标推导。只声明真正需要的宿主能力。

## 4. 权限、网络和状态

受限 API 前等待 `whenReady()`，读取 `permissions` 并监听撤权。处理未授权、连接替换、超时、限频和硬件不支持，不能自动重试掩盖失败。

联网必须声明 `networkAccess` 和 HTTPS origin 白名单，通过 `network.fetch` 获取数据；二进制图像使用 `responseType: "blob"` 与返回的 `blob`。不得直接请求白名单外地址、私网或宿主文件。显示器输入控制只使用真实报告的 ID 和端口，`commandSent` 不能当成画面切换成功。

使用 `window.elyaPet.storage` 保存完整业务快照，并选择资源共享或实例独立作用域。先恢复再开放依赖状态的交互；键不存在与读取失败分开处理。计时器保存截止时间或暂停剩余时长，恢复后计算真实结果。正常业务提交点完成保存，`onDispose` 只作最后机会。

不把 `localStorage`、SQLite 或旁路文件写入当正式持久化。读取、写入和其他能力失败必须明确呈现，不能显示伪造成功。

## 5. 验证和交付

按实际使用的能力执行最小静态检查：manifest Schema、TypeScript、资源路径、权限、呈现策略及状态契约。不能只验证 JSON 有效就宣称 Mini App 可用。

用户要求安装或运行时，使用运行中 Elya 随包 CLI 或应用正式接口。先查 CLI `--help`，用 `detect skin` 检查资源，再用 `import skin` 导入；通过 `get skin` 取得真实类型和 ID，按用户意图绑定或更新宠物。CLI 配置使用当前机器的实际路径，不硬编码开发者目录，不直接操作数据库，不启动第二个 Core。

验收透明区域穿透、拖动与内部操作、视觉缩放、必要权限、相关回调和错误处理。使用存储时验证切换、刷新、重启恢复，以及资源或实例作用域的共享与隔离。只验证本 App 用到的能力，不追加无关检查。

交付完整可导入文件夹和必要的使用方式。分别报告静态检查、实际导入与桌面交互结果；未实际执行的明确标为未验证。产物缺文件、素材、功能或验证证据时继续处理具体缺口，不把方案、空模板或一次命令成功当成成品。
