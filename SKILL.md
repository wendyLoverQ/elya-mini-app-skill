---
name: elya-mini-app
description: Build or adapt Elya Mini Apps using public runtime, manifest, interaction and storage contracts. Use for Mini App development or programmatic pets. Do not use for Elya app releases.
---

# Elya Mini App Development

Build a complete Mini App that can be imported into Elya. It may be a character, desktop utility, timer, game, player, or another browser program. Adapt existing projects when appropriate. Choose an implementation from the user's product requirements; do not force a website template or ask the user to select framework terminology.

For background keyboard reactions on Windows and macOS (requires Input Monitoring on Mac), declare the `keyboardInput` category and use `onKeyboard`. One grant covers the finite control-key set and anonymous activity statistics; typed text is not exposed. Permissions are granted by category, never by individual key or API method. Follow the runtime contract for revocation and reset behavior.

Leave trajectory and teleport effects to the host. Mark movable regions with the existing move gesture, keep interactive controls separate, and set placement bounds around the visible subject. Core owns random display selection. A macOS cross-display teleport disposes the source runtime before mounting the same pet on the destination; restore saved state on each runtime start and do not rely on unsaved memory or asynchronous disposal work surviving the handoff. Windows and single-display teleports retain the runtime. A skin-level entrance/exit animation setting is disabled by default and controls normal mount, hide, deactivate and skin replacement; do not add a second app-side effect. See the runtime contract for Shift-drag, right-click and teleport behavior.

## Read the current contracts

Use `desktop.importFiles` for native files the user drops or selects, and `desktop.call('files.drag', {ids})` from file-card dragstart for OS drag-out. Both require `systemControl` and accept at most 64 files. Never submit filesystem paths or imitate successful file transfers; read the runtime contract for native File handling, handle quotas and cancellation.

Put file drop targets inside declared interaction regions and expand or highlight them on `dragenter`/`dragover`. OS file drags do not provide ordinary pointer movement; the host maintains native hit testing for both primary pets and auxiliary surfaces. Apps still own drop acceptance and shelf contents.

Read the references relevant to the task instead of guessing from other pet systems or older protocols:

- [Runtime contract](references/runtime-protocol.en.md): public APIs, permissions, interaction, presentation, storage, and errors.
- [Development workflow](references/development-guide.en.md): product choices, implementation requirements, and validation.
- [Standalone TypeScript declarations](assets/elya-mini-app.d.ts): copy into the author project without importing Elya internals.
- [Machine-readable protocol](assets/mini-app-protocol.json): APIs, permissions, quotas, and error codes.
- [Simple manifest schema](assets/schemas/web-pet-manifest.v2.schema.json), [unified web-pet package schema](assets/schemas/resource-package-web-pet.v2.schema.json), and [presentation schema](assets/schemas/web-pet-presentation.v2.schema.json).

Use the latest revision of `https://github.com/wendyLoverQ/elya-mini-app-skill` and record the commit. The running host's `window.elyaPet.protocol` determines available capabilities. Report specific API or field differences; do not invent support or add compatibility with older protocols. Keep this public Skill and its author documentation in English. Localize the resulting app as requested.

The current host accepts 40 language codes for manifest text maps. Use the exact `locales` list in `assets/mini-app-protocol.json` and validate with the supplied schemas. Translate visible text while preserving setting keys, option values, API names, paths, and interpolation variables.

## 1. Understand the product

Establish the desired functionality, desktop appearance, interactions, and existing project or assets. Reuse information already supplied. Ask only about gaps that affect implementation; proceed when the information is sufficient.

Choose suitable DOM, React, Canvas, SVG, WebGL, WASM, media, or a combination. Preserve working technology and business logic when adapting an existing program.

Briefly describe the visual scope, interaction responsibilities, state persistence, permissions, and output directory. Choose reasonable defaults for ordinary details. Stop to clarify only conflicting requirements or unsupported essential capabilities.

## 2. Create a complete author project

Follow the user's author-directory convention. For this Elya project, create and edit each app in its own subdirectory of `../MiniApp/`, alongside the Elya checkout. Initialize that directory from `https://github.com/wendyLoverQ/ElyaMiniApp.git`; for an existing checkout, verify the remote and pull with `git pull --ff-only` while preserving local changes. Deliver runtime resources rather than changes to the Elya host.

Include `manifest.json`, an HTML entry point, a real preview image, and every required asset. Validate a simple `type: "web-pet"` manifest against its schema. Use valid relative paths for `entry`, `preview`, and packaged resources; do not reference developer-specific absolute paths or missing files.

Declare `presentation`, `storageScope`, and only necessary `permissions`. Add relevant `settings` and a truthful `operationGuide`. Localize UI, setting labels, and instructions as requested while keeping setting keys stable.

Package dependencies and assets. Do not hide missing files behind startup downloads or CDN scripts. Fetch external data through the controlled network API.

## 3. Implement desktop interactions

Use only the injected `window.elyaPet` API. Do not recreate the host handshake or private channels, or access parent pages, Electron, Core IPC, host files, or other resources' data. The app's own workers, WASM, and MessageChannels may follow normal browser rules.

Use `setBackdrop` for real desktop glass on macOS and Windows 11: submit a viewport-local polygon after readiness and update it with local shape changes. The host clips and tracks the layer; `null` removes it. This is presentation only, exposes no pixels and does not change interaction regions. Await errors; do not imitate unavailable native blur with CSS or adapt older runtimes.

For DOM content, prefer `data-elya-hit="drag"` and `data-elya-hit="interactive"`. For Canvas/WebGL, submit an accurate dynamic InteractionSurface. Update it when visuals, layout, or contours change. Transparent and unhit regions must pass clicks through; do not intercept input with a full-window transparent rectangle.

Separate internal controls from host dragging. An explicit `hostGestures` value is the complete allowlist; use only `move`, `scale-wheel`, and `scale-hold`, and include `move` when movement is needed. Reserve Ctrl+left-button interactions for app controls such as camera rotation. Use actual `onDragGesture`, Reaction, and lifecycle events instead of fixed delays.

Use `setDragAnchor({ x, y })` when a move gesture should hold the actor at a specific point in viewport CSS coordinates. The runtime aligns an active drag and keeps that point under the pointer on every move. Clear the anchor with `null` and reset drag state on every `end`, including cancellation after lost capture or window blur. Do not add a second placement move for each drag event. The runtime already applies the anchored drag through the host.

Choose host-message presentation through `setHostPresentation`: `bubble` and `voice` are independent switches; optional `bubbleOwner` selects `"host"` (default) or `"app"`. Register `onHostBubble` before selecting app rendering. The callback supplies only the current instance's visible message projection, including AI replies; `null` clears it. The Host still owns queue, priority, lifetime and audio synchronization. Apps render safely, update hit regions and may request closure through `dismissHostBubble(messageId)`. Do not fetch private chat history or run separate expiry timers for host projections. Expose rendering and voice choices through settings when useful.

Use `setBubbleAnchor` in app viewport coordinates for Elya-rendered messages. In app mode, position the app's own bubble from its scene geometry. `showHostMessage` requests app-provided text or speech: `bubble`, `bubble-and-voice`, or `voice` only. The last mode works independently of the text switch. Handle explicit failures without changing the requested mode.

Synchronize speaking animations with `onSpeechPlayback`, independently of bubble rendering. Its current-instance `{ active, remainingSeconds }` follows actual speech progress; `null` remaining time means an unknown stream length. Registration replays the current state and disconnection clears it. Message acceptance and chat generation status do not prove that audio finished.

Use `locale` after `whenReady()` and `onLocaleChange` for host interface-language changes. `locale` is `null` before connection; callbacks replay a connected language from the protocol's 40 locales. Use the independent `onMusicPlayback` projection for music animations. It shares the `{ active, remainingSeconds }` shape, replays on registration and clears on disconnection; text and speech switches do not select music notifications.

Design the viewport independently from host visualScale. Obtain absolute desktop position, monitor work areas, and edge distances through authorized `placement` results rather than DOM or Electron coordinates.

For scenes with transparent margins or controls around a character, select the character's viewport CSS rectangle with `placement.setBounds`. Position and edge distances then refer to that rectangle, while movement still moves the entire instance. Reapply the selection after reconnecting; use `null` to restore full-viewport bounds. Four-edge docking uses visible width on side edges and visible height on top/bottom edges. Use `boundary: "none"` only when the app deliberately needs to cross work-area edges; the default is `"work-area"`. Await `animateBy` and inspect `motion`: `"cancelled"` is an interrupted action, not arrival. Cancel dependent animation tasks and never continue an obsolete action after a drag or replacement.

Placement is supported by the native Core platform port on Windows and macOS. Its top-left desktop coordinates use Windows pixels or Mac desktop points, not Retina backing pixels. Mac work areas exclude the menu bar and Dock. Supply local CSS rectangles, apply the returned local targets, and treat `displayId` as an opaque host identity.

For placement failures, inspect the stable `error.code`. `WEB_PET_PLACEMENT_INVALID` means invalid request parameters; host execution failures and excess pending placement requests use `WEB_PET_RUNTIME_ERROR`. Handle denial and timeout with their specific codes.

## 4. Handle permissions, networking, and state

Use the public typed `desktop` API for native system data, scoped files, binary storage and protected secrets. Read `desktop.catalog()` before depending on an operation; operation names are not separate permissions. Shared subscriptions terminate on revocation or disconnection. Native paths and session credentials stay inside the host. File handles and committed blobs are resource scoped; do not use arbitrary paths or private IPC. See the desktop resource section of the runtime reference for chunks, quotas and clipboard capture.

Open external pages with `desktop.call('system.openUrl', {url})`. Declare their HTTPS origins and request both `systemControl` and `networkAccess`. The host rejects private destinations, credentials, fragments and custom schemes; `opened` confirms the OS handoff only. Keep original brand assets when porting an existing app, and resolve `currentColor` without destroying multicolor SVG details.

Use `schedule.*` for reminders that outlive the panel and `activity.configure/history` for opt-in host usage recording; both stop with the Elya process. Clipboard file capture returns scoped handles. `input.paste` requires keyboard permission and a live target window. System controls are per-device and platform-specific; check writability, report unknown values honestly, and keep opening settings distinct from applying a control.

Use `session.get/request` for account information and finite system-session actions. The host owns confirmation, rate limits and cancellation. Inspect per-action availability and OS requirements; acceptance is not completion. Never retry a session action automatically or substitute simulated keyboard shortcuts for unavailable platform controls.

Use `desktop.subscribe('audio.spectrum', ...)` for live system-output waveforms and spectra, never decorative animation presented as measured audio. The shared capture requires `systemControl` plus macOS System Audio Recording access. Clear stale frames after 250 ms and release subscriptions when unused. Transparent video conversion uses `hap` (HAP Alpha MOV) or `webm` (VP9 Alpha); it preserves input alpha rather than removing backgrounds. Read the runtime reference for dimensions, CRF, quotas and cancellation.

Read application icons with `apps.icon` and media artwork with `media.artwork`, using catalog/session identities. Images are bounded PNG results and are deliberately separate from frequent snapshots. Media artwork requests include the current metadata revision; Spotify source URLs still require declared network origins and `network.fetch`, never direct remote image loading or unrestricted host downloads.

Before restricted calls, await `whenReady()`, inspect `permissions`, and handle revocation. Explicitly handle denial, connection replacement, timeouts, rate limits, and unsupported hardware. Do not mask failures with automatic retries.

Only `WEB_PET_PERMISSION_DENIED` means a required Mini App category is not granted. `WEB_PET_DESKTOP_OS_DENIED` is a native OS access refusal, while `WEB_PET_DESKTOP_DENIED` is an operation-scope restriction. Never map every `DENIED` error to “enable permissions in resource details”; timeouts and generic failures do not establish missing authorization either.

Importing or subscribing enables every declared, supported permission category by default, without authorization popups. Users can disable or re-enable categories in resource details; an explicit stored denial is preserved. Operating-system access requirements remain separate. Syntactically valid declarations for unsupported capabilities are retained, shown disabled, and never granted or exposed as executable APIs. Keep the manifest declaration, consult the supported `protocol.permissions` catalog, and explicitly disable the affected feature; do not fake success or silently switch controls. Declare at most 64 distinct names, each 1–64 ASCII letters/digits starting with a lowercase letter.

Revoking `hostInteraction` cancels outstanding host motion and clears transient placement selections before notifying the resource. Stop dependent actions when permission is lost; reapply any selected actor bounds after a new grant.

Declare `networkAccess` and fixed HTTPS `network.origins`; optional `network.originSettings` binds text settings with empty defaults to user-entered HTTPS URLs in host resource details. Fixed origins and binding keys must total 1–32. Core owns policy resolution; in-app inputs and storage never grant sources. Handle request cancellation on origin or grant changes and use `network.fetch`. Request binary images with `responseType: 'blob'` and use the returned `blob`. Do not request unlisted origins, private networks, or host files. Keep calendar/service parsing in the app. Display input control must use reported IDs and ports; `commandSent` does not prove that the displayed image changed.

Persist complete business snapshots with `window.elyaPet.storage`, choosing resource-shared or instance-specific scope. Restore state before enabling dependent interactions. Distinguish missing keys from read failures. Timers should save their deadline or paused remaining duration and compute the correct result on restore. Save at normal business commit points; use `onDispose` only as the final opportunity.

Do not substitute `localStorage`, SQLite, or side-channel files for host persistence. Present read, write, and capability failures clearly.

## 5. Validate and deliver

Run minimal static checks relevant to the app: manifest schema, TypeScript, resource paths, permissions, presentation, and state contracts. Valid JSON alone does not prove usability.

Import a new app into the user's currently running Elya process with its bundled `elya-cli`. For an existing app, prepare and validate the complete revised app, then update its content using the same resource ID. Never delete and reimport an app to deliver an update. Creation or modification requests authorize the corresponding first import or in-place update; do not ask again.

When the manifest declares `preview`, set `coverMode` to `package` in the import request so the library uses that image. `coverMode: none` discards the package cover and produces the host's default image. Verify the imported library cover as well as the embedded app assets; a successful import alone does not confirm the intended icon was used.

For each in-place update, pause the bound runtimes before replacement and reactivate them afterwards. After detection and resource verification, use `elya-cli list pets --json` and `elya-cli get pet <pet-id> --json` to record only pets whose exact `resourceId` matches and whose `isActive` is true. For each, run `elya-cli update pet <pet-id> <pause.json> --json` with `{"isActive":false}` and verify inactivity and the unchanged binding with `get pet`. Only then run `update skin` and verify the package. In cleanup, even on failure, recheck the binding and restore only pets deactivated by this operation with `elya-cli update pet <pet-id> <activate.json> --json` using `{"isActive":true}`. Verify each ID, binding and active state. Leave inactive and unrelated pets untouched. Stop and report any update, binding or restoration failure. Package metadata alone cannot establish that a mounted runtime reloaded.

Read `elya-cli --help` and inspect the new app folder with `elya-cli detect skin <sources.json> --json`. For a new app, run `elya-cli import skin <skin.json> --json`, require nonempty `items`, and confirm its returned ID and `web-pet` type with `get skin`. For an existing app, identify it with `get skin <resource-id> --json`, then run `elya-cli update skin <resource-id> <update.json> --json`. The update document is `{"operation":"content","value":{"filePath":"/absolute/revised-app","packageVersion":"1.2.1","coverMode":"package"}}`. Choose a new package version; `keep` preserves the installed cover, `package` uses the app's declared preview, and `custom` requires `coverPath`. Confirm the same ID, type, and new `packageVersion` with `get skin`. An absent ID or unsupported update command is a blocker; do not silently create a different identity.

Content updates preserve package/resource identity, Workshop publication identity, pet bindings, library folders, managed saves, settings and grants. They replace appearance files after staged validation and retain the original package if replacement fails. Keep setting keys and storage semantics stable as the author; this mechanism does not migrate app-specific data. Workshop subscription directories are read-only: authors update their local source and explicitly publish to the same Workshop item for Steam to distribute. Local content updates do not publish automatically. Bind or rebind a pet only when explicitly requested.

Target the existing Elya process and its active data channel. Do not edit databases, copy files into installed resource directories, or start a second Elya/Core process as a substitute for delivery. If the process is unavailable or import or update fails, stop and report the exact blocker. A generated folder or an unexecuted command alone is not completed delivery.

Run desktop interaction and persistence checks only when the user requests them. Check only capabilities this app uses, such as transparent click-through, dragging versus controls, scaling, permissions, callbacks, error handling, and storage restoration or scope isolation.

Deliver the complete app folder, the successful import or update result with its resource ID and package version, and necessary usage instructions. For an update, confirm that the original resource ID was retained. Distinguish static checks, actual delivery, and desktop interaction results. Mark unperformed checks as unverified.
