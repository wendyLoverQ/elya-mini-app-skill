# Elya Mini APP 作者协议

## 1. 目标与适用范围

本协议面向 Elya Mini APP 作者，规定当前 `web-embedded-v2` Runtime 的公开能力、manifest、交互、事件、权限、存储和交付要求。Mini APP 可以使用 HTML、React、Canvas、WebGL、WASM、媒体或其他浏览器可运行技术。

核心目标：

- 透明区域能够点击穿透到桌面或下层应用。
- 桌宠能够提供可用的拖动方式，但不强制拖动手势必须由 Elya 识别。
- 右键菜单、内部按钮、动画、音频和业务逻辑可以由桌宠程序自己实现。
- Elya 负责位置、层级、显示、隐藏、销毁和系统级点击穿透。
- Mini APP 只依赖本协议公开的 `window.elyaPet` API 和声明式标记，不依赖 Elya 内部实现。

## 2. 责任边界

| 能力 | 责任方 | 作者需要做什么 |
| --- | --- | --- |
| 命中区域与内部交互 | Runtime / Mini APP | 使用声明式标记或提交 InteractionSurface |
| 系统级点击穿透 | Elya | 保证未命中区域没有虚假交互区 |
| 拖动手势识别 | Runtime | 在正确区域声明 `drag` 或 `move` |
| 桌面位置与层级 | Elya | 不自行实现窗口移动或保存位置 |
| 右键菜单 | Mini APP | 按产品需求自行实现 |
| viewport 调整与视觉缩放 | Elya 按策略执行 | 在 manifest 中明确完整呈现策略 |
| 业务状态 | Mini APP + Elya 托管存储 | 定义保存字段、触发点和恢复顺序 |

Mini APP 不能访问 Electron IPC、Core、父页面 DOM、宿主文件或其他资源的数据。

## 3. 呈现策略

`viewport` 与 `visualScale` 是两种独立能力：

- 改变 viewport 会改变页面的真实布局空间并可能触发重新排版。
- 改变 `visualScale` 只缩放宿主中的整体视觉，不改变页面布局。

作者应在 manifest 的 `presentation` 中明确静态策略。运行时需要改变策略时，调用 `window.elyaPet.setPresentationPolicy(完整策略)`；通过 `presentationState` 读取实际状态，并使用 `onPresentationChange(...)` 响应变化。Elya 会校验策略、裁剪已保存状态并回传最终结果。尺寸使用 CSS 逻辑像素。

`phase='changing'` 表示用户正在调整，`phase='committed'` 表示本次调整完成。高成本 Canvas/WebGL 内容应在 committed 后重建，而不是在每个 changing 事件中完整重建。

## 4. InteractionSurface

程序式桌宠不提交固定画面。它提交的是独立于画面的动态交互表面。

APP 通过公共 API 提交的输入类型（不含 revision）：

```ts
interface ElyaInteractionSurfaceInput {
  width: number
  height: number
  regions: InteractionRegion[]
}
```

Runtime 内部生成并发给 Host 的消息（包含 Runtime 管理的 revision）：

```ts
interface WebPetInteractionSurface extends ElyaInteractionSurfaceInput {
  revision: number
}
```

`revision` 由注入 Runtime 内部递增管理，APP 不需要也不应该设置 revision。APP 在布局或交互轮廓变化时重新调用 `setInteractionSurface` 或 `invalidateInteractionSurface` 即可，Runtime 自动生成新的递增 revision。

```ts
type InteractionAction = 'drag' | 'interactive'
type HostGesture = 'move' | 'scale-wheel' | 'scale-hold' | 'scale-ctrl-drag'

type InteractionRegion =
  | { shape: 'rect'; action: InteractionAction; x: number; y: number; width: number; height: number; hostGestures?: HostGesture[] }
  | { shape: 'ellipse'; action: InteractionAction; x: number; y: number; width: number; height: number; hostGestures?: HostGesture[] }
  | { shape: 'polygon'; action: InteractionAction; points: Array<{ x: number; y: number }>; hostGestures?: HostGesture[] }
```

规则：

- 未命中任何区域时结果为 `pass`，由 Elya 打开系统级点击穿透。
- `drag` 只表示该区域允许某种拖动行为，不规定必须由宿主监听 `pointerdown`。
- `interactive` 表示事件属于桌宠内部按钮、游戏或其他业务交互。
- 区域可以随动画和布局变化更新，Runtime 自动递增 revision。
- 运行时可以用矩形、椭圆、多边形、低分辨率蒙版或未来的 WebGL picking 生成区域；协议不限制实际画面。
- WebGL/3D 运行时不应把每帧完整 GPU 像素读回作为必选方案。作者可以提交投影轮廓、稳定交互包围区域或按需更新的蒙版。

`web-embedded-v2` 实现矩形、椭圆和多边形。页面可以通过以下标记使用默认 SDK：

```html
<div data-elya-hit="drag">角色或物件</div>
<button data-elya-hit="interactive">程序按钮</button>
```

兼容现有示例的 `data-elya-drag-region` 与 `data-elya-interactive`。`button`、`input`、`select`、`textarea`、`a` 和可编辑元素自动视为 `interactive`。自动采集会排除 `hidden`、`inert`、`aria-hidden="true"`、禁用、`display:none`、不可见、`pointer-events:none` 或透明度为 0 的元素，避免不可见 DOM 形成虚假点击区。

非矩形区域可以声明：

```html
<div data-elya-hit="drag" data-elya-hit-shape="ellipse"></div>
```

更复杂的动态程序通过运行时 API 主动提交 InteractionSurface。`setInteractionSurface` 会在 APP 侧同步完整校验尺寸、region 数量、shape、action、坐标、polygon 点数和 hostGestures；无效输入直接抛出 `TypeError`，不会先缓存再等待 Host 拒绝。自动采集若因超限或非法几何失败，Runtime 先发布空 surface 清除旧命中区，再上报 `WEB_PET_INVALID_INTERACTION_SURFACE`，保证失败时不会遗留透明但拦截点击的旧区域。

每个 region 还可以声明 `hostGestures: Array<'move' | 'scale-wheel' | 'scale-hold'>`。DOM 内容使用 `data-elya-host-gestures="move scale-wheel scale-hold"`。未写手势列表的 `drag` 区域默认允许 `move`，`interactive` 默认不允许宿主手势；一旦显式提供列表，它就是替换默认值的完整允许列表。可调整 viewport 的边框位于 iframe 外部，始终由 Elya 持有。

按住 Ctrl 并按下左键时，宿主不会接管指针、不会移动窗口，pointer 事件完整留给 APP 自行处理（典型用途：视角旋转，与 Elya 内置 3D 桌宠的 Ctrl+左键相机旋转行为一致）。APP 直接在自己的页面内监听 `pointerdown`（检查 `event.ctrlKey`）实现对应交互即可，不需要任何 manifest 声明。

## 5. 点击穿透

透明像素本身不等于可靠的系统点击穿透。Elya 依据最新 InteractionSurface 决定当前指针位置属于 `drag`、`interactive` 还是 `pass`；只有 `pass` 才会把输入交给下方桌面应用或其他桌宠。

作者必须确保 InteractionSurface 与当前可见内容一致。隐藏、禁用、不可见、`pointer-events:none` 或透明度为 0 的 DOM 元素不能形成命中区；自定义表面在布局、轮廓或交互状态变化后必须重新提交。不得用整个 viewport 的透明元素拦截输入。

## 6. 拖动

使用 `data-elya-hit="drag"` 或 action 为 `drag` 的 region 声明可拖区域；它在未提供手势列表时默认允许 `move`。如果显式设置 `hostGestures`，需要移动的区域必须把 `move` 包含在完整列表中。内部按钮和其他业务控件应使用 `interactive`，且默认不开放宿主手势。

不要使用 `app-region: drag`，也不要自行移动宿主窗口或保存桌面位置。右键不触发拖动，`contextmenu` 由 Mini APP 自己处理。

## 7. 通信

Elya 在入口脚本执行前注入 `window.elyaPet`。Mini APP 不得替换该对象或接管 Elya 的内部握手与消息通道，也不得访问 Electron IPC、Core Bridge 或父页面 DOM；APP 自己的 Worker 与 MessageChannel 可自由使用。

除表中明确标为握手后可用的异步能力外，API 可以直接调用。`storage.*` 在 Runtime 就绪前会排队；作者不应增加延迟、轮询或重试等待握手。

### 7.0 统一协议目录与接入

公开 API、权限、错误码、限制和本文的 API/限制表统一来源于 `assets/mini-app-protocol.json`。`Ms` 结尾表示毫秒，`Bytes` 表示 UTF-8 字节或二进制字节；计数按字段名称解释。作者可读取 `window.elyaPet.protocol` 获取当前宿主的机器可读目录，实际授权读取 `permissions` 并通过 `onPermissionsChange` 跟踪。目录中有某项 API 不表示用户已授权，也不保证外接硬件可用。

开发类型文件为正式仓库的 `assets/elya-mini-app.d.ts`；复制这一份即可获得完整类型，不需要宿主内部文件。常规浏览器绘图、动画、WebGL、WASM、包内 Worker 和 APP 自己的 `MessageChannel` 不需要额外的 Elya 能力许可。不得接管或重建 Elya 与宿主之间的内部连接通道。

```javascript
const api = window.elyaPet
await api.whenReady()
console.table(api.protocol.api)
api.onPermissionsChange(permissions => console.log(permissions))
```

`whenReady()` 仅等待真实宿主确认；已连接时立即完成，超时、连接替换或就绪前销毁时明确拒绝。APP 应正常处理失败，不使用轮询、固定延迟或自行伪造就绪。新增能力按通用的能力定义及宿主责任接入，不按某一个资源身份添加特例。

### 7.1 完整公共 API 表

`window.elyaPet` 公共 API 完整列表：

<!-- mini-app:api:start -->
| API | 签名 | 握手前可用 | 权限 | 说明 |
| --- | --- | --- | --- | --- |
| `protocolVersion` | `readonly 2` | 是 | — | 当前协议版本 |
| `presentationState` | `readonly WebPetPresentationState \| null` | 是 | — | 当前呈现状态 |
| `storage.get` | `(string) => Promise<unknown>` | 是 | — | 读取 JSON 值，key 不存在返回 undefined |
| `storage.set` | `(string, unknown) => Promise<void>` | 是 | — | 写入 JSON 值 |
| `storage.delete` | `(string) => Promise<void>` | 是 | — | 删除 key |
| `storage.clear` | `() => Promise<void>` | 是 | — | 清空当前作用域 |
| `storage.keys` | `() => Promise<string[]>` | 是 | — | 返回全部 key |
| `settings` | `readonly Record<string, string \| boolean \| number>` | 是 | — | 当前统一设置快照；连接后包含 manifest 默认值或宿主保存值 |
| `onSettingsChange` | `(callback \| null) => void` | 是 | — | 注册设置变更回调，并立即接收当前快照 |
| `setHostPresentation` | `({bubble, voice}) => void` | 是 | — | 设置气泡/语音展示偏好 |
| `setPresentationPolicy` | `(WebPetPresentationPolicy) => void` | 是 | — | 提交运行时呈现策略 |
| `onPresentationChange` | `(callback \| null) => void` | 是 | — | 注册呈现状态回调，注册时立即补发当前状态 |
| `setBubbleAnchor` | `({x,y} \| null) => void` | 是 | — | 设置气泡锚点 |
| `onDispose` | `(callback \| null) => void` | 是 | — | 注册销毁回调 |
| `onReaction` | `((event: Readonly<ElyaPetReactionEvent>) => void) \| null => void` | 是 | — | 注册 Reaction 事件回调。Runtime ready 但 APP 尚未注册回调时，仅保存最新一条待处理 Reaction；首次注册时投递并清空。传 null 取消注册。 |
| `onLifecycle` | `((state: Readonly<ElyaPetLifecycleState>) => void) \| null => void` | 是 | — | 注册生命周期事件回调。未注册回调时事件丢弃，不缓存。传 null 取消注册。 |
| `showHostMessage` | `(ElyaHostMessageRequest) => Promise<ElyaHostMessageResult>` | 否 | — | 请求宿主展示一条受控消息（气泡或气泡+语音）。需握手完成后调用。 |
| `clipboard.writeText` | `(string) => Promise<void>` | 否 | clipboardWrite | 写入系统剪贴板。需 manifest 声明 `clipboardWrite` 权限且用户批准后可用；未授权时 `clipboard` 为 `undefined`。单次文本不超过 10,000 字符。 |
| `network.fetch` | `(ElyaNetworkRequest) => Promise<ElyaNetworkResponse>` | 否 | networkAccess | 受控 HTTPS 请求。需启用 `networkAccess`；未授权时 `network` 为 `undefined`。 |
| `invalidateInteractionSurface` | `() => void` | 是 | — | 标记交互表面失效，触发下一帧重新采集 |
| `setInteractionSurface` | `(ElyaInteractionSurfaceInput \| null) => void` | 是 | — | 提交自定义交互表面，传 null 恢复 DOM 自动采集 |
| `onPetStatus` | `((status: 'idle' \| 'interacting') => void) \| null => void` | 是 | — | 注册宠物交互状态回调。未注册回调时事件丢弃，不缓存。传 null 取消注册。 |
| `onDragGesture` | `((event: ElyaPetDragGestureEvent) => void) \| null => void` | 是 | — | 注册 `move` 宿主手势的 `start / move / end` 阶段回调。`x/y` 是 viewport 坐标，`move` 额外包含宿主拖动增量；此回调不暴露桌面绝对坐标。传 null 取消注册。 |
| `onChatStatus` | `((status: 'idle' \| 'thinking' \| 'responding') => void) \| null => void` | 是 | — | 注册聊天状态回调。未注册回调时事件丢弃，不缓存。传 null 取消注册。 |
| `requestHostAction` | `(actionId: 'open-chat') => Promise<void>` | 否 | hostActions | 请求宿主执行预定义动作。需 manifest 声明 `hostActions` 权限且未被用户撤销。频率限制 5 秒/次，超时 10 秒。 |
| `placement.get` | `() => Promise<ElyaPetPlacementState>` | 否 | hostPlacement | 读取当前实例边界、所在显示器工作区、虚拟桌面边界和 Win32 计算的 `edgeDistances`；四向距离相对所选显示器工作区计算，越过对应边缘后为负数。需 `hostPlacement` 权限。 |
| `placement.moveTo` | `({x,y}) => Promise<ElyaPetPlacementState>` | 否 | hostPlacement | 以宿主原生桌面像素移动当前实例；Windows 上由 Win32 映射并裁剪到目标显示器工作区，然后返回实际结果。需 `hostPlacement` 权限。 |
| `placement.moveBy` | `({x,y}) => Promise<ElyaPetPlacementState>` | 否 | hostPlacement | 相对移动当前实例；宿主裁剪并返回实际结果。需 `hostPlacement` 权限。 |
| `placement.dock` | `({edge:'left'\|'right',visibleExtent:number,offset?:number}) => Promise<ElyaPetPlacementState>` | 否 | hostPlacement | 将实例受控停靠到当前工作区左/右边缘之外；Win32 选择当前显示器，把 `visibleExtent` 裁剪到实例宽度内，并裁剪纵向偏移。返回状态包含实际 `dock`。需 `hostPlacement` 权限。 |
| `placement.undock` | `() => Promise<ElyaPetPlacementState>` | 否 | hostPlacement | 将已停靠实例恢复到同一工作区内；未停靠时位置不变。需 `hostPlacement` 权限。 |
| `placement.animateBy` | `({x,y,duration,easing?:'linear'\|'ease-in-out'}) => Promise<ElyaPetPlacementState>` | 否 | hostPlacement | 先由 Win32 一次解析并裁剪最终原生目标，再由宿主平滑移动到该实际目标。时长范围 16–30,000 毫秒。已停靠时，水平增量为 0 的移动保留当前边缘与可见宽度，使纵向攀爬持续贴边；非零水平移动退出停靠。需 `hostPlacement` 权限。 |
| `placement.stopMotion` | `() => Promise<ElyaPetPlacementState>` | 否 | hostPlacement | 停止当前宿主托管移动并返回实际位置。需 `hostPlacement` 权限。 |
| `onInstanceEvent` | `((event: { eventType: string; payload: unknown; fromPetId: string }) => void) \| null => void` | 是 | instanceEvents | 注册多实例事件回调。未注册回调时事件丢弃，不缓存。传 null 取消注册。 |
| `sendInstanceEvent` | `(eventType: string, payload: unknown) => Promise<void>` | 否 | instanceEvents | 向同一 Mini APP 的其他实例广播事件。需 manifest 声明 `instanceEvents` 权限。eventType 1–100 字符，JSON payload 单条最大 256 KB；每个发送实例每分钟最多 120 条且累计不超过 4 MB，超时 10 秒。 |
| `protocol` | `readonly ElyaMiniAppProtocol` | 是 | — | 当前宿主的机器可读协议目录，含 API、权限、限制与错误码；目录存在不代表已获权限或硬件可用。 |
| `whenReady` | `() => Promise<void>` | 是 | — | 等待宿主确认连接；已就绪时立即完成。超时或连接被替换时拒绝，不需自行轮询。 |
| `permissions` | `readonly WebPetPermission[]` | 是 | — | 当前已授权权限快照；握手前为空。 |
| `onPermissionsChange` | `((permissions: readonly WebPetPermission[]) => void) \| null => void` | 是 | — | 注册权限变更回调，立即补发当前快照；传 null 取消注册。 |
| `displayInputs.list` | `() => Promise<{ monitors: readonly ElyaDisplayInputMonitor[] }>` | 否 | displayInputControl | 读取系统报告的显示器和实际输入源。需用户授权，硬件支持由结果确定。 |
| `displayInputs.set` | `({monitorId: string, input: number}) => Promise<ElyaDisplayInputSwitchResult>` | 否 | displayInputControl | 切换显示器实际报告的输入源；commandSent 不保证画面已切换。 |
<!-- mini-app:api:end -->

API 行为约定：

- **排队**：`storage.*` 可在握手完成前调用，请求在 Runtime 内部排队，收到 Host 就绪确认后按原顺序发送。
- **立即补发**：`onPresentationChange` 注册时若已有当前状态，立即补发一次。
- **取消订阅**：所有 `on*` 回调传 `null` 取消注册。
- **回调异常**：回调内抛出的异常通过 `runtime-error` 消息上报，code 为 `WEB_PET_RUNTIME_CALLBACK_FAILED`，不影响其他回调。
- **重连**：iframe 刷新或重连后旧连接不再投递，尚未完成的存储、宿主消息、剪贴板、联网、宿主动作、位置和实例事件请求全部 reject。
- **参数校验**：API 参数类型或范围无效时抛出 `TypeError`。
- **多显示器与边缘**：`displayId` 和 `workArea` 表示按原生矩形选中的显示器；`edgeDistances.left/right/top/bottom` 是相对该工作区的原生像素距离，支持负坐标副屏，实例越过对应边缘后该值为负数。

### 7.2 错误码

Runtime 错误使用稳定 code，第三方程序应依据 code 判断错误类型，`message` 仅用于人类阅读：

| 错误码 | 含义 |
| --- | --- |
| `WEB_PET_HANDSHAKE_TIMEOUT` | Host 等待 Runtime 握手超时（5 秒） |
| `WEB_PET_PROTOCOL_VERSION_MISMATCH` | 协议版本不匹配 |
| `WEB_PET_INVALID_PRESENTATION_POLICY` | 呈现策略无效 |
| `WEB_PET_INVALID_INTERACTION_SURFACE` | 交互表面无效 |
| `WEB_PET_STORAGE_LIMIT` | 存储限制触发（pending 上限、写频率、key/value/总量超限） |
| `WEB_PET_STORAGE_TIMEOUT` | 单个存储请求超时（10 秒） |
| `WEB_PET_HOST_MESSAGE_TIMEOUT` | 单个宿主消息请求超时（30 秒） |
| `WEB_PET_CLIPBOARD_DENIED` | 剪贴板写入权限未声明或用户未批准 |
| `WEB_PET_CLIPBOARD_TIMEOUT` | 剪贴板写入请求超时（10 秒） |
| `WEB_PET_RUNTIME_CALLBACK_FAILED` | APP 注册的回调执行异常 |
| `WEB_PET_PERMISSION_DENIED` | 权限未声明、未获授权或已被撤销时调用受限 API |
| `WEB_PET_HOST_ACTION_DENIED` | 宿主动作权限未声明、被拒绝或已被撤销 |
| `WEB_PET_HOST_ACTION_TIMEOUT` | 单个宿主动作请求超时（10 秒） |
| `WEB_PET_HOST_ACTION_UNKNOWN` | 请求的 actionId 不在预定义动作列表中 |
| `WEB_PET_HOST_ACTION_RATE_LIMIT` | 宿主动作触发 5 秒限频 |
| `WEB_PET_PLACEMENT_DENIED` | `hostPlacement` 权限未声明、被拒绝或已被撤销 |
| `WEB_PET_PLACEMENT_INVALID` | 位置参数无效、并发请求过多或宿主无法完成移动 |
| `WEB_PET_PLACEMENT_TIMEOUT` | 位置请求超时（普通请求 10 秒；`animateBy` 为动作时长加 5 秒） |
| `WEB_PET_INSTANCE_EVENT_DENIED` | 实例事件权限未声明、被拒绝或已被撤销 |
| `WEB_PET_INSTANCE_EVENT_TIMEOUT` | 单个实例事件广播请求超时（10 秒） |
| `WEB_PET_INSTANCE_EVENT_INVALID` | 实例事件名称或 payload 无效、不可序列化或超限 |
| `WEB_PET_INSTANCE_EVENT_RATE_LIMIT` | 实例事件超过每分钟 120 次或累计 4 MB 的限制 |
| `WEB_PET_NETWORK_DENIED` | `networkAccess` 未授权、目标 origin 不在白名单，或目标解析到本机/私网地址 |
| `WEB_PET_NETWORK_INVALID` | 联网请求、方法、Header、Body 或 manifest origin 无效 |
| `WEB_PET_NETWORK_TIMEOUT` | 单个联网请求超时（30 秒） |
| `WEB_PET_NETWORK_FAILED` | DNS、连接、重定向、响应体或其他联网执行失败 |
| `WEB_PET_NETWORK_RATE_LIMIT` | 联网请求超过每资源每分钟 60 次，或同时 pending 超过 8 个 |
| `WEB_PET_RUNTIME_ERROR` | 其他运行时错误 |

Runtime reject 的 `Error` 对象保留稳定 `code`。作者应依据 `code` 处理错误，不能依赖可能调整的人类可读 message。`onDispose` 在 iframe 即将卸载时调用，只用于最后保存，不能成为唯一保存时机。

### 7.3 Reaction 事件

Host 将 Elya 的 Reaction 事件按 `petId` 定向发送给对应 Mini APP，APP 通过 `onReaction` 回调接收并自行决定反馈方式。

**事件类型：**

```typescript
interface ElyaPetReactionEvent {
  /** Reaction 标签，如 happy、think、idle 等 */
  tag: string
  /** 事件唯一标识，直接使用 PetReactionPayload.nonce */
  eventId: string
  /** 事件创建时间戳（毫秒） */
  createdAt: number
}
```

当前标签包括 `idle`、`think`、`neutral`、`happy`、`excited`、`playful`、`shy`、`embarrassed`、`curious`、`surprised`、`confused`、`worried`、`relieved`、`sad`、`annoyed`、`angry`、`scared`、`dance`。`think` 可触发思考反馈，`idle` 可回到待机；未知但格式合法的未来 tag 必须进入默认分支，不能导致握手或加载失败。

**投递语义：**

- 每个 `eventId` 投递一次。
- 相同 tag、不同 `eventId` 必须分别投递。
- Runtime ready 前不发送业务事件。
- Runtime ready 但 APP 尚未注册回调时，仅保存最新一条待处理 Reaction；首次注册时投递并清空。
- iframe 重连后只使用新端口，旧端口不得继续投递。
- Host 不等待动画完成，不增加反馈成功回执。
- 回调异常通过 `runtime-error`（code: `WEB_PET_RUNTIME_CALLBACK_FAILED`）上报。

**事件不暴露 `petId`**，因为每个 Mini APP 运行实例已经由 Elya 隔离。

### 7.4 生命周期事件

Host 将 Elya 的真实可见性与系统电源状态发送给 Mini APP，APP 通过 `onLifecycle` 回调接收。

**状态类型：**

```typescript
type ElyaPetLifecycleState =
  | { type: 'shown' }
  | { type: 'hidden' }
  | { type: 'paused'; reason: string }
  | { type: 'resumed'; reason: string }
```

**状态含义与触发时机：**

| 状态 | 含义 | 触发时机 |
| --- | --- | --- |
| `shown` | 宠物窗口变为可见 | 用户显示宠物、首次渲染就绪 |
| `hidden` | 宠物窗口变为不可见 | 用户隐藏宠物 |
| `paused` | 系统级暂停 | 系统休眠/睡眠 |
| `resumed` | 系统级恢复 | 系统从休眠/睡眠恢复 |

**投递语义：**

- Runtime ready 前不发送生命周期事件。
- 未注册回调时事件丢弃，不缓存（与 Reaction 不同，生命周期事件不缓存待处理状态）。
- `dispose` 继续是终止事件，不与 `hidden` 或 `paused` 混用。资源切换和应用退出只触发 `dispose`，不触发 `hidden`。
- iframe 重连后只使用新端口。
- 回调异常通过 `runtime-error`（code: `WEB_PET_RUNTIME_CALLBACK_FAILED`）上报。

**典型用法：**

- `shown`：恢复动画、音频、定时器。
- `hidden`：暂停动画、音频、定时器以节省资源。
- `paused`：保存状态、暂停渲染。
- `resumed`：恢复状态、重新同步。

### 7.5 宿主气泡与语音

程序式桌宠默认保留 Elya 的气泡和语音。程序可以调用：

```js
window.elyaPet.setHostPresentation({ bubble: true, voice: true })
window.elyaPet.setBubbleAnchor({ x: 180, y: 64 })
```

`bubble` 或 `voice` 为 `false` 时，Elya 分别停止为该桌宠展示宿主气泡或播放宿主语音。该选择属于当前运行实例的临时展示状态，不是业务持久化数据；iframe 断开或资源切换后恢复为 `true`。

协议允许 `bubble` 与 `voice` 独立组合，但产品推荐必须依据用户需求：不需要宿主消息的纯工具可以关闭两者；需要向用户传递消息时默认保留气泡，语音作为可选增强；只有用户明确要求纯语音且不要文字时才推荐 `bubble: false, voice: true`。这是开发推荐，不是 Runtime 的强制校验规则。

气泡锚点使用程序视口坐标，必须位于 `0..viewport.width` 和 `0..viewport.height` 内。动画中头部位置变化时，程序可以持续提交新的锚点；宿主复用现有气泡队列、生命周期和跟随平滑算法，不修改其他资源类型的 Alpha 锚定逻辑。传入 `null` 时，宿主回到程序视口顶部中央的默认锚点。DOM 程序应从稳定的角色或头部元素边界计算锚点；Canvas、WebGL 和逐帧动画应复用自身场景数据，不为气泡逐帧读取完整 GPU 帧缓冲。

### 7.6 宿主消息请求

Mini APP 可以通过 `showHostMessage` 请求 Elya 展示一条受控宿主消息。该 API 只展示 Mini APP 自己提供的文本内容，不开放聊天、Core 或任意 IPC。

```js
const result = await window.elyaPet.showHostMessage({
  text: '你好，世界！',
  presentation: 'bubble'
})
```

请求类型：

```typescript
interface ElyaHostMessageRequest {
  text: string
  presentation: 'bubble' | 'bubble-and-voice'
}
```

返回结果：

```typescript
type ElyaHostMessageResult =
  | { messageId: string; accepted: true }
  | { accepted: false; reason: 'text-empty' | 'text-too-long' | 'rate-limited' | 'queue-full' | 'voice-unavailable' | 'bubble-disabled' | 'voice-disabled' | 'host-error' }
```

投递语义和限制：

- **握手前不可用**：`showHostMessage` 需在 Runtime ready 后调用；握手未完成时 reject。
- **文本校验**：`text` 为空或仅空白时返回 `text-empty`；超过 500 字符时返回 `text-too-long`。
- **频率限制**：两次接受的请求之间至少间隔 2 秒，否则返回 `rate-limited`。
- **队列限制**：同时处理中的请求最多 3 个，超出时返回 `queue-full`。
- **气泡关闭**：当前 APP 已通过 `setHostPresentation({ bubble: false })` 关闭宿主气泡时，返回 `bubble-disabled`。
- **语音关闭**：请求 `bubble-and-voice` 但当前 APP 已关闭语音时，返回 `voice-disabled`。
- **语音不可用**：请求 `bubble-and-voice` 时，宿主先尝试 TTS 合成和播放；合成或播放失败时返回 `voice-unavailable`，不静默退化为仅气泡。
- **宿主失败**：非语音能力本身导致的宿主执行异常返回 `host-error`，不得伪装成 `voice-unavailable`。
- **超时**：单个请求 30 秒内未收到宿主响应时 reject，错误码 `WEB_PET_HOST_MESSAGE_TIMEOUT`。
- **重连**：iframe 重连后，旧的 pending 请求全部 reject。
- **气泡展示**：请求被接受后，宿主通过现有气泡队列展示文本。`bubble-and-voice` 模式下，气泡在语音播放期间保持可见。

### 7.7 显式权限

Mini APP 默认运行在沙箱中，不能直接访问系统剪贴板、外部网络或宿主文件。包内同源资源仍可通过相对 URL 读取；外部请求只能经受控 `network.fetch` 代理。`hostActions`、`hostPlacement`、`instanceEvents` 默认允许且可撤销；`clipboardWrite`、`networkAccess` 与 `displayInputControl` 必须由用户在资源详情中明确启用。

统一宠物包在 `appearance.webPet.permissions` 中声明权限；简版 web-pet 在顶层 `permissions` 中声明：

```json
{
  "appearance": {
    "type": "web-pet",
    "webPet": {
      "width": 360,
      "height": 520,
      "operationGuide": [{ "zh-CN": "Ctrl+左键拖动：旋转星球", "en": "Ctrl+left drag: rotate the planet" }],
      "permissions": ["networkAccess"],
      "network": { "origins": ["https://api.example.com"] },
      "settings": [{ "key": "city", "label": "城市", "type": "text", "default": "上海" }]
    }
  }
}
```

| 权限 | 对应 API | 说明 |
| --- | --- | --- |
| `clipboardWrite` | `window.elyaPet.clipboard.writeText(text)` | 写入系统剪贴板，单次文本不超过 10,000 字符 |
| `hostActions` | `window.elyaPet.requestHostAction(actionId)` | 请求宿主执行预定义动作（如打开聊天窗口），频率限制 5 秒/次 |
| `hostPlacement` | `window.elyaPet.placement.get()`、`moveTo(...)`、`moveBy(...)`、`dock(...)`、`undock()`、`animateBy(...)`、`stopMotion()` | 读取原生显示器工作区，在宿主/Win32 裁剪下平滑移动或受控侧边停靠当前桌宠实例 |
| `instanceEvents` | `window.elyaPet.sendInstanceEvent(eventType, payload)`、`window.elyaPet.onInstanceEvent(callback)` | 多实例事件通信，向同一 Mini APP 的其他实例广播和接收事件 |
| `networkAccess` | `window.elyaPet.network.fetch(request)` | 仅请求 manifest `network.origins` 声明的 HTTPS origin；重定向也逐跳校验 |

宿主只开放 manifest 实际声明的权限。基础权限的默认允许不会覆盖已有的明确拒绝记录；用户可随时在资源详情中批准或撤销。权限未声明、被拒绝或被撤销时，作者必须处理对应 API 不存在或 reject 的结果：`clipboard`、`network` 或 `placement` 为 `undefined`；`requestHostAction`、联网、位置请求和 `sendInstanceEvent` 分别以 `WEB_PET_HOST_ACTION_DENIED`、`WEB_PET_NETWORK_DENIED`、`WEB_PET_PLACEMENT_DENIED`、`WEB_PET_INSTANCE_EVENT_DENIED` reject。未获授权的实例不会收到实例事件。

### 7.8 有限的 Elya 联动

这些能力只暴露明确列出的状态和动作，不开放聊天内容、消息历史、模型信息、Core、任意 IPC、宿主文件或跨资源数据。网络仅开放受控代理。

| 能力 | 所需权限 | 对应 API |
| --- | --- | --- |
| 宠物交互状态感知 | 无（默认开放） | `onPetStatus` |
| 精确拖动阶段 | 无（仅已声明 `move` 的交互区域） | `onDragGesture` |
| 聊天状态感知 | 无（默认开放） | `onChatStatus` |
| 预定义宿主动作请求 | `hostActions` | `requestHostAction` |
| 当前实例位置、显示器工作区、托管移动与侧边停靠 | `hostPlacement` | `placement.get/moveTo/moveBy/animateBy/stopMotion/dock/undock` |
| 多实例事件通信 | `instanceEvents` | `onInstanceEvent`、`sendInstanceEvent` |

- `onPetStatus` 仍只接收当前实例的 `idle | interacting`。需要拖动阶段与指针坐标时使用 `onDragGesture`；需要实例和工作区几何时使用受权限保护的 `placement`。
- `onDragGesture` 只报告由 `hostGestures` 中 `move` 触发的当前实例手势。`move` 事件包含本次增量；`end.cancelled` 区分正常释放和取消。
- `placement` 坐标和返回的桌面矩形使用宿主原生桌面像素。Windows 上的绝对坐标、显示器工作区、虚拟桌面、混合 DPI 换算和裁剪均由 CoreHost Win32 PlatformPort 提供，禁止使用 Electron `screen` / `BrowserWindow` 边界或 DOM `screenX/screenY` 作为权威绝对坐标。`moveTo` 和 `moveBy` 不允许把完整实例移出显示器工作区，调用方必须使用返回值而不是假设请求坐标已原样采用。
- `onChatStatus` 只接收当前宠物对话的 `idle | thinking | responding`，不包含任何聊天内容。
- 当前唯一宿主动作是 `open-chat`，用于打开当前宠物的聊天窗口；不能传入任意命令。
- 实例事件只在相同 `resourceId` 的其他实例之间转发，不回投发送者，也不跨资源。`fromPetId` 由 Elya 提供，发送方不能指定或伪造。
- `sendInstanceEvent` 成功只表示 Elya 接受并进入转发流程，不保证每个接收实例都已处理。
- 实例事件 payload 必须是 JSON；接收方得到的是 JSON 反序列化结果，非 JSON 类型和结构化克隆对象不会保留。
- `onPetStatus`、`onChatStatus` 和 `onInstanceEvent` 不缓存；未注册回调时事件丢弃。传 `null` 取消注册。
- 频率、大小和超时限制统一见 8.3 节。

## 8. 安全边界

`web-embedded-v2` 使用：

- `sandbox` iframe，只开放运行程序所需的最小浏览器能力。
- `elya-asset://web-pet/...` 受控资源根，禁止越过包目录。
- Node integration 关闭，不向 Workshop 内容暴露 preload 或 Electron API。
- 只暴露本协议列出的版本化公共 API。
- 禁止任意新窗口和顶层导航。
- iframe 直接外部联网仍由 CSP 阻止；`networkAccess` 只开放宿主代理。代理强制 HTTPS origin 白名单、逐跳重定向校验、私网/本机地址拦截、30 秒超时、每资源每分钟 60 次、请求体 1 MB、text 响应体 2 MB 和 blob（`responseType: 'blob'`）响应体 32 MB。宿主文件与文件选择不开放。

### 8.1 Mini APP 设置与受控联网

manifest 可选声明 `operationGuide`，用于资源详情的“操作指南”展示 APP 自己实现的真实交互。它是 1–16 项数组；每项是 1–160 字符的纯字符串或 `WebPetLocalizedText` 语言映射。纯字符串适用于所有语言，语言映射按“当前界面语言 → `en` → 第一项”解析。只声明 APP 确实实现的操作，例如 `{ "zh-CN": "Ctrl+左键拖动：旋转星球", "en": "Ctrl+left drag: rotate the planet" }`；宿主会根据 `presentation.visualScale.gestures` 另外展示实际启用的滚轮、长按或 Ctrl 拖动缩放，不应在 `operationGuide` 重复这些宿主操作。

manifest 的 `settings` 最多 32 项，支持 `boolean`、`text`、`select`、`range`。宿主在资源详情的“Mini APP 设置”中统一渲染并持久化；Runtime 通过只读 `window.elyaPet.settings` 获取当前值，通过 `onSettingsChange(callback)` 接收变更。握手前快照为空；回调注册时立即收到当前快照，并在握手或用户修改设置后再次收到完整快照。设置与现有 storage 都是本地明文数据，不应宣称为安全密钥库。

```typescript
type WebPetLocalizedText = string | Partial<Record<'zh-CN' | 'zh-TW' | 'en' | 'es' | 'ja' | 'ko' | 'ru' | 'de' | 'fr' | 'pt-BR' | 'pl' | 'tr' | 'th' | 'uk', string>>

type WebPetSettingDefinition =
  | { key: string; label: WebPetLocalizedText; type: 'boolean'; default: boolean; enableWhen?: { key: string; equals: string | number | boolean } }
  | { key: string; label: WebPetLocalizedText; type: 'text'; default: string; placeholder?: WebPetLocalizedText; enableWhen?: { key: string; equals: string | number | boolean } }
  | { key: string; label: WebPetLocalizedText; type: 'select'; default: string; options: Array<{ value: string; label: WebPetLocalizedText }>; enableWhen?: { key: string; equals: string | number | boolean } }
  | { key: string; label: WebPetLocalizedText; type: 'range'; default: number; min: number; max: number; step: number; enableWhen?: { key: string; equals: string | number | boolean } }
```

设置 `key` 必须匹配 `[a-zA-Z][a-zA-Z0-9._-]{0,63}` 且互不重复；`label` 为 1–120 字符。`text` 默认值最多 2000 字符、placeholder 最多 200 字符；`select` 包含 1–50 个 value 不重复的选项，value 最多 200 字符、label 为 1–120 字符，默认值必须等于其中一个 value；`range` 渲染为宿主滑动条，`min`、`max`、`step`、`default` 必须是有限数字，`max` 必须大于 `min`，`step` 必须大于 0，总步数 `(max - min) / step` 不超过 10000，`default` 必须落在 `[min, max]` 区间内，值为 number。

`label`、`placeholder` 和 `select` 选项的 `label` 支持多语言：写成纯字符串时全语言相同；写成语言映射时按用户界面语言展示。映射的 key 必须是宿主支持的 14 种语言之一（`zh-CN`、`zh-TW`、`en`、`es`、`ja`、`ko`、`ru`、`de`、`fr`、`pt-BR`、`pl`、`tr`、`th`、`uk`），每种语言的文本独立满足长度限制。映射不要求写全所有语言，允许只写一种或几种；解析顺序为：当前界面语言精确匹配 → `en` → 映射中第一个。设置值本身（`value`、`key`、`default`）不参与多语言，始终是稳定字符串。

```json
{
  "settings": [
    {
      "key": "planet",
      "label": { "zh-CN": "行星", "en": "Planet", "ja": "惑星" },
      "type": "select",
      "default": "mercury",
      "options": [
        { "value": "mercury", "label": { "zh-CN": "水星", "en": "Mercury", "ja": "水星" } },
        { "value": "venus", "label": { "zh-CN": "金星", "en": "Venus", "ja": "金星" } }
      ]
    }
  ]
}
```

设置项可声明 `enableWhen: { key, equals }`，引用同一 `settings` 数组内另一个已声明的设置 key（允许前向引用），`equals` 必须是字符串、有限数字或布尔。条件不满足时，宿主在资源详情中把该控件置灰；被引用 key 的当前值优先取已保存值，未保存时取其声明默认值。置灰只影响编辑，值保留并继续随 settings 快照推送给 Runtime，Runtime 仍需按自身逻辑处理所有收到的值。

联网必须同时声明 `permissions: ["networkAccess"]` 与 `network.origins`，缺少任一项都会拒绝导入。每个 origin 最长 255 字符，只能是无路径、查询、凭据和片段的 HTTPS origin。用户可用权限后的 `?` 在原位置展开域名，不弹窗；未启用时 `window.elyaPet.network` 为 `undefined`。

```typescript
interface ElyaNetworkRequest {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  headers?: Readonly<Record<string, string>>
  body?: string
  responseType?: 'text' | 'blob'
}

interface ElyaNetworkResponse {
  status: number
  statusText: string
  headers: Readonly<Record<string, string>>
  body: string
  bodyBase64?: string
  blob?: Blob
}
```

`network.fetch(request)` 不会把非 2xx HTTP 状态伪装成 reject；调用方应检查返回的 `status`。字符串请求体默认使用 `application/json; charset=utf-8`，显式提供合法 `Content-Type` Header 时宿主按该值发送。权限、参数、超时、限频和网络执行失败会 reject，并携带 7.2 节的稳定网络错误码。

响应默认为 `text` 模式：`body` 是 UTF-8 文本（上限 2MB）。请求带 `responseType: 'blob'` 时进入二进制模式：响应以 `blob: Blob` 字段交付（Runtime 已把宿主 base64 通道解码为 Blob，MIME 取自响应 `Content-Type`），上限 32MB，用于加载图片等二进制资源（例如 `URL.createObjectURL(response.blob)` 后交给纹理加载器）。不提供任意浏览器网络能力。

### 8.2 宿主托管持久化

程序不得直接访问 SQLite、文件系统、Electron IPC 或 `localStorage` 作为正式持久化方案。运行时只开放：

```js
await window.elyaPet.storage.get('key')
await window.elyaPet.storage.set('key', jsonValue)
await window.elyaPet.storage.delete('key')
await window.elyaPet.storage.keys()
await window.elyaPet.storage.clear()
```

只允许 JSON 值；键最大 128 UTF-8 字节，单值最大 64 KB，每个作用域最多 1000 个键、总量 1 MB，写操作最多每分钟 120 次。身份、作用域和本地存储命名空间均由宿主提供，iframe 不能指定其他资源或真实路径。

`appearance.webPet.storageScope` 可为：

- `resource`：默认值。同一资源的多个宠物实例共享数据；删除单个实例不删除数据。
- `instance`：每个宠物实例独立；宿主使用可信 `PetId` 隔离。

存储位置和身份隔离完全由 Elya 管理，作者不能获得真实路径、指定其他资源或扫描其他实例的数据。更新或重新导入作者包不会覆盖托管数据；删除整个 Mini APP 资源会删除该资源的数据和权限记录，删除单个实例不会删除资源共享数据。

程序对持久化负有以下强制责任：

- 先定义完整的持久化契约，列出保存字段、临时字段、保存触发点、恢复顺序和重启语义。
- 对相互关联的业务状态保存一致快照；在合适的业务提交点保存，必要时合并高频变化，避免超过写入限额。报告保存成功或进入可能销毁 iframe 的流程前必须等待写入完成。
- 时间相关状态必须保存可恢复的时间基准。运行中的计时器保存绝对截止时间，暂停状态保存剩余时长；恢复时依据当前时间计算结果，不得无条件回到初始时长。
- 恢复完成前不得以默认状态覆盖存储值，也不得开放依赖恢复结果的业务交互。键不存在可以使用明确默认值，但读取失败不是键不存在。
- 读取或写入失败必须通过程序界面或 `runtime-error` 明确报告。禁止空 `catch`、静默跳过、伪造保存成功或用默认值掩盖恢复失败。

### 8.3 规范限制

以下限制由实现强制执行，与代码常量一致：

<!-- mini-app:limits:start -->
| 限制项 | 值 |
| --- | --- |
| `interaction.maxRegions` | 2048 |
| `interaction.maxPolygonPoints` | 256 |
| `interaction.maxCoordinate` | 100000 |
| `presentation.minDimension` | 32 |
| `presentation.maxDimension` | 4096 |
| `presentation.minScale` | 0.1 |
| `presentation.maxScale` | 16 |
| `storage.maxPending` | 32 |
| `storage.writesPerMinute` | 120 |
| `storage.maxKeys` | 1000 |
| `storage.maxKeyBytes` | 128 |
| `storage.maxValueBytes` | 65536 |
| `storage.maxTotalBytes` | 1048576 |
| `storage.timeoutMs` | 10000 |
| `hostMessage.maxTextLength` | 500 |
| `hostMessage.minIntervalMs` | 2000 |
| `hostMessage.maxPending` | 3 |
| `hostMessage.timeoutMs` | 30000 |
| `hostAction.minIntervalMs` | 5000 |
| `hostAction.timeoutMs` | 10000 |
| `clipboard.maxTextLength` | 10000 |
| `clipboard.timeoutMs` | 10000 |
| `network.maxOrigins` | 32 |
| `network.maxOriginLength` | 255 |
| `network.maxUrlLength` | 4096 |
| `network.maxHeaders` | 64 |
| `network.maxHeaderNameLength` | 100 |
| `network.maxHeaderValueLength` | 8192 |
| `network.maxRequestBytes` | 1048576 |
| `network.maxTextResponseBytes` | 2097152 |
| `network.maxBlobResponseBytes` | 33554432 |
| `network.maxPending` | 8 |
| `network.requestsPerMinute` | 60 |
| `network.timeoutMs` | 30000 |
| `network.maxRedirects` | 5 |
| `placement.maxCoordinate` | 1000000 |
| `placement.maxVisibleExtent` | 4096 |
| `placement.maxPending` | 4 |
| `placement.minDurationMs` | 16 |
| `placement.maxDurationMs` | 30000 |
| `placement.timeoutMs` | 10000 |
| `placement.motionGraceMs` | 5000 |
| `instanceEvent.maxTypeLength` | 100 |
| `instanceEvent.maxPayloadBytes` | 262144 |
| `instanceEvent.eventsPerMinute` | 120 |
| `instanceEvent.bytesPerMinute` | 4194304 |
| `instanceEvent.timeoutMs` | 10000 |
| `runtime.handshakeTimeoutMs` | 5000 |
| `runtime.disposeGraceMs` | 3000 |
<!-- mini-app:limits:end -->

存储 key、实例事件 payload 等标明 UTF-8 的限制都按实际 UTF-8 字节数计算，不按 JavaScript 字符数量计算。

## 9. Workshop 包

### 9.1 简版 manifest（用户导入文件夹根目录）

用户导入的文件夹根目录 `manifest.json`：

```json
{
  "type": "web-pet",
  "title": "示例桌宠",
  "entry": "index.html",
  "width": 360,
  "height": 520,
  "storageScope": "resource",
  "permissions": ["clipboardWrite"],
  "preview": "preview.png",
  "presentation": {
    "viewport": { "preferredWidth": 360, "preferredHeight": 520, "minWidth": 320, "minHeight": 420, "maxWidth": 720, "maxHeight": 900, "resize": "both", "aspectRatio": "free" },
    "visualScale": { "owner": "none", "default": 1, "min": 1, "max": 1, "gestures": [] }
  }
}
```

`type` 固定为 `web-pet`，用于选择当前 Web Adapter。Runtime 数字协议版本由握手确认，不依赖 manifest 中的字段。

机器可校验 Schema：`assets/schemas/web-pet-manifest.v2.schema.json`。呈现策略公共定义位于 `assets/schemas/web-pet-presentation.v2.schema.json`。

### 9.2 统一宠物包 manifest

Elya 统一宠物包的 `manifest.json` 中，`appearance.type` 为 `web-pet`，入口为 HTML：

```json
{
  "schemaVersion": 1,
  "packageId": "com.example.my-mini-app",
  "packageVersion": "1.0.0",
  "kind": "skin",
  "title": "示例桌宠",
  "author": "作者名",
  "description": "描述",
  "preview": "preview.png",
  "tags": [],
  "appearance": {
    "type": "web-pet",
    "entry": "index.html",
    "webPet": {
      "width": 360,
      "height": 520,
      "storageScope": "resource",
      "permissions": ["clipboardWrite"],
      "presentation": {
        "viewport": { "preferredWidth": 360, "preferredHeight": 520, "minWidth": 320, "minHeight": 420, "maxWidth": 720, "maxHeight": 900, "resize": "both", "aspectRatio": "free" },
        "visualScale": { "owner": "none", "default": 1, "min": 1, "max": 1, "gestures": [] }
      }
    }
  },
  "actions": [],
  "profiles": []
}
```

`appearance.webPet` 的机器可校验 Schema：`assets/schemas/resource-package-web-pet.v2.schema.json`。

## 10. 作者验收

只验收本 APP 实际使用的能力：

1. 未命中和透明区域能够操作下方桌面应用；声明的拖动区、内部控件和右键菜单各自行为正确且互不冲突。
2. viewport 调整、视觉缩放和区域级手势符合 manifest 策略；动态 InteractionSurface 更新不会造成明显输入延迟或持续高 CPU。
3. 气泡、语音、Reaction、生命周期和状态回调只在使用时验收，并正确处理不可用、未知值和失败结果。
4. 受限权限只声明实际需要的项目；允许、拒绝、撤销、超时和限频结果均有明确处理。
5. 持久化 APP 验证资源切换、iframe 刷新、Elya 重启、`resource`/`instance` 共享隔离，以及更新或重新导入后的恢复。
6. 模拟或实际发生读取、写入或其他 Runtime 错误时，APP 明确报告失败，不显示伪造成功。
7. 文件夹和 ZIP 都能直接导入，根目录结构、manifest、入口、预览图和相对资源路径正确。

分别报告静态检查、打包/导入和真实桌面交互结果。没有实际执行的项目必须明确标为“未验证”；构建和静态检查不能代替真实桌面验收。

### 显示器输入源控制

声明 `displayInputControl` 权限，并由用户在资源详情明确允许后，`window.elyaPet.displayInputs` 才可用；未授权时为 `undefined`。权限可撤销，Core 在每次操作前重新校验资源声明和授权。

- `displayInputs.list(): Promise<{monitors: Array<{id, name, currentInput: number|null, inputs: Array<{value, kind: 'displayport'|'hdmi', port: number}>, errorCode: string|null}>}>` 读取本机显示器的输入源能力；每个端口必须来自显示器真实报告的 MCCS 能力，不能猜测或自行补齐。不可控制的显示器返回明确 `errorCode`，不以空结果伪装成功。
- `displayInputs.set({monitorId, input}): Promise<{monitorId, requestedInput, commandSent: boolean}>` 请求切换一个已发现显示器的输入源；`input` 必须是该显示器 `inputs` 中的 `value`。Core 在执行前重新读取该显示器能力，每资源两秒最多一次切换。
- `commandSent: true` 只表示原生接口接受指令，不保证画面已经切换。切走后原连接可能不可访问，不自动回切、不重试、不猜测成功；超时的硬件结果未知。
- 每实例最多一个未完成请求，SDK 超时 35 秒；重新连接会拒绝旧请求。错误码为 `WEB_PET_DISPLAY_DENIED`、`WEB_PET_DISPLAY_UNAVAILABLE`、`WEB_PET_DISPLAY_FAILED`、`WEB_PET_DISPLAY_INVALID`、`WEB_PET_DISPLAY_TIMEOUT`、`WEB_PET_DISPLAY_RATE_LIMIT`。
- Windows 使用 Core 的 Win32 DDC/CI 平台适配；macOS 当前只支持 Apple Silicon 的 IOKit 外接显示服务。Type-C/HDMI 扩展坞、转接器或显示器必须透传并支持 DDC/CI；不支持时明确失败。API 不开放任意 VCP、Shell、原生句柄、文件或跨电脑网络控制。
