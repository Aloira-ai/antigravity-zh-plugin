# Changelog

## [Archived] - 2026-12-26

### Notice
- **项目圆满收官并归档**：Antigravity Desktop `2.43.0` / `2.43.1` 已官方原生支持多语言与简体中文界面（**Settings → Appearance → Language**），不再需要 `--remote-debugging-port=0` 与第三方 DOM 汉化插件。
- `v1.6.4` 为本项目最后一个功能发布版本；推荐所有用户升级客户端并切换至官方简体中文，随后卸载本插件。感谢所有用户与 MIT 上游项目。

## [1.6.4] - 2026-12-19

### Added
- **适配 Antigravity Desktop 2.42.0 新界面词条与动态规则**：[lib/extra-pairs.json](lib/extra-pairs.json) 新增 24 条 2.42.0 词条（累计 1,058 条，`BUILTIN_PAIRS` 去重总计 **4,082 条**），涵盖新版设置分类 `Preferences`、元素拾取 `Add to chat`、插件自动/批量更新与审阅、Remote Control 设备配对、分支配置、自定义 MCP 服务器、原生音频听写与缩放重置等；[lib/dictionary.mjs](lib/dictionary.mjs) 的 `createDynamicTranslator()` 新增 MCP 添加后启动失败提示、自动化详情打开按钮以及 3 条 Computer Use 浏览器控制状态动态规则。

### Fixed
- **新增 11 个 2.42.0 防误伤 DOM 排除选择器**：[lib/i18n-client.js](lib/i18n-client.js) 补充 `rc-pairing-code`、`computer-subagent-thinking`、`computer-app-policy-path`、`computer-app-policy-signer`、`permission-upload-file-path`、`permission-upload-file-label`、`permission-tool-full-description`、`declared-permissions-arg-list`、`custom-mcp-server-url-readonly`、`configure-branches-folder-label`、`compact-media-caption` 动态值、路径、签名与思考内容保护。

## [1.6.3] - 2026-12-17

### Added
- **适配 Antigravity Desktop 2.41.0–2.41.1 新增 MIT 社区词条**：[lib/community-pairs.json](lib/community-pairs.json) 同步来自 `zhangsubo/antigravity-chinese-patch` `v3.0.12`（MIT，仅同步 MIT 上游词库，未搬运客户端内置闭源语言包）的 222 条精选静态词条（累计 2,104 条，`BUILTIN_PAIRS` 去重总计 **4,058 条**），涵盖插件环境切换与离线提示、组织策略阻止 MCP 提示、导入迁移设置、Markdown 表格展开/复制、文件上传限额与浏览器点选提问等。
- **新增 26 条 2.41.0 动态句式规则（并泛化 `Invited by`）**：[lib/dictionary.mjs](lib/dictionary.mjs) 的 `createDynamicTranslator()` 新增文件/文件夹上传限制、插件环境状态、更新中断/取消提示、导入条目与近期会话计数、组织策略阻止提示、审阅评论计数与回到底部未读数等动态规则。

### Fixed
- **新增 7 个 2.41.1 防误伤 DOM 排除选择器**：[lib/i18n-client.js](lib/i18n-client.js) 补充 `thinking-collapsible-content`、`automation-raw-args-text`、`automation-detail-error`、`live-browser-ime-preedit`、`permission-mcp-server-header`、`permission-tool-summary`、`markdown-table-modal-scroll` 动态/用户输入区域保护。

## [1.6.2] - 2026-12-13

### Fixed
- **兼容 Antigravity Desktop 2.40.0 本地 HTTP 回环 Hub 窗口**：
  - [lib/cdp-host.mjs](lib/cdp-host.mjs) 新增 `isLoopbackPage()`，使 `isHubTarget()` 与已附着窗口保持过滤同时支持 `http://127.0.0.1` / `localhost` / `[::1]` 与原有 `https://` 窗口（保留 `isLoopbackHttpsPage()` 向后兼容）。
  - 对 `http:` 根路径 `/` 仅在标题为空或裸主机/URL 时放行，并将 `attachHub()` 探针收紧为：在非 `https:` 页面上必须存在 `electronNative`、`sshRemote` 或 `createFileRoute` 桥接对象，避免误附着内置浏览器中打开的本地开发服务。
- **新增 6 个 2.40.0 防误伤 DOM 排除选择器**：[lib/i18n-client.js](lib/i18n-client.js) 补充 `mobile-deployment-name`、`computer-subagent-label`、`queued-message-drag-overlay`、`sidebar-agent-drag-overlay`、`plugins-nav-show-item`、`project-invites-error` 排除保护。

### Added
- **适配 Antigravity Desktop 2.40.0 新增界面词条与动态句式**：[lib/extra-pairs.json](lib/extra-pairs.json) 新增 58 条 2.40.0 词条（涵盖内置浏览器静音、回到顶部、管理员禁用策略、配额重置券金库、插件跨端同步、项目邀请与电脑实时查看等，累计 1,034 条，`BUILTIN_PAIRS` 去重总计 **3,836 条**）；[lib/dictionary.mjs](lib/dictionary.mjs) 的 `createDynamicTranslator()` 新增内嵌过慢切换工作区提示、拒绝项目邀请与 `@` 邀请人动态句式。

## [1.6.1] - 2026-12-09

### Added
- **适配 Antigravity Desktop 2.39.0 新增界面词条**：[lib/community-pairs.json](lib/community-pairs.json) 同步 82 条精选 MIT 社区词条（累计 1,882 条），[lib/extra-pairs.json](lib/extra-pairs.json) 新增 66 条 2.39.0 原生补充词条（涵盖会话暂缓 Snooze、引导式模型选择、远程 MCP 服务器、套餐选择、Computer Use、消息引用与话题路由、新版启动页建议等，累计 976 条），`BUILTIN_PAIRS` 去重后总计 **3,778 条**。
- **新增 10 条 2.39.0 动态句式规则**：[lib/dictionary.mjs](lib/dictionary.mjs) 的 `createDynamicTranslator()` 新增重新启动生效/失败提示、`N new`、`N new agents/team agents available`、`N earlier/status updates` 及折叠/展开状态更新等动态规则。

### Changed
- **英文模式自动暂停 `MutationObserver`**：[lib/i18n-client.js](lib/i18n-client.js) 新增 `syncObserver()`，切换为 `English` 时自动 `disconnect()` 停止监听，切回 `简体中文` 时自动恢复，降低英文模式下的前端观察开销。

### Fixed
- **新增 21 个 2.38–2.39 防误伤 DOM 排除选择器**：[lib/i18n-client.js](lib/i18n-client.js) 补充 `session-status-single` / `session-status-group-list` / `session-status-latest`、`computer-live-window-tab`、`topic-feed-thread-*`、`topic-route-*`、`live-browser-tab`、`agent-remote-session-attachment-file`、`conversation-hover-card-machine-name` 等动态内容区保护（同时保留旧版 `session-live-*` 向后兼容）。

## [1.6.0] - 2026-12-05

### Added
- **停用插件后的漏跳租约自清理机制**：
  - [lib/i18n-client.js](lib/i18n-client.js) 新增 `renewLease()` 与基于连续漏跳次数（`leaseTickMs` / `leaseMaxMisses`，默认 5 秒 × 5 次）的自动清理定时器；在 Windows 等未触发 `SIGINT`/`SIGTERM` 的停用场景下，约 20–25 秒内自动执行 `dispose()` 还原页面英文，同时避免电脑休眠唤醒造成误清理。
  - [lib/cdp-host.mjs](lib/cdp-host.mjs) 在每轮轮询检测 Hub 与 Swarm 窗口时顺带调用 `renewLease?.()` 续期。
- **CI 加固与词典体积预算守卫**：[.github/workflows/test.yml](.github/workflows/test.yml) 将 `actions/checkout` 与 `actions/setup-node` 升级至 `v7`（消除 Node 20 弃用告警），增加 Windows PowerShell 语法解析校验与完整 JSON 列表校验；[tests/i18n.test.mjs](tests/i18n.test.mjs) 新增内置词典条目上限（5,000）与载荷体积上限（350 KB）检查。

### Changed
- **词典数据与逻辑完全分离**：将原本内联在 [lib/dictionary.mjs](lib/dictionary.mjs) 中的基础词条与补充词条无损拆分为纯 JSON 数据文件 [lib/base-pairs.json](lib/base-pairs.json)（958 条）与 [lib/extra-pairs.json](lib/extra-pairs.json)（910 条），与 [lib/community-pairs.json](lib/community-pairs.json)（1,800 条）统一按优先级合并加载，去重后总计仍为 **3,630 条**。

## [1.5.0] - 2026-12-05

### Added
- **漏翻采集器（默认关闭，调试可选）**：
  - [lib/settings.mjs](lib/settings.mjs) 新增 `collectMissing`（默认 `false`）设置项；[lib/i18n-client.js](lib/i18n-client.js) 在开启且处于简体中文模式时，本地收集最多 500 条未匹配的英文 UI 文案（自动过滤 URL、文件路径、邮箱、哈希/UUID、纯版本号与中文混杂文本，新增译文或关闭开关时自动清理）。
  - [lib/cdp-host.mjs](lib/cdp-host.mjs) 新增 `getMissingStrings()`、`clearMissingStrings()`；[lib/web-ui.mjs](lib/web-ui.mjs) 新增 `GET/DELETE /api/missing` 与可折叠「漏翻采集（调试用）」卡片，支持一键点击回填翻译、复制 JSON 模板与清空。
- **诊断信息面板与词典搜索导出**：
  - [lib/cdp-host.mjs](lib/cdp-host.mjs) 新增 `getDiagnostics()`，[lib/web-ui.mjs](lib/web-ui.mjs) 新增 `GET /api/diagnostics` 与可折叠「诊断信息」卡片（一键复制插件/Node/平台版本、各窗口 `buildId` 与已翻译节点统计）。
  - 在「翻译词典」卡片新增关键词过滤输入框与 **导出 JSON** 按钮，[sidecars/i18n/main.mjs](sidecars/i18n/main.mjs) 将面板展示的自定义词条上限从 200 条提升至 500 条。
- **术语规范文档与单测校验**：新增 [GLOSSARY.md](GLOSSARY.md) 规范核心 UI 术语，并在单元测试中校验禁用译名与术语一致性；同步修正 [lib/dictionary.mjs](lib/dictionary.mjs) 中 2 处 `浏览器子代理` 为 `浏览器子智能体`。

### Fixed
- **修复 macOS 自定义词典监听符号链接与 FSEvents 时序问题**：[lib/settings.mjs](lib/settings.mjs) 的 `watchCustomDictionary` 使用 `realpathSync` 与 `basename` 兼容 macOS `/var` 符号链接目录，并加固跨平台监听单元测试。

## [1.4.0] - 2026-12-05

### Added
- **双层词典差量推送与轻量状态 `localStorage` 同步**：
  - [lib/i18n-client.js](lib/i18n-client.js) 将词典拆分为内置层与自定义覆盖层，新增 `updateCustomPairs(pairs, rev)`，并将语言偏好、悬浮胶囊开关与自定义词典修订号持久化到 `localStorage`（带 `stateUpdatedAt` / `customRev` 冲突比较）。
  - [lib/cdp-host.mjs](lib/cdp-host.mjs) 的 `applySettings` 与 `reloadDictionary` 改用轻量 `Runtime.evaluate` 差量指令，不再在每次切语言或增删词条时重复编译并重注册 284 KB 启动脚本。
- **自定义词典文件自动监听热重载**：[lib/settings.mjs](lib/settings.mjs) 新增 `watchCustomDictionary`，[sidecars/i18n/main.mjs](sidecars/i18n/main.mjs) 自动监听 `custom-dictionary.json` 外部变更并防抖差量推送到各窗口。
- **Aux Pane Web UI SSE 实时状态推送**：[lib/web-ui.mjs](lib/web-ui.mjs) 新增 `GET /api/events`（`EventSource`）实时接收 Sidecar 状态变化，轮询自动降级为 15 秒兜底。

### Changed
- **客户端热路径性能优化**：
  - [lib/dictionary.mjs](lib/dictionary.mjs) 新增自包含工厂 `createDynamicTranslator()`（保留 `translateDynamic` 导出），将正则与映射表提升至闭包内单次初始化，并按首字符/数字分桶路由。
  - [lib/i18n-client.js](lib/i18n-client.js) 为 `isHardExcluded` 增加 `WeakMap` 父元素判定缓存，并在 `MutationObserver` 与扫描末尾调用 `observer.takeRecords()` 抑制自身 DOM 写入引起的二次触发。

## [1.3.6] - 2026-12-05

### Fixed
- **锁定技能自动升级的 Release 标签**：[skills/agy-zh/SKILL.md](skills/agy-zh/SKILL.md) 第 2 节在通过 GitHub Releases API 获取到 `<tag_name>` 后，升级命令显式传递 `AGY_ZH_REF='<tag_name>'` 并从对应 tag 拉取安装脚本，避免误装未发版的 `main` 分支（仅在 API 限流回退时才回退 `main`）。
- **CDP 附加退避、非 Hub 缓存与 Swarm 错误记录**：[lib/cdp-host.mjs](lib/cdp-host.mjs) 为附加失败目标增加基于 `target.id` 的指数退避（上限 60 秒），将探测为非 Antigravity Hub 的页面加入拒绝缓存避免每 3 秒反复建连，并将 Swarm 分支附加异常记录到 `lastError`。
- **修复 Web UI 请求体 UTF-8 多字节分片解码**：[lib/web-ui.mjs](lib/web-ui.mjs) 的 `readJsonBody` 改用 `Buffer` 累计并按真实字节数校验 413 上限，结束时统一 `Buffer.concat(...).toString('utf8')`，解决中文等跨包多字节字符被切分导致的乱码问题；413 响应改用 `req.pause()` 与 `Connection: close`，确保客户端稳定收到状态码。
- **修复卸载脚本旧版路径与文件占用提示**：[scripts/uninstall.mjs](scripts/uninstall.mjs)、[uninstall.ps1](uninstall.ps1) 与 [uninstall.sh](uninstall.sh) 移除错误的 `sidecar_data/agy-zh/i18n` 路径，在 `--purge` 且旧版 `agy-i18n` 插件目录已不存在时一并清理 `plugin_data/agy-i18n` 与 `sidecar_data/agy-i18n`，并在文件被占用时重试并给出明确提示。
- **英文模式热路径短路与字典清理**：[lib/i18n-client.js](lib/i18n-client.js) 在 `language === 'en'` 时跳过查表与动态正则匹配直接还原/返回；[lib/dictionary.mjs](lib/dictionary.mjs) 清理 `["5H", "5H"]` 与带尾空格不可达词条 `["Updated ", "更新于 "]`（内置词典 `BUILTIN_PAIRS` 总计 **3,630 条**）。
- **Sidecar 启动命令缓存与异常日志**：[sidecars/i18n/main.mjs](sidecars/i18n/main.mjs) 启动时缓存启动/快捷方式命令避免每次轮询探测文件系统，并输出 Web UI 启动失败及 `unhandledRejection` 日志。

## [1.3.5] - 2026-12-05

### Added
- **适配 Antigravity Desktop 2.38.0 全新模块与动态句式**：
  - 在 [lib/dictionary.mjs](lib/dictionary.mjs) `EXTRA_PAIRS` 新增 **149 条** 2.38.0 新增功能与原生菜单词条（覆盖自带 Gemini API Key `API Keys`、配额重置券 `Banked Resets`、工作区信任受限模式 `Restricted Mode`、电脑操控应用权限与敏感操作确认、实时浏览器 `Live browser` 与 Chrome 配置导入、已批准网站 `Approved Sites` / `Site Access`、定时任务会话模式、录屏隐藏姓名邮箱、上下文配额指示器、语音通话反馈、技能替换、消息送达状态、节日雪花彩蛋及侧栏菜单等），内置词典 `BUILTIN_PAIRS` 去重后总计 **3,632 条**。
  - 在 `translateDynamic` 升级 `Show N [Mm]ore` 大小写兼容，并新增 **20 条**动态规则（覆盖上下文百分比提示、API Key 重启/尾号提示、Chrome Cookie 导入结果、`Use N banked reset(s)?`、套餐升级与 API 计费提示、`Select Sidebar Item N`、`Move to Group: <name>`、`N tasks running`、`N pinned conversations`、`last seen ... ago`、`N Help · N Side Questions` 等）。

### Fixed
- **加固 2.38.0 防误伤保护与查表缓存**：
  - 在 [lib/i18n-client.js](lib/i18n-client.js) `ATTR_EXCLUDED_ITEMS` 补充 `automation-command-text`、`workspace-trust-folder`、`live-browser-tab-address`、`dynamic-oauth-callback-uri`、`computer-confirmation-message` 5 个排除项，防止误翻命令文本、本地文件夹路径、浏览器地址、OAuth 回调地址与原始请求正文。
  - 为 `translateExactOrDynamic` 新增上限 2,048 条的有界查表缓存（在 `updatePairs` 与 `dispose` 时自动清空），提升长设置页渲染性能并保持自定义词典热更新一致性。

## [1.3.4] - 2026-12-02

### Added
- **适配 Antigravity Desktop 2.37.0 并补齐 2.36.0 社区词条**：
  - 在 [lib/community-pairs.json](lib/community-pairs.json) 同步 **155 条** Antigravity 2.36.0–2.37.0 精选社区中文词条（来源 `zhangsubo/antigravity-chinese-patch`，MIT，累计 **1,800 条**），覆盖 `2.37.0` 远程自动化对话卡片（`Set up or change a remote automation in chat`、`Edit in chat`）、话题链接与回应（`Copy thread link`、`Remove your reaction`、`1 person`）、模型选择器套餐升级提示（`Antigravity Starter Quota`、`Higher limits on AI Pro / AI Ultra`、`Not available on your plan`）、Mac/Windows 快捷键说明，以及 `2.36.0` Feeds 动态流与凭据弹窗完整词条。
  - 在 [lib/dictionary.mjs](lib/dictionary.mjs) `EXTRA_PAIRS` 新增 **3 条**词条（`Quoted message`、`Delete project`、`Create a new conversation from the complete local transcript through a selected turn.`），内置词典 `BUILTIN_PAIRS` 去重后总计 **3,483 条**。
  - 在 `translateDynamic` 新增 **16 条**动态句式与 3 组 `countUnits` 单位（`reply`/`replies`、`comment`/`comments`、`person`/`people`），覆盖 `React with <emoji>`、`and N others`、`Retry loading sign-in for <name>`、`Add label for <name>`、环境变量/网络密钥冲突提示、`No settings match “...”`、`No messages matching “...”`、`Show in Sidebar (N/M)`、`Hide non-admin (N)`、`Show all (N hidden)`、`Reset (N cleared)`、`Marked N conversations as read`、`N+ matches`、`Network Secret / Environment Variable · <scope>` 等。

### Fixed
- **加固 2.36.0–2.37.0 防误伤保护**：在 [lib/i18n-client.js](lib/i18n-client.js) `ATTR_EXCLUDED_ITEMS` 补充 **21 个**正文与标识排除选择器（`session-message-quote-block`、`session-live-thinking-body`、`session-live-step`、`session-reaction-reactor-row`、`session-reaction-tooltip`、`feed-card-*`、`feed-details-*`、`session-ref-*`、`session-speaker-label`、`chat-mention-*`、`chat-credential-card-hosts`、`credential-plugin-pill`、`agent-remote-session-search-result`、`sidebar-agents-show-item`），并在 `isHardExcluded` 中保护 `model-selector-plan-locked-item` 的首个 `<span>`（锁定模型名称），避免误翻模型名同时保留后续升级提示汉化。

## [1.3.3] - 2026-11-28

### Added
- **适配 Antigravity Desktop 2.36.0 新模块与高频界面词条**：
  - 在 [lib/dictionary.mjs](lib/dictionary.mjs) `EXTRA_PAIRS` 新增 **389 条** 2.36.0 新增界面与原生高频漏翻词条（覆盖凭据管理 `Environment variables` / `Network secrets`、插件套装 `Bundles`、电脑操作权限、Git/VCS 提交与 Worktree 分支、PDF/媒体预览工具栏、消息搜索、CEL 表达式触发器、语音听写与斜杠命令说明、工具步骤/等待状态等），内置词典去重后总计 **3,325 条**。
  - 在 `translateDynamic` 新增 24 条动态规则与 10 组计数单位（覆盖 `Worked for <时长> · N updates/steps`、`Show N earlier steps`、`Showing latest N browser steps`、`N subagents running`、`N background tasks running`、`N lines added, N lines removed`、`Plugin: <name>`、权限审批 `Yes, allow ...` / `Yes, save rule ...`、`bundles` / `credentials` / `secrets` 等）。
- **PDF 工具栏 `data-tooltip` 翻译支持**：在 [lib/i18n-client.js](lib/i18n-client.js) `TRANSLATED_ATTRS` 与初始扫描选择器中新增 `data-tooltip`，使 2.36.0 PDF 预览工具栏提示（`Toggle Thumbnails`、`Previous Page`、`Next Page` 等）正常汉化与无损还原。

### Fixed
- **加固 2.36.0 新增正文与代码/标识防误伤保护**：在 [lib/i18n-client.js](lib/i18n-client.js) `ATTR_EXCLUDED_ITEMS` 补充 `pdf-text-layer`、`sidecar-logs-content`、`lsp-hover-body`、`lsp-hover-signature`、`transcript-line-text`、`voice-transcript-summary-lead`、`voice-transcript-summary-point`、`credential-host-chips`、`file-title-name`、`branch-pill-label`、`branch-repo-label`、`ssh-host-label`、`ssh-config-file-name`、`markdown-frontmatter`、`pill-comment-anchor-text`、`agent-remote-session-search-highlight` 排除项。
- **扩展独立窗口路由匹配**：在 [lib/cdp-host.mjs](lib/cdp-host.mjs) `HUB_PATH_RE` 补充 `/settings`、`/settings-standalone`、`/sidecars`、`/feeds`、`/forked`、`/onboarding`、`/terminal-standalone`、`/artifact`、`/view` 路由兜底，避免独立窗口标题变化时漏注入。

## [1.3.2] - 2026-11-26

### Added
- **适配 Antigravity Desktop 2.35.2 与技能市场词条**：
  - 在 [lib/community-pairs.json](lib/community-pairs.json) 补充 `2.35.2` 模型切换提示词条（`Applies to /btw and messages sent after this turn`、`Applies to messages sent after this turn`，累计 1,645 条，MIT）。
  - 在 [lib/dictionary.mjs](lib/dictionary.mjs) `EXTRA_PAIRS` 补充 27 条技能与市场管理词条（如 `Delete Skill`、`Enable Recommended Skills`、`Copy Config File Path`、`Marketplace notice`、`Starting...` / `Stopping...` 等），内置词典总计 **2,936 条**；在 `translateDynamic` 新增 `N/M steps` 与 `Open the <name> plugin` 2 条动态规则。

### Fixed
- **加固代码与 Diff 视图防误伤**：在 [lib/i18n-client.js](lib/i18n-client.js) 补充 `kbd`、`samp`、`.monaco-diff-editor`、`.view-lines`、`.cm-editor`、`.cm-content`、`.code-block`、`.shiki`、`.hljs` 排除选择器，防止误翻代码/差异视图正文，同时保留 `View diff` 等界面按钮正常汉化。

## [1.3.1] - 2026-11-25

### Added
- **适配 Antigravity Desktop 2.35.x（含 2.35.1 实测）**：
  - 在 [lib/community-pairs.json](lib/community-pairs.json) 同步 163 条 Antigravity 2.35 新增桌面端与 Swarm「加载更早消息」中文词条（累计 1,643 条，MIT），并在 [lib/dictionary.mjs](lib/dictionary.mjs) `EXTRA_PAIRS` 补充 41 条 Swarm 视图、媒体保存与实测 UI 词条（含 `Extra High`、`Leaving Soon`），去重后内置词典达 **2,907 条**。
  - 在 [lib/dictionary.mjs](lib/dictionary.mjs) `translateDynamic` 新增 11 条动态句式规则，覆盖移动对话确认弹窗、插件权限撤销与授权范围、语音听写语言检索、Swarm 加载更早消息进度/重试/失败提示、`N waiting` 待处理计数以及 `<Model> <Effort>` 思考深度标签。

### Fixed
- **修复同版本重载跳过注入新规则的问题**：在 [lib/cdp-host.mjs](lib/cdp-host.mjs) 与 [lib/i18n-client.js](lib/i18n-client.js) 增加基于脚本内容哈希的 `buildId` 校验，解决 Windows 下同版本号重装或重启 Sidecar 时沿用页面内旧版 `translateDynamic` / 客户端脚本的问题。
- **加固 2.35.x DOM 防误伤保护**：在 [lib/i18n-client.js](lib/i18n-client.js) 补充悬停卡片标题/描述、权限触发命令（`permission-trigger-command` 内 `.font-mono`）、问答自由回答、插件权限名称、语音听写语言原名与远程克隆项目条目排除；同时收紧 `DYNAMIC_TITLE_CONTAINERS` 判定，避免 `[data-testid="breadcrumb-segment"][role="button"]` 误翻顶部面包屑会话标题。

## [1.3.0] - 2026-11-24

### Changed
- **统一对外展示与内部命名**：应用内展示名调整为 **Antigravity 界面汉化**，插件 ID、安装目录、数据目录、技能名（`/agy-zh`）与环境变量前缀（`AGY_ZH_*`）统一为 **`agy-zh`**，与 GitHub 仓库 `antigravity-zh-plugin` 语义对齐（安装/卸载脚本仍兼容 `AGY_I18N_*` 环境变量）。

### Added
- **检查更新与原地升级体验**：在 [skills/agy-zh/SKILL.md](skills/agy-zh/SKILL.md) 新增对比 GitHub 最新 Release 与本地版本并一键原地升级的工作流，更新 [plugin.json](plugin.json) 推荐提示词实现详情页一键触发检查更新，并在右侧 Aux Pane 顶部版本号旁增加直达 GitHub Releases 的纯点击跳转链接（[lib/web-ui.mjs](lib/web-ui.mjs)）。
- **旧版个人数据无缝迁移**：[scripts/install.mjs](scripts/install.mjs) 安装 `agy-zh` 时自动从旧版 `plugin_data/agy-i18n` 非破坏式复制 `settings.json` 与 `custom-dictionary.json`，并在检测到旧版 `plugins/agy-i18n` 目录时提示用户在 Customizations 页面卸载旧版。

## [1.2.0] - 2026-11-24

### Added
- **远程一行安装与独立卸载**：[install.ps1](install.ps1) / [install.sh](install.sh) 支持 `irm ... | iex` 与 `curl -fsSL ... | bash` 自动拉取仓库压缩包安装（无需 Git 或本地源码目录）；[uninstall.ps1](uninstall.ps1) / [uninstall.sh](uninstall.sh) 支持脱离源码目录独立安全卸载（含 `--purge` / `AGY_I18N_PURGE=1`）。
- **Aux Pane 可视化自定义词典管理**：在 [lib/settings.mjs](lib/settings.mjs)、[sidecars/i18n/main.mjs](sidecars/i18n/main.mjs) 与 [lib/web-ui.mjs](lib/web-ui.mjs) 新增 `POST/DELETE /api/custom-dictionary` 接口与面板内联增删改界面，保存即原子写入并热生效。
- **独立调试快捷方式命令复制**：在 [lib/paths.mjs](lib/paths.mjs) 新增只读 `createDebugShortcutCommand`（并在 Windows Aux Pane 提供复制按钮），不修改用户原快捷方式即可按需创建独立的调试快捷方式。
- **内置助手技能**：新增 [skills/agy-i18n/SKILL.md](skills/agy-i18n/SKILL.md)，配合 [plugin.json](plugin.json) 的 `suggestedPrompts` 支持通过对话检查汉化状态、添加自定义词条或配置调试启动参数。

## [1.1.0] - 2026-11-24

### Added
- 补充 1,480 条精选社区 Antigravity Desktop 中文词条（[lib/community-pairs.json](lib/community-pairs.json)，来源 `zhangsubo/antigravity-chinese-patch`，MIT），连同新增执行步骤树/工具状态词条与 `Background Task Output`，内置词典去重后达 **2,703 条**。
- 在 [lib/dictionary.mjs](lib/dictionary.mjs) 的 `translateDynamic` 中新增欢迎问候语、完整配额刷新/剩余语句、执行步骤树汇总（如 `Explored 2 files, 1 search`）、单节点动作文件名（如 `Analyzed ...`）、`Running for ...`、`... years ago`、Token 用量与 SSH/冲突提示等动态匹配。
- 在 [lib/i18n-client.js](lib/i18n-client.js) 中新增 `translateMultiTextElement`（支持 React 拆散多文本节点合并翻译）、`data-tooltip-content` 悬浮提示属性翻译、`TreeWalker` `FILTER_REJECT` 子树剪枝、更细致的防误伤排除边界（`.monaco-editor`、`.xterm`、会话/分支/项目标题与邮箱账号按钮防护）、非 ASCII O(1) 快路、`$` 字符安全替换回调及 `MutationObserver` 批内去重与节流清理。
- 新增 macOS / Linux 安装卸载脚本 [install.sh](install.sh) / [uninstall.sh](uninstall.sh)，以及 `.gitignore`、`.gitattributes` 和跨平台 GitHub Actions CI 工作流 [.github/workflows/test.yml](.github/workflows/test.yml)。

### Fixed
- 加固 [scripts/install.mjs](scripts/install.mjs)：支持 `ENOTEMPTY` 目录锁码回退、空残留目录安全回收以及非破坏式备份重命名，避免 Sidecar 运行时更新安装被局部锁定中断。

## [1.0.0] - 2026-11-23

### Added
- 初始版本：Antigravity 2.0 极简纯 DOM 汉化 Sidecar 插件，零第三方运行时依赖。
- 提供右侧 Aux Pane **界面汉化**管理面板与可选主窗口右下角可拖动 `中 / EN` 悬浮胶囊，支持简体中文 / English 实时无损切换及 `custom-dictionary.json` 热重载。
- 内置 1,108 条基础界面词典与核心动态句式翻译，配套安装/卸载脚本与单元测试。
