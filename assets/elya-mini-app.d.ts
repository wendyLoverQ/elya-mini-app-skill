// Generated from protocols/mini-app.json. Claude Code / Claude / claude-ferry-astra-max[1m].
// Edit the source catalog, then run npm run mini-app:protocol:generate.
// Include this single file in your Mini APP TypeScript project. No Elya repository imports are required.

export declare const MINI_APP_PROTOCOL: { readonly "version": 2; readonly "runtime": "web-embedded-v2"; readonly "permissionDeclarations": { readonly "pattern": "^[a-z][A-Za-z0-9]{0,63}(?![\\s\\S])"; readonly "unsupported": "retain-disabled" }; readonly "locales": readonly ["zh-CN", "zh-TW", "en", "es", "ja", "ko", "ru", "de", "fr", "pt-BR", "pl", "tr", "th", "uk", "ar", "bg", "cs", "da", "nl", "fi", "el", "hu", "id", "it", "ms", "no", "pt-PT", "ro", "es-419", "sv", "vi", "hi", "bn", "ta", "te", "mr", "ur", "fa", "he", "fil"]; readonly "permissions": readonly [{ readonly "id": "clipboardWrite"; readonly "defaultGranted": false }, { readonly "id": "hostActions"; readonly "defaultGranted": true }, { readonly "id": "hostPlacement"; readonly "defaultGranted": true }, { readonly "id": "instanceEvents"; readonly "defaultGranted": true }, { readonly "id": "networkAccess"; readonly "defaultGranted": false }, { readonly "id": "displayInputControl"; readonly "defaultGranted": false }, { readonly "id": "keyboardActivity"; readonly "defaultGranted": false }, { readonly "id": "keyboardW"; readonly "defaultGranted": false }, { readonly "id": "keyboardA"; readonly "defaultGranted": false }, { readonly "id": "keyboardS"; readonly "defaultGranted": false }, { readonly "id": "keyboardD"; readonly "defaultGranted": false }, { readonly "id": "keyboardLeft"; readonly "defaultGranted": false }, { readonly "id": "keyboardRight"; readonly "defaultGranted": false }, { readonly "id": "keyboardUp"; readonly "defaultGranted": false }, { readonly "id": "keyboardDown"; readonly "defaultGranted": false }, { readonly "id": "keyboardSpace"; readonly "defaultGranted": false }, { readonly "id": "keyboardShift"; readonly "defaultGranted": false }, { readonly "id": "keyboardCtrl"; readonly "defaultGranted": false }, { readonly "id": "keyboardAlt"; readonly "defaultGranted": false }, { readonly "id": "keyboardEnter"; readonly "defaultGranted": false }, { readonly "id": "keyboardEsc"; readonly "defaultGranted": false }, { readonly "id": "keyboardTab"; readonly "defaultGranted": false }, { readonly "id": "keyboardF1"; readonly "defaultGranted": false }, { readonly "id": "keyboardF2"; readonly "defaultGranted": false }, { readonly "id": "keyboardF3"; readonly "defaultGranted": false }, { readonly "id": "keyboardF4"; readonly "defaultGranted": false }, { readonly "id": "keyboardF5"; readonly "defaultGranted": false }, { readonly "id": "keyboardF6"; readonly "defaultGranted": false }, { readonly "id": "keyboardF7"; readonly "defaultGranted": false }, { readonly "id": "keyboardF8"; readonly "defaultGranted": false }, { readonly "id": "keyboardF9"; readonly "defaultGranted": false }, { readonly "id": "keyboardF10"; readonly "defaultGranted": false }, { readonly "id": "keyboardF11"; readonly "defaultGranted": false }, { readonly "id": "keyboardF12"; readonly "defaultGranted": false }]; readonly "errorCodes": readonly ["WEB_PET_DISPLAY_DENIED", "WEB_PET_DISPLAY_UNAVAILABLE", "WEB_PET_DISPLAY_FAILED", "WEB_PET_DISPLAY_INVALID", "WEB_PET_DISPLAY_TIMEOUT", "WEB_PET_DISPLAY_RATE_LIMIT", "WEB_PET_HANDSHAKE_TIMEOUT", "WEB_PET_PROTOCOL_VERSION_MISMATCH", "WEB_PET_INVALID_PRESENTATION_POLICY", "WEB_PET_INVALID_INTERACTION_SURFACE", "WEB_PET_STORAGE_LIMIT", "WEB_PET_STORAGE_TIMEOUT", "WEB_PET_HOST_MESSAGE_TIMEOUT", "WEB_PET_PERMISSION_DENIED", "WEB_PET_CLIPBOARD_DENIED", "WEB_PET_CLIPBOARD_TIMEOUT", "WEB_PET_RUNTIME_CALLBACK_FAILED", "WEB_PET_RUNTIME_ERROR", "WEB_PET_HOST_ACTION_DENIED", "WEB_PET_HOST_ACTION_TIMEOUT", "WEB_PET_HOST_ACTION_UNKNOWN", "WEB_PET_HOST_ACTION_RATE_LIMIT", "WEB_PET_PLACEMENT_DENIED", "WEB_PET_PLACEMENT_INVALID", "WEB_PET_PLACEMENT_TIMEOUT", "WEB_PET_INSTANCE_EVENT_DENIED", "WEB_PET_INSTANCE_EVENT_TIMEOUT", "WEB_PET_INSTANCE_EVENT_INVALID", "WEB_PET_INSTANCE_EVENT_RATE_LIMIT", "WEB_PET_NETWORK_DENIED", "WEB_PET_NETWORK_INVALID", "WEB_PET_NETWORK_TIMEOUT", "WEB_PET_NETWORK_FAILED", "WEB_PET_NETWORK_RATE_LIMIT"]; readonly "limits": { readonly "permissionDeclarations": { readonly "maxCount": 64; readonly "maxNameLength": 64 }; readonly "interaction": { readonly "maxRegions": 2048; readonly "maxPolygonPoints": 256; readonly "maxCoordinate": 100000 }; readonly "presentation": { readonly "minDimension": 32; readonly "maxDimension": 4096; readonly "minScale": 0.1; readonly "maxScale": 16 }; readonly "storage": { readonly "maxPending": 32; readonly "writesPerMinute": 120; readonly "maxKeys": 1000; readonly "maxKeyBytes": 128; readonly "maxValueBytes": 65536; readonly "maxTotalBytes": 1048576; readonly "timeoutMs": 10000 }; readonly "hostMessage": { readonly "maxTextLength": 500; readonly "minIntervalMs": 2000; readonly "maxPending": 3; readonly "timeoutMs": 30000 }; readonly "hostAction": { readonly "minIntervalMs": 5000; readonly "timeoutMs": 10000 }; readonly "clipboard": { readonly "maxTextLength": 10000; readonly "timeoutMs": 10000 }; readonly "network": { readonly "maxOrigins": 32; readonly "maxOriginLength": 255; readonly "maxUrlLength": 4096; readonly "maxHeaders": 64; readonly "maxHeaderNameLength": 100; readonly "maxHeaderValueLength": 8192; readonly "maxRequestBytes": 1048576; readonly "maxTextResponseBytes": 2097152; readonly "maxBlobResponseBytes": 33554432; readonly "maxPending": 8; readonly "requestsPerMinute": 60; readonly "timeoutMs": 30000; readonly "maxRedirects": 5 }; readonly "placement": { readonly "maxCoordinate": 1000000; readonly "maxVisibleExtent": 4096; readonly "maxPending": 4; readonly "minDurationMs": 16; readonly "maxDurationMs": 30000; readonly "timeoutMs": 10000; readonly "motionGraceMs": 5000 }; readonly "instanceEvent": { readonly "maxTypeLength": 100; readonly "maxPayloadBytes": 262144; readonly "eventsPerMinute": 120; readonly "bytesPerMinute": 4194304; readonly "timeoutMs": 10000 }; readonly "runtime": { readonly "handshakeTimeoutMs": 5000; readonly "disposeGraceMs": 3000 } }; readonly "api": readonly [{ readonly "path": "locale"; readonly "signature": "readonly WebPetLocale | null"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "宿主当前界面语言，连接前为 null；就绪后为协议支持的 40 种语言之一"; readonly "en": "Current host interface language; null before connection, one of the protocol's 40 locales after readiness" }; readonly "group": "runtime"; readonly "permission": null }, { readonly "path": "onLocaleChange"; readonly "signature": "(callback | null) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "注册时补发已连接的界面语言，并接收后续语言变化；无需重新加载资源"; readonly "en": "Replay the connected locale on registration and follow language changes without reloading the resource" }; readonly "group": "runtime"; readonly "permission": null }, { readonly "path": "protocolVersion"; readonly "signature": "readonly 2"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "当前协议版本"; readonly "en": "Current protocol version" }; readonly "group": "runtime"; readonly "permission": null }, { readonly "path": "presentationState"; readonly "signature": "readonly WebPetPresentationState | null"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "当前呈现状态"; readonly "en": "Current presentation state" }; readonly "group": "presentation"; readonly "permission": null }, { readonly "path": "storage.get"; readonly "signature": "(string) => Promise<unknown>"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "读取 JSON 值，key 不存在返回 undefined"; readonly "en": "Read JSON value; returns undefined if key does not exist" }; readonly "group": "storage"; readonly "permission": null }, { readonly "path": "storage.set"; readonly "signature": "(string, unknown) => Promise<void>"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "写入 JSON 值"; readonly "en": "Write JSON value" }; readonly "group": "storage"; readonly "permission": null }, { readonly "path": "storage.delete"; readonly "signature": "(string) => Promise<void>"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "删除 key"; readonly "en": "Delete key" }; readonly "group": "storage"; readonly "permission": null }, { readonly "path": "storage.clear"; readonly "signature": "() => Promise<void>"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "清空当前作用域"; readonly "en": "Clear current scope" }; readonly "group": "storage"; readonly "permission": null }, { readonly "path": "storage.keys"; readonly "signature": "() => Promise<string[]>"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "返回全部 key"; readonly "en": "Return all keys" }; readonly "group": "storage"; readonly "permission": null }, { readonly "path": "settings"; readonly "signature": "readonly Record<string, string | boolean | number>"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "当前统一设置快照；连接后包含 manifest 默认值或宿主保存值"; readonly "en": "Current unified settings snapshot; defaults are available after connect" }; readonly "group": "settings"; readonly "permission": null }, { readonly "path": "onSettingsChange"; readonly "signature": "(callback | null) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "注册设置变更回调，并立即接收当前快照"; readonly "en": "Register settings callback; immediately receives the current snapshot" }; readonly "group": "settings"; readonly "permission": null }, { readonly "path": "setHostPresentation"; readonly "signature": "({bubble, voice, bubbleOwner?}) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "独立设置文字/语音开关，选择 host 或 app 绘制气泡（默认 host）"; readonly "en": "Set independent text/voice switches and select host or app bubble rendering (host by default)" }; readonly "group": "presentation"; readonly "permission": null }, { readonly "path": "onHostBubble"; readonly "signature": "(callback | null) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "接入当前实例的自绘气泡投影，注册时补发，null 表示清除；不提供历史消息"; readonly "en": "Receive the current instance's app-rendered bubble projection; replay on registration, null clears it; no message history" }; readonly "group": "presentation"; readonly "permission": null }, { readonly "path": "onMusicPlayback"; readonly "signature": "(callback | null) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "接收当前实例实际音乐播放状态和剩余秒数；与语音独立，注册时补发，断开时清除"; readonly "en": "Receive current-instance music activity and remaining seconds independently of speech; replay on registration and clear on disconnection" }; readonly "group": "presentation"; readonly "permission": null }, { readonly "path": "onSpeechPlayback"; readonly "signature": "(callback | null) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "接收当前实例实际语音播放状态和剩余秒数（流式长度未知为 null）；独立于文字开关，注册时补发"; readonly "en": "Receive current-instance speech activity and remaining seconds (null for unknown stream length), independently of text presentation; replay on registration" }; readonly "group": "presentation"; readonly "permission": null }, { readonly "path": "dismissHostBubble"; readonly "signature": "(messageId) => void"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "请求关闭当前自绘宿主气泡及其音频，旧 messageId 不影响新消息"; readonly "en": "Request dismissal of the current app-rendered host bubble and its audio; stale message IDs do not affect newer messages" }; readonly "group": "presentation"; readonly "permission": null }, { readonly "path": "setPresentationPolicy"; readonly "signature": "(WebPetPresentationPolicy) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "提交运行时呈现策略"; readonly "en": "Submit runtime presentation policy" }; readonly "group": "presentation"; readonly "permission": null }, { readonly "path": "onPresentationChange"; readonly "signature": "(callback | null) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "注册呈现状态回调，注册时立即补发当前状态"; readonly "en": "Register presentation state callback; immediately replays current state on registration" }; readonly "group": "presentation"; readonly "permission": null }, { readonly "path": "setBubbleAnchor"; readonly "signature": "({x,y} | null) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "设置气泡锚点"; readonly "en": "Set bubble anchor" }; readonly "group": "presentation"; readonly "permission": null }, { readonly "path": "onDispose"; readonly "signature": "(callback | null) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "注册销毁回调"; readonly "en": "Register dispose callback" }; readonly "group": "lifecycle"; readonly "permission": null }, { readonly "path": "onReaction"; readonly "signature": "((event: Readonly<ElyaPetReactionEvent>) => void) | null => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "注册 Reaction 事件回调。Runtime ready 但 APP 尚未注册回调时，仅保存最新一条待处理 Reaction；首次注册时投递并清空。传 null 取消注册。"; readonly "en": "Registers a Reaction event callback. If Runtime is ready but APP has not registered a callback, only the latest pending Reaction is saved; delivered and cleared on first registration. Pass null to unregister." }; readonly "group": "events"; readonly "permission": null }, { readonly "path": "onLifecycle"; readonly "signature": "((state: Readonly<ElyaPetLifecycleState>) => void) | null => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "注册生命周期事件回调。未注册回调时事件丢弃，不缓存。传 null 取消注册。"; readonly "en": "Registers a lifecycle event callback. Events are dropped (not cached) when no callback is registered. Pass null to unregister." }; readonly "group": "lifecycle"; readonly "permission": null }, { readonly "path": "showHostMessage"; readonly "signature": "(ElyaHostMessageRequest) => Promise<ElyaHostMessageResult>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "请求文字、文字加语音或仅语音；文字按 bubbleOwner 显示。需握手完成后调用。"; readonly "en": "Request text, text with voice, or voice only; text follows bubbleOwner. Requires handshake completion." }; readonly "group": "events"; readonly "permission": null }, { readonly "path": "clipboard.writeText"; readonly "signature": "(string) => Promise<void>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "写入系统剪贴板。需 manifest 声明 `clipboardWrite` 权限且用户批准后可用；未授权时 `clipboard` 为 `undefined`。单次文本不超过 10,000 字符。"; readonly "en": "Writes to the system clipboard. Requires `clipboardWrite` permission declared in manifest and approved by user; `clipboard` is `undefined` when unauthorized. Max 10,000 characters per call." }; readonly "group": "clipboard"; readonly "permission": "clipboardWrite" }, { readonly "path": "network.fetch"; readonly "signature": "(ElyaNetworkRequest) => Promise<ElyaNetworkResponse>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "受控 HTTPS 请求。需启用 `networkAccess`；未授权时 `network` 为 `undefined`。"; readonly "en": "Controlled HTTPS request. Requires enabled `networkAccess`; `network` is `undefined` when unauthorized." }; readonly "group": "network"; readonly "permission": "networkAccess" }, { readonly "path": "invalidateInteractionSurface"; readonly "signature": "() => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "标记交互表面失效，触发下一帧重新采集"; readonly "en": "Mark interaction surface invalid, triggers re-collection on next frame" }; readonly "group": "interaction"; readonly "permission": null }, { readonly "path": "setInteractionSurface"; readonly "signature": "(ElyaInteractionSurfaceInput | null) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "提交自定义交互表面，传 null 恢复 DOM 自动采集"; readonly "en": "Submit custom interaction surface; pass null to restore DOM auto-collection" }; readonly "group": "interaction"; readonly "permission": null }, { readonly "path": "onPetStatus"; readonly "signature": "((status: 'idle' | 'interacting') => void) | null => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "注册宠物交互状态回调。未注册回调时事件丢弃，不缓存。传 null 取消注册。"; readonly "en": "Registers a pet interaction status callback. Not cached; events are dropped when no callback is registered. Pass null to unregister. See section 7.8." }; readonly "group": "events"; readonly "permission": null }, { readonly "path": "onDragGesture"; readonly "signature": "((event: ElyaPetDragGestureEvent) => void) | null => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "注册 `move` 宿主手势的 `start / move / end` 阶段回调。`x/y` 是 viewport 坐标，`move` 额外包含宿主拖动增量；此回调不暴露桌面绝对坐标。传 null 取消注册。"; readonly "en": "Registers `start / move / end` callbacks for the `move` host gesture. `x/y` are viewport coordinates and `move` includes host drag deltas; absolute desktop coordinates are not exposed here. Pass null to unregister." }; readonly "group": "events"; readonly "permission": null }, { readonly "path": "setDragAnchor"; readonly "signature": "({x, y} | null) => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "把宿主 move 手势锚定到视口 CSS 点；拖动中立即对齐，每次移动保持该点，null 恢复普通相对拖动"; readonly "en": "Anchor host move gestures to a viewport CSS point; align an active drag immediately and on each move; null restores ordinary relative dragging" }; readonly "group": "interaction"; readonly "permission": null }, { readonly "path": "onChatStatus"; readonly "signature": "((status: 'idle' | 'thinking' | 'responding') => void) | null => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "注册聊天状态回调。未注册回调时事件丢弃，不缓存。传 null 取消注册。"; readonly "en": "Registers a chat status callback for this pet's conversation. Not cached; events are dropped when no callback is registered. Pass null to unregister. See section 7.8." }; readonly "group": "events"; readonly "permission": null }, { readonly "path": "requestHostAction"; readonly "signature": "(actionId: 'open-chat') => Promise<void>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "请求宿主执行预定义动作。需 manifest 声明 `hostActions` 权限且未被用户撤销。频率限制 5 秒/次，超时 10 秒。"; readonly "en": "Requests a predefined host action. Requires `hostActions` permission. 5 second rate limit between accepted requests, 10 second timeout. See section 7.8." }; readonly "group": "events"; readonly "permission": "hostActions" }, { readonly "path": "placement.get"; readonly "signature": "() => Promise<ElyaPetPlacementState>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "读取当前实例边界、所在显示器工作区、虚拟桌面边界和 Core 原生平台层计算的 `edgeDistances`；Windows 使用 Win32，macOS 使用 CoreGraphics/AppKit 桌面点。四向距离相对所选工作区计算，越过边缘后为负数。需 `hostPlacement` 权限。"; readonly "en": "Reads this instance's bounds, display work area, virtual desktop bounds, and `edgeDistances` from the Core native platform port: Win32 on Windows, CoreGraphics/AppKit desktop points on macOS. Distances are relative to the selected work area and become negative beyond its edges. Requires `hostPlacement`." }; readonly "group": "placement"; readonly "permission": "hostPlacement" }, { readonly "path": "placement.setBounds"; readonly "signature": "(bounds:ElyaPetRectangle|null) => Promise<ElyaPetPlacementState>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "选择视口内用于位置、边缘距离、裁剪和停靠的主体 CSS 矩形；移动仍作用于整个实例。矩形必须完全在当前视口内，null 恢复完整视口。连接重建或视口缩小至无法容纳主体时恢复完整视口；修改主体取消移动并清除停靠。需 hostPlacement。"; readonly "en": "Selects a local CSS rectangle within the current viewport for position, edge distances, clamping and docking; movement still moves the entire instance. The rectangle must fit inside the viewport; null restores the full viewport. Reconnection or shrinking the viewport past the rectangle resets it to the full viewport. Bounds changes cancel motion and clear docking. Requires hostPlacement." }; readonly "group": "placement"; readonly "permission": "hostPlacement" }, { readonly "path": "placement.moveTo"; readonly "signature": "({x,y,boundary?:'work-area'|'none'}) => Promise<ElyaPetPlacementState>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "设置所选主体矩形左上角的原生桌面坐标。boundary 默认 work-area，Core 按主体裁剪到目标显示器工作区；显式 none 保留越界目标。Windows 使用原生像素，macOS 使用桌面点。需 hostPlacement。"; readonly "en": "Sets the selected placement rectangle's native desktop top-left coordinates. boundary defaults to work-area, which clamps the rectangle to the target display work area; explicit none retains targets outside that area. Windows uses native pixels and macOS uses desktop points. Requires hostPlacement." }; readonly "group": "placement"; readonly "permission": "hostPlacement" }, { readonly "path": "placement.moveBy"; readonly "signature": "({x,y,boundary?:'work-area'|'none'}) => Promise<ElyaPetPlacementState>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "按原生桌面增量移动整个实例。boundary 默认 work-area，显式 none 可越过工作区边缘；返回所选主体的实际位置。需 hostPlacement。"; readonly "en": "Moves the entire instance by native desktop deltas. boundary defaults to work-area; explicit none permits crossing work-area edges. Returns the selected placement rectangle's effective state. Requires hostPlacement." }; readonly "group": "placement"; readonly "permission": "hostPlacement" }, { readonly "path": "placement.dock"; readonly "signature": "({edge:'left'|'right'|'top'|'bottom',visibleExtent:number,offset?:number}) => Promise<ElyaPetPlacementState>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "将所选主体停靠到当前工作区四边之一。visibleExtent 为原生单位的可见长度，左右按宽度、上下按高度裁剪；offset 为沿边缘方向的相对偏移并裁剪到工作区。返回实际 dock。需 hostPlacement。"; readonly "en": "Docks the selected placement rectangle at any of the four current work-area edges. visibleExtent is a native visible length, clamped to width for side edges or height for top/bottom. offset is a relative tangent-axis delta clamped to the work area. Returns the effective dock. Requires hostPlacement." }; readonly "group": "placement"; readonly "permission": "hostPlacement" }, { readonly "path": "placement.undock"; readonly "signature": "() => Promise<ElyaPetPlacementState>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "将已停靠实例恢复到同一工作区内；未停靠时位置不变。需 `hostPlacement` 权限。"; readonly "en": "Restores a docked instance fully inside the same work area. A non-docked instance is unchanged. Requires `hostPlacement`." }; readonly "group": "placement"; readonly "permission": "hostPlacement" }, { readonly "path": "placement.animateBy"; readonly "signature": "({x,y,duration,easing?:'linear'|'ease-in-out',boundary?:'work-area'|'none'}) => Promise<ElyaPetMotionResult>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "Core 解析目标后由宿主平滑移动，duration 16–30,000ms，boundary 默认 work-area，可显式 none。沿停靠边缘移动保留停靠，法向移动退出。结果含 motion=completed 或 cancelled；拖动、替换、停止、主体或呈现变化均取消，取消不代表到达目标。连接销毁停止移动并拒绝未完成请求。需 hostPlacement。"; readonly "en": "The Host animates to the Core-resolved target for 16–30,000ms. boundary defaults to work-area; none explicitly permits crossing edges. Tangent-only motion preserves docking; normal-axis motion exits it. Results include motion=completed or cancelled. Dragging, replacement, stopping, bounds or presentation changes cancel motion; cancellation does not mean arrival. Disposing the connection stops motion and rejects pending requests. Requires hostPlacement." }; readonly "group": "placement"; readonly "permission": "hostPlacement" }, { readonly "path": "placement.stopMotion"; readonly "signature": "() => Promise<ElyaPetPlacementState>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "停止当前宿主托管移动并返回实际位置。需 `hostPlacement` 权限。"; readonly "en": "Stops the currently Host-managed motion and returns the effective position. Requires `hostPlacement`." }; readonly "group": "placement"; readonly "permission": "hostPlacement" }, { readonly "path": "onInstanceEvent"; readonly "signature": "((event: { eventType: string; payload: unknown; fromPetId: string }) => void) | null => void"; readonly "beforeReady": true; readonly "description": { readonly "zh-CN": "注册多实例事件回调。未注册回调时事件丢弃，不缓存。传 null 取消注册。"; readonly "en": "Registers a multi-instance event callback. Not cached; events are dropped when no callback is registered. Requires `instanceEvents` permission for delivery. Pass null to unregister. See section 7.8." }; readonly "group": "events"; readonly "permission": "instanceEvents" }, { readonly "path": "sendInstanceEvent"; readonly "signature": "(eventType: string, payload: unknown) => Promise<void>"; readonly "beforeReady": false; readonly "description": { readonly "zh-CN": "向同一 Mini APP 的其他实例广播事件。需 manifest 声明 `instanceEvents` 权限。eventType 1–100 字符，JSON payload 单条最大 256 KB；每个发送实例每分钟最多 120 条且累计不超过 4 MB，超时 10 秒。"; readonly "en": "Broadcasts an event to other instances of the same Mini APP. Requires `instanceEvents` permission. `eventType` 1–100 characters; JSON payload max 256 KB; each sender is limited to 120 events and 4 MB total per minute; 10 second timeout. See section 7.8." }; readonly "group": "events"; readonly "permission": "instanceEvents" }, { readonly "path": "protocol"; readonly "group": "runtime"; readonly "permission": null; readonly "beforeReady": true; readonly "signature": "readonly ElyaMiniAppProtocol"; readonly "description": { readonly "zh-CN": "当前宿主的机器可读协议目录，含 API、权限、限制与错误码；目录存在不代表已获权限或硬件可用。"; readonly "en": "Machine-readable API, permission, limit and error-code catalog for this Host. Catalog presence does not grant permission or guarantee hardware availability." } }, { readonly "path": "whenReady"; readonly "group": "runtime"; readonly "permission": null; readonly "beforeReady": true; readonly "signature": "() => Promise<void>"; readonly "description": { readonly "zh-CN": "等待宿主确认连接；已就绪时立即完成。超时或连接被替换时拒绝，不需自行轮询。"; readonly "en": "Wait for the Host connection acknowledgment; resolves immediately when ready. Rejects on timeout or connection replacement; no polling is needed." } }, { readonly "path": "permissions"; readonly "group": "runtime"; readonly "permission": null; readonly "beforeReady": true; readonly "signature": "readonly WebPetPermission[]"; readonly "description": { readonly "zh-CN": "当前已授权权限快照；握手前为空。"; readonly "en": "Current granted-permission snapshot; empty before connection." } }, { readonly "path": "onPermissionsChange"; readonly "group": "runtime"; readonly "permission": null; readonly "beforeReady": true; readonly "signature": "((permissions: readonly WebPetPermission[]) => void) | null => void"; readonly "description": { readonly "zh-CN": "注册权限变更回调，立即补发当前快照；传 null 取消注册。"; readonly "en": "Subscribe to permission changes with immediate replay; pass null to unregister." } }, { readonly "path": "displayInputs.list"; readonly "group": "displayInputs"; readonly "permission": "displayInputControl"; readonly "beforeReady": false; readonly "signature": "() => Promise<{ monitors: readonly ElyaDisplayInputMonitor[] }>"; readonly "description": { readonly "zh-CN": "读取系统报告的显示器和实际输入源。需用户授权，硬件支持由结果确定。"; readonly "en": "Read system-reported monitors and actual input sources. Requires user permission; hardware support is determined by the result." } }, { readonly "path": "displayInputs.set"; readonly "group": "displayInputs"; readonly "permission": "displayInputControl"; readonly "beforeReady": false; readonly "signature": "({monitorId: string, input: number}) => Promise<ElyaDisplayInputSwitchResult>"; readonly "description": { readonly "zh-CN": "切换显示器实际报告的输入源；commandSent 不保证画面已切换。"; readonly "en": "Switch to an input reported by the monitor; commandSent does not confirm that the displayed image switched." } }, { readonly "path": "onKeyboard"; readonly "group": "events"; readonly "permission": null; readonly "beforeReady": true; readonly "signature": "(callback: ((frame: ElyaKeyboardFrame) => void) | null) => void"; readonly "description": { readonly "zh-CN": "订阅 Windows 和 macOS 全局按键反馈。仅发送用户批准的控制键和统计，传 null 取消。"; readonly "en": "Subscribe to background keyboard feedback on Windows and macOS. Only approved controls and statistics are delivered. Pass null to unsubscribe." } }] };
export declare const WEB_PET_PERMISSIONS: readonly ["clipboardWrite", "hostActions", "hostPlacement", "instanceEvents", "networkAccess", "displayInputControl", "keyboardActivity", "keyboardW", "keyboardA", "keyboardS", "keyboardD", "keyboardLeft", "keyboardRight", "keyboardUp", "keyboardDown", "keyboardSpace", "keyboardShift", "keyboardCtrl", "keyboardAlt", "keyboardEnter", "keyboardEsc", "keyboardTab", "keyboardF1", "keyboardF2", "keyboardF3", "keyboardF4", "keyboardF5", "keyboardF6", "keyboardF7", "keyboardF8", "keyboardF9", "keyboardF10", "keyboardF11", "keyboardF12"];
export declare const WEB_PET_TEXT_LOCALES: readonly ["zh-CN", "zh-TW", "en", "es", "ja", "ko", "ru", "de", "fr", "pt-BR", "pl", "tr", "th", "uk", "ar", "bg", "cs", "da", "nl", "fi", "el", "hu", "id", "it", "ms", "no", "pt-PT", "ro", "es-419", "sv", "vi", "hi", "bn", "ta", "te", "mr", "ur", "fa", "he", "fil"];

// ---------------------------------------------------------------------------
// 公共输入类型（APP 调用 API 时使用，不含 Runtime 内部字段）
// ---------------------------------------------------------------------------

/**
 * APP 提交给 setInteractionSurface 的交互表面输入。
 * 不含 revision；revision 由注入 Runtime 内部管理并递增。
 */
export interface ElyaInteractionSurfaceInput {
  width: number
  height: number
  regions: ReadonlyArray<WebPetInteractionRegion>
}

export type WebPetInteractionRegion = WebPetInteractionRect | WebPetInteractionEllipse | WebPetInteractionPolygon

export interface WebPetInteractionRect {
  shape: 'rect'
  action: WebPetInteractionAction
  x: number
  y: number
  width: number
  height: number
  hostGestures?: ReadonlyArray<WebPetHostGesture>
}

export type WebPetInteractionAction = 'drag' | 'interactive'

export type WebPetHostGesture = 'move' | 'scale-wheel' | 'scale-hold'

export interface WebPetInteractionEllipse {
  shape: 'ellipse'
  action: WebPetInteractionAction
  x: number
  y: number
  width: number
  height: number
  hostGestures?: ReadonlyArray<WebPetHostGesture>
}

export interface WebPetInteractionPolygon {
  shape: 'polygon'
  action: WebPetInteractionAction
  points: ReadonlyArray<{ x: number; y: number }>
  hostGestures?: ReadonlyArray<WebPetHostGesture>
}

// ---------------------------------------------------------------------------
// 存储 API
// ---------------------------------------------------------------------------

/**
 * 宿主托管持久化存储接口。
 * 所有方法返回 Promise；身份、作用域和命名空间由宿主提供。
 */
export interface ElyaPetStorage {
  /**
   * 读取指定 key 的 JSON 值。
   * key 不存在时 resolve 为 undefined。
   * 读取失败（非 key 不存在）时 reject。
   */
  get(key: string): Promise<unknown>

  /**
   * 写入指定 key 的 JSON 值。resolve 为 void。
   * 写入失败时 reject。
   */
  set(key: string, value: unknown): Promise<void>

  /**
   * 删除指定 key。resolve 为 void。
   * key 不存在不算失败。
   */
  delete(key: string): Promise<void>

  /**
   * 清空当前作用域的全部键值。resolve 为 void。
   */
  clear(): Promise<void>

  /**
   * 返回当前作用域的全部 key 列表。
   */
  keys(): Promise<string[]>
}

// ---------------------------------------------------------------------------
// 回调类型
// ---------------------------------------------------------------------------

export type ElyaPresentationChangeCallback = (state: Readonly<WebPetPresentationState>) => void

export interface WebPetPresentationState {
  viewportWidth: number
  viewportHeight: number
  visualScale: number
  phase: 'changing' | 'committed'
  reason: 'connect' | 'policy' | 'resize' | 'scale' | 'restore'
}

export type ElyaDisposeCallback = () => void

export type ElyaReactionCallback = (event: Readonly<ElyaPetReactionEvent>) => void

// ---------------------------------------------------------------------------
// Reaction 事件（Host → Runtime）
// ---------------------------------------------------------------------------

/**
 * 公共 Reaction 事件。eventId 直接使用 PetReactionPayload.nonce。
 * 不暴露 petId，因为每个 iframe 的 MessagePort 已按实例隔离。
 */
export interface ElyaPetReactionEvent {
  tag: string
  eventId: string
  createdAt: number
}

export type ElyaLifecycleCallback = (state: Readonly<ElyaPetLifecycleState>) => void

// ---------------------------------------------------------------------------
// 生命周期事件（Host → Runtime）
// ---------------------------------------------------------------------------

/**
 * 生命周期状态。shown/hidden 来自宠物窗口真实可见性，paused/resumed 来自系统电源事件。
 * dispose 继续是终止事件，不与 hidden 或 paused 混用。
 */
export type ElyaPetLifecycleState =
  | { type: 'shown' }
  | { type: 'hidden' }
  | { type: 'paused'; reason: string }
  | { type: 'resumed'; reason: string }

export type ElyaPetStatusCallback = (status: ElyaPetStatus) => void

// ---------------------------------------------------------------------------
// P4: 宠物状态事件（Host → Runtime）
// ---------------------------------------------------------------------------

/**
 * 宠物交互状态。idle 表示宠物空闲，interacting 表示用户正在拖拽或与宠物交互。
 * 不暴露宠物内部业务状态，只反映用户可感知的交互状态。
 */
export type ElyaPetStatus = 'idle' | 'interacting'

export type ElyaChatStatusCallback = (status: ElyaChatStatus) => void

// ---------------------------------------------------------------------------
// P4: 聊天状态事件（Host → Runtime）
// ---------------------------------------------------------------------------

/**
 * 聊天状态。idle 表示无活跃对话，thinking 表示 AI 正在思考，
 * responding 表示 AI 正在流式回复。不暴露聊天内容，只推送状态。
 */
export type ElyaChatStatus = 'idle' | 'thinking' | 'responding'

export type ElyaControlKey = 'W' | 'A' | 'S' | 'D' | 'Left' | 'Right' | 'Up' | 'Down' | 'Space' | 'Shift' | 'Ctrl' | 'Alt' | 'Enter' | 'Esc' | 'Tab' | 'F1' | 'F2' | 'F3' | 'F4' | 'F5' | 'F6' | 'F7' | 'F8' | 'F9' | 'F10' | 'F11' | 'F12'

export interface ElyaKeyboardFrame {
  readonly changes: readonly { key: ElyaControlKey; down: boolean; durationMs: number }[]
  readonly held: readonly { key: ElyaControlKey; durationMs: number }[]
  readonly activity: { count: number; pressesLastSecond: number; burstMs: number } | null
  readonly status: 'active' | 'reset' | 'unavailable'
}

export type ElyaInstanceEventCallback = (event: { eventType: string; payload: unknown; fromPetId: string }) => void

export type ElyaDragGestureCallback = (event: Readonly<ElyaPetDragGestureEvent>) => void

export type ElyaPetDragGestureEvent =
  | { phase: 'start'; x: number; y: number }
  | { phase: 'move'; x: number; y: number; deltaX: number; deltaY: number }
  | { phase: 'end'; x: number; y: number; cancelled: boolean }

// ---------------------------------------------------------------------------
// window.elyaPet API
// ---------------------------------------------------------------------------

/**
 * 剪贴板 API。仅在 manifest 声明 clipboardWrite 权限且用户批准后注入。
 */
export interface ElyaPetClipboard {
  /**
   * 将文本写入系统剪贴板。
   * 文本超过 10,000 字符时 reject。
   * iframe 重连后旧请求 reject。
   */
  writeText(text: string): Promise<void>
}

export interface ElyaPetNetwork {
  /**
   * 受控 HTTPS 请求。responseType 缺省为 'text'，返回 UTF-8 字符串 body（上限 2MB）；
   * responseType='blob' 时返回二进制 blob（上限 32MB，base64 通道由 Runtime 解码），用于图片等二进制资源。
   */
  fetch(request: ElyaNetworkRequest): Promise<Readonly<ElyaNetworkResponse & { blob?: Blob }>>
}

export interface ElyaNetworkRequest {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  headers?: Readonly<Record<string, string>>
  body?: string
  /** 响应模式：text 返回 UTF-8 字符串 body（默认）；blob 返回 bodyBase64（上限 32MB，供图片等二进制资源使用） */
  responseType?: 'text' | 'blob'
}

export interface ElyaNetworkResponse {
  status: number
  statusText: string
  headers: Readonly<Record<string, string>>
  body: string
  /** responseType='blob' 时以 base64 返回的二进制响应体；text 模式不存在 */
  bodyBase64?: string
}

// Codex / GPT / 模型 ID 无法确认：输入值来自显示器实际报告的端口；commandSent 只确认原生接口接受指令，不确认切换后的画面。
export interface ElyaPetDisplayInputs {
  list(): Promise<Readonly<{ monitors: readonly ElyaDisplayInputMonitor[] }>>
  set(options: Readonly<{ monitorId: string; input: number }>): Promise<Readonly<ElyaDisplayInputSwitchResult>>
}

export interface ElyaDisplayInputMonitor {
  id: string
  name: string
  currentInput: number | null
  inputs: ReadonlyArray<{ value: number; kind: 'displayport' | 'hdmi'; port: number }>
  errorCode: string | null
}

export interface ElyaDisplayInputSwitchResult {
  monitorId: string
  requestedInput: number
  commandSent: boolean
}

/**
 * Controlled placement for the current Mini App instance.
 * The Core native platform port maps and clamps top-left desktop coordinates:
 * Windows pixels through Win32; macOS desktop points through CoreGraphics/AppKit.
 * TRAE / GPT-6 / model ID unavailable.
 */
export interface ElyaPetPlacement {
  get(): Promise<Readonly<ElyaPetPlacementState>>
  setBounds(bounds: Readonly<ElyaPetRectangle> | null): Promise<Readonly<ElyaPetPlacementState>>
  moveTo(position: Readonly<{ x: number; y: number; boundary?: ElyaPetPlacementBoundary }>): Promise<Readonly<ElyaPetPlacementState>>
  moveBy(delta: Readonly<{ x: number; y: number; boundary?: ElyaPetPlacementBoundary }>): Promise<Readonly<ElyaPetPlacementState>>
  dock(options: Readonly<{ edge: ElyaPetDockEdge; visibleExtent: number; offset?: number }>): Promise<Readonly<ElyaPetPlacementState>>
  undock(): Promise<Readonly<ElyaPetPlacementState>>
  animateBy(motion: Readonly<{ x: number; y: number; duration: number; easing?: ElyaPetMotionEasing; boundary?: ElyaPetPlacementBoundary }>): Promise<Readonly<ElyaPetMotionResult>>
  stopMotion(): Promise<Readonly<ElyaPetPlacementState>>
}

export interface ElyaPetPlacementState extends ElyaPetRectangle {
  displayId: number
  workArea: ElyaPetRectangle
  virtualDesktop: ElyaPetRectangle
  edgeDistances: Readonly<{ left: number; right: number; top: number; bottom: number }>
  dock: Readonly<{ edge: ElyaPetDockEdge; visibleExtent: number }> | null
}

export interface ElyaPetRectangle {
  x: number
  y: number
  width: number
  height: number
}

export type ElyaPetDockEdge = 'left' | 'right' | 'top' | 'bottom'

export type ElyaPetPlacementBoundary = 'work-area' | 'none'

export type ElyaPetMotionEasing = 'linear' | 'ease-in-out'

// TRAE / GPT-6 / 模型 ID 无法确认：取消是动作结果，不能伪装为到达目标。
export interface ElyaPetMotionResult extends ElyaPetPlacementState {
  motion: 'completed' | 'cancelled'
}

/**
 * Elya 注入的 Mini APP 公共 API。
 * APP 只能调用此接口的成员，不得重新定义或替换。
 */
export interface ElyaPetApi {
  onKeyboard(callback: ((frame: ElyaKeyboardFrame) => void) | null): void
  /** Codex / GPT / 模型 ID 无法确认：公开统一能力目录；权限与硬件可用性由实际状态和调用结果确定。 */
  readonly protocol: Readonly<ElyaMiniAppProtocol>
  /** Codex / GPT / 模型 ID 无法确认：等待宿主连接确认；超时或连接替换时拒绝。 */
  whenReady(): Promise<void>
  /** Host interface language; null before connection. TRAE / GPT-6 / model ID unavailable. */
  readonly locale: WebPetLocale | null
  /** Replay the connected locale and follow changes without reconnecting. TRAE / GPT-6 / model ID unavailable. */
  onLocaleChange(callback: ((locale: WebPetLocale) => void) | null): void
  /** Codex / GPT / 模型 ID 无法确认：当前授权快照，以及立即补发并跟踪授权变化的回调。 */
  readonly permissions: readonly WebPetPermission[]
  onPermissionsChange(callback: ((permissions: readonly WebPetPermission[]) => void) | null): void
  readonly displayInputs: ElyaPetDisplayInputs | undefined
  /** 当前协议版本，固定为 2。 */
  readonly protocolVersion: 2

  /**
   * 当前呈现状态，握手完成前为 null。
   * Host 在连接、策略变更、视口调整和缩放时更新此值。
   */
  readonly presentationState: Readonly<WebPetPresentationState> | null

  /** 宿主托管持久化存储。可在握手完成前调用；请求在就绪前排队。 */
  readonly storage: ElyaPetStorage

  /** 当前统一 Mini APP 设置的只读快照。 */
  readonly settings: Readonly<WebPetSettingValueMap>

  /** 设置变更回调；传 null 取消注册。 */
  onSettingsChange(callback: ((settings: Readonly<WebPetSettingValueMap>) => void) | null): void

  /**
   * 设置文字/语音独立开关，bubbleOwner 可选 host（默认）或 app。
   * 选择 app 前必须注册 onHostBubble；这是临时显示状态，断开后恢复宿主绘制。
   * TRAE / GPT-6 / 模型 ID 无法确认。
   */
  setHostPresentation(preferences: WebPetHostPresentationPreferences): void

  /**
   * 接入当前实例的气泡显示投影。仅 bubbleOwner=app 且 bubble=true 时收到文字。
   * 注册时补发当前投影；null 表示清除。宿主继续管理队列、时长和音频同步。
   * 不提供会话历史、记忆或其他实例数据。先退出 app 绘制模式再取消注册。
   * TRAE / GPT-6 / 模型 ID 无法确认。
   */
  onHostBubble(callback: ((bubble: Readonly<ElyaHostBubble> | null) => void) | null): void

  /**
   * Current instance speech timing; independent of text presentation. Null remainingSeconds means an unknown stream length.
   * Replays on registration and clears on disconnect. TRAE / GPT-6 / model ID unavailable.
   */
  onSpeechPlayback(callback: ((playback: Readonly<ElyaSpeechPlayback>) => void) | null): void
  /** Current-instance music timing, replayed on registration and cleared on disconnect. TRAE / GPT-6 / model ID unavailable. */
  onMusicPlayback(callback: ((playback: Readonly<ElyaMusicPlayback>) => void) | null): void

  /**
   * 关闭当前自绘宿主气泡并停止其关联音频；过期 messageId 不影响后续消息。
   * 只发送关闭请求，实际清除由 onHostBubble(null) 通知。
   * TRAE / GPT-6 / 模型 ID 无法确认。
   */
  dismissHostBubble(messageId: string): void

  /**
   * 提交运行时呈现策略。Host 校验并裁剪后通过 onPresentationChange 回传实际状态。
   * 可在握手前调用；策略在 ready 消息中一并发送。
   * 参数无效时抛出 TypeError。
   */
  setPresentationPolicy(policy: WebPetPresentationPolicy): void

  /**
   * 注册呈现状态变更回调。
   * 注册时若已有当前状态，立即补发一次。
   * 传 null 取消注册。
   * 回调内抛出的异常通过 runtime-error 上报，不会中断其他回调。
   */
  onPresentationChange(callback: ElyaPresentationChangeCallback | null): void

  /**
   * 设置气泡锚点（程序视口坐标）。
   * 传 null 回到视口顶部中央默认锚点。
   * 坐标超出视口范围时抛出 TypeError。
   */
  setBubbleAnchor(anchor: WebPetBubbleAnchor | null): void

  /**
   * 注册销毁回调。Host 在卸载 iframe 前发送 dispose，回调应完成最后一次保存。
   * 传 null 取消注册。
   * 回调内抛出的异常通过 runtime-error 上报。
   * 回调完成后 Host 保留 MessagePort 最多 3 秒，让 pending 存储请求完成。
   */
  onDispose(callback: ElyaDisposeCallback | null): void

  /**
   * 注册 Reaction 事件回调。
   * Host 将按 petId 定向的 Reaction 事件（如 happy、think、idle）发送给当前实例。
   * 每个 eventId 投递一次；相同 tag、不同 eventId 分别投递。
   * Runtime ready 但 APP 尚未注册回调时，仅保存最新一条待处理 Reaction；首次注册时投递并清空。
   * 传 null 取消注册。
   * 回调内抛出的异常通过 runtime-error 上报。
   */
  onReaction(callback: ElyaReactionCallback | null): void

  /**
   * 注册生命周期事件回调。
   * shown/hidden 来自宠物窗口真实可见性，paused/resumed 来自系统电源事件。
   * dispose 继续是终止事件，不与 hidden 或 paused 混用。
   * Runtime ready 前不发送生命周期事件。未注册回调时事件丢弃，不缓存。
   * 传 null 取消注册。回调内抛出的异常通过 runtime-error 上报。
   */
  onLifecycle(callback: ElyaLifecycleCallback | null): void

  /**
   * 注册宠物状态回调。
   * Host 在用户开始/停止与宠物交互时推送状态（idle/interacting）。
   * 不缓存；未注册回调时事件丢弃。
   * 传 null 取消注册。回调内抛出的异常通过 runtime-error 上报。
   */
  onPetStatus(callback: ElyaPetStatusCallback | null): void

  /**
   * 注册由 hostGestures 中 move 手势产生的精确拖动阶段事件。
   * x/y 是 Mini APP viewport 坐标；move 额外提供宿主拖动增量，不暴露桌面绝对坐标。
   */
  onDragGesture(callback: ElyaDragGestureCallback | null): void

  /**
   * Anchor host move gestures to a viewport CSS point; null restores ordinary relative dragging.
   * An active drag aligns immediately and follows this point on every move. TRAE / GPT-6 / model ID unavailable.
   */
  setDragAnchor(anchor: Readonly<{ x: number; y: number }> | null): void

  /**
   * 注册聊天状态回调。
   * Host 在当前宠物的聊天状态变化时推送（idle/thinking/responding）。
   * 不暴露聊天内容，只推送状态。不缓存；未注册回调时事件丢弃。
   * 传 null 取消注册。回调内抛出的异常通过 runtime-error 上报。
   */
  onChatStatus(callback: ElyaChatStatusCallback | null): void

  /**
   * 请求预定义的宿主动作。需要 manifest 声明 hostActions 权限且未被用户撤销。（Codex / GPT / 模型 ID 无法确认）
   * 当前可用动作：open-chat（打开当前宠物关联的聊天窗口）。
   * 5 秒限频，10 秒超时。iframe 重连后旧请求拒绝。
   */
  requestHostAction(actionId: ElyaHostActionId): Promise<void>

  /**
   * 注册多实例事件回调。
   * 当同一 Mini APP 的其他实例发送事件时，Host 中继到当前实例。
   * 不缓存；未注册回调时事件丢弃。
   * 传 null 取消注册。回调内抛出的异常通过 runtime-error 上报。
   */
  onInstanceEvent(callback: ElyaInstanceEventCallback | null): void

  /**
   * 向同一 Mini APP 的其他实例广播事件。需要 manifest 声明 instanceEvents 权限且未被用户撤销。（Codex / GPT / 模型 ID 无法确认）
   * eventType 限 1-100 字符，payload 必须是 JSON，UTF-8 序列化后单条不超过 256KB。
   * 每个发送实例每分钟最多 120 条且累计不超过 4MB。10 秒超时。iframe 重连后旧请求拒绝。
   * Host 中继时会携带 fromPetId 标识来源实例。
   */
  sendInstanceEvent(eventType: string, payload: unknown): Promise<void>

  /**
   * 请求 Elya 展示一条受控宿主消息（气泡或气泡+语音）。
   * 请求展示或朗读 Mini APP 自己提供的内容，不访问会话历史、Core 或任意 IPC。
   * presentation=voice 只请求语音，不依赖文字开关。TRAE / GPT-6 / 模型 ID 无法确认。
   * 文本长度、调用频率和队列数量有限制。
   * voice 不可用时返回明确失败，不静默退成 bubble。
   * 当前 APP 已关闭宿主气泡/语音时返回对应失败。
   * 单个请求超时 30 秒。iframe 重连后旧请求拒绝。
   */
  showHostMessage(request: ElyaHostMessageRequest): Promise<ElyaHostMessageResult>

  /**
   * 剪贴板 API。仅在 manifest 声明 clipboardWrite 权限且用户批准后可用。
   * 未声明或未批准时此属性为 undefined。
   */
  readonly clipboard?: ElyaPetClipboard

  /** 受控网络代理。仅在声明 networkAccess 且用户启用后存在。 */
  readonly network?: ElyaPetNetwork

  /** 仅在 manifest 声明 hostPlacement 且未被用户撤销时可用。（Codex / GPT / 模型 ID 无法确认） */
  readonly placement?: ElyaPetPlacement

  /**
   * 标记交互表面已失效，请求 Runtime 在下一帧重新采集并发布。
   * 用于 DOM 变化后主动触发更新。
   */
  invalidateInteractionSurface(): void

  /**
   * 提交自定义交互表面，替代 DOM 自动采集。
   * 传 null 恢复为 DOM 自动采集模式。
   * 参数不含 revision；revision 由 Runtime 内部管理。
   * 参数无效时抛出 TypeError。
   */
  setInteractionSurface(surface: ElyaInteractionSurfaceInput | null): void
}

// Codex / GPT / 模型 ID 无法确认：公开目录的完整类型直接从统一协议定义推导。
export type ElyaMiniAppProtocol = typeof MINI_APP_PROTOCOL

export type WebPetLocale = (typeof WEB_PET_TEXT_LOCALES)[number]

// ---------------------------------------------------------------------------
// Codex / GPT / 模型 ID 无法确认：权限由 manifest 声明；基础宿主能力默认允许且可撤销，clipboardWrite/networkAccess/displayInputControl 需用户批准，Host 每次调用均重新校验。
// ---------------------------------------------------------------------------

export type WebPetPermission = (typeof WEB_PET_PERMISSIONS)[number]

export type WebPetSettingValueMap = Readonly<Record<string, WebPetSettingValue>>

export type WebPetSettingValue = string | boolean | number

export interface WebPetHostPresentationPreferences {
  bubble: boolean
  voice: boolean
  bubbleOwner?: 'host' | 'app'
}

// TRAE / GPT-6 / 模型 ID 无法确认：这是当前实例的显示投影，不包含会话历史、角色记忆或 Core 标识。
export interface ElyaHostBubble {
  messageId: string
  text: string
  kind: 'error' | 'reminder' | 'speech' | 'conversation' | 'feedback' | 'processing' | 'status'
  expiresAt: number
  held: boolean
}

// TRAE / GPT-6 / model ID unavailable: current instance speech timing, independent of bubble rendering and without audio paths.
export interface ElyaSpeechPlayback {
  active: boolean
  remainingSeconds: number | null
}

// TRAE / GPT-6 / model ID unavailable: music timing is separate from speech and contains no media locations.
export type ElyaMusicPlayback = ElyaSpeechPlayback

export interface WebPetPresentationPolicy {
  viewport: WebPetViewportPolicy
  visualScale: WebPetVisualScalePolicy
}

export interface WebPetViewportPolicy {
  preferredWidth: number
  preferredHeight: number
  minWidth: number
  minHeight: number
  maxWidth: number
  maxHeight: number
  resize: WebPetViewportResize
  aspectRatio: WebPetViewportAspectRatio
}

export type WebPetViewportResize = 'none' | 'horizontal' | 'vertical' | 'both'

export type WebPetViewportAspectRatio = 'free' | 'preserve'

export interface WebPetVisualScalePolicy {
  owner: 'host' | 'none'
  default: number
  min: number
  max: number
  gestures: ReadonlyArray<Extract<WebPetHostGesture, 'scale-wheel' | 'scale-hold'>>
}

export interface WebPetBubbleAnchor {
  x: number
  y: number
}

// ---------------------------------------------------------------------------
// P4: 宿主动作请求（Runtime → Host / Host → Runtime）
// ---------------------------------------------------------------------------

/**
 * 预定义宿主动作。只能请求枚举中的动作，不支持任意 IPC 或 Core 调用。
 * - open-chat: 打开当前宠物关联的聊天窗口
 */
export type ElyaHostActionId = 'open-chat'

// ---------------------------------------------------------------------------
// 宿主消息请求（Runtime → Host / Host → Runtime）
// ---------------------------------------------------------------------------

export interface ElyaHostMessageRequest {
  text: string
  presentation: 'bubble' | 'bubble-and-voice' | 'voice'
}

export type ElyaHostMessageResult =
  | { messageId: string; accepted: true }
  | { accepted: false; reason: 'text-empty' | 'text-too-long' | 'rate-limited' | 'queue-full' | 'voice-unavailable' | 'bubble-disabled' | 'voice-disabled' | 'host-error' }

export interface WebPetRuntimeCapabilities {
  hitTesting: WebPetCapabilityOwner
  clickThrough: WebPetCapabilityOwner
  dragGesture: WebPetCapabilityOwner
  placement: WebPetCapabilityOwner
  contextMenu: WebPetCapabilityOwner
  scaling: WebPetCapabilityOwner
  resizing: WebPetCapabilityOwner
}

export type WebPetCapabilityOwner = 'host' | 'runtime' | 'native' | 'none'

declare global { interface Window { readonly elyaPet: ElyaPetApi } }
