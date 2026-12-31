# Elya Mini APP Author Protocol

## 1. Purpose and scope

This author protocol defines the public capabilities, manifest, interaction, events, permissions, storage, and delivery requirements of Elya's current `web-embedded-v2` Runtime. A Mini APP may use HTML, React, Canvas, WebGL, WASM, media, or any other browser-executable technology.

The goals are reliable click-through outside declared regions, clear drag and internal interaction ownership, runtime-owned menus and business logic, Elya-owned placement and lifecycle, and no dependency on Elya internals.

## 2. Responsibility boundary

| Capability | Owner | Author responsibility |
| --- | --- | --- |
| Hit regions and internal input | Runtime / Mini APP | Use declarative markers or submit an InteractionSurface |
| System click-through | Elya | Avoid false hit regions outside visible content |
| Drag gesture recognition | Runtime | Declare `drag` or `move` on the correct regions |
| Desktop placement and stacking | Elya | Do not move host windows or persist placement yourself |
| Context menu | Mini APP | Implement it according to the product design |
| Viewport resize and visual scale | Elya, controlled by policy | Declare a complete presentation policy in the manifest |
| Business state | Mini APP with Elya-managed storage | Define saved fields, save points, and restore order |

A Mini APP cannot access Electron IPC, Core, parent DOM, host files, or another resource's data.

Use `placement.setBounds` to select the character's local CSS rectangle when the viewport includes transparent margins or controls. Geometry results then describe that rectangle, while movement still moves the whole instance. The selection resets on reconnect. Four-edge docking uses visible width on side edges and visible height on top/bottom; `offset` moves along the edge. Position deltas use native desktop units and must scale with the returned actor size. `boundary: "none"` explicitly permits crossing the work-area edge; the default `"work-area"` clamps the selected rectangle. Check `animateBy(...).motion` before advancing an action: `"cancelled"` never means arrival. Stop dependent animations when interrupted.

## 3. Presentation policy

### Desktop resources

For OS file drops, prevent the browser's default `dragover`/`drop` behavior, copy `event.dataTransfer.files` synchronously, and pass those native `File` objects to `desktop.importFiles(files, {signal})`. It returns `{items: ElyaDesktopFile[]}`. The catalog entry is `files.import`; this operation cannot be invoked through `desktop.call`. Both import and `files.drag` require `systemControl` and accept 1–64 items. Script-created Files and path strings cannot grant filesystem access. Imports create only read access, reuse existing resource handles, and consume the normal handle quota. A dropped directory grants access to that directory through the existing scoped APIs. From a file card's `dragstart`, prevent default and call `desktop.call('files.drag', {ids})`. The host resolves only this resource's handles and starts an OS drag in the owning window, consuming native paths without returning them. `{started:true}` means the drag began; it does not report the destination accepting the drop. Persistent shelf contents and drag UI remain app logic.

Keep drop targets inside declared interaction regions. Primary pet windows and auxiliary surfaces use native pointer sampling to activate the topmost hit region even during OS file drags, when ordinary mouse/pointer move events are absent. Unmatched transparent areas remain click-through. Listen for `dragenter`/`dragover` to expand or highlight a drop target; do not depend on `pointerenter` or `pointermove` during file dragging. The runtime updates host hit testing without accepting the drop on the app's behalf.

The host exposes reusable system resources and controlled mechanisms. Application workflows, layout, history policies, calendar parsing and conversion presets belong to the Mini App. Native ports do not depend on the Mini App protocol; the gateway owns category authorization, resource scoping and public error mapping.

Handle permission failures precisely: `WEB_PET_PERMISSION_DENIED` means the Mini App's required category is not granted; `WEB_PET_DESKTOP_OS_DENIED` means the operating system denied native access; `WEB_PET_DESKTOP_DENIED` means an operation is outside its allowed scope (for example, a read-only handle or undeclared URL origin). Only the first should direct users to enable a category in resource details. A timeout or `WEB_PET_DESKTOP_FAILED` does not establish that any permission switch is off. On macOS, each native capability can require its own OS access; Mini App grants do not establish those OS settings.

`desktop.catalog()` reports the operations implemented by the running host, the required category, and current availability. A declared category is the authorization unit; operation names are not additional permissions. `clipboard.*` uses `clipboardAccess`; activity, scoped files, blobs and secrets use `systemControl`. Call only operations present and available in the catalog. Missing capability, missing OS access, revoked category, cancellation, stale session and execution failure are distinct outcomes; do not turn any of them into success or automatically retry.

`desktop.call(name, arguments, {signal})` is typed by `ElyaDesktopOperations`. `desktop.subscribe(topic, callback)` provides current-state updates and returns an async unsubscribe function. Check `errorCode` before reading `value`. Subscriptions are shared by the host, run only while consumed, and end on revocation, disposal or connection replacement. Register them again only after deliberately restoring the app's workflow. No session token or native path crosses the public API.

`presentation.displays` returns native desktop bounds, work areas, scale factors and primary-display identity; `presentation.cursor` uses the same top-left desktop coordinates as `placement`: physical pixels on Windows and desktop points on macOS. Core obtains these facts through Win32 or CoreGraphics/AppKit; Electron coordinates are not an independent source. `presentation.appearance` reports the OS accent color, dark appearance and reduced-motion preference as system facts. These reads use `hostInteraction`; they do not change Elya's theme.

`shortcuts.acquire` creates a session-owned global shortcut under `keyboardInput`. Keys are `A`–`Z`, `0`–`9`, `F1`–`F24` or `Space`; modifiers are distinct `primary`, `alt`, `shift`, with primary or alt required. Primary means Command on macOS and Control on Windows. An existing registration returns `{acquired:false,reason:'conflict'}` and never replaces its owner. Subscribe to `shortcuts.events` and wait for its `ready` event before accepting presses; `pressed` contains the lease ID and timestamp. Explicitly release the ID when finished. Eight leases per resource and 32 host-wide are allowed. Bare/system-wide key interception is not exposed.

`power.keepAwake` holds a process-owned OS sleep-inhibition handle under `systemControl`, with mode `system` or `display`. Release it with `power.release`. Up to two leases per resource and 16 host-wide are allowed. This changes no persistent energy settings; exit automatically releases the OS handles. Shortcut and power leases end on disconnect, permission revocation, resource removal, renderer failure or Core loss. Auxiliary-surface snapshots and shortcut events are session-isolated even when several instances share one resource.

`session.get` returns the current account name and finite action capabilities (`lock`, `sleep`, `hibernate`, `logOut`, `shutdown`, `restart`). `session.request` requires `systemControl` and a trusted host confirmation for every action. The host resolves the requesting resource's installed title; apps cannot supply confirmation text or bypass it. Only one request is pending host-wide, confirmations are at least 30 seconds apart, and an unanswered confirmation is cancelled after 60 seconds. Cancellation, permission loss, session closure or Core loss closes the native dialog. User cancellation returns `accepted: false`; `accepted: true` means the OS accepted the request, not that shutdown or logout finished. Applications and OS policy may still block it. Once the OS accepts an action it cannot be undone by cancelling the request. Never retry automatically.

Windows session capabilities check the interactive session, shutdown privilege and native suspend/hibernate support; actions never force-close applications. macOS sleep/logout/shutdown/restart use fixed System Events commands and report the separate `automation` requirement, without claiming OS authorization is granted. Native lock is available only when CGSession is present; hibernation is unsupported. No simulated shortcut, arbitrary executable or persistent sleep-setting change is exposed. `reason` describes unavailable platform/hardware/OS conditions, independently of Mini App permissions.

`surfaces.open` creates another sandboxed view of the same installed entry page under `hostInteraction`; it cannot load an arbitrary URL or executable. The app selects its own content by reading `new URLSearchParams(location.hash.slice(1)).get('surface')`. Pass a name of 1–64 ASCII letters, digits, underscores or hyphens, a display ID, native desktop `x/y/width/height` and `visible`. Core clamps bounds to that display's work area; requested size is 64–1920 by 64–1440 native units, further limited by the work area. Window CSS dimensions may differ under Windows DPI scaling; use the viewport for local layout. Four surfaces per resource and 16 host-wide are allowed. `surfaces.update` changes owned bounds/visibility and optionally focuses the view; `surfaces.close` releases it. `surfaces.get` observes only that session's surfaces, including closed views, until explicitly released. The primary session owns these windows: its closure destroys them. Each view receives its own normal resource connection and existing resource/instance storage scope. Reuse the SDK's default fixed presentation in auxiliary views; resize them through the owning session. Transparent areas retain InteractionSurface click-through and move gestures, with native pointer geometry converted to viewport coordinates by the host. Pet placement, pet instance events, AI bubbles and host actions are not available from an auxiliary view; use the primary app for those interactions. Parent and child UI coordination remains app business logic.

File pickers issue resource-scoped persistent handles. `files.list` searches and pages those selected handles, not the entire filesystem. Read and write sequential chunks of at most 256 KiB; `files.saveDialog` grants a new destination, and writes/copies never overwrite existing files. `files.pick` accepts `writable: true` only for a directory, for conversion output. `files.children` searches/pages the immediate children of a selected directory and issues read-only handles; it does not accept arbitrary subpaths. `files.exportBlob` copies a committed blob to a new save-dialog destination. Forgetting a handle only releases access; `files.trash` moves a selected file to the system trash. Core rejects links substituted into granted paths.

`conversion.formats` reports actual FFmpeg/FFprobe, PDF runtime and LibreOffice availability. `conversion.start` accepts 1–100 source handles (up to 2 GiB per file), a writable directory handle and a fixed format. It returns a job; use `conversion.get/list/changed` for progress/results and `conversion.cancel` to request cancellation. At most two jobs execute concurrently across apps and 32 job records are retained per resource. `cancelling` retains the job slot until tools/worker exit; output cleanup never races a still-running tool. A lost runtime receipt leaves the job cancelling, not successfully cancelled. Session closure or permission revocation cancels its jobs. Output is limited to 500 files/512 MiB and is committed under a unique `converted-<jobId>` directory without replacing existing files; results contain scoped read handles. `conversion.forget` removes only a settled job record, never exported files. Jobs are session-owned, not restart-persistent. PDF input is capped at 100 MiB/500 pages, text at 16 MiB and raster pages at 32 megapixels. `images-pdf` makes a combined document; `pdf-text` extracts existing text without OCR; PDF to DOCX/RTF uses extracted text, without layout fidelity. Office conversions require an installed LibreOffice and use a private profile with macros and external-link updates disabled. Invalid input/format combinations fail explicitly.

Binary storage is separate from JSON storage: 200 MiB per resource, up to 1,024 committed/pending items, 32 MiB each. Create with declared size and MIME type, write sequential base64 chunks, then commit. Only committed blobs are listed and readable; abort incomplete uploads. Uploads belong to the current session and are removed on its closure. Committed blobs survive restarts and share the resource deletion lifecycle. Secrets have up to 64 keys with 8,192-character values and are protected with the host's secret protector; they are scoped to the resource and never expose host credentials.

Clipboard subscriptions report text, image metadata, file names, formats and a revision. Explicit capture requires that revision, puts an image into the resource's blob quota and returns its blob metadata plus resource-scoped `fileHandles` for copied files. File paths stay inside the host. `clipboard.write` accepts exactly one of text, a blob ID or file handle IDs. Treat a changed revision as a failed capture. Sensitive/transient clipboard markers suppress all content. Clipboard history, pinning, retention and capacity policy belong to the Mini App, which must remove unused blobs and forget unused handles. Clipboard observation is active only while a consumer is subscribed. `input.paste` requires `keyboardInput` and a live window ID: it activates that window, confirms foreground state, then sends only the platform paste chord. `sent` reports input submission, not whether the destination consumed the clipboard. macOS requires Accessibility access; Windows elevated targets may reject input.

`activity.configure` explicitly enables or stops Core background usage recording, with 1–366 retention days and an idle threshold of 15–3,600 seconds. It defaults to off. Only UTC date, application name and sampled foreground duration are retained, never window titles. Recording uses one shared five-second sample, skips sleep/offline gaps and desktop/idle time, and survives panel/session closure. `activity.settings` reports errors and `activity.history` searches/pages a UTC date range using `YYYY-MM-DD`; times are sampled estimates. Permission loss stops recording; explicit configuration is required to restart after a failure. `activity.clear` removes usage history.

`schedule.set` persists up to 128 reminders per resource independently of UI sessions. Use a stable app-owned ID, an ISO `dueAt` with an explicit offset (JavaScript `toISOString()` works), a title up to 120 characters, a body up to 2,000 characters and optional JSON data up to 4 KiB. `intervalSeconds` is zero for one-off reminders, otherwise 60–31,536,000. The due time may be up to two years ahead. Core submits a native notification when due; an overdue reminder is delivered once after host restart and repeating reminders skip missed intervals. `delivered` means the OS accepted the notification, not that the person read it. An interrupted delivery becomes `failed` with `WEB_PET_DESKTOP_INTERRUPTED`, without automatic replay. Use `schedule.list` for persistent results and `schedule.changed` for resource-scoped revisions; `schedule.delete` cancels/removes the specified reminder. Revoked permissions prevent delivery. Deleting the resource removes its reminders and usage history. Neither scheduler nor usage recording can run while Elya itself is closed.

`system.resources` and `system.hardware` expose the host's existing typed hardware/resource snapshots. `system.controls` includes battery facts and device controls, using `null` for unknown values. Windows provides Wi-Fi/Bluetooth radios, supported connection hotspot controls, WMI internal-screen brightness and DDC/CI monitor brightness. macOS provides CoreWLAN Wi-Fi, battery information and brightness only on screens exposing the IOKit interface; Bluetooth power is read-only because its public API has no setter. `system.set` requires an available writable control ID and either `enabled` or a 0–1 `value`. A returned `accepted` means the native API accepted the change; observe the control to obtain its actual state. `system.openSettings` opens a fixed system page and is not a substitute for toggling a control. Radio/hotspot access may require OS permission or be denied by policy; no automatic elevation is attempted.

`system.openUrl({url})` opens an HTTPS page in the user's default browser. It requires both `systemControl` and `networkAccess`; the origin must match `network.origins` or an authorized `network.originSettings` value. URLs are limited to 2,000 characters, without credentials, fragments, whitespace or backslashes. Core validates the current resource policy and rejects destinations resolving to local/private addresses, then Electron delegates to the OS browser. Permission or network-policy changes cancel pending desktop calls. `{opened:true}` means the OS accepted the handoff, not that the page finished loading. Arbitrary executable paths and custom URL schemes are never accepted.

Video output supports `mp4`, `hap` (HAP Alpha in `.mov`) and `webm` (VP9 Alpha). The last two preserve an existing alpha channel; they do not remove backgrounds from opaque video. VP8/VP9 inputs use an alpha-aware decoder. Optional `options.videoCrf` accepts 18–35 for MP4 (default 20) and WebM (default 24); HAP rejects CRF. All three accept `options.maxWidth` from 128–7680 pixels (omitted means no width limit). HAP dimensions align to four pixels, MP4/WebM to two, with proportional resizing and alignment rounding. Other formats reject video options. Smaller-file presets belong to the app. Conversion quotas, cancellation and scoped output handles apply to transparent video too.

Subscribe to `audio.spectrum` for real system-output samples under `systemControl`. This topic is subscription-only, not callable. Windows uses WASAPI loopback; macOS uses a private CoreAudio stereo process tap and requires OS System Audio Recording access, separately from the Mini App grant. It captures the system mix, not an isolated selected music application or microphone. The host shares capture with native visualizers and all granted subscribers; the last release stops it. Session closure and revocation release subscribers. Frames arrive at most 20 times/second with `sampleRate`, `fftSize: 1024`, 256 frequency bins in dB (`frequencyRaw`, `leftFrequencyRaw`, `rightFrequencyRaw`), 256 signed peak waveform samples (`waveformRaw`), and linear `leftRms/rightRms`. Bin spacing is `sampleRate / fftSize`; waveform samples cover the latest FFT window. Do not persist or queue frames: consume the latest. Silence or absent frames must settle the visualization to zero; clear it after 250 ms without a frame. Capture failures end the subscription with a stable error; do not animate fake audio or automatically retry.

Media, audio, notifications, applications, windows and processes use `systemControl`. `media.get` describes its actual coverage: Windows uses all registered GSMTC sessions; macOS currently adapts the running Music and Spotify applications through their Automation dictionaries. macOS Automation access is an operating-system requirement. Do not label application coverage as all system media. Call only commands present on each session; positions are milliseconds. `audio.get` lists output devices and their adjustable properties, with volumes in 0–1. Windows also exposes WASAPI application sessions; macOS reports application volume unsupported. `null` values mean unreadable or absent hardware properties, never zero.

`media.artwork({id, revision})` reads artwork on demand; `revision` comes from the session and identifies its title/artist/album metadata. A metadata change during reading returns `WEB_PET_DESKTOP_CHANGED`; no artwork returns `null`. Native images use `{mime: 'image/png', dataBase64}` (at most 1 MiB, media scaled to at most 512 pixels). Spotify supplies `sourceUrl` instead: retrieve it only through declared `network.fetch` with `responseType: 'blob'`; the host does not fetch arbitrary metadata URLs or grant their origins. Cache images by session ID and revision, keeping binary data out of repeated subscriptions.

`notifications.list` reads the current system notification store with an exact application identifier filter (`app: ''` means all) and real `offset/limit` paging. `notifications.events` first emits `ready`, then `received` events. The same native source is shared with Elya's optional notification announcement feature; unsubscribing one does not stop the other. macOS requires read access to the TCC-protected usernoted database. These operations do not remove or activate notifications in the operating system; an app's local archive is separate. Source failures terminate the subscription with an error.

`apps.list` searches the host's system application catalog with `query`, `offset` and `limit`; `apps.get` reads a known ID. Initial access and explicit `apps.refresh` discover registered Windows apps or macOS application bundles; ordinary reads do not rescan the filesystem. `apps.launch` accepts only catalog IDs. `windows.get` observes application windows and `windows.act` supports activate, minimize and close; Mac requires Accessibility access. An accepted launch/close request does not prove that the target app has finished opening or closing. `processes.list` pages a shared process snapshot, ordered by name, CPU or memory. `processes.changed` signals snapshot revisions. CPU is the percentage of total machine capacity and is initially `null`; restricted metrics are also `null`. Termination rechecks the process start identity and waits for exit; never reuse a stale ID for a different PID.

`apps.icon({id})` returns an on-demand native PNG or `null`, using the same bounded image shape as artwork. Windows resolves Shell application identities, including store apps; macOS asks NSWorkspace for the indexed bundle. The host caches at most 128 icons until catalog refresh. Neither operation accepts native paths. Pinned apps, groups and usage ranking remain app-owned business data.

`viewport` and `visualScale` are independent capabilities:

- Changing viewport changes the page's real layout space and may reflow content.
- Changing `visualScale` scales the whole host presentation without changing page layout.

Declare the static policy in manifest `presentation`. For runtime changes, call `window.elyaPet.setPresentationPolicy(completePolicy)`, read the actual state from `presentationState`, and subscribe through `onPresentationChange(...)`. Elya validates policy, clamps restored state, and returns the effective result. Dimensions use CSS logical pixels.

For desktop glass, await `setBackdrop(polygon)` after readiness. Supply 3–256 finite `{x,y}` points in viewport CSS coordinates (the contour is implicitly closed); `null` removes it. The host clips the contour to this iframe, transforms it using the trusted frame, and tracks movement, scale and visibility. Update the contour when its local shape changes, including CSS transitions. Each instance owns one layer; hide, disconnect and window destruction clear native effects. This is presentation without a permission grant, screen capture, returned pixels or native handles. macOS uses a masked NSVisualEffectView; Windows 11 (build 22000+) uses a clipped host backdrop composition brush. Windows 10 and native initialization failures reject with `WEB_PET_RUNTIME_ERROR`; never present CSS background blur as desktop blur. Color and content remain app-rendered, and interaction regions remain separate.

`phase='changing'` means an adjustment is active and `phase='committed'` means it is complete. Expensive Canvas/WebGL content should rebuild after committed instead of fully rebuilding for every changing update.

## 4. InteractionSurface

A pet submits a dynamic interaction surface independent of its visual rendering.

The public input type APPs use (without revision):

```ts
interface ElyaInteractionSurfaceInput {
  width: number
  height: number
  regions: InteractionRegion[]
}
```

The internal Runtime→Host message (with Runtime-managed revision):

```ts
interface WebPetInteractionSurface extends ElyaInteractionSurfaceInput {
  revision: number
}
```

`revision` is managed internally by the injected Runtime and auto-incremented. APPs should not set `revision`; they call `setInteractionSurface` or `invalidateInteractionSurface` when layout changes, and the Runtime generates a new incrementing revision.

```ts
type InteractionAction = 'drag' | 'interactive'
type HostGesture = 'move' | 'scale-wheel' | 'scale-hold'

type InteractionRegion =
  | { shape: 'rect'; action: InteractionAction; x: number; y: number; width: number; height: number; hostGestures?: HostGesture[] }
  | { shape: 'ellipse'; action: InteractionAction; x: number; y: number; width: number; height: number; hostGestures?: HostGesture[] }
  | { shape: 'polygon'; action: InteractionAction; points: Array<{ x: number; y: number }>; hostGestures?: HostGesture[] }
```

Rules:

- A point outside every region is `pass`, so Elya enables system click-through.
- `drag` permits a drag behavior but does not require the host to own the gesture.
- `interactive` belongs to buttons, games, or other internal program input.
- Regions may change with layout and animation. The Runtime auto-increments `revision`.
- The visual renderer is unrestricted. A runtime may use DOM bounds, polygons, masks, or WebGL picking.
- WebGL/3D content should not require a complete GPU framebuffer readback every frame. Prefer projected outlines, stable bounds, or on-demand picking.

The default SDK supports:

```html
<div data-elya-hit="drag">Character or object</div>
<button data-elya-hit="interactive">Program button</button>
<div data-elya-hit="drag" data-elya-hit-shape="ellipse"></div>
```

`data-elya-drag-region` and `data-elya-interactive` remain accepted. Buttons, inputs, selects, textareas, links, and editable elements are automatically interactive. Automatic collection excludes hidden, inert, aria-hidden, disabled, `display:none`, invisible, `pointer-events:none`, and zero-opacity elements so invisible DOM does not create false hit regions. A `drag` region with no gesture list allows `move` by default; an `interactive` region allows no host gesture by default. Once `data-elya-host-gestures` or `hostGestures` is provided, it is the complete allow-list and replaces the default. Complex programs may call `window.elyaPet.setInteractionSurface(...)`; that API synchronously validates dimensions, region count, shape, action, coordinates, polygon points, and host gestures, and throws `TypeError` before caching invalid input. If automatic collection fails because of invalid geometry or limits, the Runtime first publishes an empty surface to clear stale hit regions, then reports `WEB_PET_INVALID_INTERACTION_SURFACE`, so failure cannot leave an invisible click-blocking region behind.

## 5. Click-through

Transparent pixels alone do not provide reliable system click-through. Elya uses the latest InteractionSurface to classify the pointer as `drag`, `interactive`, or `pass`; only `pass` transfers input to the desktop application or pet below.

Authors must keep the InteractionSurface aligned with current visible content. Hidden, disabled, invisible, `pointer-events:none`, or zero-opacity DOM elements must not create hit regions. Resubmit custom surfaces after layout, silhouette, or interaction-state changes. Never block the whole viewport with a transparent element.

## 6. Dragging

Declare draggable content with `data-elya-hit="drag"` or a region whose action is `drag`; it allows `move` by default when no gesture list is present. If `hostGestures` is explicitly set, a movable region must include `move` in the complete list. Internal buttons and other business controls should use `interactive` and expose no host gesture by default.

Elya owns the trajectory of host movement. A skin can enable Shift-drag slingshot launches and random teleports with an inward-suction effect. Core selects another usable display when multiple displays are connected, or a point on the current display when there is only one. The host animates the whole viewport and uses the app's placement bounds to locate the subject. A right-click on a movable region opens the pet menu unless the app consumes the context menu event or Ctrl is pressed. Keep custom controls outside movable regions. Do not move the app a second time from drag callbacks. Read the current placement after a host animation before computing absolute targets.

On macOS, a cross-display teleport disposes the source runtime before mounting the same pet instance on the destination display. Core finalizes the destination from the native target window's actual bounds before committing the move, including any macOS menu-bar displacement. The destination pet remains hidden until runtime readiness and an InteractionSurface are available, then plays its arrival effect. Two copies of the app are not run concurrently. The pet identity, resource and saved state remain unchanged, but unsaved JavaScript memory and active media or voice sessions are not carried across windows. Persist business state at normal commit points and restore it on each new runtime; do not rely on asynchronous work in `onDispose` finishing before teardown. A single-display teleport and Windows cross-display movement retain the existing runtime. No public teleport API or author-side display-selection logic is required.

The skin detail's entrance/exit animation setting is disabled by default. It controls the host's normal mount, hide, deactivate and skin-replacement effects, using the same intake and emergence rendering without choosing a new destination. Disabling it makes these normal transitions immediate; manual and timed teleport triggers are unchanged. Host-rendered bubbles and audio visualizers share the pet's intake and emergence layer. Their layout is synchronized before the effect and held during it, while audio visualization continues to respond to sound. Skin opacity still applies only to the pet, not its bubble or audio visualizer. Apps must not implement an additional entrance/exit or teleport effect in response to the host animation.

Do not use `app-region: drag`, move the host window, or persist desktop placement yourself. Secondary-button input does not start dragging; `contextmenu` belongs to the Mini APP.

## 7. Communication

Elya injects `window.elyaPet` before the entry script runs. A Mini APP must not replace it, implement or listen for the handshake, `MessageChannel`, or internal messages, or access Electron IPC, the Core Bridge, or parent DOM.

APIs may be called directly except for asynchronous capabilities explicitly marked as post-handshake. `storage.*` queues before Runtime readiness; authors must not add delays, polling, or retries to wait for the handshake.

### 7.0 Unified catalog and integration

The public API, permissions, error codes, limits, and the API/limit tables in this document come from `assets/mini-app-protocol.json`. Fields ending in `Ms` use milliseconds; `Bytes` use UTF-8 or binary bytes; count fields follow their names. Read `window.elyaPet.protocol` for the current Host catalog, `permissions` for the actual grant snapshot, and `onPermissionsChange` for updates. A catalog entry neither grants permission nor guarantees external hardware availability.

Revoking `hostInteraction` cancels outstanding host motion and clears transient actor bounds and docking selections before notifying the resource. Stop dependent actions on revocation; after a new grant, reapply any selected actor bounds.

The official repository provides `assets/elya-mini-app.d.ts` as a standalone author type file. Copy that single file; no internal Host imports are needed. Ordinary browser drawing, animation, WebGL, WASM, package-local Workers, and APP-owned `MessageChannel` connections need no additional Elya capability permission. Do not take over or rebuild Elya’s internal Host connection.

```javascript
const api = window.elyaPet
await api.whenReady()
console.table(api.protocol.api)
api.onPermissionsChange(permissions => console.log(permissions))
```

`whenReady()` waits for the actual Host acknowledgment and resolves immediately if already ready. Timeout, connection replacement, or disposal before readiness rejects explicitly. Handle failures rather than polling, delaying, or inventing a ready state. Add future functionality as general capabilities with explicit Host ownership, without special cases for individual resource identities.

### 7.1 Complete public API table

The complete `window.elyaPet` public API:

<!-- mini-app:api:start -->
| API | Signature | Before ready | Permission | Description |
| --- | --- | --- | --- | --- |
| `locale` | `readonly WebPetLocale \| null` | Yes | — | Current host interface language; null before connection, one of the protocol's 40 locales after readiness |
| `onLocaleChange` | `(callback \| null) => void` | Yes | — | Replay the connected locale on registration and follow language changes without reloading the resource |
| `protocolVersion` | `readonly 2` | Yes | — | Current protocol version |
| `presentationState` | `readonly WebPetPresentationState \| null` | Yes | — | Current presentation state |
| `storage.get` | `(string) => Promise<unknown>` | Yes | — | Read JSON value; returns undefined if key does not exist |
| `storage.set` | `(string, unknown) => Promise<void>` | Yes | — | Write JSON value |
| `storage.delete` | `(string) => Promise<void>` | Yes | — | Delete key |
| `storage.clear` | `() => Promise<void>` | Yes | — | Clear current scope |
| `storage.keys` | `() => Promise<string[]>` | Yes | — | Return all keys |
| `settings` | `readonly Record<string, string \| boolean \| number>` | Yes | — | Current unified settings snapshot; defaults are available after connect |
| `onSettingsChange` | `(callback \| null) => void` | Yes | — | Register settings callback; immediately receives the current snapshot |
| `setHostPresentation` | `({bubble, voice, bubbleOwner?}) => void` | Yes | — | Set independent text/voice switches and select host or app bubble rendering (host by default) |
| `onHostBubble` | `(callback \| null) => void` | Yes | — | Receive the current instance's app-rendered bubble projection; replay on registration, null clears it; no message history |
| `onMusicPlayback` | `(callback \| null) => void` | Yes | — | Receive current-instance music activity and remaining seconds independently of speech; replay on registration and clear on disconnection |
| `onSpeechPlayback` | `(callback \| null) => void` | Yes | — | Receive current-instance speech activity and remaining seconds (null for unknown stream length), independently of text presentation; replay on registration |
| `dismissHostBubble` | `(messageId) => void` | No | — | Request dismissal of the current app-rendered host bubble and its audio; stale message IDs do not affect newer messages |
| `setPresentationPolicy` | `(WebPetPresentationPolicy) => void` | Yes | — | Submit runtime presentation policy |
| `onPresentationChange` | `(callback \| null) => void` | Yes | — | Register presentation state callback; immediately replays current state on registration |
| `setBubbleAnchor` | `({x,y} \| null) => void` | Yes | — | Set bubble anchor |
| `onDispose` | `(callback \| null) => void` | Yes | — | Register dispose callback |
| `onReaction` | `((event: Readonly<ElyaPetReactionEvent>) => void) \| null => void` | Yes | — | Registers a Reaction event callback. If Runtime is ready but APP has not registered a callback, only the latest pending Reaction is saved; delivered and cleared on first registration. Pass null to unregister. |
| `onLifecycle` | `((state: Readonly<ElyaPetLifecycleState>) => void) \| null => void` | Yes | — | Registers a lifecycle event callback. Events are dropped (not cached) when no callback is registered. Pass null to unregister. |
| `showHostMessage` | `(ElyaHostMessageRequest) => Promise<ElyaHostMessageResult>` | No | — | Request text, text with voice, or voice only; text follows bubbleOwner. Requires handshake completion. |
| `clipboard.writeText` | `(string) => Promise<void>` | No | clipboardAccess | Writes to the system clipboard. Declared `clipboardAccess` is enabled by default; `clipboard` is `undefined` when the user disables it. Max 10,000 characters per call. |
| `network.fetch` | `(ElyaNetworkRequest) => Promise<ElyaNetworkResponse>` | No | networkAccess | Controlled HTTPS request. Core validates declared origins and host-setting bindings. Requires enabled `networkAccess`; `network` is `undefined` when unauthorized. |
| `invalidateInteractionSurface` | `() => void` | Yes | — | Mark interaction surface invalid, triggers re-collection on next frame |
| `setBackdrop` | `(ReadonlyArray<{ x: number; y: number }> \| null) => Promise<void>` | No | — | Set this instance's native desktop blur polygon (3–256 viewport-local points). The host clips and tracks its position/scale and clears it on hide/dispose; null removes it. Presentation only; no desktop pixels are read. macOS and Windows 11 are supported; native failures reject. |
| `setInteractionSurface` | `(ElyaInteractionSurfaceInput \| null) => void` | Yes | — | Submit custom interaction surface; pass null to restore DOM auto-collection |
| `onPetStatus` | `((status: 'idle' \| 'interacting') => void) \| null => void` | Yes | — | Registers a pet interaction status callback. Not cached; events are dropped when no callback is registered. Pass null to unregister. See section 7.8. |
| `onDragGesture` | `((event: ElyaPetDragGestureEvent) => void) \| null => void` | Yes | — | Registers `start / move / end` callbacks for the `move` host gesture. `x/y` are viewport coordinates and `move` includes host drag deltas; absolute desktop coordinates are not exposed here. Pass null to unregister. |
| `setDragAnchor` | `({x, y} \| null) => void` | Yes | — | Anchor host move gestures to a viewport CSS point; align an active drag immediately and on each move; null restores ordinary relative dragging |
| `onChatStatus` | `((status: 'idle' \| 'thinking' \| 'responding') => void) \| null => void` | Yes | — | Registers a chat status callback for this pet's conversation. Not cached; events are dropped when no callback is registered. Pass null to unregister. See section 7.8. |
| `requestHostAction` | `(actionId: 'open-chat') => Promise<void>` | No | hostInteraction | Requests a predefined host action. Requires `hostInteraction` permission. 5 second rate limit between accepted requests, 10 second timeout. See section 7.8. |
| `placement.get` | `() => Promise<ElyaPetPlacementState>` | No | hostInteraction | Reads this instance's bounds, display work area, virtual desktop bounds, and `edgeDistances` from the Core native platform port: Win32 on Windows, CoreGraphics/AppKit desktop points on macOS. Distances are relative to the selected work area and become negative beyond its edges. Requires `hostInteraction`. |
| `placement.setBounds` | `(bounds:ElyaPetRectangle\|null) => Promise<ElyaPetPlacementState>` | No | hostInteraction | Selects a local CSS rectangle within the current viewport for position, edge distances, clamping and docking; movement still moves the entire instance. The rectangle must fit inside the viewport; null restores the full viewport. Reconnection or shrinking the viewport past the rectangle resets it to the full viewport. Bounds changes cancel motion and clear docking. Requires hostInteraction. |
| `placement.moveTo` | `({x,y,boundary?:'work-area'\|'none'}) => Promise<ElyaPetPlacementState>` | No | hostInteraction | Sets the selected placement rectangle's native desktop top-left coordinates. boundary defaults to work-area, which clamps the rectangle to the target display work area; explicit none retains targets outside that area. Windows uses native pixels and macOS uses desktop points. Requires hostInteraction. |
| `placement.moveBy` | `({x,y,boundary?:'work-area'\|'none'}) => Promise<ElyaPetPlacementState>` | No | hostInteraction | Moves the entire instance by native desktop deltas. boundary defaults to work-area; explicit none permits crossing work-area edges. Returns the selected placement rectangle's effective state. Requires hostInteraction. |
| `placement.dock` | `({edge:'left'\|'right'\|'top'\|'bottom',visibleExtent:number,offset?:number}) => Promise<ElyaPetPlacementState>` | No | hostInteraction | Docks the selected placement rectangle at any of the four current work-area edges. visibleExtent is a native visible length, clamped to width for side edges or height for top/bottom. offset is a relative tangent-axis delta clamped to the work area. Returns the effective dock. Requires hostInteraction. |
| `placement.undock` | `() => Promise<ElyaPetPlacementState>` | No | hostInteraction | Restores a docked instance fully inside the same work area. A non-docked instance is unchanged. Requires `hostInteraction`. |
| `placement.animateBy` | `({x,y,duration,easing?:'linear'\|'ease-in-out',boundary?:'work-area'\|'none'}) => Promise<ElyaPetMotionResult>` | No | hostInteraction | The Host animates to the Core-resolved target for 16–30,000ms. boundary defaults to work-area; none explicitly permits crossing edges. Tangent-only motion preserves docking; normal-axis motion exits it. Results include motion=completed or cancelled. Dragging, replacement, stopping, bounds or presentation changes cancel motion; cancellation does not mean arrival. Disposing the connection stops motion and rejects pending requests. Requires hostInteraction. |
| `placement.stopMotion` | `() => Promise<ElyaPetPlacementState>` | No | hostInteraction | Stops the currently Host-managed motion and returns the effective position. Requires `hostInteraction`. |
| `onInstanceEvent` | `((event: { eventType: string; payload: unknown; fromPetId: string }) => void) \| null => void` | Yes | hostInteraction | Registers a multi-instance event callback. Not cached; events are dropped when no callback is registered. Requires `hostInteraction` permission for delivery. Pass null to unregister. See section 7.8. |
| `sendInstanceEvent` | `(eventType: string, payload: unknown) => Promise<void>` | No | hostInteraction | Broadcasts an event to other instances of the same Mini APP. Requires `hostInteraction` permission. `eventType` 1–100 characters; JSON payload max 256 KB; each sender is limited to 120 events and 4 MB total per minute; 10 second timeout. See section 7.8. |
| `protocol` | `readonly ElyaMiniAppProtocol` | Yes | — | Machine-readable API, permission, limit and error-code catalog for this Host. Catalog presence does not grant permission or guarantee hardware availability. |
| `whenReady` | `() => Promise<void>` | Yes | — | Wait for the Host connection acknowledgment; resolves immediately when ready. Rejects on timeout or connection replacement; no polling is needed. |
| `permissions` | `readonly WebPetPermission[]` | Yes | — | Current granted-permission snapshot; empty before connection. |
| `onPermissionsChange` | `((permissions: readonly WebPetPermission[]) => void) \| null => void` | Yes | — | Subscribe to permission changes with immediate replay; pass null to unregister. |
| `desktop.catalog` | `() => Promise<{ operations: readonly ElyaDesktopCapability[] }>` | No | — | Read current desktop operations, category authorization and platform availability reasons. |
| `desktop.importFiles` | `(files: File[], options?: {signal?: AbortSignal}) => Promise<{items: ElyaDesktopFile[]}>` | No | systemControl | Grant scoped read handles for up to 64 native Files dropped or selected by the user; paths and script-created Files are rejected. |
| `desktop.call` | `<K extends keyof ElyaDesktopOperations>(operation: K, args: ElyaDesktopOperations[K]['input'], options?: {signal?: AbortSignal}) => Promise<ElyaDesktopOperations[K]['output']>` | No | — | Invoke a typed desktop operation with cancellation. The host enforces its permission category; native paths and session credentials stay private. system.openUrl requires systemControl and networkAccess and accepts only public HTTPS URLs from declared origins. |
| `desktop.subscribe` | `<K extends keyof ElyaDesktopTopics>(topic: K, callback: (event: ElyaDesktopUpdate<ElyaDesktopTopics[K]>) => void) => Promise<() => Promise<void>>` | No | — | Share an on-demand system-state subscription. Returns an async unsubscribe function; revocation or disconnection terminates subscriptions. |
| `displayInputs.list` | `() => Promise<{ monitors: readonly ElyaDisplayInputMonitor[] }>` | No | systemControl | Read system-reported monitors and actual input sources. Requires the declared systemControl category to remain enabled; hardware support is determined by the result. |
| `displayInputs.set` | `({monitorId: string, input: number}) => Promise<ElyaDisplayInputSwitchResult>` | No | systemControl | Switch to an input reported by the monitor; commandSent does not confirm that the displayed image switched. |
| `onKeyboard` | `(callback: ((frame: ElyaKeyboardFrame) => void) \| null) => void` | Yes | keyboardInput | Subscribe to background keyboard feedback on Windows and macOS. The keyboardInput category authorizes the finite control-key set and anonymous statistics together; typed text is never exposed. Pass null to unsubscribe. |
<!-- mini-app:api:end -->

API behavior notes:

- **Queuing**: `storage.*` may be called before the handshake completes. Requests are queued inside the Runtime and sent in original order after the Host readiness acknowledgement.
- **Immediate replay**: `onPresentationChange` immediately replays the current state on registration if one exists.
- **Unsubscribe**: All `on*` callbacks accept `null` to unregister.
- **Callback errors**: Exceptions thrown inside a callback are reported via `runtime-error` with code `WEB_PET_RUNTIME_CALLBACK_FAILED` and do not affect other callbacks.
- **Reconnection**: After iframe refresh or reconnection, the old connection no longer delivers. Pending storage, host-message, clipboard, network, host-action, placement, and instance-event requests are rejected.
- **Parameter validation**: Invalid API parameter types or ranges throw a `TypeError`.
- **Multiple displays and edges**: `displayId` and `workArea` identify the display selected from the native rectangle. `edgeDistances.left/right/top/bottom` are native pixels relative to that work area, support negative-coordinate displays, and are negative when the instance extends past the corresponding edge.

### 7.2 Error codes

Runtime errors use stable codes. Third-party programs should determine error type by `code`; `message` is for human reading only:

| Error code | Meaning |
| --- | --- |
| `WEB_PET_HANDSHAKE_TIMEOUT` | Host timed out waiting for Runtime handshake (5 seconds) |
| `WEB_PET_PROTOCOL_VERSION_MISMATCH` | Protocol version mismatch |
| `WEB_PET_INVALID_PRESENTATION_POLICY` | Invalid presentation policy |
| `WEB_PET_INVALID_INTERACTION_SURFACE` | Invalid interaction surface |
| `WEB_PET_STORAGE_LIMIT` | Storage limit triggered (pending cap, write rate, key/value/total exceeded) |
| `WEB_PET_STORAGE_TIMEOUT` | Single storage request timed out (10 seconds) |
| `WEB_PET_HOST_MESSAGE_TIMEOUT` | Single host message request timed out (30 seconds) |
| `WEB_PET_CLIPBOARD_DENIED` | Clipboard access was not declared or was disabled |
| `WEB_PET_CLIPBOARD_TIMEOUT` | Clipboard write request timed out (10 seconds) |
| `WEB_PET_HOST_ACTION_DENIED` | `requestHostAction` called while `hostInteraction` is undeclared, denied, or revoked |
| `WEB_PET_HOST_ACTION_TIMEOUT` | Single host action request timed out (10 seconds) |
| `WEB_PET_HOST_ACTION_UNKNOWN` | Requested `actionId` is not a known predefined host action |
| `WEB_PET_HOST_ACTION_RATE_LIMIT` | Host action request hit the 5 second rate limit |
| `WEB_PET_PLACEMENT_DENIED` | `hostInteraction` is undeclared, denied, or revoked |
| `WEB_PET_PLACEMENT_INVALID` | Placement coordinates, operation, docking options, or motion options are invalid |
| `WEB_PET_PLACEMENT_TIMEOUT` | A placement request timed out (10 seconds, or motion duration plus 5 seconds for `animateBy`) |
| `WEB_PET_INSTANCE_EVENT_DENIED` | `sendInstanceEvent` called while `hostInteraction` is undeclared, denied, or revoked |
| `WEB_PET_INSTANCE_EVENT_TIMEOUT` | Single instance event request timed out (10 seconds) |
| `WEB_PET_INSTANCE_EVENT_INVALID` | Instance event name or payload is invalid, unserializable, or too large |
| `WEB_PET_INSTANCE_EVENT_RATE_LIMIT` | Instance events exceeded 120 requests or 4 MB per minute |
| `WEB_PET_NETWORK_DENIED` | `networkAccess` is unauthorized, the target origin is not allow-listed, or it resolves to a local/private address |
| `WEB_PET_NETWORK_INVALID` | The network request, method, header, body, or manifest origin is invalid |
| `WEB_PET_NETWORK_TIMEOUT` | A network request timed out (30 seconds) |
| `WEB_PET_NETWORK_FAILED` | DNS, connection, redirect, response-body, or another network execution failure |
| `WEB_PET_NETWORK_RATE_LIMIT` | More than 60 requests per resource per minute, or more than 8 requests pending at once |
| `WEB_PET_RUNTIME_CALLBACK_FAILED` | APP-registered callback threw an exception |
| `WEB_PET_PERMISSION_DENIED` | Restricted API called while its permission is undeclared, denied, or revoked |
| `WEB_PET_RUNTIME_ERROR` | Host execution or capacity failure, including too many pending placement requests, or another runtime error |

Rejected `Error` objects preserve the stable `code`. Authors should branch on `code`, not on human-readable messages that may change. `onDispose` runs before iframe removal and is only a final save opportunity, never the sole save point.

### 7.3 Reaction Events

The Host sends Elya's Reaction events targeted by `petId` to the corresponding Mini APP. The APP receives them via the `onReaction` callback and decides its own feedback.

**Event type:**

```typescript
interface ElyaPetReactionEvent {
  /** Reaction tag, e.g. happy, think, idle */
  tag: string
  /** Unique event identifier, uses PetReactionPayload.nonce directly */
  eventId: string
  /** Event creation timestamp (milliseconds) */
  createdAt: number
}
```

Current tags are `idle`, `think`, `neutral`, `happy`, `excited`, `playful`, `shy`, `embarrassed`, `curious`, `surprised`, `confused`, `worried`, `relieved`, `sad`, `annoyed`, `angry`, `scared`, and `dance`. `think` may trigger thinking feedback and `idle` may return to idle. Unknown but validly formatted future tags must enter a default branch and must not cause handshake or loading failures.

**Delivery semantics:**

- Each `eventId` is delivered exactly once.
- Same tag with different `eventId` must be delivered separately.
- No business events are sent before Runtime is ready.
- If Runtime is ready but the APP has not registered a callback, only the latest pending Reaction is saved; it is delivered and cleared on first registration.
- After iframe reconnection, only the new port is used; the old port must not continue delivery.
- The Host does not wait for animation completion and does not add feedback success acknowledgments.
- Callback exceptions are reported via `runtime-error` (code: `WEB_PET_RUNTIME_CALLBACK_FAILED`).

**The event does not expose `petId`**, because Elya already isolates each Mini APP runtime instance.

### 7.4 Lifecycle Events

The Host sends Elya's real visibility and system power state to the Mini APP. The APP receives them via the `onLifecycle` callback.

**State type:**

```typescript
type ElyaPetLifecycleState =
  | { type: 'shown' }
  | { type: 'hidden' }
  | { type: 'paused'; reason: string }
  | { type: 'resumed'; reason: string }
```

**State meanings and triggers:**

| State | Meaning | Trigger |
| --- | --- | --- |
| `shown` | Pet window became visible | User shows pet, initial render ready |
| `hidden` | Pet window became invisible | User hides pet |
| `paused` | System-level pause | System sleep/suspend |
| `resumed` | System-level resume | System wakes from sleep/suspend |

**Delivery semantics:**

- No lifecycle events are sent before Runtime is ready.
- Events are dropped (not cached) when no callback is registered (unlike Reaction, lifecycle events are not buffered).
- `dispose` remains a terminal event and is not mixed with `hidden` or `paused`. Resource switching and app exit only trigger `dispose`, not `hidden`.
- After iframe reconnection, only the new port is used.
- Callback exceptions are reported via `runtime-error` (code: `WEB_PET_RUNTIME_CALLBACK_FAILED`).

**Typical usage:**

- `shown`: Resume animations, audio, and timers.
- `hidden`: Pause animations, audio, and timers to save resources.
- `paused`: Save state, pause rendering.
- `resumed`: Restore state, re-sync.

### 7.5 Host bubble, speech, music and language

`locale` is `null` before connection and one of the protocol's 40 language codes after `whenReady()`. Register `onLocaleChange` to replay the connected language and follow interface-language changes without reloading the resource. The host supplies its interface language, not a browser-language guess; no additional permission is required. On disconnection `locale` becomes `null`; the callback only receives connected language codes.

`onMusicPlayback` receives the current instance's `{ active, remainingSeconds }` for host music. It is separate from `onSpeechPlayback`, replays on registration, and clears on disposal or connection replacement. `null` remaining time means unknown duration. Use this callback for music animation; speech and text settings do not control music notifications. These projections expose no media URLs, paths or other instances' playback.

Program pets keep Elya's bubble and speech playback by default. A program may call:

```js
window.elyaPet.setHostPresentation({ bubble: true, voice: true })
window.elyaPet.setBubbleAnchor({ x: 180, y: 64 })
```

Setting `bubble` or `voice` to `false` stops Elya from showing host bubbles or playing host speech for that pet. This is temporary presentation state for the running instance, not persisted business data; it resets to `true` after iframe disconnection or resource switching.

Text and voice are independent choices. `bubble: true` enables message text; optional `bubbleOwner` selects `"host"` (the default) or `"app"`. `bubble: false` disables host message text in both renderers. `voice` independently enables speech. Apps may expose these choices through manifest settings rather than hard-code one combination.

`setDragAnchor({ x, y })` selects a point inside the viewport for host `move` gestures, such as a lift handle. It aligns the current drag immediately and keeps the selected point under the pointer using the existing relative-drag channel and actual visual scale. Only an allowed `move` gesture can move the instance. Clear the anchor with `setDragAnchor(null)` when the action finishes. Do not also call placement movement on each drag event, which would apply the same pointer movement twice. This local pointer geometry does not expose desktop absolute coordinates.

Register `onHostBubble` before selecting app rendering:

```js
window.elyaPet.onHostBubble((bubble) => {
  // bubble is null when cleared; otherwise render bubble.text using the app's own UI.
  renderOwnBubble(bubble)
})
window.elyaPet.setHostPresentation({ bubble: true, voice: true, bubbleOwner: 'app' })
// Select Elya's renderer instead:
// window.elyaPet.setHostPresentation({ bubble: true, voice: false, bubbleOwner: 'host' })
```

`onHostBubble` receives only the current instance's selected, visible message projection:

```ts
interface ElyaHostBubble {
  messageId: string
  text: string
  kind: 'error' | 'reminder' | 'speech' | 'conversation' | 'feedback' | 'processing' | 'status'
  expiresAt: number // Unix time in milliseconds; the Host remains authoritative.
  held: boolean   // Speech or live conversation currently holds the message.
}
```

The Host owns the queue, priority, lifetime and audio synchronization for both renderers. App mode replaces Elya's bubble drawing and receives AI replies, reminders and Mini App-requested messages through the same callback. Registration replays the current projection; `null` clears it. No conversation history, character memories, Core identifiers or other instances' messages are exposed. Render text safely and update interaction regions for the visible bubble. Do not run a separate expiry timer for host projections: clear when the Host sends `null`.

Use `onSpeechPlayback` for animation synchronization in host, app and text-off modes. It receives `{ active, remainingSeconds }` for the current instance's actual speech, including chat audio and live voice. Remaining seconds reflect media progress and playback rate; `null` means the stream length is unknown. The callback replays the current state on registration, reports inactivity when speech ends or stops, and clears on disconnection. It exposes no audio file paths or conversation text. `showHostMessage` returning `accepted: true` confirms acceptance and playback startup, not speech completion; do not end a speaking animation using a fixed timer or a bubble's visibility.

Call `dismissHostBubble(bubble.messageId)` to request dismissal and stop the current bubble's audio; wait for the clear callback. A stale ID cannot dismiss a newer bubble. Switch to host rendering before calling `onHostBubble(null)`. Selecting app rendering without a callback throws `TypeError`; there is no automatic renderer fallback. Switching away, disabling text and disposal clear the app projection.

The bubble anchor uses program viewport coordinates and must remain inside `0..viewport.width` and `0..viewport.height`. Animated pets may continuously submit updated anchors. The host reuses the existing bubble queue, lifetime, and follow smoothing without changing Alpha anchoring for other resource types. Passing `null` restores the default top-center viewport anchor. DOM programs should derive the anchor from a stable character or head element. Canvas, WebGL, and frame animations should reuse their own scene data instead of reading the full GPU framebuffer for every bubble update.

The same anchor positions Elya-rendered chat reply bubbles and messages requested through `showHostMessage`. The Host maps it through the currently rendered Mini App iframe and its visual scale. In app mode the app positions its own bubble using its scene geometry and the optional display callback, without accessing private chat APIs.

### 7.6 Host message request

A Mini APP can request Elya to display or speak a controlled message via `showHostMessage`. It accepts text provided by the Mini APP itself, with no conversation-history, Core or arbitrary IPC access. Text follows the selected `bubbleOwner`; `presentation: 'voice'` only plays speech and does not depend on the text switch.

```js
const result = await window.elyaPet.showHostMessage({
  text: 'Hello, world!',
  presentation: 'bubble'
})
```

Request type:

```typescript
interface ElyaHostMessageRequest {
  text: string
  presentation: 'bubble' | 'bubble-and-voice' | 'voice'
}
```

Result type:

```typescript
type ElyaHostMessageResult =
  | { messageId: string; accepted: true }
  | { accepted: false; reason: 'text-empty' | 'text-too-long' | 'rate-limited' | 'queue-full' | 'voice-unavailable' | 'bubble-disabled' | 'voice-disabled' | 'host-error' }
```

Delivery semantics and limits:

- **Not available before handshake**: `showHostMessage` requires Runtime ready; rejects if handshake is incomplete.
- **Text validation**: Empty or whitespace-only `text` returns `text-empty`; exceeding 500 characters returns `text-too-long`.
- **Rate limiting**: At least 2 seconds must elapse between accepted requests, otherwise returns `rate-limited`.
- **Queue limit**: At most 3 concurrent in-flight requests; excess returns `queue-full`.
- **Text disabled**: `bubble` and `bubble-and-voice` return `bubble-disabled` when message text is disabled. `voice` remains available independently.
- **Voice disabled**: `voice` and `bubble-and-voice` return `voice-disabled` when speech is disabled.
- **Voice unavailable**: Voice requests first attempt TTS synthesis and playback; if either fails, return `voice-unavailable` without silently changing the requested mode.
- **Host failure**: A host execution failure unrelated to voice availability returns `host-error`; it is not mislabeled as `voice-unavailable`.
- **Timeout**: A request that does not receive a host response within 30 seconds is rejected with error code `WEB_PET_HOST_MESSAGE_TIMEOUT`.
- **Reconnection**: On iframe reconnection, all pending requests are rejected.
- **Message display**: Accepted text uses the existing queue and the chosen renderer. `bubble-and-voice` holds the text for speech playback; `voice` creates no text bubble.

### 7.7 Permission categories

Mini APPs run in a sandbox and cannot directly access the system clipboard, external network, or host files. Same-package resources remain readable through relative URLs; external requests use only the controlled `network.fetch` proxy. Each capability category has one declaration, one persisted decision and one switch in resource details. Importing or subscribing enables all declared, supported categories by default: `hostInteraction`, `keyboardInput`, `clipboardAccess`, `networkAccess`, and `systemControl`. There are no authorization popups. Users can disable or re-enable a category in resource details; an explicit stored denial always takes priority over its default grant. Granting or revoking a category affects all APIs in that category together; there are no per-key or per-method grants. Permissions and settings are collapsed by default in resource details. Operating-system access requirements remain separate.

Unified packages declare permissions in `appearance.webPet.permissions`; simple web-pet manifests use top-level `permissions`:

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
      "settings": [{ "key": "city", "label": "City", "type": "text", "default": "Shanghai" }]
    }
  }
}
```

| Permission | API | Description |
| --- | --- | --- |
| `clipboardAccess` | `window.elyaPet.clipboard.writeText(text)` | Write to system clipboard, max 10,000 characters per call |
| `hostInteraction` | `requestHostAction`, `placement.*`, `onInstanceEvent`, `sendInstanceEvent` | Host actions, native position and motion, and communication with other instances of the same Mini APP |
| `keyboardInput` | `window.elyaPet.onKeyboard(callback)` | Finite control keys and anonymous keyboard statistics; no input text |
| `networkAccess` | `window.elyaPet.network.fetch(request)` | Core resolves HTTPS origins from `network.origins` and user-entered `network.originSettings`; redirects are checked hop by hop |
| `systemControl` | `window.elyaPet.displayInputs.list()`, `set(...)` | Read monitors and switch supported hardware input sources |

The Host exposes only permissions actually declared by the manifest. Default grants never override an explicit stored denial, and users may enable or disable categories from resource details at any time. Authors must handle absent or rejected capabilities: `clipboard`, `network`, or `placement` is `undefined`; host-action, network, placement, and instance-event requests reject with `WEB_PET_HOST_ACTION_DENIED`, `WEB_PET_NETWORK_DENIED`, `WEB_PET_PLACEMENT_DENIED`, and `WEB_PET_INSTANCE_EVENT_DENIED`. Instances without granted `hostInteraction` do not receive instance events.

Permission declarations and permission grants are separate. Imports and Workshop package registration preserve syntactically valid declarations even when the current Host does not implement them; neither a local denial nor unavailable hardware is an installation prerequisite. Declarations contain at most 64 distinct names, each 1–64 ASCII letters/digits starting with a lowercase letter. Invalid types, names and duplicates still reject the package. Network declaration/origin checks remain mandatory.

Unsupported declarations appear disabled in resource details. Core reports them with `supported: false`, `granted: false` and `grantedAt: null`, including when a stored state mentions a prior grant. They cannot be enabled or invoked and are excluded from executable Runtime capability projections. This does not add APIs or automatically grant permissions. `window.elyaPet.protocol.permissions` remains the supported capability catalog; `window.elyaPet.permissions` contains only currently granted supported capabilities. Handle unsupported capabilities explicitly without discarding their manifest declarations or pretending the affected feature works.

### 7.8 Limited Elya integration

These capabilities expose only the listed states and actions. They do not expose chat content, message history, model information, Core, arbitrary IPC, host files, or cross-resource data. Network access is limited to the controlled proxy.

| Capability | Permission | API |
| --- | --- | --- |
| Pet interaction status | None | `onPetStatus` |
| Exact drag phases | None (only regions exposing the `move` host gesture) | `onDragGesture` |
| Chat activity status | None | `onChatStatus` |
| Predefined host actions | `hostInteraction` | `requestHostAction` |
| Current instance placement, actor bounds, display work area, managed motion, and four-edge docking | `hostInteraction` | `placement.get/setBounds/moveTo/moveBy/animateBy/stopMotion/dock/undock` |
| Multi-instance events | `hostInteraction` | `onInstanceEvent`, `sendInstanceEvent` |

- `onPetStatus` still receives only this instance's `idle | interacting`. Use `onDragGesture` for drag phases and pointer coordinates, and the permission-gated `placement` API for instance and work-area geometry.
- `onDragGesture` reports only this instance's `move` host gestures. Move events include the current delta. A normal release sends `end` with `cancelled: false`. Pointer cancellation, lost capture, window blur or a mouse move revealing a missed release ends the gesture once with `cancelled: true`. Clear drag state on either outcome.
- Placement coordinates and returned desktop rectangles use native desktop units with a top-left origin: Windows pixels and macOS desktop points (independent of Retina backing pixels). CoreHost owns absolute geometry, work areas, virtual desktop bounds, scaling, and clamping through Win32 on Windows and CoreGraphics/AppKit on macOS. On Mac, it reads the frameless pet window by CGWindowID and uses `NSScreen.visibleFrame` to exclude the menu bar and Dock. Authors provide local CSS rectangles and apply returned local targets; Electron or DOM geometry is not an authoritative absolute coordinate source. `displayId` is an opaque host identity. `moveTo` and `moveBy` keep the full instance inside a display work area; callers must use the effective result.
- `onChatStatus` receives only this pet conversation's `idle | thinking | responding`, with no chat content.
- The only host action is currently `open-chat`, which opens this pet's chat. Arbitrary commands are not accepted.
- Instance events are relayed only to other instances with the same `resourceId`, never back to the sender or across resources. Elya supplies `fromPetId`; the sender cannot choose or forge it.
- Successful `sendInstanceEvent` means Elya accepted the broadcast for relay, not that every receiver processed it.
- Event payloads must be JSON. Receivers get the parsed JSON value; structured-clone and non-JSON types are not preserved.
- `onPetStatus`, `onChatStatus`, and `onInstanceEvent` do not cache events; events are dropped when no callback is registered. Pass `null` to unsubscribe.
- Section 8.3 is the single limits reference for frequency, size, and timeout values.

## 8. Security boundary

`web-embedded-v2` provides:

- A sandbox iframe with only the browser capability required to run the program.
- A controlled `elya-asset://web-pet/...` package root that cannot escape its directory.
- No Node integration, preload API, Electron API, or parent DOM access.
- Only the versioned public APIs listed in this protocol.
- No arbitrary new windows or top-level navigation.
- Direct external networking from the iframe remains blocked by CSP. `networkAccess` exposes only the host proxy, which enforces HTTPS origins, redirect checks, local/private-address blocking, a 30-second timeout, 60 requests per resource per minute, a 1 MB request body, a 2 MB text response body, and a 32 MB blob (`responseType: 'blob'`) response body. Host files and file selection remain unavailable.

### 8.1 Mini APP settings and controlled network

The manifest may declare `operationGuide` for app-specific controls shown in the resource detail’s Operation Guide. It is an array of 1–16 entries; each entry is either a 1–160 character plain string or a `WebPetLocalizedText` language map. Plain strings apply to every language; maps resolve in this order: current UI language → `en` → first entry. Declare only controls the APP actually implements, for example `{ "zh-CN": "Ctrl+左键拖动：旋转星球", "en": "Ctrl+left drag: rotate the planet" }`. The Host separately derives enabled wheel, hold, or Ctrl-drag scaling from `presentation.visualScale.gestures`, so do not repeat those Host controls in `operationGuide`.

Manifest `settings` supports up to 32 `boolean`, `text`, `select`, or `range` entries. The Host renders and persists them in the unified “Mini APP settings” area. Runtime code reads the immutable `window.elyaPet.settings` snapshot and subscribes with `onSettingsChange(callback)`. The snapshot is empty before handshake; registration immediately receives the current snapshot, then receives the complete snapshot again after handshake or a user change. Settings and existing storage are local plaintext data and must not be described as a secure secret vault.

```typescript
type WebPetLocalizedText = string | Readonly<Record<string, string>>

type WebPetSettingDefinition =
  | { key: string; label: WebPetLocalizedText; type: 'boolean'; default: boolean; enableWhen?: { key: string; equals: string | number | boolean } }
  | { key: string; label: WebPetLocalizedText; type: 'text'; default: string; placeholder?: WebPetLocalizedText; enableWhen?: { key: string; equals: string | number | boolean } }
  | { key: string; label: WebPetLocalizedText; type: 'select'; default: string; options: Array<{ value: string; label: WebPetLocalizedText }>; enableWhen?: { key: string; equals: string | number | boolean } }
  | { key: string; label: WebPetLocalizedText; type: 'range'; default: number; min: number; max: number; step: number; enableWhen?: { key: string; equals: string | number | boolean } }
```

Setting `key` must match `[a-zA-Z][a-zA-Z0-9._-]{0,63}` and be unique; `label` is 1–120 characters. A `text` default is limited to 2000 characters and its placeholder to 200. A `select` has 1–50 options with unique values; value is limited to 200 characters, label to 1–120 characters, and the default must equal one option value. A `range` renders as a host slider; `min`, `max`, `step`, and `default` must be finite numbers, `max` must be greater than `min`, `step` must be greater than 0, the total step count `(max - min) / step` must not exceed 10000, `default` must fall within `[min, max]`, and the value is a number.

The `label`, `placeholder`, and `select` option `label` fields support localization: a plain string applies to every language, while a language map follows the host UI language. Map keys must be one of the 40 host languages listed in `mini-app-protocol.json` under `locales`; the manifest schemas enforce that list. Each translation independently respects the length limits. The map does not need to cover every language — one or a few entries are fine; resolution order is: exact match for the current UI language → `en` → the first entry in the map. Setting values themselves (`key`, `value`, `default`) are never localized and remain stable strings.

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

A setting may declare `enableWhen: { key, equals }`, referencing another setting key declared in the same `settings` array (forward references are allowed); `equals` must be a string, a finite number, or a boolean. When the condition is not met, the Host grays the control out in the resource detail; the referenced key's current value is the saved value when present, otherwise its declared default. Graying affects editing only: the value is preserved and keeps flowing to the Runtime with the settings snapshot, and the Runtime must still handle every received value with its own logic.

Networking requires both `permissions: ["networkAccess"]` and a `network` declaration. `network.origins` is an array of fixed HTTPS origins, each at most 255 characters without path, query, credentials, or fragment. Optional `network.originSettings` lists keys of declared text settings whose defaults must be empty. The user can fill these settings in host resource details with an HTTPS URL (at most 2,000 characters, no credentials or fragment); its origin becomes available to that resource. Clearing a value removes that source. Fixed origins plus binding keys must total 1–32; `origins: []` is valid when at least one binding is declared. For example, `network: { origins: [], originSettings: ["sourceUrl"] }` binds a text setting named `sourceUrl` with `default: ""`.

Core reads the installed declaration, current category grant and host-owned settings on every request. Mini Apps cannot supply an allowlist or modify host settings; app storage and in-app URL inputs do not authorize sources. The `?` beside the network checkbox expands the resolved origins inline. When disabled, `window.elyaPet.network` is `undefined`. Changing a bound setting or the network grant cancels pending requests with `WEB_PET_NETWORK_DENIED`; resource deletion cancels and drains them. Host request limits apply across instances of the same resource. Private addresses remain blocked during DNS resolution and connection, including redirects. Cross-origin redirects only forward bodyless GET requests and discard caller headers; credentials and write bodies never follow them. Calendar protocols, subscriptions and parsing belong to the app; the host only provides controlled HTTPS.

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

`network.fetch(request)` does not turn a non-2xx HTTP status into a rejection; callers must inspect the returned `status`. A string request body defaults to `application/json; charset=utf-8`; when a valid `Content-Type` header is provided, the Host sends that value instead. Permission, validation, timeout, rate-limit, and network execution failures reject with the stable network error codes in section 7.2.

Responses default to `text` mode: `body` is UTF-8 text (2 MB limit). Passing `responseType: 'blob'` switches to binary mode: the response is delivered as a `blob: Blob` field (the Runtime decodes the host base64 channel into a Blob with the MIME taken from the response `Content-Type`), limited to 32 MB, for loading binary resources such as images (for example `URL.createObjectURL(response.blob)` passed to a texture loader). Arbitrary browser networking is not exposed.

### 8.2 Host-managed persistence

Programs must not use SQLite, filesystem access, Electron IPC, or `localStorage` as formal persistence. The runtime exposes only `window.elyaPet.storage.get(key)`, `set(key, jsonValue)`, `delete(key)`, `keys()`, and `clear()`.

Values must be JSON. Keys are limited to 128 UTF-8 bytes, values to 64 KB, and each scope to 1000 keys and 1 MB. Mutations are limited to 120 per minute. Identity, scope, and the local storage namespace are host-owned; the iframe cannot select another resource or obtain a real path.

`appearance.webPet.storageScope` is `resource` by default, sharing data across all instances of the resource. `instance` isolates each pet instance with a trusted host `PetId`. Elya owns the physical location and identity isolation; authors cannot obtain real paths, select another resource, or scan other instances. CLI content updates retain resource identity, saved data, settings and grants. Keep storage scope, schema and setting keys stable; content replacement does not migrate business data. Explicit deletion of the entire resource removes its data and grants; deleting one instance does not remove resource-scoped data.

Programs have these mandatory persistence responsibilities:

- Define a complete persistence contract listing saved fields, transient fields, save triggers, restore order, and restart semantics.
- Store one consistent snapshot for related business state at appropriate business commit points. Coalesce high-frequency changes when necessary to stay within write limits. Await completion before reporting save success or entering a flow that may dispose the iframe.
- Store a recoverable time basis for time-dependent state. A running timer stores an absolute deadline and a paused timer stores its remaining duration. Restoration derives the result from the current time and must not unconditionally reset to the initial duration.
- Do not overwrite stored values with defaults or enable business interactions that depend on restored state before restoration completes. A missing key may use an explicit default; a read failure is not a missing key.
- Report read or write failures through the program UI or `runtime-error`. Empty `catch` blocks, silent skipping, fabricated save success, and defaults that conceal restoration failure are forbidden.

### 8.3 Specification limits

The following limits are enforced by the implementation and match code constants:

<!-- mini-app:limits:start -->
| Limit | Value |
| --- | --- |
| `desktop.maxSessions` | 64 |
| `desktop.maxSessionsPerResource` | 16 |
| `desktop.maxPending` | 16 |
| `desktop.maxTopics` | 24 |
| `desktop.maxQueuedEvents` | 256 |
| `desktop.sessionIdleMs` | 90000 |
| `desktop.callTimeoutMs` | 300000 |
| `desktop.maxWritesPerMinute` | 2048 |
| `desktop.blobQuotaBytes` | 209715200 |
| `desktop.blobMaxBytes` | 33554432 |
| `desktop.blobChunkBytes` | 262144 |
| `desktop.maxBlobs` | 1024 |
| `desktop.maxFileHandles` | 2048 |
| `desktop.maxTransferFiles` | 64 |
| `desktop.maxSecrets` | 64 |
| `desktop.maxShortcutsPerResource` | 8 |
| `desktop.maxShortcuts` | 32 |
| `desktop.maxSurfacesPerResource` | 4 |
| `desktop.maxSurfaces` | 16 |
| `desktop.maxPowerLeasesPerResource` | 2 |
| `desktop.maxPowerLeases` | 16 |
| `desktop.surfaceMaxWidth` | 1920 |
| `desktop.surfaceMaxHeight` | 1440 |
| `permissionDeclarations.maxCount` | 64 |
| `permissionDeclarations.maxNameLength` | 64 |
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

Limits marked as UTF-8, including storage keys and instance-event payloads, use actual UTF-8 byte length rather than JavaScript character count.

## 9. Workshop package

### 9.1 Simple manifest (user import folder root)

The `manifest.json` at the root of a user-imported folder:

```json
{
  "type": "web-pet",
  "title": "Example pet",
  "entry": "index.html",
  "width": 360,
  "height": 520,
  "storageScope": "resource",
  "permissions": ["clipboardAccess"],
  "preview": "preview.png",
  "presentation": {
    "viewport": { "preferredWidth": 360, "preferredHeight": 520, "minWidth": 320, "minHeight": 420, "maxWidth": 720, "maxHeight": 900, "resize": "both", "aspectRatio": "free" },
    "visualScale": { "owner": "none", "default": 1, "min": 1, "max": 1, "gestures": [] }
  }
}
```

`type` is fixed to `web-pet` to select the current Web Adapter. The Runtime protocol version is confirmed by handshake, not by a manifest field.

Machine-readable schema: `assets/schemas/web-pet-manifest.v2.schema.json`. The shared presentation policy schema is `assets/schemas/web-pet-presentation.v2.schema.json`.

Viewport resize changes the iframe layout space. Visual scale changes only the host display transform. Regions may opt into `move`, `scale-wheel`, and `scale-hold` through `hostGestures` or `data-elya-host-gestures`; interactive controls do not expose host gestures by default. The host returns resolved CSS-pixel geometry through `window.elyaPet.onPresentationChange(...)`.

When Ctrl is held during a left-button press, the host does not take over the pointer and does not move the window; pointer events are left entirely to the APP (typical use: view rotation, matching the Ctrl+left-button camera rotation of Elya's built-in 3D pets). The APP implements this by listening for `pointerdown` in its own page (checking `event.ctrlKey`); no manifest declaration is required.

### 9.2 Unified pet package manifest

The unified Elya pet package `manifest.json` uses `appearance.type: "web-pet"` with an HTML entry:

```json
{
  "schemaVersion": 1,
  "packageId": "com.example.my-mini-app",
  "packageVersion": "1.0.0",
  "kind": "skin",
  "title": "Example pet",
  "author": "Author name",
  "description": "Description",
  "preview": "preview.png",
  "tags": [],
  "appearance": {
    "type": "web-pet",
    "entry": "index.html",
    "webPet": {
      "width": 360,
      "height": 520,
      "storageScope": "resource",
      "permissions": ["clipboardAccess"],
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

Machine-readable schema for `appearance.webPet`: `assets/schemas/resource-package-web-pet.v2.schema.json`.

## 10. Author acceptance

Test only capabilities used by this APP:

1. Unmatched and transparent areas operate the desktop application below; declared drag regions, internal controls, and context menus behave correctly without conflicts.
2. Viewport resizing, visual scaling, and region host gestures follow manifest policy. Dynamic InteractionSurface updates do not cause obvious input lag or sustained high CPU use.
3. Host bubbles, speech, Reaction, lifecycle, and status callbacks are tested when used, including unavailable capability, unknown value, and failure handling.
4. Restricted permissions declare only what is needed. Allow, deny, revoke, timeout, and rate-limit outcomes are handled explicitly.
5. Persistent APPs verify resource switching, iframe refresh, Elya restart, content updates, and `resource`/`instance` sharing or isolation. Content updates retain the resource identity and saved data.
6. Simulated or real read, write, or Runtime failures are reported explicitly and never appear as success.
7. Both folder and ZIP import directly with correct root structure, manifest, entry point, preview, and relative assets.

Report static checks, successful import or content update, resource ID and package version, and real desktop interaction separately. Updates retain the original ID. Mark anything not actually executed as unverified; builds and static checks do not replace real desktop acceptance.

For each in-place update, pause the bound runtimes before replacement and reactivate them afterwards. After detection and resource verification, use `elya-cli list pets --json` and `elya-cli get pet <pet-id> --json` to record only pets whose exact `resourceId` matches and whose `isActive` is true. For each, run `elya-cli update pet <pet-id> <pause.json> --json` with `{"isActive":false}` and verify inactivity and the unchanged binding with `get pet`. Only then run `update skin` and verify the package. In cleanup, even on failure, recheck the binding and restore only pets deactivated by this operation with `elya-cli update pet <pet-id> <activate.json> --json` using `{"isActive":true}`. Verify each ID, binding and active state. Leave inactive and unrelated pets untouched. Stop and report any update, binding or restoration failure. Package metadata alone cannot establish that a mounted runtime reloaded.

For an existing APP update, read the bundled CLI help, detect the complete new folder and confirm the original ID with `get skin`. Run `elya-cli update skin <resource-id> <update.json> --json` using `{"operation":"content","value":{"filePath":"/absolute/revised-app","packageVersion":"1.2.1","coverMode":"package"}}`, then verify the same ID, type and new version with `get skin`. `keep` retains the installed cover; `package` selects the declared preview. An absent resource or unsupported update command is a blocker. Never delete and reimport to update. The modification request authorizes this delivery. Content updates retain Workshop publication and bindings; publishing the same Workshop item is a separate explicit operation.

### Display input control

Declare `systemControl` and obtain explicit user approval in resource details to use `window.elyaPet.displayInputs`; otherwise it is `undefined`. Permission is revocable. Core rechecks the resource declaration and grant before each operation.

- `displayInputs.list(): Promise<{monitors: Array<{id, name, currentInput: number|null, inputs: Array<{value, kind: 'displayport'|'hdmi', port: number}>, errorCode: string|null}>}>` reads this computer's monitor inputs. Ports must come from the monitor's actual MCCS capabilities; never guess or add ports. Uncontrollable monitors carry an explicit `errorCode` rather than masquerading as a successful empty result.
- `displayInputs.set({monitorId, input}): Promise<{monitorId, requestedInput, commandSent: boolean}>` requests one discovered monitor input. Use an advertised `inputs[].value`. Core rereads that monitor's capabilities before switching. At most one switch per resource every two seconds.
- `commandSent: true` means the native interface accepted the command, not that the picture has switched. The old connection may become inaccessible immediately. Never automatically switch back, retry a write, or invent success. A timeout leaves the hardware outcome unknown.
- Only one pending request per instance; SDK timeout is 35 seconds. Reconnection rejects old requests. Error codes: `WEB_PET_DISPLAY_DENIED`, `WEB_PET_DISPLAY_UNAVAILABLE`, `WEB_PET_DISPLAY_FAILED`, `WEB_PET_DISPLAY_INVALID`, `WEB_PET_DISPLAY_TIMEOUT`, `WEB_PET_DISPLAY_RATE_LIMIT`.
- Windows uses the Core Win32 DDC/CI adapter. macOS currently supports Apple Silicon external IOKit display services. The monitor and any Type-C/HDMI dock or adapter must pass DDC/CI; unsupported connections fail explicitly. No arbitrary VCP commands, shell access, native handles, files, or cross-computer networking are exposed.

### Background keyboard feedback (Windows and macOS)

Declare `["keyboardInput"]` in `appearance.webPet.permissions` (or top-level `permissions` for a simple manifest). This declared, supported category is granted by default unless the user has explicitly disabled it; it authorizes the complete finite control-key set plus anonymous statistics together. Revoking it stops the subscription and clears all held states and statistics. Feedback works without focus and with click-through enabled. It never consumes input. On macOS the first authorized subscription also requests system Input Monitoring permission. Denial, revocation or a disabled event tap returns `unavailable`. After changing access in System Settings → Privacy & Security → Input Monitoring, restart the app if prompted or unsubscribe and subscribe again. Option maps to `Alt`, Control to `Ctrl`. Command is not a named control. The W/A/S/D controls use physical US key positions. Media actions on the function row only report F1–F12 when macOS delivers a function key event. Secure input may suppress events.

Use `window.elyaPet.onKeyboard(frame => { /* render frame.held and frame.changes */ })` to register one callback, even before ready. Passing `null` unsubscribes. A new callback replaces the previous one. Use the following fields.

- `status` is `active`, `reset` (including no grants) or `unavailable`. Clear all poses on either non-active status. Permission changes start a fresh session. Presses before subscription are not replayed.
- The named controls are listed below. `changes` contains ordered `{key, down, durationMs}` edges, with zero duration on press and elapsed milliseconds on release. Repeats do not create extra edges. `held` lists simultaneous `{key, durationMs}` values for chords and long presses.
- Active frames include anonymous statistics for the whole keyboard. Reset and unavailable frames have `activity: null`. `count` counts press signals since subscription, including system repeats. `pressesLastSecond` uses a rolling second. `burstMs` spans first to latest press and resets after a second of inactivity. No text, arbitrary key codes or window identity are provided.

`W` `A` `S` `D` `Left` `Right` `Up` `Down` `Space` `Shift` `Ctrl` `Alt` `Enter` `Esc` `Tab` `F1` `F2` `F3` `F4` `F5` `F6` `F7` `F8` `F9` `F10` `F11` `F12`
