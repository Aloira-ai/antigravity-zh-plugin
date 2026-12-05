/**
 * Built-in Simplified Chinese UI dictionary for Antigravity 2.0.
 *
 * Derived from:
 * - WhiteBr1ck/agy-powertools (lib/native-i18n.js) — Copyright (c) 2026 WhiteBr1ck, MIT
 * - zhangsubo/antigravity-chinese-patch (locales/src/) — Copyright (c) 2026 TeacherXuAI, MIT
 * - guuguo/antigravity-zh-launcher (dynamic greeting/pattern conventions) — Copyright (c) 2026 guuguo, MIT
 */
import { readFileSync } from 'node:fs';

const BASE_PAIRS = [
  ["Conversations", "会话"],
  ["Conversation", "会话"],
  ["New chat", "新建聊天"],
  ["Chats", "聊天"],
  ["Archived conversations", "已归档会话"],
  ["Search projects", "搜索项目"],
  ["All projects", "全部项目"],
  ["Prevent Sleep", "防止休眠"],
  ["Prevent the computer from sleeping while the app is running.", "应用运行时防止电脑休眠。"],
  ["Keep In Menu Bar", "在菜单栏中保留"],
  ["Keep the app accessible from the menu bar and running in the background when all windows are closed.", "关闭所有窗口后仍在后台运行，可从菜单栏打开。"],
  ["Enable Remote Control", "启用远程控制"],
  ["Manage your conversations from the companion website.", "从配套网站管理会话。"],
  ["Remote Control", "远程控制"],
  ["Work with local agents from another device.", "从其他设备使用本机智能体。"],
  ["Device Name", "设备名称"],
  ["A label for this computer when you connect from another device. Changing it reconnects.", "从其他设备连接时显示的电脑名称，修改后会重新连接。"],
  ["Open in Remote Control", "打开远程控制"],
  ["Nickname", "昵称"],
  ["Application", "应用"],
  ["Environments", "环境"],
  ["Subscription", "订阅"],
  ["Pay As You Go", "按量付费"],
  ["Select your license", "选择许可"],
  ["Manage your plan, credentials, and general preferences.", "管理套餐、凭据和通用选项。"],
  ["Marketing Emails", "营销邮件"],
  ["Email", "邮箱"],
  ["Not Signed In", "未登录"],
  ["App version", "应用版本"],
  ["Advanced Settings", "高级设置"],
  ["Execute URLs", "允许操作的网址"],
  ["Download files", "文件下载"],
  ["Organization Allowed Domains (Read-Only)", "组织允许的域名（只读）"],
  ["Browsing History", "浏览历史"],
  ["Volume", "音量"],
  ["Shortcuts", "快捷键"],
  ["Edit Shortcut", "编辑快捷键"],
  ["Add Shortcut", "添加快捷键"],
  ["Remove Shortcut", "移除快捷键"],
  ["Reset to Default", "恢复默认"],
  ["Scheduled Tasks", "计划任务"],
  ["Open File Search", "打开文件搜索"],
  ["Add to Chat/Quote", "添加到聊天或引用"],
  ["Open Conversation in New Tab", "在新标签页中打开会话"],
  ["Keyboard shortcuts for quick navigation and control.", "用于快速导航和操作的键盘快捷键。"],
  ["Allow/deny agent browser actuation access to specific URLs.", "允许或禁止智能体操作指定网址。"],
  ["Allow/deny agent browser file downloads from specific sites.", "允许或禁止智能体从指定网站下载文件。"],
  ["Execution", "执行"],
  ["Accessibility", "无障碍"],
  ["App", "应用"],
  ["Models", "模型"],
  ["Updater", "更新"],
  ["Sound", "声音"],
  ["Data", "数据"],
  ["Send With Enter", "按 Enter 发送"],
  ["Send with Enter", "按 Enter 发送"],
  ["Send messages with the keyboard's Enter key instead of starting a new line.", "按 Enter 发送消息，而不是换行。"],
  ["Enable Terminal Sandbox", "启用终端沙盒"],
  ["Run terminal commands with sandbox restrictions.", "在沙盒限制下运行终端命令。"],
  ["Sandbox Allow Network", "允许沙盒访问网络"],
  ["Allow sandboxed commands to make network requests.", "允许沙盒中的命令发起网络请求。"],
  ["Terminal Command Auto Execution", "终端命令自动执行"],
  ["Review Policy", "审查策略"],
  ["Enable Sounds for Agent", "启用智能体提示音"],
  ["Play a sound when your action is needed or the agent finishes.", "需要你操作或任务完成时播放提示音。"],
  ["Enable Notifications for Agent", "启用智能体通知"],
  ["Show system notifications when your action is needed or the agent finishes.", "需要你操作或任务完成时显示系统通知。"],
  ["Terminal Placement", "终端位置"],
  ["Choose where terminal sessions appear.", "选择终端会话的显示位置。"],
  ["Open Links In", "链接打开方式"],
  ["Enable Browser Tools", "启用浏览器工具"],
  ["Browser Javascript Execution Policy", "浏览器 JavaScript 执行策略"],
  ["Controls whether the agent can run custom JavaScript to automate complex browser actions.", "控制智能体能否运行自定义 JavaScript 来执行浏览器操作。"],
  ["Automatic Check for Updates", "自动检查更新"],
  ["Enable Telemetry", "启用遥测"],
  ["Configure the agent's visual theme and display preferences.", "设置智能体界面的主题和显示选项。"],
  ["Download Location", "下载位置"],
  ["Browser Actuation Rules", "浏览器操作规则"],
  ["Browser Subagent", "浏览器子智能体"],
  ["Configure built-in browser, link opening, and browser subagent preferences.", "设置内置浏览器、链接打开方式和浏览器子智能体。"],
  ["Enable AI Credit Overages", "允许超额使用 AI 积分"],
  ["Set the volume of agent sounds.", "设置智能体提示音的音量。"],
  ["Manage your notification preferences.", "管理通知选项。"],
  ["Always Proceed", "始终继续"],
  ["Always Ask", "始终询问"],
  ["Agent always asks for review.", "智能体每次都会请求审查。"],
  ["Automatically decide if commands run.", "自动判断是否执行命令。"],
  ["Optimize the interface and terminal output for screen readers.", "优化界面和终端输出，以便屏幕阅读器使用。"],
  ["Replace the default browser right-click menu with quick actions.", "用快捷操作替换浏览器默认右键菜单。"],
  ["Open in Side Panel", "在侧栏中打开"],
  ["Open in Built-in Browser", "在内置浏览器中打开"],
  ["Open in External Browser", "在外部浏览器中打开"],
  ["Toggle Model Selector", "打开模型选择器"],
  ["Toggle Terminal", "切换终端"],
  ["Toggle File Viewer", "切换文件查看器"],
  ["Split Terminal", "拆分终端"],
  ["New Terminal Tab", "新建终端标签页"],
  ["Close Terminal Tab", "关闭终端标签页"],
  ["Select All", "全选"],
  ["Display Options", "显示选项"],
  ["Group By", "分组方式"],
  ["Sort By", "排序方式"],
  ["Last Updated", "最近更新"],
  ["Last Prompt", "最近提问"],
  ["Custom Order", "自定义顺序"],
  ["None", "无"],
  ["This Computer", "本机"],
  ["Remote", "远程"],
  ["Environment", "环境"],
  ["Worktree", "工作树"],
  ["Request Review", "请求审查"],
  ["Mark All as Read", "全部标为已读"],
  ["More Actions", "更多操作"],
  ["Keep Computer Awake", "保持电脑唤醒"],
  ["Run in Background", "在后台运行"],
  ["Remote Agents Data", "远程智能体数据"],
  ["Delete All Remote Agents Data", "删除全部远程智能体数据"],
  ["Privacy & Security", "隐私与安全"],
  ["User Data Collection", "用户数据收集"],
  ["Report Issue", "报告问题"],
  ["Sign in again", "重新登录"],
  ["Close sidebar", "关闭侧栏"],
  ["Open sidebar", "打开侧栏"],
  ["Show sidebar", "显示侧栏"],
  ["Hide sidebar", "隐藏侧栏"],
  ["View", "视图"],
  ["Window", "窗口"],
  ["See less", "收起"],
  ["See more", "显示更多"],
  ["Tool calls", "工具调用"],
  ["Unpriced requests", "未定价请求"],
  ["Priced request cost", "已定价请求费用"],
  ["Connection interrupted", "连接中断"],
  ["Sending failed", "消息发送失败"],
  ["Unable to fork", "无法创建分支"],
  ["Context usage", "上下文用量"],
  ["New Conversation", "新建会话"],
  ["Automations", "自动化"],
  ["Customizations", "自定义"],
  ["Projects", "项目"],
  ["Settings", "设置"],
  ["Overview", "概览"],
  ["Review", "审查"],
  ["Files", "文件"],
  ["Terminal", "终端"],
  ["Extensions", "扩展"],
  ["Artifacts", "产物"],
  ["Marketplace", "市场"],
  ["Installed", "已安装"],
  ["Search customizations...", "搜索自定义内容…"],
  ["Search", "搜索"],
  ["Search conversations", "搜索会话"],
  ["Search conversations...", "搜索会话…"],
  ["General", "通用"],
  ["Appearance", "外观"],
  ["Account", "账户"],
  ["Models & Usage", "模型与用量"],
  ["Model Quota", "模型额度"],
  ["Model Credits", "模型积分"],
  ["Plan", "套餐"],
  ["Your Plan:", "当前套餐："],
  ["Manage your model quota and credits.", "管理模型额度与积分。"],
  ["Refresh quota and credits data", "刷新额度与积分"],
  ["No quota information available.", "暂无额度信息"],
  ["Weekly Limit Remaining", "周剩余额度"],
  ["Five Hour Limit Remaining", "5 小时剩余额度"],
  ["Gemini Models", "Gemini 模型"],
  ["Claude and GPT models", "Claude 和 GPT 模型"],
  ["Notifications", "通知"],
  ["Keyboard Shortcuts", "键盘快捷键"],
  ["Keybindings", "快捷键"],
  ["Permissions", "权限"],
  ["Agent", "智能体"],
  ["Agent Settings", "智能体设置"],
  ["Browser", "浏览器"],
  ["MCP Servers", "MCP 服务器"],
  ["Privacy", "隐私"],
  ["Telemetry", "遥测"],
  ["Advanced", "高级"],
  ["About", "关于"],
  ["Theme", "主题"],
  ["Light", "浅色"],
  ["Dark", "深色"],
  ["System", "跟随系统"],
  ["Font Size", "字体大小"],
  ["Font size", "字体大小"],
  ["Language", "语言"],
  ["Default", "默认"],
  ["Enabled", "已启用"],
  ["Disabled", "已禁用"],
  ["Enable", "启用"],
  ["Disable", "禁用"],
  ["Add", "添加"],
  ["Details", "详情"],
  ["Install", "安装"],
  ["Uninstall", "卸载"],
  ["Remove", "移除"],
  ["Update", "更新"],
  ["Refresh", "刷新"],
  ["Open", "打开"],
  ["Close", "关闭"],
  ["Cancel", "取消"],
  ["Save", "保存"],
  ["Delete", "删除"],
  ["Rename", "重命名"],
  ["Archive", "归档"],
  ["Unarchive", "取消归档"],
  ["Duplicate", "创建副本"],
  ["Share", "分享"],
  ["Copy", "复制"],
  ["Copied", "已复制"],
  ["Copy link", "复制链接"],
  ["Copy Link", "复制链接"],
  ["More options", "更多操作"],
  ["More actions", "更多操作"],
  ["Back", "返回"],
  ["Continue", "继续"],
  ["Done", "完成"],
  ["Apply", "应用"],
  ["Reset", "重置"],
  ["Retry", "重试"],
  ["View all", "查看全部"],
  ["View All", "查看全部"],
  ["Learn more", "了解更多"],
  ["Sign out", "退出登录"],
  ["Sign in", "登录"],
  ["Upgrade", "升级"],
  ["Connected", "已连接"],
  ["Disconnected", "未连接"],
  ["Connect", "连接"],
  ["Disconnect", "断开连接"],
  ["Good response", "有帮助"],
  ["Bad response", "无帮助"],
  ["Undo to this point", "撤回到此处"],
  ["Fork Conversation", "分支到新聊天"],
  ["Fork in Current Workspace", "在当前工作区创建分支"],
  ["Fork in New Workspace", "在新工作区创建分支"],
  ["Fork in Shared Workspace", "在共享工作区创建分支"],
  ["Conversation Forked", "会话已分支"],
  ["Agent said", "助手回复"],
  ["You said", "用户消息"],
  ["Message input", "消息输入"],
  ["Ask anything, @ to mention, / for actions", "输入消息，@ 引用，/ 选择操作"],
  ["Send message", "发送消息"],
  ["Stop", "停止"],
  ["Stop generating", "停止生成"],
  ["Agent working", "正在执行"],
  ["Thinking", "正在思考"],
  ["Thinking...", "正在思考…"],
  ["Explored", "探索记录"],
  ["Read", "读取"],
  ["Edited", "已编辑"],
  ["Searched", "已搜索"],
  ["Ran", "已运行"],
  ["Waiting", "等待中"],
  ["Running", "执行中"],
  ["Completed", "已完成"],
  ["Failed", "失败"],
  ["Not started", "未开始"],
  ["Pending", "待处理"],
  ["Accept", "接受"],
  ["Reject", "拒绝"],
  ["Accept all", "全部接受"],
  ["Reject all", "全部拒绝"],
  ["View diff", "查看差异"],
  ["Show more", "显示更多"],
  ["Show less", "收起"],
  ["Expand", "展开"],
  ["Collapse", "收起"],
  ["Run", "运行"],
  ["Allow", "允许"],
  ["Deny", "拒绝"],
  ["Always allow", "始终允许"],
  ["Allow once", "允许一次"],
  ["Name", "名称"],
  ["Description", "描述"],
  ["Status", "状态"],
  ["Created", "创建时间"],
  ["Updated", "更新时间"],
  ["Schedule", "计划"],
  ["New automation", "新建自动化"],
  ["New Automation", "新建自动化"],
  ["Edit automation", "编辑自动化"],
  ["Every day", "每天"],
  ["Every week", "每周"],
  ["Every hour", "每小时"],
  ["Every weekday", "工作日"],
  ["Custom", "自定义"],
  ["Paused", "已暂停"],
  ["Resume", "继续"],
  ["Pause", "暂停"],
  ["History", "历史记录"],
  ["No results", "无结果"],
  ["No results found", "未找到结果"],
  ["Loading...", "正在加载…"],
  ["Loading", "正在加载"],
  ["Clear", "清除"],
  ["Clear filters", "清除筛选"],
  ["Filter", "筛选"],
  ["Sort", "排序"],
  ["Workspace", "工作区"],
  ["New project", "新建项目"],
  ["New Project", "新建项目"],
  ["Add folder", "添加文件夹"],
  ["Open folder", "打开文件夹"],
  ["Open Folder", "打开文件夹"],
  ["Open in editor", "在编辑器中打开"],
  ["Open in browser", "在浏览器中打开"],
  ["Open in tab", "在标签页中打开"],
  ["Open in new tab", "在新标签页中打开"],
  ["Move to project", "移动到项目"],
  ["Move to group", "移动到分组"],
  ["New group", "新建分组"],
  ["Pin", "置顶"],
  ["Unpin", "取消置顶"],
  ["Show archived", "显示归档"],
  ["Hide archived", "隐藏归档"],
  ["Archived", "已归档"],
  ["Recent", "最近"],
  ["Today", "今天"],
  ["Yesterday", "昨天"],
  ["Skills", "技能"],
  ["Rules", "规则"],
  ["Agents", "智能体"],
  ["Plugins", "插件"],
  ["Workflows", "工作流"],
  ["Manage", "管理"],
  ["Configure", "配置"],
  ["Authentication", "身份验证"],
  ["Sandbox", "沙盒"],
  ["Security", "安全"],
  ["Network", "网络"],
  ["Developer", "开发者"],
  ["Feedback", "反馈"],
  ["Give Feedback", "提供反馈"],
  ["Help", "帮助"],
  ["Check for Updates", "检查更新"],
  ["Restart", "重新启动"],
  ["Quit", "退出"],
  ["Auto", "自动"],
  ["Manual", "手动"],
  ["On", "开启"],
  ["Off", "关闭"],
  ["Always", "始终"],
  ["Never", "从不"],
  ["Ask", "询问"],
  ["Ask every time", "每次询问"],
  ["Context window", "上下文窗口"],
  ["Messages", "消息"],
  ["System tools", "系统工具"],
  ["System prompt", "系统提示"],
  ["Free space", "剩余空间"],
  ["Input context", "输入上下文"],
  ["Display", "显示"],
  ["Actions", "操作"],
  ["Sending", "正在发送"],
  ["Not recorded", "未记录"],
  ["Unknown model", "未知模型"],
  ["Usage", "用量"],
  ["Quota", "额度"],
  ["Pricing", "价格"],
  ["Input", "输入"],
  ["Output", "输出"],
  ["Cache read", "缓存读取"],
  ["Thinking tokens", "思考 Token"],
  ["Total tokens", "累计 Token"],
  ["Time", "时间"],
  ["Model", "模型"],
  ["Result", "结果"],
  ["Success", "成功"],
  ["Error", "错误"],
  ["Recorded", "已记录"],
  ["Tokens", "Token"],
  ["Cost", "费用"],
  ["Less", "少"],
  ["More", "多"],
  ["Remaining", "剩余"],
  ["Resets at", "重置时间"],
  ["In progress", "进行中"],
  ["Complete", "已完成"],
  ["Idle", "空闲"],
  ["Not available", "不可用"],
  ["All conversations", "全部会话"],
  ["Current conversation", "当前会话"],
  ["Context", "上下文"],
  ["Quote", "引用"],
  ["Ask /btw", "顺便问 /btw"],
  ["Local Permissions", "本地权限"],
  ["Remote Permissions", "远程权限"],
  ["Global Permissions", "全局权限"],
  ["This Conversation", "本会话"],
  ["Every command requires approval.", "每条命令均需批准。"],
  ["Ask before sensitive operations.", "执行敏感操作前询问。"],
  ["Run all commands without restrictions.", "无限制运行所有命令。"],
  ["Only this conversation uses this preset.", "仅当前会话使用此预设。"],
  ["Your This Computer setting", "来自“本机”默认设置"],
  ["Your Remote setting", "来自“远程”默认设置"],
  ["Use Global Settings", "使用全局设置"],
  ["Inherit Global", "继承全局设置"],
  ["Permission Preset", "权限预设"],
  ["Security Preset", "安全预设"],
  ["Permission Settings", "权限设置"],
  ["Permission Details", "权限详情"],
  ["Network Permissions", "网络权限"],
  ["Terminal & Tooling Permissions", "终端与工具权限"],
  ["Require Review", "需要审查"],
  ["Proceed in Sandbox", "在沙盒中继续"],
  ["Enable Sandbox Mode", "启用沙盒模式"],
  ["Restricts agent tools to a secure, isolated local sandbox.", "将智能体工具限制在安全隔离的本地沙盒中。"],
  ["Controls whether terminal commands require your approval before running.", "控制终端命令在运行前是否需要你批准。"],
  ["Outside of folders file access policy", "工作目录外文件访问策略"],
  ["Configures how the agent tries to access files outside of its working folders.", "设置智能体访问工作目录以外文件时的策略。"],
  ["Commands Outside Sandbox", "沙盒外命令"],
  ["MCP Tools", "MCP 工具"],
  ["Terminal sandbox is not supported in this environment", "当前环境不支持终端沙盒"],
  ["Disabled by organization policy", "已被组织策略禁用"],
  ["managed by your organization", "由你所在的组织管理"],
  ["Configure global allowed and denied resource permissions.", "设置全局允许和拒绝的资源权限。"],
  ["Manually customize individual settings.", "手动自定义各项详细设置。"],
  ["Background Tasks", "后台任务"],
  ["Subagents", "子智能体"],
  ["Side Questions", "支线提问"],
  ["Goals", "目标"],
  ["Documents", "文档"],
  ["Links", "链接"],
  ["Modified Files", "已修改文件"],
  ["Uploads", "上传文件"],
  ["Customize Sections", "自定义显示项"],
  ["Edit Conversation Title", "编辑会话标题"],
  ["Rename Conversation", "重命名会话"],
  ["Conversation name", "会话名称"],
  ["New Conversation Button", "新建会话按钮"],
  ["Which workspace the New Conversation button and keyboard shortcut start you in.", "设置点击“新建会话”按钮或使用快捷键时默认进入的工作区。"],
  ["New Workspace", "新建工作区"],
  ["No Project", "不关联项目"],
  ["Last Workspace", "上次使用的工作区"],
  ["Create a new workspace from your first message.", "根据你的第一条消息自动创建新工作区。"],
  ["Start without a workspace, for general questions.", "不关联工作区，适用于日常提问。"],
  ["Reuse your last workspace.", "继续使用上一次的工作区。"],
  ["Workspaces", "工作区列表"],
  ["Labs", "实验室"],
  ["Try out early-stage features before they ship. These may be changed or removed at any time. These features are experimental, and we make no guarantees about performance or functionality.", "抢先体验尚在早期阶段的功能。这些实验性功能可能随时调整或移除，不保证性能或稳定性。"],
  ["Mark Unread", "标为未读"],
  ["Mark Read", "标为已读"],
  ["5h limit", "5 小时限额"],
  ["Split", "拆分视图"],
  ["Split Right", "向右拆分"],
  ["Split Down", "向下拆分"],
  ["Replace with New", "替换为新会话"],
  ["Conversation Name", "会话名称"],
  ["Conversation ID", "会话 ID"],
  ["Project Name", "项目名称"],
  ["Search or enter a URL", "搜索或输入网址"],
  ["Open File", "打开文件"],
  ["Side Question", "支线提问"],
  ["New Side Question", "新建支线提问"],
  ["Ask a side question without interrupting the main conversation", "发起支线提问，不打断主对话"],
  ["See all", "查看全部"],
  ["Restart to Update", "重启以更新"],
  ["Waiting for a task", "等待任务"],
  ["Failed to fork conversation", "无法创建会话分支"],
  ["Creating the forked conversation...", "正在创建分支会话…"],
  ["Creating worktree for the forked conversation...", "正在为分支会话创建工作树…"],
  ["Creating workspace for the forked conversation...", "正在为分支会话创建工作区…"],
  ["Fork warning", "分支提示"],
  ["Failed to create forked conversation: forking is not supported for conversations that have invoked subagents", "官方底层暂不支持对调用过子智能体（如浏览器子智能体）的会话创建分支"],
  ["forking is not supported for conversations that have invoked subagents", "官方底层暂不支持对调用过子智能体（如浏览器子智能体）的会话创建分支"],
  ["Failed to create forked conversation: forking is not supported for battle mode conversations: end the battle, then fork the source conversation", "对战模式进行中暂不支持创建分支，请先结束对战后再试"],
  ["File context menu", "文件右键菜单"],
  ["Open with default app", "用默认应用打开"],
  ["Show in folder", "打开所在文件夹"],
  ["Copy file", "复制文件"],
  ["Copy path", "复制路径"],
  ["File copied", "已复制文件"],
  ["File path copied", "已复制路径"],
  ["Failed to open file", "打开文件失败"],
  ["Failed to open folder", "打开文件夹失败"],
  ["Failed to copy file", "复制文件失败"],
  ["Failed to copy path", "复制路径失败"],
  ["Show All", "显示全部"],
  ["Not in Project", "未关联项目"],
  ["Sign Out", "退出登录"],
  ["Version", "版本"],
  ["Delete All Data", "删除全部数据"],
  ["Terms of Service", "服务条款"],
  ["By using this app, you agree to its", "使用此应用即表示你同意其"],
  ["When toggled on, Antigravity collects usage data to help Google enhance performance and features.", "启用后，Antigravity 会收集使用数据，以改进性能和功能。"],
  ["Receive product updates, tips, and promotions from Google Antigravity via email.", "通过电子邮件接收 Antigravity 的产品更新、使用提示和推广信息。"],
  ["You are subscribed to the best Google AI plan.", "你已订阅 Google AI 的最高级套餐。"],
  ["Permanently delete your remote conversations, projects, scheduled tasks, connected plugins and settings. Data in the desktop app and your Google account are not affected.", "永久删除远程会话、项目、计划任务、已连接插件和设置。桌面应用及 Google 账户中的数据不受影响。"],
  ["Configure agent execution, queued message delivery, and permissions.", "设置智能体执行方式、后续消息发送时机和权限。"],
  ["Interface Layout", "界面布局"],
  ["Knowledge Work", "日常工作"],
  ["Simplified interface for research, writing, and everyday tasks.", "适用于研究、写作和日常任务的简洁界面。"],
  ["Software Engineering", "软件开发"],
  ["Full interface for coding, developer tools, and managing agents.", "提供编程、开发工具和智能体管理功能的完整界面。"],
  ["Configure what the agent can do in local and remote conversations.", "设置智能体在本地与远程会话中的操作权限。"],
  ["Controls the actions the agent can take.", "控制智能体可以执行的操作。"],
  ["Controls permissions for remote conversations.", "控制远程会话的操作权限。"],
  ["Agent Behavior", "智能体行为"],
  ["Plan Review Policy", "计划审查策略"],
  ["Whether the agent asks you to review its documents.", "是否要求你审查生成的文档。"],
  ["Modified in", "已修改"],
  ["projects", "个项目"],
  ["Type", "键入"],
  ["and select", "并选择"],
  ["to have the agent generate a plan.", "即可让智能体生成计划。"],
  ["Queued Messages", "后续消息"],
  ["Configure when follow-up messages are sent.", "选择后续消息的发送时机。"],
  ["Queue", "排队发送"],
  ["Send Immediately", "立即发送"],
  ["Queue until after the current turn.", "等待当前轮次结束后发送。"],
  ["Interrupt the agent and send immediately.", "中断当前执行并立即发送。"],
  ["Keyboard shortcuts", "键盘快捷键"],
  ["Voice mode", "语音模式"],
  ["Voice Mode", "语音模式"],
  ["Voice", "音色"],
  ["The voice used in Voice mode. Powered by Gemini Live.", "语音模式使用的音色，由 Gemini Live 提供。"],
  ["Not set", "未设置"],
  ["Change", "更改"],
  ["Change…", "更改…"],
  ["Microphone", "麦克风"],
  ["Input device for voice mode and dictation.", "语音模式和语音输入使用的设备。"],
  ["System default", "系统默认"],
  ["How loud Antigravity's voice is.", "设置 Antigravity 的语音音量。"],
  ["Manage Antigravity app settings.", "管理 Antigravity 应用设置。"],
  ["Notification Settings", "通知设置"],
  ["To modify notification settings, open your operating system's system preferences.", "在操作系统设置中修改通知选项。"],
  ["Open System Preferences", "打开系统设置"],
  ["Chat", "聊天"],
  ["Conversation Steps", "会话详情"],
  ["Choose how much detail is shown during a conversation.", "选择会话中显示的执行详情。"],
  ["Verbose", "详细"],
  ["Concise", "简洁"],
  ["Contrast", "对比度"],
  ["Strong", "高"],
  ["Font", "字体"],
  ["Light Theme", "浅色主题"],
  ["Dark Theme", "深色主题"],
  ["Preset", "预设"],
  ["Default Light", "默认浅色"],
  ["Default Dark", "默认深色"],
  ["Background", "背景"],
  ["Foreground", "前景"],
  ["Accent", "强调色"],
  ["Code Preview", "代码预览"],
  ["Configure default behaviors, skills, and MCP servers.", "设置默认行为、技能和 MCP 服务器。"],
  ["Token Usage", "Token 用量"],
  ["The breakdown below shows token usage from customizations like rules, skills, and MCP. If a budget is exceeded, large rules are demoted to path pointers and large customizations are excluded automatically.", "以下显示规则、技能和 MCP 等自定义内容的 Token 用量。超出预算时，较大的规则会改为路径引用，较大的自定义内容会自动排除。"],
  ["Other Customizations", "其他自定义内容"],
  ["Global", "全局"],
  ["Plugin:", "插件："],
  ["Build With Google Plugins", "Build With Google 插件"],
  ["Browse and enable plugins from the Build With Google catalog.", "浏览并启用 Build With Google 目录中的插件。"],
  ["Customize", "自定义"],
  ["Built-in Browser", "内置浏览器"],
  ["External Browser", "外部浏览器"],
  ["Choose where links open by default when clicked.", "选择链接的默认打开方式。"],
  ["Folder where files downloaded in the built-in browser are saved.", "内置浏览器下载文件的保存位置。"],
  ["Clear visited URLs and autocomplete suggestions from the built-in browser.", "清除内置浏览器的浏览记录和自动补全建议。"],
  ["Configure allowed and denied URLs for the browser subagent. It runs in the built-in browser, so no separate browser install is needed.", "设置浏览器子智能体允许或禁止访问的网址。它使用内置浏览器，无需另行安装。"],
  ["Edit", "编辑"],
  ["Navigation", "导航"],
  ["Open Conversation Picker", "打开会话选择器"],
  ["Go Back", "后退"],
  ["Go Forward", "前进"],
  ["New Tab", "新建标签页"],
  ["Reopen Closed Tab", "重新打开已关闭的标签页"],
  ["Select Previous Conversation", "切换到上一个会话"],
  ["Select Next Conversation", "切换到下一个会话"],
  ["Move Conversation Up", "上移会话"],
  ["Move Conversation Down", "下移会话"],
  ["Previous Side Panel Tab", "上一个侧栏标签页"],
  ["Next Side Panel Tab", "下一个侧栏标签页"],
  ["Open Settings", "打开设置"],
  ["Focus Input", "聚焦输入框"],
  ["Toggle Voice Recording", "切换语音录制"],
  ["Mute Voice Mic", "麦克风静音"],
  ["Mute Voice Speaker", "扬声器静音"],
  ["Find in Pane", "在面板中查找"],
  ["Archive This Conversation", "归档当前会话"],
  ["Layout Controls", "布局控制"],
  ["Toggle Sidebar", "切换侧栏"],
  ["Toggle Side Panel", "切换辅助侧栏"],
  ["Toggle Maximize Side Panel", "切换侧栏最大化"],
  ["Toggle Overview Panel", "切换概览面板"],
  ["Zoom In", "放大"],
  ["Zoom Out", "缩小"],
  ["Reset Zoom", "重置缩放"],
  ["When toggled on, Antigravity will use your AI credits to fulfill model requests once you're out of model quota. Antigravity will always use your model quota first before using AI credits.", "启用后，模型额度用尽时会使用 AI 积分继续请求。Antigravity 始终优先使用模型额度。"],
  ["Feedback Type", "反馈类型"],
  ["Bug Report", "错误报告"],
  ["Feature Request", "功能建议"],
  ["Auth and Billing", "登录与账单"],
  ["Remote Control Issue", "远程控制问题"],
  ["General Feedback", "其他反馈"],
  ["Please describe the issue in detail. The more actionable your feedback, the quicker our team can address your request. Some helpful information includes:", "请详细描述问题，并提供以下信息，以便我们处理："],
  ["Steps to reproduce the issue", "复现步骤"],
  ["Expected behavior", "预期表现"],
  ["Actual behavior", "实际表现"],
  ["Any error messages", "错误信息"],
  ["Any relevant information", "其他相关信息"],
  ["Steps to Reproduce", "复现步骤"],
  ["Attach a screenshot (optional)", "附加截图（可选）"],
  ["Attach Antigravity server logs", "附加 Antigravity 服务日志"],
  ["Submit", "提交"],
  ["Visit", "访问"],
  ["Legal Help", "法律帮助"],
  ["to ask for content changes for legal reasons.", "，申请因法律原因修改内容。"],
  ["Developer-only tools. These settings do not affect other users.", "开发者工具，这些设置不影响其他用户。"],
  ["Voice engine", "语音引擎"],
  ["Whatever the voice-engine-addr flag serves you.", "使用 voice-engine-addr 参数指定的服务。"],
  ["Default (Mendel)", "默认（Mendel）"],
  ["Accounts & Quota", "账号与额度"],
  ["Switch account", "切换账号"],
  ["Sidebar account switcher", "侧栏账号切换器"],
  ["Add account", "添加账号"],
  ["Manage all accounts & quota", "管理全部账号与额度"],
  ["Current account", "当前账号"],
  ["Switch", "切换"],
  ["Alias", "备注"],
  ["Accounts", "账号管理"],
  ["Auto switch on quota limit", "耗尽自动切号"],
  ["List view", "列表视图"],
  ["Card view", "卡片视图"],
  ["Weekly", "周配额"],
  ["Last used", "最后使用"],
  ["Search accounts...", "搜索账号、邮箱或备注…"],
  ["Accounts & switching", "账号与切换"],
  ["Default account view", "账号管理默认视图"],
  ["Re-login required", "需重新登录"],
  ["5H limit", "5H 限额"],
  ["Drag to reorder", "拖动排序"],
  ["Enable multi-account switching", "启用多账号切换"],
  ["Refresh quota", "刷新额度"],
  ["Refresh credentials", "刷新凭证"],
  ["Thinking effort", "思考深度"],
  ["Controls how much time and quota the model spends reasoning before responding. Higher effort improves accuracy on hard problems, at the cost of slower responses and higher quota use.", "控制模型在回复前投入多少时间与额度进行推理。更高的思考深度可提升复杂问题的准确度，但会增加响应耗时与额度消耗。"],
  ["View Usage", "查看用量"],
  ["Promote to Conversation", "提升为正式会话"],
  ["Promote to conversation", "提升为正式会话"],
  ["Stop Side Question", "停止支线提问"],
  ["Stop side question", "停止支线提问"],
  ["Cannot promote while side question is running", "支线提问运行中，暂无法提升为正式会话"],
  ["Cannot promote a subagent's side question", "无法提升子智能体的支线提问"],
  ["Cannot promote during Battle Mode — end the battle first", "对战模式进行中无法提升，请先结束对战"],
  ["Orchestrator Settings", "Orchestrator 设置"],
  ["Orchestrator Model", "规划模型"],
  ["Executor Model", "执行模型"],
  ["Choose the models Orchestrator uses. A larger, smarter orchestrator model with a faster, cheaper executor gives high quality for fewer tokens.", "选择 Orchestrator 使用的模型。较强的规划模型搭配更快、更省的执行模型，可在更低 Token 消耗下保持高质量。"],
  ["Plans the work, makes design decisions, and reviews the result. Pick a top-tier model. You can also pick one per conversation from the Orchestrator row in the model menu.", "负责拆解任务、做设计决策与审查结果，建议选择旗舰模型。也可以在模型菜单的 Orchestrator 行内为单个会话单独选择。"],
  ["Carries out the plan: searches, edits, builds, and tests. Pick a faster, cheaper model.", "负责执行计划，包括检索、编辑、构建与测试，建议选择更快、更省的模型。"],
  ["The source conversation's subagents were not branched with it; they remain there.", "原会话的子智能体未随分支带入，仍保留在原会话中。"],
  ["The source conversation's background tasks were not branched with it; they keep running there.", "原会话的后台任务未随分支带入，仍保留在原会话中运行。"],
  ["Delete Conversation", "删除会话"],
  ["Are you sure you want to delete this conversation? This action cannot be undone.", "确定要删除此会话吗？此操作无法撤销。"],
  ["Minimize", "最小化"],
  ["Maximize", "最大化"],
  ["Unmaximize", "还原窗口"],
  ["Restore", "还原"],
  ["Toggle Full Screen", "切换全屏"],
  ["Reload", "重新加载"],
  ["Force Reload", "强制重新加载"],
  ["Actual Size", "实际大小"],
  ["Toggle Developer Tools", "切换开发者工具"],
  ["Create Project", "创建项目"],
  ["Command Palette", "命令面板"],
  ["Open Command Palette", "打开命令面板"],
  ["Quit Antigravity", "退出 Antigravity"],
  ["About Antigravity", "关于 Antigravity"],
  ["This computer", "本机"],
  ["Input Box", "输入框"],
  ["Queued messages", "后续消息"],
  ["Choose which key sends a message in the chat composer.", "选择在聊天输入框中发送消息的按键。"],
  ["Enter to send", "按 Enter 发送"],
  ["Attach to chat", "引用到输入框"],
  ["Failed to attach file", "引用到输入框失败"],
  ["Looking for this conversation's swarm…", "正在查找当前会话的蜂群…"],
  ["No swarm in this conversation", "当前会话暂无蜂群"],
  ["Swarms started in this conversation appear here automatically, with their board, members and @mention graph. Start one with", "当前会话中启动的蜂群会自动显示在这里，包含讨论板、成员列表和 @ 提及关系图。输入"],
  ["Watching for a swarm", "正在监听蜂群启动"],
  ["Live", "实时"],
  ["Reconnecting", "重新连接中"],
  ["Updates automatically", "自动更新"],
  ["Lost contact with the swarm sidecar; retrying", "与蜂群服务断开连接，正在重试"],
  ["Board", "讨论板"],
  ["Members", "成员"],
  ["Graph", "关系图"],
  ["Raw", "原始数据"],
  ["Untitled swarm", "未命名蜂群"],
  ["Narrator’s page", "旁白页面"],
  ["Narrator's page", "旁白页面"],
  ["Plain view", "精简视图"],
  ["Narrator view (AI-generated)", "旁白视图（AI 生成）"],
  ["Want this view different? Tell the coordinator.", "想调整此视图？直接告诉协调者。"],
  ["Open coordinator chat", "打开协调者会话"],
  ["No narrator in this swarm. Ask the coordinator to add one.", "此蜂群暂无旁白员，可让协调者添加一个。"],
  ["The narrator is updating the overview", "旁白员正在更新概览"],
  ["The narrator is waiting for new board posts", "旁白员正在等待新动态"],
  ["The narrator was killed; the overview no longer updates", "旁白员已终止，概览不再更新"],
  ["Click a link in the view to open it.", "点击视图中的链接即可打开。"],
  ["Opening files needs the app.", "打开文件需要在客户端中操作。"],
  ["The coordinator asked. Answer it in its chat.", "协调者发起了询问，请在其会话中回复。"],
  ["The team", "团队"],
  ["Team", "团队"],
  ["Coordinator", "协调者"],
  ["Blocked", "已阻塞"],
  ["Planned next", "下一步计划"],
  ["Goal", "目标"],
  ["Threads", "工作线"],
  ["Now", "当前"],
  ["Progress", "进度"],
  ["Compare with now", "与当前对比"],
  ["Hide compare", "隐藏对比"],
  ["Compare then and now", "对比前后状态"],
  ["Open full timeline", "打开完整时间线"],
  ["Nothing blocked", "无阻塞项"],
  ["Needs you", "需要你处理"],
  ["Stuck", "已卡住"],
  ["Nothing waiting", "无等待项"],
  ["Nothing stuck", "无卡住项"],
  ["Nothing needs you", "暂无需要你处理的事项"],
  ["Nothing running", "暂无运行中任务"],
  ["Nothing planned", "暂无后续计划"],
  ["Latest action", "最新动作"],
  ["Scrub through progress", "拖动查看进度"],
  ["Other", "其他"],
  ["Tasks", "任务"],
  ["Task", "任务"],
  ["Moving", "推进中"],
  ["Frames", "帧"],
  ["All workers", "全部成员"],
  ["Filter by worker", "按成员筛选"],
  ["Search members", "搜索成员"],
  ["Search posts", "搜索动态"],
  ["Filters", "筛选"],
  ["Filters (active)", "筛选（已启用）"],
  ["From anyone", "来自任意成员"],
  ["To anyone", "提及任意成员"],
  ["To no one", "未提及成员"],
  ["All channels", "全部频道"],
  ["All", "全部"],
  ["Posts in every channel", "所有频道的动态"],
  ["Show posts by one member", "仅显示指定成员的动态"],
  ["Show posts that call on one member", "仅显示提及指定成员的动态"],
  ["Show posts in one channel", "仅显示指定频道的动态"],
  ["Follow", "自动跟随"],
  ["Keep the newest post in view", "始终滚动到最新动态"],
  ["Latest", "跳到最新"],
  ["No posts yet", "暂无动态"],
  ["New", "新"],
  ["Not on the roster", "不在成员名单中"],
  ["Hidden from the board; click to show", "已在讨论板隐藏，点击显示"],
  ["Click to hide from the board", "点击在讨论板隐藏"],
  ["Active", "活跃"],
  ["Working", "工作中"],
  ["Standing by", "待命中"],
  ["Resting", "休眠中"],
  ["Retired", "已退出"],
  ["Killed", "已终止"],
  ["Active: mid-turn (thinking, running a tool, or waiting on the model)", "活跃：正在执行轮次（思考、运行工具或等待模型响应）"],
  ["Waiting: turn ended, asleep on the board until a post wakes it", "等待中：当前轮次已结束，休眠直至新动态唤醒"],
  ["Killed: removed from the swarm", "已终止：已从蜂群移除"],
  ["Jump to start", "跳到开头"],
  ["Previous post (←)", "上一条动态 (←)"],
  ["Next post (→)", "下一条动态 (→)"],
  ["Play / pause replay (space)", "播放 / 暂停回放（空格）"],
  ["Play replay", "播放回放"],
  ["Pause replay", "暂停回放"],
  ["Scrub through board posts", "拖动浏览讨论板动态"],
  ["Show everything and follow live", "显示全部并实时跟随"],
  ["Hive", "蜂巢图"],
  ["Mentions", "提及图"],
  ["Threads as cells, with each worker where it works", "以单元格展示各工作线及成员位置"],
  ["Who @mentions whom", "成员间 @ 提及关系"],
  ["Hide inactive", "隐藏非活跃"],
  ["Hide killed and inactive members from the graph", "在关系图中隐藏已终止和非活跃成员"],
  ["Expand @all", "展开 @all"],
  ["Draw @all as an edge to every member", "将 @all 展开为指向所有成员的连线"],
  ["Replay pacing", "回放节奏"],
  ["Even pacing", "匀速回放"],
  ["Real-time gaps", "按实际间隔"],
  ["Replay speed", "回放速度"],
  ["Export GIF", "导出 GIF"],
  ["Export graph replay as an animated GIF", "将关系图回放导出为 GIF 动图"],
  ["Nothing to export yet.", "暂无可导出的内容。"],
  ["Could not export GIF.", "导出 GIF 失败。"],
  ["Could not download GIF from embedded pane.", "无法在嵌入面板中下载 GIF。"],
  ["@mention, width = count", "@提及，线条粗细表示次数"],
  ["via @all", "通过 @all"],
  ["posted with no mention", "未提及任何人的动态"],
  ["@all posts, drawn by Expand @all", "@all 动态（勾选“展开 @all”时绘制）"],
  ["Right-click image to save, or open in a new tab.", "右键图片保存，或在新标签页中打开。"],
  ["Fit the whole swarm", "适配整个蜂巢"],
  ["Where each worker is, by thread", "按工作线查看各成员位置"],
  ["Zoom", "缩放"],
  ["Zoom in", "放大"],
  ["Zoom out", "缩小"],
  ["Previous", "上一个"],
  ["Next", "下一个"],
  ["Copy to clipboard", "复制到剪贴板"],
  ["Copy failed", "复制失败"],
  ["For most deep reasoning and complex problems", "适用于深度推理与复杂问题"],
  ["For your hardest, long-horizon tasks", "适用于高难度、长周期任务"],
  ["The original Gemini 4 model for advanced workflows", "适用于高阶工作流的经典 Gemini 4 模型"],
  ["For speed and efficiency in execution tasks", "适用于追求速度与效率的执行任务"],
  ["Neon that may offload routine steps to Hydrogen. Same Neon-level quality, fewer tokens used.", "由 Neon 规划并将常规步骤分流给 Hydrogen 执行，保持同等质量同时减少 Token 消耗。"],
  ["Carbon that may offload routine steps to Hydrogen. Same Carbon-level quality, fewer tokens used.", "由 Carbon 规划并将常规步骤分流给 Hydrogen 执行，保持同等质量同时减少 Token 消耗。"],
  ["Argon that may offload routine steps to Hydrogen. Same Argon-level quality, fewer tokens used.", "由 Argon 规划并将常规步骤分流给 Hydrogen 执行，保持同等质量同时减少 Token 消耗。"],
  ["Offloads routine steps to a faster executor. Same quality, fewer tokens used.", "将常规步骤分流给更快的执行模型，保持同等质量同时减少 Token 消耗。"],
  ["Notice", "提示"],
  ["GPT-OSS will be removed from Antigravity on November 30, 2026.", "GPT-OSS 将于 2026 年 11 月 30 日从 Antigravity 中移除。"],
  ["Chat Layout", "聊天布局"],
  ["Conversation Width", "会话宽度"],
  ["Configure the maximum width of the conversation panel.", "设置会话面板的最大宽度。"],
  ["Configure the default width of markdown artifacts.", "设置 Markdown 产物的默认宽度。"],
  ["Default Customizations", "默认自定义项"],
  ["Include default customizations, such as default skills.", "包含默认自定义内容（如内置技能）。"],
  ["When enabled, the agent will include default customizations, including default skills.", "启用后，智能体将包含默认自定义内容（包括内置技能）。"],
  ["Customize Global Skills", "管理全局技能"],
  ["Custom Agents", "自定义智能体"],
  ["Manage Hooks", "管理钩子"],
  ["Hooks", "钩子"],
  ["Configure hooks that run on agent lifecycle events.", "配置在智能体生命周期事件触发的钩子。"],
  ["Installed MCP Servers", "已安装的 MCP 服务器"],
  ["Add MCP Servers", "添加 MCP 服务器"],
  ["Refresh MCP servers", "刷新 MCP 服务器"],
  ["External tools the agent can call via Model Context Protocol.", "智能体可通过模型上下文协议（MCP）调用的外部工具。"],
  ["Configure external tools via Model Context Protocol.", "通过模型上下文协议（MCP）配置外部工具。"],
  ["Tool Permissions", "工具权限"],
  ["File Permissions", "文件权限"],
  ["Terminal Commands", "终端命令"],
  ["Browser Actuation Permissions", "浏览器操作权限"],
  ["Allow/deny agent read access to specific files or directories.", "允许或禁止智能体读取指定文件或目录。"],
  ["Allow/deny agent write access to specific files or directories.", "允许或禁止智能体写入指定文件或目录。"],
  ["Allow/deny agent read access to specific URLs or domains.", "允许或禁止智能体读取指定网址或域名。"],
  ["Allow/deny specific terminal commands.", "允许或禁止指定的终端命令。"],
  ["Allow/deny agent command execution outside the sandbox.", "允许或禁止智能体在沙盒外执行命令。"],
  ["Configure allowed and denied paths for file reads and writes.", "配置文件读写的允许与拒绝路径。"],
  ["Configure allowed and denied URLs for reading.", "配置允许和禁止读取的网址。"],
  ["Configure allowed terminal commands.", "配置允许执行的终端命令。"],
  ["Configure allowed commands outside the sandbox.", "配置允许在沙盒外执行的命令。"],
  ["Configure GitHub access policies.", "配置 GitHub 访问策略。"],
  ["Configure workspace-specific permissions, resources, and customizations.", "配置当前工作区专属的权限、资源和自定义项。"],
  ["Command setup script", "命令前置脚本"],
  ["A shell setup script run before every command the agent executes.", "智能体每次执行命令前运行的 Shell 初始化脚本。"],
  ["Enable terminal sandbox", "启用终端沙盒"],
  ["Terminal command auto execution", "终端命令自动执行"],
  ["Custom Context Menus", "自定义右键菜单"],
  ["Screen Reader Mode", "屏幕阅读器模式"],
  ["Automatically prompt you to restart the app when a new update is available. When disabled, you can check for updates manually from the app menu.", "有新版本可用时自动提示重启应用；关闭后可在应用菜单中手动检查更新。"],
  ["Show how full the context window is next to the send button. Click it for a breakdown and to see your model quota.", "在发送按钮旁显示上下文窗口占用情况，点击可查看明细与模型额度。"],
  ["Clear history, cookies and site data from the built-in browser, or manage cookies for each site.", "清除内置浏览器的历史记录、Cookie 与站点数据，或按站点管理 Cookie。"],
  ["Cookies and site data", "Cookie 与站点数据"],
  ["Cookies by Site", "按站点查看 Cookie"],
  ["Clear Browsing Data?", "清除浏览数据？"],
  ["Danger Zone", "危险操作区"],
  ["Delete All Remote Agents Data?", "删除全部远程智能体数据？"],
  ["Delete all recordings?", "删除全部录制记录？"],
  ["Delete Task", "删除任务"],
  ["Keybinding Scheme", "快捷键方案"],
  ["Customize Shortcuts", "自定义快捷键"],
  ["Open Keyboard Shortcuts", "打开快捷键设置"],
  ["Only stored on your machine.", "仅保存在本机。"],
  ["Settings Unavailable", "设置暂不可用"],
  ["Confirm Undo", "确认撤回"],
  ["Full Error", "完整错误"],
  ["Model quota reached", "已达模型额度上限"],
  ["Baseline model quota reached", "已达基础模型额度上限"],
  ["Insufficient AI Credits", "AI 积分不足"],
  ["Authentication expired", "登录状态已过期"],
  ["Action required", "需要操作"],
  ["Verification required", "需要验证"],
  ["Plan upgrade required", "需要升级套餐"],
  ["Daily conversation limit reached", "已达每日会话上限"],
  ["Conversation limit reached", "已达会话上限"],
  ["Error Loading Models", "加载模型失败"],
  ["No Models Available", "暂无可用模型"],
  ["Select Model to Send Message", "请选择模型后再发送消息"],
  ["Agent terminated due to error", "智能体因错误终止"],
  ["Conversation Archived", "会话已归档"],
  ["Conversation Unarchived", "已取消归档会话"],
  ["Conversation unavailable", "会话不可用"],
  ["This side question isn't available in this conversation.", "当前会话无法使用此支线提问。"],
  ["Accept Step", "接受此步"],
  ["Reject Step", "拒绝此步"],
  ["Cancel Generation", "停止生成"],
  ["New Window", "新建窗口"],
  ["Close Tab", "关闭标签页"],
  ["Split Conversation Vertically", "左右拆分会话"],
  ["Split Conversation Horizontally", "上下拆分会话"],
  ["Equalize Split Panes", "均分拆分窗格"],
  ["File Picker", "文件选择"],
  ["Search Conversations", "搜索会话"],
  ["Open Workspace Selector", "打开工作区选择器"],
  ["Add to Chat", "添加到聊天"],
  ["Quote Selection", "引用所选内容"],
  ["Side Question Selection", "针对所选发起支线提问"],
  ["Comment on Selection", "评论所选内容"],
  ["Code Search", "代码搜索"],
  ["Copy Conversation Markdown", "复制会话 Markdown"],
  ["Pin This Conversation", "置顶当前会话"],
  ["Unpin This Conversation", "取消置顶当前会话"],
  ["Find in Conversation", "在会话中查找"],
  ["Jump to Previous Prompt", "跳到上一条提问"],
  ["Jump to Next Prompt", "跳到下一条提问"],
  ["Mark This Conversation as Read", "将当前会话标为已读"],
  ["Mark This Conversation as Unread", "将当前会话标为未读"],
  ["Rename This Conversation", "重命名当前会话"],
  ["Move to New Group", "移动到新分组"],
  ["Remove from Group", "从分组移除"],
  ["Copy Conversation ID", "复制会话 ID"],
  ["Download Diagnostics", "下载诊断日志"],
  ["Toggle Between Light/Dark Themes", "切换浅色 / 深色主题"],
  ["Switch to This Computer", "切换到本机"],
  ["Collapse All Folders", "折叠全部文件夹"],
  ["Expand All Folders", "展开全部文件夹"],
  ["Start Voice Recording", "开始语音录制"],
  ["Stop Voice Recording", "停止语音录制"],
  ["Toggle Word Wrap", "切换自动换行"],
  ["Toggle Project Selector", "打开项目选择器"],
  ["Toggle Environment Selector", "打开环境选择器"],
  ["Provide Feedback", "提供反馈"],
  ["Copy Image", "复制图片"],
  ["Open in Tab", "在标签页中打开"],
  ["Open in New Tab", "在新标签页中打开"],
  ["Open Link in New Tab", "在新标签页中打开链接"],
  ["Open Link in External Browser", "在外部浏览器中打开链接"],
  ["Copy Link Address", "复制链接地址"],
  ["Open Image in New Tab", "在新标签页中打开图片"],
  ["Copy Image Address", "复制图片地址"],
  ["Cut", "剪切"],
  ["Paste", "粘贴"],
  ["Downloads", "下载"],
  ["Cancel download", "取消下载"],
  ["Remove from list", "从列表移除"],
  ["Forward", "前进"],
  ["View site information", "查看网站信息"],
  ["Open in external browser", "在外部浏览器中打开"],
  ["Add screenshot to conversation", "添加截图到会话"],
  ["Capture Screenshot", "截取屏幕"],
  ["Capture Console Logs", "捕获控制台日志"],
  ["Mention Page", "引用当前页面"],
  ["Add inline comment", "添加行内评论"],
  ["Edit comment", "编辑评论"],
  ["Delete comment", "删除评论"],
  ["Click to view or edit comment", "点击查看或编辑评论"],
  ["Resume comment draft", "恢复评论草稿"],
  ["Discard comment draft", "丢弃评论草稿"],
  ["Recent Files", "最近文件"],
  ["Pinned", "已置顶"],
  ["Modified", "已修改"],
  ["Deleted", "已删除"],
  ["Renamed", "已重命名"],
  ["Added (Staged)", "已新增（已暂存）"],
  ["Untracked (Unstaged)", "未跟踪（未暂存）"],
  ["Files modified by the agent in this conversation", "智能体在本会话中修改的文件"],
  ["Background tasks and terminals agents left running, across all conversations.", "跨所有会话仍在后台运行的任务和终端。"]
];

const EXTRA_PAIRS = [
  // Navigation / Sidebar / Workspace
  ["New conversation", "新建会话"],
  ["Skills & Customizations", "技能与自定义"],
  ["Agent Marketplace", "智能体市场"],
  ["Installed", "已安装"],
  ["See more", "查看更多"],
  ["Sidecars", "伴生进程 (Sidecar)"],
  ["Files Changed", "已更改文件"],
  ["Terminals", "终端"],
  ["Swarm", "多智能体协作 (Swarm)"],
  ["Inbox", "收件箱"],
  ["Profile", "个人资料"],
  ["Starter prompts", "示例提示词"],
  ["Slash Commands", "斜杠命令"],
  ["Files & Folders", "文件与文件夹"],
  ["Mention", "提及 (@)"],
  ["Add Workspace", "添加工作区"],
  ["Open Workspace", "打开工作区"],
  ["Switch Workspace", "切换工作区"],
  ["Close Workspace", "关闭工作区"],
  ["Remove Workspace", "移除工作区"],
  ["Local", "本地"],
  ["Remote", "远程"],
  ["Remote SSH", "远程 SSH"],
  ["Connect to Host", "连接到主机"],
  ["Worktree", "Git 工作树 (Worktree)"],

  // Model / Composer / Thinking
  ["Model Selection", "模型选择"],
  ["No Model Selected", "未选择模型"],
  ["Thinking effort", "思考深度"],
  ["Thinking", "思考中"],
  ["Thinking...", "正在思考…"],
  ["Planning", "规划中"],
  ["Plan Mode", "规划模式"],
  ["Plan mode", "规划模式"],
  ["Execution Mode", "执行模式"],
  ["Fast", "快速"],
  ["Effort", "思考深度"],
  ["Low", "低"],
  ["Medium", "中"],
  ["High", "高"],
  ["XHigh", "极高"],
  ["Max", "最高"],
  ["Orchestrator Model", "编排模型"],
  ["Executor Model", "执行模型"],
  ["Orchestrator Settings", "编排器设置"],
  ["Send", "发送"],
  ["Regenerate", "重新生成"],
  ["Attach", "添加附件"],
  ["Attach file", "附加文件"],
  ["Attach files", "附加文件"],
  ["Upload", "上传"],
  ["Ask anything...", "输入任何问题…"],
  ["Type a message...", "输入消息…"],
  ["Ask a follow-up...", "继续追问…"],
  ["5-hour limit", "5 小时限额"],
  ["Weekly limit", "周限额"],

  // Permissions / Sandbox / Settings
  ["Global Settings", "全局设置"],
  ["Project Settings", "项目设置"],
  ["Project-Level Settings", "项目级设置"],
  ["App Settings", "应用设置"],
  ["Account Settings", "账号设置"],
  ["Agent Settings", "智能体设置"],
  ["Permission Preset", "权限预设"],
  ["Permission settings", "权限设置"],
  ["Use Global Settings", "使用全局设置"],
  ["Inherit Global", "继承全局"],
  ["Require Review", "需要审查"],
  ["Request Review", "请求审查"],
  ["Always Proceed", "始终继续"],
  ["Proceed in Sandbox", "在沙盒中继续"],
  ["Auto (Preview)", "自动（预览版）"],
  ["Turbo", "极速模式 (Turbo)"],
  ["Strict", "严格"],
  ["Tool Execution Policy", "工具执行策略"],
  ["Terminal Execution Policy", "终端执行策略"],
  ["Terminal Sandbox", "终端沙盒"],
  ["Sandbox Mode", "沙盒模式"],
  ["Enable Sandbox Mode", "启用沙盒模式"],
  ["Enable Sandbox Mode (Preview)", "启用沙盒模式（预览版）"],
  ["Commands outside the sandbox", "沙盒外命令"],
  ["Security Preset", "安全预设"],
  ["Non-Workspace File Access", "非工作区文件访问"],
  ["Internet Access Policy", "网络访问策略"],
  ["File Access Policy", "文件访问策略"],
  ["Auto-Execution Policy", "自动执行策略"],
  ["Permission Grants", "权限授权"],
  ["Command Allowlist", "命令白名单"],
  ["Command Denylist", "命令黑名单"],
  ["Browser Allowlist", "浏览器白名单"],
  ["Browser Actuation Rules", "浏览器操作规则"],
  ["Browser JavaScript execution", "浏览器 JavaScript 执行"],
  ["External Markdown images", "外部 Markdown 图片"],
  ["Open Links In", "链接打开方式"],
  ["Download Location", "下载位置"],
  ["Interface Layout", "界面布局"],
  ["Knowledge Work", "知识工作"],
  ["Data & Analytics", "数据与分析"],
  ["Science", "科学研究"],
  ["Design", "设计"],
  ["Other", "其他"],
  ["Terms & Data Use", "条款与数据使用"],
  ["What best describes your work?", "哪一项最符合您的工作内容？"],
  ["Customize Sections", "自定义板块"],
  ["Conversation Steps", "会话步骤"],
  ["Conversation and approvals", "会话与审批"],
  ["Artifact Review", "产物审查"],
  ["Theme Mode", "主题模式"],
  ["Conversation Width", "对话宽度"],
  ["Wide", "宽屏"],
  ["Standard", "标准"],
  ["Compact", "紧凑"],
  ["Keep computer awake", "保持电脑唤醒"],
  ["Run in background", "在后台运行"],
  ["Auto-check for updates", "自动检查更新"],
  ["Restore defaults", "恢复默认设置"],
  ["For a single project", "仅限单个项目"],
  ["For all projects", "适用于所有项目"],
  ["From the message box", "从消息输入框"],
  ["Full machine", "整机范围"],
  ["Filesystem", "文件系统"],
  ["Network", "网络"],
  ["Behavior", "行为"],
  ["General", "通用"],
  ["Goals", "目标"],
  ["Files", "文件"],
  ["Folders", "文件夹"],
  ["Documents", "文档"],

  // Actions / Dialogs / Updates / Account
  ["Allow", "允许"],
  ["Deny", "拒绝"],
  ["Allow Once", "仅允许这一次"],
  ["Allow Always", "始终允许"],
  ["Always Allow", "始终允许"],
  ["Approve", "批准"],
  ["Reject", "拒绝"],
  ["Dismiss", "忽略"],
  ["Proceed", "继续"],
  ["Accept", "接受"],
  ["Accept All", "全部接受"],
  ["Reject All", "全部拒绝"],
  ["Discard", "丢弃"],
  ["Revert", "还原"],
  ["Undo", "撤销"],
  ["Redo", "重做"],
  ["Diff", "差异"],
  ["Changes", "更改"],
  ["Review Changes", "审查更改"],
  ["Confirm", "确认"],
  ["Copied!", "已复制！"],
  ["Expand all", "全部展开"],
  ["Collapse all", "全部折叠"],
  ["Preview", "预览"],
  ["Export", "导出"],
  ["Import", "导入"],
  ["Download", "下载"],
  ["Fork", "分叉"],
  ["Branch", "分支"],
  ["Sign In", "登录"],
  ["Log out", "退出登录"],
  ["Check for updates", "检查更新"],
  ["Checking for updates...", "正在检查更新…"],
  ["Update available", "有可用更新"],
  ["Restart to update", "重启以更新"],

  // Aux Pane / Terminals / Status / Empty States / Help
  ["All Files", "全部文件"],
  ["New Terminal", "新建终端"],
  ["Kill Terminal", "终止终端"],
  ["Clear Terminal", "清空终端"],
  ["Console", "控制台"],
  ["Logs", "日志"],
  ["Summary", "摘要"],
  ["Documentation", "文档"],
  ["Release Notes", "更新日志"],
  ["Privacy Policy", "隐私政策"],
  ["What's New", "新特性"],
  ["Stopped", "已停止"],
  ["Queued", "排队中"],
  ["Just now", "刚刚"],
  ["This week", "本周"],
  ["Older", "更早"],
  ["No conversations yet", "暂无会话"],
  ["No tasks", "暂无任务"],
  ["No artifacts", "暂无产物"],
  ["No terminals", "暂无终端"],
  ["No files changed", "暂无文件更改"],
  ["No subagents", "暂无子智能体"],
  ["No background tasks", "暂无后台任务"],
  ["No plugins installed", "暂未安装插件"],
  ["No skills found", "未找到技能"],

  // Execution Steps / Tool Activity Tree
  ["Explored files", "已探索文件"],
  ["Explored file", "已探索文件"],
  ["Exploring files", "正在探索文件"],
  ["Exploring files...", "正在探索文件…"],
  ["Exploring", "正在探索"],
  ["Exploring...", "正在探索…"],
  ["Exploring codebase", "正在探索代码库"],
  ["Explored codebase", "已探索代码库"],
  ["Analyzed", "已分析"],
  ["Analyzing", "正在分析"],
  ["Analyzing...", "正在分析…"],
  ["Analyzing files", "正在分析文件"],
  ["Analyzed files", "已分析文件"],
  ["Reading", "正在读取"],
  ["Reading...", "正在读取…"],
  ["Reading files", "正在读取文件"],
  ["Read files", "已读取文件"],
  ["Viewing", "正在查看"],
  ["Viewing...", "正在查看…"],
  ["Viewed", "已查看"],
  ["Viewed files", "已查看文件"],
  ["Listing", "正在列出"],
  ["Listing...", "正在列出…"],
  ["Listed", "已列出"],
  ["Listed directory", "已列出目录"],
  ["Listed files", "已列出文件"],
  ["Inspecting", "正在检查"],
  ["Inspected", "已检查"],
  ["Searching", "正在搜索"],
  ["Searching...", "正在搜索…"],
  ["Searching files", "正在搜索文件"],
  ["Searched files", "已搜索文件"],
  ["Searching codebase", "正在搜索代码库"],
  ["Searched codebase", "已搜索代码库"],
  ["Searching web", "正在搜索网页"],
  ["Searched web", "已搜索网页"],
  ["Searching the web", "正在搜索网页"],
  ["Searched the web", "已搜索网页"],
  ["Fetching", "正在获取"],
  ["Fetching...", "正在获取…"],
  ["Fetched", "已获取"],
  ["Browsing", "正在浏览"],
  ["Browsing...", "正在浏览…"],
  ["Browsed", "已浏览"],
  ["Editing", "正在编辑"],
  ["Editing...", "正在编辑…"],
  ["Editing files", "正在编辑文件"],
  ["Edited files", "已编辑文件"],
  ["Writing", "正在写入"],
  ["Writing...", "正在写入…"],
  ["Written", "已写入"],
  ["Wrote", "已写入"],
  ["Creating", "正在创建"],
  ["Creating...", "正在创建…"],
  ["Creating file", "正在创建文件"],
  ["Created file", "已创建文件"],
  ["Created files", "已创建文件"],
  ["Updating", "正在更新"],
  ["Updating...", "正在更新…"],
  ["Updated file", "已更新文件"],
  ["Updated files", "已更新文件"],
  ["Deleting", "正在删除"],
  ["Deleting...", "正在删除…"],
  ["Deleted file", "已删除文件"],
  ["Deleted files", "已删除文件"],
  ["Moved", "已移动"],
  ["Running...", "正在执行…"],
  ["Running command", "正在运行命令"],
  ["Running command...", "正在运行命令…"],
  ["Ran command", "已运行命令"],
  ["Running commands", "正在运行命令"],
  ["Ran commands", "已运行命令"],
  ["Running background command", "正在后台运行命令"],
  ["Ran background command", "已在后台运行命令"],
  ["Checking command status", "正在检查命令状态"],
  ["Checked command status", "已检查命令状态"],
  ["Running tool", "正在运行工具"],
  ["Ran tool", "已运行工具"],
  ["Calling tool", "正在调用工具"],
  ["Called tool", "已调用工具"],
  ["Running tests", "正在运行测试"],
  ["Ran tests", "已运行测试"],
  ["Working...", "正在工作…"],
  ["Planning...", "正在规划…"],
  ["Preparing", "正在准备"],
  ["Preparing...", "正在准备…"],
  ["Generating", "正在生成"],
  ["Generating...", "正在生成…"],
  ["Executing", "正在执行"],
  ["Executing...", "正在执行…"],
  ["Executed", "已执行"],
  ["Checking", "正在检查"],
  ["Checking...", "正在检查…"],
  ["Checked", "已检查"],
  ["Verifying", "正在验证"],
  ["Verifying...", "正在验证…"],
  ["Verified", "已验证"],
  ["Reviewing", "正在审查"],
  ["Reviewing...", "正在审查…"],
  ["Reviewed", "已审查"],
  ["Invoking", "正在调用"],
  ["Invoked", "已调用"],
  ["Thought", "已思考"],
  ["Finished", "已完成"],
  ["Started", "已启动"],
  ["Cancelled", "已取消"],
  ["Canceled", "已取消"],
  ["Timed out", "已超时"],
  ["Retrying", "正在重试"],
  ["Retrying...", "正在重试…"],
  ["Waiting for approval", "等待批准"],
  ["Waiting for input", "等待输入"],
  ["Waiting for review", "等待审查"],
  ["Background Task Output", "后台任务输出"],
  ["Background Task", "后台任务"],

  // Antigravity 2.35 / Swarm / Media & Live UI
  ["Save Image", "保存图片"],
  ["Save Image As...", "图片另存为…"],
  ["Image copied", "已复制图片"],
  ["Image saved", "已保存图片"],
  ["Failed to copy image", "复制图片失败"],
  ["Failed to save image", "保存图片失败"],
  ["Copy Project Name", "复制项目名称"],
  ["Open this pane from a conversation to see its swarm. Swarms started there appear here automatically; start one with", "请在具体会话中打开此面板以查看 Swarm。该会话中启动的 Swarm 会自动显示在这里；输入"],
  ["Tasks done", "已完成任务"],
  ["Message just sent", "刚发送消息"],
  ["Waiting on", "等待对象"],
  ["Waiting on @coordinator", "等待 @coordinator"],
  ["Exporting…", "正在导出…"],
  ["seen just now", "刚刚活跃"],
  ["tasks done", "项任务已完成"],
  ["To @all", "提及 @all"],
  ["(empty)", "（空）"],
  ["(archived)", "（已归档）"],
  ["(you)", "（你）"],
  ["Swarm views", "Swarm 视图"],
  ["System alerts", "系统提醒"],
  ["Channels", "频道"],
  ["Filter by poster", "按发送者筛选"],
  ["Filter by recipient", "按提及对象筛选"],
  ["Filter by channel", "按频道筛选"],
  ["Show or hide each member's posts", "显示或隐藏各成员消息"],
  ["Replay", "回放"],
  ["Previous post", "上一条消息"],
  ["Next post", "下一条消息"],
  ["Replay position", "回放位置"],
  ["Graph view", "关系图视图"],
  ["Close preview", "关闭预览"],
  ["Access grants", "访问授权"],
  ["Default uses server-managed routing and Orchestrator quota. Custom pins specific models for orchestration and execution.", "默认由服务端自动路由并使用 Orchestrator 额度；自定义可固定规划与执行模型。"],
  ["Folders these agents can access.", "这些智能体可访问的文件夹。"],
  ["Commands and files these agents can use.", "这些智能体可使用的命令与文件。"],
  ["Opens the New Conversation screen for this project", "打开此项目的新建对话界面"],
  ["Edits the conversation title", "编辑对话标题"],
  ["Conversation Log", "对话日志"],
  ["Extra High", "极高"],
  ["Leaving Soon", "即将下线"],

  // Antigravity 2.35.2 / Skills & Marketplace
  ["Source", "来源"],
  ["Readme", "说明文档"],
  ["Commands", "命令"],
  ["Customization", "自定义项"],
  ["Copy Config File Path", "复制配置文件路径"],
  ["Copied to clipboard", "已复制到剪贴板"],
  ["Delete Skill", "删除技能"],
  ["Enable Recommended Skills", "启用推荐技能"],
  ["Skill download success", "技能下载成功"],
  ["The skill is now available", "该技能现已可用"],
  ["Skill deletion is not available.", "暂不支持删除此技能。"],
  ["Failed to delete skill.", "删除技能失败。"],
  ["Failed to delete skill. Please try again.", "删除技能失败，请重试。"],
  ["This skill came from the marketplace, so you can add it again whenever you need it.", "此技能来自插件市场，需要时随时可重新添加。"],
  ["This cannot be undone.", "此操作无法撤销。"],
  ["No skills available", "暂无可用技能"],
  ["No apps connected yet. Connect one from Marketplace.", "尚未连接任何应用，可前往市场连接。"],
  ["Explore the plugin marketplace", "探索插件市场"],
  ["Find skills, agents, and more in the Marketplace.", "在插件市场发现技能、智能体与更多扩展。"],
  ["Find plugins - bundles of skills, agents, MCP servers, UI extensions and more, and install them in one click.", "发现集成了技能、智能体、MCP 服务器与界面扩展的插件包，支持一键安装。"],
  ["Marketplace notice", "市场提示"],
  ["The suggested plugin isn't in the marketplace.", "推荐的插件当前不在市场中。"],
  ["A customization failed to load", "有自定义项加载失败"],
  ["Its customizations are now available", "其自定义项现已可用"],
  ["Delete MCP Server", "删除 MCP 服务器"],
  ["Starting...", "正在启动…"],
  ["Stopping...", "正在停止…"],

  // Antigravity 2.36.0 / Credentials, Bundles, VCS, Search, Voice & Native UI
  ["Credentials", "凭据"],
  ["Environment variables", "环境变量"],
  ["Environment Variable", "环境变量"],
  ["Network secrets", "网络密钥"],
  ["Network Secret", "网络密钥"],
  ["+ Add variable", "+ 添加变量"],
  ["+ Add secret", "+ 添加密钥"],
  ["Global (all projects)", "全局（所有项目）"],
  ["Saved securely. Secret values are hidden after saving.", "已安全保存。密钥值在保存后将隐藏显示。"],
  ["Available directly inside your environment. Code running in the environment can read these values.", "可直接在你的环境中使用。环境中运行的代码可以读取这些值。"],
  ["Kept outside your environment and sent only on requests to allowed hosts.", "保存在环境之外，仅在向允许的主机发起请求时发送。"],
  ["Code in the environment can read this value directly. Use Network Secrets for API keys instead.", "环境中的代码可直接读取此值。API 密钥请改用网络密钥。"],
  ["Configure global network secrets and environment variables for your remote environments.", "为远程环境配置全局网络密钥和环境变量。"],
  ["Configure global network secrets for your remote environments.", "为远程环境配置全局网络密钥。"],
  ["No environment variables saved for this project yet.", "此项目尚未保存任何环境变量。"],
  ["No global environment variables saved yet.", "尚未保存任何全局环境变量。"],
  ["No network secrets saved for this project yet.", "此项目尚未保存任何网络密钥。"],
  ["No global network secrets saved yet.", "尚未保存任何全局网络密钥。"],
  ["Delete Environment Variable", "删除环境变量"],
  ["Delete Network Secret", "删除网络密钥"],
  ["Deleted environment variables cannot be recovered.", "已删除的环境变量无法恢复。"],
  ["Deleted secrets cannot be recovered.", "已删除的密钥无法恢复。"],
  ["Failed to save credential.", "保存凭据失败。"],
  ["Failed to delete credential.", "删除凭据失败。"],
  ["Enter value (hidden after saving; multiline supported)", "输入值（保存后隐藏；支持多行）"],
  ["Parse .env", "解析 .env"],
  ["Paste a single KEY=VALUE line or fill fields below", "粘贴单行 KEY=VALUE 或填写下方字段"],
  ["Auth format", "认证格式"],
  ["Environment error", "环境错误"],
  ["Environment paused", "环境已暂停"],
  ["This bundle has no plugins yet.", "此插件套装暂无插件。"],
  ["Disabled. Open the plugin page to finish setup.", "已禁用。打开插件页面以完成配置。"],
  ["Sign in to finish setting up this plugin.", "登录以完成此插件的配置。"],
  ["Encountered an error while running the plugin.", "运行插件时遇到错误。"],
  ["Plugin metadata", "插件元数据"],
  ["Connectors", "连接器"],
  ["No plugin loads from this folder.", "此文件夹未加载任何插件。"],
  ["Apps connected to your account", "已关联到你账号的应用"],
  ["Sign in to an app once and your agent can use it on any device. Open an app to see the account it uses or to disconnect it.", "登录一次应用，你的智能体即可在任意设备上使用。打开应用可查看当前登录账号或断开连接。"],
  ["Account connection was not completed.", "账号连接未完成。"],
  ["Loading skills…", "正在加载技能…"],
  ["This extension has no declared permissions requiring user input.", "此扩展没有需要用户填写的声明权限。"],
  ["Org recommended", "组织推荐"],
  ["Org required", "组织必需"],
  ["Administrator access (UAC)", "管理员权限 (UAC)"],
  ["Unsandboxed commands", "沙盒外命令"],
  ["Browser actions", "浏览器操作"],
  ["Admin escalation", "管理员提权"],
  ["Resolving permissions...", "正在解析权限…"],
  ["Include unstaged changes", "包含未暂存的更改"],
  ["Both staged and unstaged changes are being committed.", "将提交已暂存和未暂存的更改。"],
  ["Only staged changes are being committed.", "仅提交已暂存的更改。"],
  ["Commit succeeded", "提交成功"],
  ["Failed to Commit", "提交失败"],
  ["Push succeeded", "推送成功"],
  ["Failed to Push", "推送失败"],
  ["Amend succeeded", "修改提交成功"],
  ["Failed to Amend", "修改提交失败"],
  ["Failed to Generate Commit Message", "生成提交信息失败"],
  ["Stage change", "暂存更改"],
  ["Unstage change", "取消暂存"],
  ["Fork conversation in this folder", "在此文件夹分支会话"],
  ["Fork in Current Folder", "在当前文件夹分支"],
  ["Fork in New Git Worktree", "在新建 Git Worktree 中分支"],
  ["Keeps working in this folder. Nothing is copied.", "继续在此文件夹中工作，不会复制文件。"],
  ["Creates a git worktree of this repository, with a working copy of its own.", "为此仓库创建一个独立的 Git Worktree 工作副本。"],
  ["No changes to review", "暂无可审查的更改"],
  ["Failed to load some diffs", "部分差异加载失败"],
  ["Failed to create worktree", "创建 Worktree 失败"],
  ["Close split view and go to forked conversation", "关闭拆分视图并前往分支会话"],
  ["Open parent conversation", "打开父会话"],
  ["Parent thread", "父对话"],
  ["Authentication Required", "需要身份验证"],
  ["Please sign in using the Antigravity sidebar panel to view this page.", "请先在 Antigravity 侧边栏面板中登录以查看此页面。"],
  ["Remote Control Instances", "远程控制实例"],
  ["Remote Control link", "远程控制链接"],
  ["Loading Remote Control QR code…", "正在加载远程控制二维码…"],
  ["Pick up this remote conversation on your phone or in any browser. Scan the QR code or open the link below.", "在手机或任意浏览器中继续此远程会话。扫描二维码或打开下方链接。"],
  ["Open on another device", "在其他设备上打开"],
  ["Open on phone", "在手机上打开"],
  ["Remote agents are busy", "远程智能体正忙"],
  ["Runs on this computer", "在本机运行"],
  ["Runs remotely", "在远程运行"],
  ["Current workspace", "当前工作区"],
  ["Archive project", "归档项目"],
  ["Archive Workspace", "归档工作区"],
  ["No workspaces open.", "当前未打开工作区。"],
  ["No environments found", "未找到运行环境"],
  ["No instances yet.", "暂无实例。"],
  ["Too many environments running", "正在运行的环境过多"],
  ["Daily environment time used", "今日环境已用时长"],
  ["This chat's environment is paused", "当前聊天的运行环境已暂停"],
  ["Resume it to load this file.", "恢复环境后即可加载此文件。"],
  ["Resume it to open a new terminal. Anything that was running in this one has stopped.", "恢复环境后即可打开新终端，原终端中运行的任务均已停止。"],
  ["Resume it to see its git changes.", "恢复环境后即可查看其 Git 更改。"],
  ["The app is currently connected to a WSL distro. Reopening locally relaunches it directly on Windows.", "当前应用已连接到 WSL 发行版。本地重新打开将直接在 Windows 上重启。"],
  ["Toggle Thumbnails", "切换缩略图"],
  ["Thumbnails", "缩略图"],
  ["Previous Page", "上一页"],
  ["Next Page", "下一页"],
  ["Zoom in (+)", "放大 (+)"],
  ["Zoom out (-)", "缩小 (-)"],
  ["Reset zoom (0)", "重置缩放 (0)"],
  ["Close (Esc)", "关闭 (Esc)"],
  ["Close (Escape)", "关闭 (Esc)"],
  ["Fit Mode", "适配模式"],
  ["Text Selection", "文本选择"],
  ["Download PDF", "下载 PDF"],
  ["Export as PDF", "导出为 PDF"],
  ["Target text in PDF...", "在 PDF 中查找文本…"],
  ["Back 5s (←)", "后退 5 秒 (←)"],
  ["Forward 5s (→)", "前进 5 秒 (→)"],
  ["Playback speed (< / >)", "播放速度 (< / >)"],
  ["Playback available", "可播放回放"],
  ["Rendering playback", "正在渲染回放"],
  ["Error rendering playback", "渲染回放出错"],
  ["Loading Browser recording...", "正在加载浏览器录制…"],
  ["Error loading Browser recording", "加载浏览器录制出错"],
  ["Loading media...", "正在加载媒体…"],
  ["Failed to load image", "加载图片失败"],
  ["Image preview not available", "暂不支持图片预览"],
  ["Image rendering blocked (strict mode enabled)", "图片渲染已阻止（已启用严格模式）"],
  ["Preview unavailable", "暂无法预览"],
  ["Web Preview", "网页预览"],
  ["Embedded web preview", "嵌入式网页预览"],
  ["Full View", "完整视图"],
  ["Full screen", "全屏"],
  ["Search messages…", "搜索消息…"],
  ["Searching messages…", "正在搜索消息…"],
  ["No matches on this page.", "当前页面无匹配项。"],
  ["Next (newer) match (Enter)", "下一个（较新）匹配项 (Enter)"],
  ["Previous (older) match (Shift+Enter)", "上一个（较早）匹配项 (Shift+Enter)"],
  ["Next match", "下一个匹配项"],
  ["Previous match", "上一个匹配项"],
  ["Next Match (Enter)", "下一个匹配项 (Enter)"],
  ["Previous Match (Shift+Enter)", "上一个匹配项 (Shift+Enter)"],
  ["Close search (Esc)", "关闭搜索 (Esc)"],
  ["Match Case (Aa)", "区分大小写 (Aa)"],
  ["Match Whole Word (ab)", "全字匹配 (ab)"],
  ["Search projects...", "搜索项目…"],
  ["Search for conversations...", "搜索会话…"],
  ["Search for commands...", "搜索命令…"],
  ["Search file contents...", "搜索文件内容…"],
  ["Search shortcuts…", "搜索快捷键…"],
  ["Search settings", "搜索设置"],
  ["Search Repositories…", "搜索仓库…"],
  ["Loading Repositories…", "正在加载仓库…"],
  ["Search by name or username", "按名称或用户名搜索"],
  ["Search languages to add (e.g. English, Spanish, 中文, yue)...", "搜索要添加的语言（如 English、Spanish、中文、yue）…"],
  ["Auto-detect (browser defaults)", "自动检测（浏览器默认）"],
  ["Voice dictation unavailable", "语音听写不可用"],
  ["Voice speed", "语音语速"],
  ["Selected dictation languages", "已选听写语言"],
  ["Record Audio", "录制语音"],
  ["Stop Recording", "停止录制"],
  ["Stop Recording and Send", "停止录制并发送"],
  ["Recording", "正在录制"],
  ["Remove audio", "移除语音"],
  ["Stop transcription", "停止转写"],
  ["Summarizing call…", "正在总结通话…"],
  ["Nothing said yet", "尚未检测到语音"],
  ["CEL Expression Reference", "CEL 表达式参考"],
  ["CEL Reference", "CEL 参考"],
  ["Valid CEL", "有效的 CEL 表达式"],
  ["Set at least one scope filter", "请至少设置一个范围筛选条件"],
  ["Optional boolean filter", "可选布尔筛选条件"],
  ["Boolean AND, OR, and negation", "布尔与、或、非运算"],
  ["Fields", "字段"],
  ["Helpers", "辅助函数"],
  ["Conditions", "条件"],
  ["Matches this automation's active identity.", "匹配此自动化任务的当前活动身份。"],
  ["Ignore events triggered by the automation owner to avoid self-trigger loops.", "忽略由自动化所有者触发的事件，避免循环自触发。"],
  ["Not scheduled", "未排期"],
  ["Hourly", "每小时"],
  ["Daily", "每天"],
  ["Weekdays", "工作日"],
  ["Ask a quick question without interrupting the main conversation.", "发起侧边对话，不打断主对话。"],
  ["Run until the specified goal is completely finished.", "持续执行，直到指定目标完全达成。"],
  ["Compact the conversation now (summarize history to free up the context window).", "立即压缩当前会话（总结历史内容以释放上下文窗口）。"],
  ["Run an instruction on a recurring schedule or as a one-time timer.", "按周期计划或一次性定时执行指令。"],
  ["Invoke a browser agent for web tasks.", "调用浏览器智能体处理网页任务。"],
  ["Plan carefully before executing a task.", "执行任务前先制定详细计划。"],
  ["Interview me to align on a plan.", "通过交互式问答对齐方案细节。"],
  ["Invoke a team of agents to autonomously tackle large projects.", "调用多智能体协作团队自主完成大型项目。"],
  ["Reflect on recent successes or corrections to capture reusable skills or rules.", "复盘近期的成功经验或修正，沉淀为可复用的技能或规则。"],
  ["Invoke the Boost multi-agent orchestrator for complex tasks.", "调用 Boost 多智能体编排器处理复杂任务。"],
  ["Explored artifact", "已探索产物"],
  ["Explored artifacts", "已探索产物"],
  ["Explored, ran command", "已探索并运行命令"],
  ["Explored, ran commands", "已探索并运行命令"],
  ["Explored, edited file", "已探索并编辑文件"],
  ["Explored, edited files", "已探索并编辑文件"],
  ["Edited file", "已编辑文件"],
  ["Edited artifact", "已编辑产物"],
  ["Edited artifacts", "已编辑产物"],
  ["Editing file", "正在编辑文件"],
  ["Editing artifact", "正在编辑产物"],
  ["Editing artifacts", "正在编辑产物"],
  ["Read file", "已读取文件"],
  ["Reading page", "正在阅读页面"],
  ["Read page", "已阅读页面"],
  ["Created outline", "已生成大纲"],
  ["Compacting", "正在压缩上下文"],
  ["Scrolled", "已滚动"],
  ["Worked", "已完成"],
  ["Asking", "正在提问"],
  ["Asked", "已提问"],
  ["Thinking…", "正在思考…"],
  ["Proceeded with", "已继续执行"],
  ["Auto-proceeded with", "已自动继续"],
  ["Invalid tool call", "无效工具调用"],
  ["Failed to execute", "执行失败"],
  ["Failed to read", "读取失败"],
  ["Failed to edit", "编辑失败"],
  ["Error while editing", "编辑出错"],
  ["Error editing file", "编辑文件出错"],
  ["Error while viewing", "查看出错"],
  ["Error viewing file", "查看文件出错"],
  ["Error while editing notebook", "编辑 Notebook 出错"],
  ["Error editing notebook", "编辑 Notebook 出错"],
  ["Error while reading notebook", "读取 Notebook 出错"],
  ["Error reading notebook", "读取 Notebook 出错"],
  ["Subagent Conversation", "子智能体会话"],
  ["This subagent was killed and can no longer be messaged.", "此子智能体已终止，无法继续发送消息。"],
  ["Messaging subagents isn't supported in remote conversations yet.", "远程会话暂不支持向子智能体发送消息。"],
  ["Side Question:", "侧边对话："],
  ["Help:", "帮助："],
  ["Hide earlier steps", "收起更早步骤"],
  ["Browser steps", "浏览器步骤"],
  ["Loading browser steps…", "正在加载浏览器步骤…"],
  ["Browser task still running…", "浏览器任务仍在运行…"],
  ["No browser steps recorded", "暂无浏览器步骤记录"],
  ["Waiting for subagents", "等待子智能体"],
  ["Waiting for your approval", "等待你的批准"],
  ["Waiting for your input", "等待你的输入"],
  ["Waiting for command completion", "等待命令执行完成"],
  ["Waiting for tool permission approval", "等待工具权限批准"],
  ["Waiting for approval to grant administrator access", "等待批准授予管理员权限"],
  ["Waiting for response...", "等待响应…"],
  ["Waiting for you to finish signing in", "等待你完成登录"],
  ["Waiting for attachments to finish uploading…", "等待附件上传完成…"],
  ["Waiting for the agents", "等待智能体响应"],
  ["Waiting for video", "等待视频"],
  ["background work", "后台任务"],
  ["Hook Json PreInvocation", "前置调用钩子"],
  ["Hook Json PostInvocation", "后置调用钩子"],
  ["Hook Json PreToolUse", "工具前置钩子"],
  ["Hook Json PostToolUse", "工具后置钩子"],
  ["Hook Json Stop", "停止钩子"],
  ["PreInvocation", "前置调用钩子"],
  ["PostInvocation", "后置调用钩子"],
  ["PreToolUse", "工具前置钩子"],
  ["PostToolUse", "工具后置钩子"],
  ["Loading Antigravity...", "正在加载 Antigravity…"],
  ["Loading conversations...", "正在加载会话…"],
  ["Starting the conversation…", "正在启动会话…"],
  ["A new version is available.", "有新版本可用。"],
  ["New models have been enabled for you!", "已为你启用新模型！"],
  ["No internet. Agent features may not work.", "当前无网络连接，智能体功能可能无法使用。"],
  ["Open search in external browser", "在外部浏览器中打开搜索"],
  ["Announcements and tips", "公告与提示"],
  ["Dismiss service announcement", "关闭服务公告"],
  ["Write a comment...", "输入评论…"],
  ["(Optional) Tell us more or type your reason...", "（可选）补充说明或输入原因…"],
  ["Comments", "评论"],
  ["Artifact Comments", "产物评论"],
  ["File Diff Comments", "差异评论"],
  ["File Comments", "文件评论"],
  ["Artifact updated by agent", "产物已由智能体更新"],
  ["Select text in the artifact to add a comment", "选中产物中的文本以添加评论"],
  ["Drag to select a region to comment", "拖动框选区域以添加评论"],
  ["View or edit comment", "查看或编辑评论"],
  ["Open Diff", "打开差异"],
  ["Toggle file diff", "切换文件差异"],
  ["Stop All Subagents", "停止全部子智能体"],
  ["Cancel Task", "取消任务"],
  ["Cancel All Tasks", "取消全部任务"],
  ["Cancel Step", "取消此步"],
  ["Open Terminal", "打开终端"],
  ["Standalone Terminals", "独立终端"],
  ["Insert in Terminal", "插入到终端"],
  ["No active terminals. Click + to create one.", "暂无活动终端，点击 + 新建一个。"],
  ["Copy Command", "复制命令"],
  ["Copy File Path", "复制文件路径"],
  ["Copy File Name", "复制文件名"],
  ["Copy full URL to clipboard", "复制完整网址到剪贴板"],
  ["Conversation copied as Markdown to clipboard", "已将对话以 Markdown 格式复制到剪贴板"],
  ["Only Automations", "仅自动化"],
  ["Only Archived", "仅已归档"],
  ["Open in Antigravity IDE", "在 Antigravity IDE 中打开"],
  ["Open Antigravity IDE", "打开 Antigravity IDE"],
  ["Open IDE", "打开 IDE"],
  ["Open in Hub", "在 Hub 中打开"],
  ["Open with", "打开方式"],
  ["Open URL", "打开链接"],
  ["Open Preferences", "打开偏好设置"],
  ["Open Search", "打开搜索"],
  ["System default app", "系统默认应用"],
  ["Decline", "拒绝"],
  ["MCP error", "MCP 错误"],
  ["File Explorer", "文件资源管理器"],
  ["Empty log", "空日志"],
  ["Last 7 days", "最近 7 天"],
  ["Purchase Credits", "购买积分"],
  ["See Plans", "查看套餐"],
  ["Enable Overages", "启用超额抵扣"],
  ["Select another model", "选择其他模型"],
  ["Log back in", "重新登录"],
  ["Log in", "登录"],
  ["Complete verification", "完成验证"],
  ["Continue with different account", "切换其他账号继续"],
  ["No files or folders found", "未找到文件或文件夹"],
  ["No documents", "暂无文档"],
  ["No browser pages open", "未打开浏览器页面"],
  ["No resources available", "暂无可用资源"],
  ["No content available for this resource", "此资源暂无可用内容"],
  ["File not found", "未找到文件"],
  ["Task not found", "未找到任务"],
  ["Send Now", "立即发送"],
  ["Interrupt Agent", "中断智能体"],
  ["Reply in thread", "在主题中回复"],
  ["Message this chat", "在此会话发送消息"],
  ["At mention code block", "@ 引用代码块"],
  ["Resize terminal panes", "调整终端窗格大小"],
  ["Notification Preferences", "通知偏好设置"],
  ["Enable Notifications", "启用通知"],
  ["Settings for conversations outside of projects", "未关联项目的会话设置"],
  ["Failed to rename conversation", "重命名会话失败"],
  ["Failed to delete conversation", "删除会话失败"],
  ["Failed to stop conversation", "停止会话失败"],
  ["Failed to start conversation", "启动会话失败"],
  ["Failed to revert conversation", "撤回会话失败"],
  ["Failed to create terminal", "创建终端失败"],
  ["Failed to read file content", "读取文件内容失败"],
  ["Failed to export artifact", "导出产物失败"],
  ["Failed to proceed", "继续执行失败"],
  ["Failed to continue", "继续失败"],
  ["Failed to stop agent", "停止智能体失败"],
  ["Failed to send queued message", "发送排队消息失败"],
  ["Failed to send side question", "发送侧边对话失败"],
  ["Failed to start side question", "启动侧边对话失败"],
  ["Failed to delete side question", "删除侧边对话失败"],
  ["Failed to clone project locally", "本地克隆项目失败"],
  ["Failed to create remote project", "创建远程项目失败"],
  ["Failed to unarchive local project", "取消归档本地项目失败"],
  ["Failed to create automation.", "创建自动化任务失败。"],
  ["Couldn't mark conversations as read", "无法将会话标为已读"],
  ["Could not create project", "无法创建项目"],
  ["Describe the bug you encountered...", "描述你遇到的问题…"],
  ["Describe the feature you would like to see...", "描述你希望新增的功能…"],
  ["Describe your auth or billing issue...", "描述你遇到的登录或账单问题…"],
  ["Describe your Remote Control issue...", "描述你遇到的远程控制问题…"],
  ["Enter your feedback here...", "在此输入你的反馈…"],
  ["For any feedback that does not fit into the above categories.", "适用于不属于上述分类的其他反馈。"],
  ["Sent as a quiet FYI (delivered on next turn without waking agent)", "作为静默提示发送（下一轮送达，不唤醒智能体）"],
  ["Uploaded to Google Drive", "已上传至 Google Drive"],
  ["Uploading to Google Drive…", "正在上传至 Google Drive…"],
  ["Failed to upload HTML artifact to Drive", "上传 HTML 产物到 Drive 失败"],
  ["Search Google Drive", "搜索 Google Drive"],
  ["Type absolute path or navigate folders...", "输入绝对路径或浏览文件夹…"],
  ["Select an option...", "选择一个选项…"],
  ["Group name", "分组名称"],
  ["A group with this name already exists.", "已存在同名分组。"],
  ["Migrate with Agent", "使用智能体迁移"],
  ["Snooze for 24 Hours", "暂停提醒 24 小时"],
  ["Don't show this for 2 days", "2 天内不再显示"],
  ["This page isn’t working", "此页面无法正常工作"],
  ["This site can’t be reached", "无法访问此网站"],
  ["The agent was prevented from accessing some sites", "智能体访问部分网站被阻止"],
  ["You should not enter any sensitive information on this site (for example, passwords or credit cards), because it could be stolen by attackers.", "请勿在此网站输入任何敏感信息（例如密码或信用卡号），否则可能被攻击者窃取。"],
  ["Attackers might be able to see the images you're looking at on this site and trick you by modifying them.", "攻击者可能会看到你在此网站浏览的图片，并通过篡改图片对你进行欺骗。"],
  ["View plan", "查看计划"],
  ["Review details", "查看详情"],
  ["Tool arguments", "工具参数"],
  ["Tool Output", "工具输出"],
  ["Session Summary", "会话摘要"],
  ["Code Change Summary", "代码更改摘要"],
  ["Hide from Sidebar", "从侧边栏隐藏"],
  ["Copy debug info", "复制调试信息"],
  ["Reload this window.", "重新加载此窗口。"],
  ["Taking longer than usual to load", "加载耗时比平时更长"],
  ["This may take a few minutes", "这可能需要几分钟"],
  ["Feeds", "动态"],
  ["Quick Start", "快速开始"],
  ["Custom View", "自定义视图"],
  ["View could not be opened", "无法打开视图"],
  ["UI view does not exist.", "UI 视图不存在。"],
  ["Terms of Service & Data Use", "服务条款与数据使用"],
  ["Prohibited Use Policy", "禁止使用政策"],

  // Antigravity 2.37.0 & Native UI Additions
  ["Quoted message", "引用消息"],
  ["Delete project", "删除项目"],
  ["Create a new conversation from the complete local transcript through a selected turn.", "基于截至指定轮次的完整本地会话记录创建新会话分支。"],

  // Antigravity 2.38.0 / API Keys, Banked Resets, Workspace Trust, Computer Use, Live Browser & Native UI
  ["API Keys", "API 密钥"],
  ["Gemini API Key", "Gemini API 密钥"],
  ["Manage API Key", "管理 API 密钥"],
  ["Using your Gemini API key", "正在使用你的 Gemini API 密钥"],
  ["Saved Gemini API key", "已保存 Gemini API 密钥"],
  ["Enter API key", "输入 API 密钥"],
  ["Hide API key", "隐藏 API 密钥"],
  ["Show API key", "显示 API 密钥"],
  ["Delete key", "删除密钥"],
  ["API key saved.", "API 密钥已保存。"],
  ["API key reset.", "API 密钥已重置。"],
  ["API key deleted.", "API 密钥已删除。"],
  ["Resetting...", "正在重置…"],
  ["your Google AI Studio key", "你的 Google AI Studio 密钥"],
  ["your Google AI Studio API key", "你的 Google AI Studio API 密钥"],
  ["Add your Google AI Studio key to use Gemini models at API pricing for chats on this computer.", "添加你的 Google AI Studio 密钥，即可在本机对话中按 API 价格使用 Gemini 模型。"],
  ["to use Gemini models at API pricing for chats on this computer.", "以按 API 价格在本机对话中使用 Gemini 模型。"],
  ["to use Gemini models at API pricing.", "以按 API 价格使用 Gemini 模型。"],
  ["Banked Resets", "配额重置券"],
  ["Covered by Banked Resets", "由配额重置券覆盖"],
  ["Gemini quota restored to 100%!", "Gemini 配额已恢复至 100%！"],
  ["Refill your Gemini limits to 100%. The soonest-expiring reset is used first.", "将你的 Gemini 额度恢复至 100%，将优先使用最快到期的重置券。"],
  ["You still have at least 20% quota remaining. Unused quota won't carry over.", "你当前仍有至少 20% 的剩余额度，未使用的额度不会结转。"],
  ["Your banked reset was applied. You can continue your conversation immediately.", "配额重置券已生效，你可以立即继续当前会话。"],
  ["This project is in Restricted Mode", "此项目处于受限模式"],
  ["This project is in Restricted Mode because it contains an untrusted folder. Customizations from this project (MCP servers, hooks, agents, plugins, environment variables) are blocked until all of its folders are trusted.", "由于包含不受信任的文件夹，此项目当前处于受限模式。在信任其全部文件夹之前，此项目的自定义项（MCP 服务器、钩子、智能体、插件、环境变量）将被阻止。"],
  ["Trust", "信任"],
  ["Stay restricted", "保持受限"],
  ["Couldn't trust this project. Try again.", "无法信任此项目，请重试。"],
  ["Computer app access", "电脑应用访问权限"],
  ["Computer use: app permissions", "电脑操控：应用权限"],
  ["Sensitive action confirmation", "敏感操作确认"],
  ["Apps set to Always can be used in the background without asking; the agent still asks before deleting or sending. Terminals, code editors, password managers and system settings are always blocked.", "设为“始终允许”的应用可在后台无需询问直接使用；但执行删除或发送操作前仍会询问。终端、代码编辑器、密码管理器与系统设置始终被禁止。"],
  ["No apps are set to Always or Never. Choose one when the agent asks to control an app.", "尚未将任何应用设为“始终允许”或“从不允许”。智能体请求控制应用时可进行选择。"],
  ["App permissions are unavailable right now.", "当前无法获取应用权限。"],
  ["App permissions were reset: every app asks again.", "应用权限已重置：所有应用将重新请求确认。"],
  ["Checking app identity…", "正在验证应用身份…"],
  ["Loading what the agent wants to do…", "正在加载智能体计划执行的操作…"],
  ["Agent's description (not verified)", "智能体的说明（未经验证）"],
  ["Deny & Stop", "拒绝并停止"],
  ["Take over myself", "由我接管"],
  ["This request is no longer available.", "此请求已失效。"],
  ["Live browser", "实时浏览器"],
  ["The page shows here once the agent opens one.", "智能体打开网页后将显示在此处。"],
  ["The browser was restarted. Pages that were open, text typed into them and sign-ins from before are gone.", "浏览器已重启。此前打开的页面、输入的文本及登录状态已清除。"],
  ["Approved Sites", "已批准网站"],
  ["Site Access", "网站访问权限"],
  ["Browser File Downloads", "浏览器文件下载"],
  ["Configure the websites the agent can visit or read.", "配置智能体可以访问或读取的网站。"],
  ["One list for all websites the agent can visit or read. Accessible from both General → Permissions and Browser.", "统一管理智能体可访问或读取的所有网站列表，可在“通用 → 权限”与“浏览器”中查看。"],
  ["Allow or block sites from saving files to your computer through the built-in browser.", "允许或阻止网站通过内置浏览器向你的电脑保存文件。"],
  ["Import from Chrome", "从 Chrome 导入"],
  ["Chrome profile", "Chrome 配置文件"],
  ["Select Chrome profile", "选择 Chrome 配置文件"],
  ["Checking Chrome profiles...", "正在检查 Chrome 配置文件…"],
  ["Back to Cookies by Site", "返回按网站查看 Cookie"],
  ["Same conversation each run", "每次运行复用同一会话"],
  ["New conversation each run", "每次运行新建会话"],
  ["Each run continues this automation’s latest unarchived conversation, or starts one if there is none.", "每次运行将续接此自动化任务最近的未归档会话；若不存在则新建会话。"],
  ["in the same conversation", "在同一会话中"],
  ["Change conversation", "切换会话"],
  ["Runs in", "运行于"],
  ["No command.", "无命令。"],
  ["Hide name and email", "隐藏姓名与邮箱"],
  ["Hide your name, email, and profile photo from the greeting, settings, and feedback screens.", "在欢迎语、设置和反馈页面中隐藏你的姓名、邮箱和头像。"],
  ["Instructions and tools", "指令与工具"],
  ["Compacted since the last response; counts update after the next one.", "自上次回复后已压缩上下文，计数将在下一次回复后更新。"],
  ["% used", "% 已用"],
  ["Seasonal touches", "节日氛围特效"],
  ["Hide Seasonal Touches", "隐藏节日氛围特效"],
  ["Hide snow", "隐藏雪花"],
  ["Small holiday details through Jan 1", "截至 1 月 1 日的节日小彩蛋"],
  ["This chat is archived.", "此聊天已归档。"],
  ["Queued for delivery to the agent", "已排队，等待发送给智能体"],
  ["Delivered to agent", "已送达智能体"],
  ["Add Skill", "添加技能"],
  ["Replace Skill", "替换技能"],
  ["Replace", "替换"],
  ["Available in Remote", "远程可用"],
  ["Upload to Remote", "上传至远程"],
  ["A personal skill named", "名为"],
  ["already exists. Replace it with the selected folder?", "的个人技能已存在。要用所选文件夹替换它吗？"],
  ["If your server requires an OAuth redirect URI, register:", "如果服务器需要 OAuth 回调地址，请注册："],
  ["Continue to Sign In", "继续登录"],
  ["Open sign-in page", "打开登录页面"],
  ["Sign in directly on Google.", "直接在 Google 上登录。"],
  ["Your sign-in page was opened in a new browser tab. If your browser blocked the popup, open it directly below.", "登录页面已在新浏览器标签页中打开。如果浏览器拦截了弹窗，请直接点击下方打开。"],
  ["Server did not return a valid authorization URL.", "服务器未返回有效的授权链接。"],
  ["Failed to start sign-in", "启动登录失败"],
  ["Unknown error.", "未知错误。"],
  ["Sign in to an app once and your agent can use it on any device. Newly connected apps are available in new conversations. Open an app to see the account it uses or to disconnect it.", "登录一次应用，你的智能体即可在任意设备上使用。新连接的应用将在新会话中可用。打开应用可查看当前账号或断开连接。"],
  ["Could not load plugin panels.", "无法加载插件面板。"],
  ["Could not load the plugin panel.", "无法加载该插件面板。"],
  ["Plugin panel is stopped.", "插件面板已停止。"],
  ["Personal Agents", "个人智能体"],
  ["Team Agents", "团队智能体"],
  ["Never exposed inside your environment. The proxy injects this secret only on requests to allowed hosts.", "绝不会暴露在环境内部，代理仅在向允许的主机发起请求时注入此密钥。"],
  ["Never exposed inside your environment. Injected by the proxy only on requests to allowed hosts.", "绝不会暴露在环境内部，仅由代理在发往允许主机的请求中注入。"],
  ["Configure global network secrets and environment variables for your cloud environments.", "为云端环境配置全局网络密钥和环境变量。"],
  ["Add variable", "添加变量"],
  ["Configure what the agent can do in local and cloud conversations.", "设置智能体在本地与云端会话中的操作权限。"],
  ["Controls permissions for cloud conversations.", "控制云端会话的操作权限。"],
  ["Cloud", "云端"],
  ["Rate call", "为通话评分"],
  ["Good voice call", "语音通话体验良好"],
  ["Bad voice call", "语音通话体验欠佳"],
  ["Thanks for the feedback", "感谢你的反馈"],
  ["What did you like? Select any that apply (optional).", "你对哪些方面满意？可多选（可选）。"],
  ["What was off? Select any that apply (optional).", "哪些地方体验不佳？可多选（可选）。"],
  ["What did you like about this call? (optional)", "这次通话有哪些让你满意的地方？（可选）"],
  ["Tell us anything else here (optional)", "在这里补充其他反馈（可选）"],
  ["Additional voice call feedback", "补充语音通话反馈"],
  ["Voice dictation error", "语音听写出错"],
  ["Got it done", "顺利完成"],
  ["Clear answers", "回答清晰"],
  ["Fast replies", "响应迅速"],
  ["Natural voice", "语音自然"],
  ["Understood me", "理解准确"],
  ["Accurate", "准确"],
  ["Misheard me", "听错了我的话"],
  ["Cut me off", "打断了我"],
  ["Too slow", "响应太慢"],
  ["Too wordy", "回复太啰嗦"],
  ["Didn't do it", "没有完成任务"],
  ["Made things up", "编造了内容"],
  ["Not responding", "无响应"],
  ["Call dropped", "通话中断"],
  ["Send feedback or report a problem.", "提交反馈或报告问题。"],
  ["Feedback is not available here", "此处暂不支持提交反馈"],
  ["Use /feedback on its own to open the feedback form", "单独输入 /feedback 即可打开反馈表单"],
  ["Update required", "需要更新"],
  ["· Offline", "· 离线"],
  ["Pin Entire Project", "置顶整个项目"],
  ["Unpin Project", "取消置顶项目"],
  ["New Project...", "新建项目…"],
  ["Copy Workspace Name", "复制工作区名称"],
  ["Sort Workspaces", "工作区排序"],
  ["Cannot continue as a new conversation during Battle Mode — end the battle first", "对战模式进行中无法作为新会话继续，请先结束对战"],
  ["Cannot continue a subagent's side question as a new conversation", "无法将子智能体的侧边对话作为新会话继续"],
  ["Cannot continue as a new conversation while side question is running", "侧边对话运行中，暂无法作为新会话继续"],
  ["Creating project…", "正在创建项目…"],
  ["Failed to archive project", "归档项目失败"],
  ["Failed to delete project", "删除项目失败"],
  ["Export artifact", "导出产物"],
  ["Open in Side Panel Preview", "在侧栏预览中打开"],
  ["Brief me on my meetings every morning", "每天早上为我汇总会议安排"],
  ["Catch up on my recent meeting notes", "帮我补上最近的会议纪要"],
  ["Turn a doc into a slide deck", "把文档转成幻灯片"],
  ["Let the agent open URLs, read web pages, and interact with browser content. This gives the agent access to important (and often critical) knowledge and methods of validation, but any browser integration does increase exposure to external malicious parties for security exploits.", "允许智能体打开 URL、阅读网页并与浏览器内容交互。这能让智能体获取重要（甚至关键）的信息和验证手段，但任何浏览器集成都会增加暴露给外部恶意方安全攻击的风险。"]
];

const dedupedPairs = new Map(BASE_PAIRS);
for (const [en, zh] of EXTRA_PAIRS) {
  if (!dedupedPairs.has(en)) {
    dedupedPairs.set(en, zh);
  }
}

const COMMUNITY_RAW = JSON.parse(
  readFileSync(new URL('./community-pairs.json', import.meta.url), 'utf8')
);
for (const [en, zh] of Object.entries(COMMUNITY_RAW)) {
  if (typeof en === 'string' && typeof zh === 'string' && en.trim() && zh.trim() && !dedupedPairs.has(en)) {
    dedupedPairs.set(en, zh);
  }
}

export const BUILTIN_PAIRS = Object.freeze([...dedupedPairs.entries()]);

/**
 * Create a self-contained dynamic translator with hoisted regexes and prefix bucketing.
 * Must stay 100% self-contained because cdp-host.mjs serializes it via .toString().
 */
export function createDynamicTranslator() {
  const reLessSec = /\bless than (?:a|1) second\b/gi;
  const reLessMin = /\bless than a minute\b|<1m/gi;
  const reWeeks = /(\d+)\s*w(?:eeks?)?\b/gi;
  const reDays = /(\d+)\s*d(?:ays?)?\b/gi;
  const reHours = /(\d+)\s*h(?:ours?|r|rs)?\b/gi;
  const reMins = /(\d+)\s*m(?:inutes?|ins?)?\b/gi;
  const reSecs = /(\d+)\s*s(?:econds?|ecs?)?\b/gi;
  const reCommaAnd = /,\s*| and /gi;
  const reSpaces = /\s+/g;
  const reCjkStart = /^[\u4e00-\u9fff]/;

  const formatDuration = raw => String(raw || '')
    .replace(reLessSec, '不到 1 秒')
    .replace(reLessMin, '不到 1 分钟')
    .replace(reWeeks, '$1 周')
    .replace(reDays, '$1 天')
    .replace(reHours, '$1 小时')
    .replace(reMins, '$1 分钟')
    .replace(reSecs, '$1 秒')
    .replace(reCommaAnd, ' ')
    .replace(reSpaces, ' ')
    .trim();

  const joinDuration = (prefix, raw) => {
    const dur = formatDuration(raw);
    return reCjkStart.test(dur) ? `${prefix}${dur}` : `${prefix} ${dur}`;
  };

  const formatLimitName = raw => {
    const lower = String(raw || '').trim().toLowerCase();
    if (lower === 'weekly' || lower === 'weekly limit') return '周额度';
    if (lower === '5-hour' || lower === '5 hour' || lower === 'five-hour' || lower === 'five hour') return '5 小时额度';
    if (lower === 'daily' || lower === 'daily limit') return '今日额度';
    if (lower === 'hourly' || lower === 'hourly limit') return '每小时额度';
    if (lower === 'monthly' || lower === 'monthly limit') return '本月额度';
    return `${String(raw || '').trim()}额度`;
  };

  const uMap = { s: '秒', m: '分钟', h: '小时', d: '天' };
  const amountMap = { some: '部分', all: '全部', most: '大部分' };
  const catMap = { rules: '规则', skills: '技能', mcp: 'MCP', plugins: '插件' };
  const nounMap = { automations: '自动化任务', 'scheduled tasks': '计划任务', sidecars: '扩展服务' };
  const effortMap = { 'Extra High': '极高', XHigh: '极高', Low: '低', Medium: '中', High: '高', Max: '最高' };
  const verbMap = {
    analyzed: '已分析', analyzing: '正在分析', editing: '正在编辑', edited: '已编辑',
    creating: '正在创建', created: '已创建', updating: '正在更新', updated: '已更新',
    deleting: '正在删除', deleted: '已删除', reading: '正在读取', writing: '正在写入',
    wrote: '已写入', listing: '正在列出', listed: '已列出', checking: '正在检查',
    checked: '已检查', viewing: '正在查看', viewed: '已查看', exploring: '正在探索',
    explored: '已探索', invoking: '正在调用', invoked: '已调用', starting: '正在启动',
    started: '已启动', running: '正在运行'
  };
  const stepVerbs = {
    explored: '已探索', exploring: '正在探索', analyzed: '已分析', analyzing: '正在分析',
    read: '已读取', reading: '正在读取', viewed: '已查看', viewing: '正在查看',
    edited: '已编辑', editing: '正在编辑', updated: '已更新', created: '已创建',
    deleted: '已删除', searched: '已搜索', searching: '正在搜索', listed: '已列出',
    ran: '已运行', running: '正在运行', called: '已调用', used: '已使用',
    found: '找到', show: '显示', hide: '隐藏'
  };
  const stepObjects = {
    file: '个文件', files: '个文件', artifact: '个产物', artifacts: '个产物',
    folder: '个文件夹', folders: '个文件夹', directory: '个目录', directories: '个目录',
    command: '条命令', commands: '条命令', tool: '个工具', tools: '个工具',
    search: '次搜索', searches: '次搜索', step: '步', steps: '步',
    match: '条匹配', matches: '条匹配', result: '条结果', results: '条结果',
    line: '行', lines: '行'
  };
  const countUnits = {
    conversation: '个会话', conversations: '个会话', chat: '个聊天', chats: '个聊天',
    step: '步', steps: '步', file: '个文件', files: '个文件',
    folder: '个文件夹', folders: '个文件夹', directory: '个目录', directories: '个目录',
    command: '条命令', commands: '条命令', search: '次搜索', searches: '次搜索',
    line: '行', lines: '行', task: '个任务', tasks: '个任务',
    subagent: '个子智能体', subagents: '个子智能体', agent: '个智能体', agents: '个智能体',
    plugin: '个插件', plugins: '个插件', skill: '项技能', skills: '项技能',
    rule: '条规则', rules: '条规则', hook: '个钩子', hooks: '个钩子',
    server: '台服务器', servers: '台服务器', terminal: '个终端', terminals: '个终端',
    artifact: '个产物', artifacts: '个产物', error: '个错误', errors: '个错误',
    warning: '条警告', warnings: '条警告', result: '条结果', results: '条结果',
    match: '条匹配', matches: '条匹配', account: '个账号', accounts: '个账号',
    draft: '条草稿', drafts: '条草稿', cookie: '个 Cookie', cookies: '个 Cookie',
    question: '个问题', questions: '个问题', update: '条进度', updates: '条进度',
    timer: '个计时器', timers: '个计时器', post: '条消息', posts: '条消息',
    member: '名成员', members: '名成员', frame: '帧', frames: '帧',
    credential: '项凭据', credentials: '项凭据', secret: '项密钥', secrets: '项密钥',
    variable: '个变量', variables: '个变量', bundle: '个套装', bundles: '个套装',
    reply: '条回复', replies: '条回复', comment: '条评论', comments: '条评论',
    person: '人', people: '人', item: '项', items: '项'
  };

  // Bullet / numeric-leading regexes
  const reBulletMeta = /^[·•]\s*(\d+)\s+(updates?|steps?)$/i;
  const reToolsCount = /^(\d+)\s+tools?$/i;
  const reUnitLimit = /^(\d+)([smhd]) limit$/i;
  const reLimitResetsIn = /^(Daily limit|Weekly limit|\d+[smhd] limit),\s*resets in (.+)$/i;
  const reProjects = /^(\d+) projects?$/;
  const reFilesChanged = /^(\d+) Files? With Changes$/;
  const reFilesChangedInline = /^(\d+) files? changed$/i;
  const rePctLeft = /^(\d+(?:\.\d+)?)%\s+left$/i;
  const reRelSec = /^(\d+)\s*(?:s|seconds?)\s+ago$/i;
  const reRelMin = /^(\d+)\s*(?:m|minutes?)\s+ago$/i;
  const reRelHour = /^(\d+)\s*(?:h|hours?)\s+ago$/i;
  const reRelDay = /^(\d+)\s*(?:d|days?)\s+ago$/i;
  const reRelWeek = /^(\d+)\s*(?:w|weeks?)\s+ago$/i;
  const reRelMonth = /^(\d+)\s*(?:mo|months?)\s+ago$/i;
  const reRelYear = /^(\d+)\s*(?:y|years?)\s+ago$/i;
  const reDemoted = /^(\d+) demoted$/i;
  const reExcluded = /^(\d+) excluded$/i;
  const reToolsExcluded = /^(\d+) tools? excluded$/i;
  const reActiveConvs = /^(\d+) active conversations?(?: and (\d+) archived conversations?)?$/i;
  const reArchivedConvs = /^(\d+) archived conversations?$/i;
  const reModelsSelected = /^(\d+) models? selected$/i;
  const reActiveModes = /^(\d+) active modes?$/i;
  const reMcpFailed = /^(\d+) MCP servers? failed to start$/i;
  const reAgentsWorking = /^(\d+) agents? working, live preview unavailable$/i;
  const reHiddenHosts = /^(\d+) hidden hosts?$/;
  const reRows = /^(\d+(?:\s*\/\s*\d+)?) rows?$/;
  const reEarlierFailed = /^(\d+) earlier posts? could not be loaded\.$/;
  const reStepsRatio = /^(\d+\s*\/\s*\d+)\s+steps?$/i;
  const reBrowserSteps = /^(\d+)\s+browser steps?$/;
  const reSubagentsRunning = /^(\d+) subagents? running$/;
  const reBgTasksRunning = /^(\d+) background tasks? running$/;
  const reLinesDiff = /^(\d+) lines? added,\s*(\d+) lines? removed$/;
  const rePlusMatches = /^(\d+\+)\s+match(?:es)?$/i;
  const rePctContext = /^(\d+)% of the context window used$/;
  const reTasksRunning = /^(\d+) tasks? running$/;
  const rePinnedConvs = /^(\d+) pinned conversations?$/;
  const reHelpSide = /^(\d+) Help\s*[·•]\s*(\d+) Side Questions?$/;
  const reSideQuestions = /^(\d+) Side Questions?$/;
  const reUnitMatch = /^(\d+)\s+([A-Za-z]+)$/;
  const reSelectedMatch = /^(\d+)\s+selected$/i;
  const reRunningMatch = /^(\d+)\s+running$/i;
  const reWaitingMatch = /^(\d+)\s+waiting$/i;
  const reUnreadMatch = /^(\d+)\s+unread$/i;
  const reMoreMatch = /^\+?(\d+)\s+more$/i;

  // Alphabetic prefix regexes
  const reAvailableCredits = /^Available AI Credits:\s*(.+)$/i;
  const reAllChanges = /^All changes since (.+)$/;
  const reAgentPerm = /^Agent needs permission to act on (.+)$/;
  const reAddCount = /^Add \((\d+)\)$/;
  const reAddResources = /^Add (Google Drive|GitHub) resources$/;
  const reRevokeAllNotice = /^All (\d+) will be revoked\. The plugin will ask before doing this again\.$/;
  const reAllowedIn = /^Allowed in (?!this conversation$)(.+)$/;
  const reAddingPlugins = /^Adding plugins from (.+)$/;
  const reAddBundle = /^Add bundle (.+)$/;
  const reAndOthers = /^and (\d+) others?$/;
  const reAddLabel = /^Add label for (.+)$/;

  const reSubmitContinue = /^(Submit|Continue) \((.+)\)$/;
  const reConflictsReplace = /^Conflicts with "([\s\S]+)" \(press Enter to replace\)$/;
  const reConflictAssigned = /^Conflict: also assigned to (.+)$/;
  const reConnectingTo = /^Connecting to (.+?)(?:…|\.\.\.)$/;
  const reConnectedTo = /^Connected to (.+)$/;
  const reConnectBrowse = /^Connect your account to browse (Google Drive|GitHub)\.$/;
  const reConflictsAsk = /^Conflicts with your configured Ask permission:\s*(.+)$/;
  const reContextCompacted = /^Context window about (\d+)% full, compacted since the last response$/;
  const reContextFull = /^Context window (\d+)% full$/;
  const reChangesRestart = /^Changes take effect after restarting (.+)\.$/;
  const reCouldNotCookies = /^Could not import cookies for (.+)\.$/;

  const reDownloadsPct = /^Downloads, (\d+)% complete$/;
  const reDeleteCookies = /^Delete cookies for (.+)$/;
  const reDetailsFor = /^Details for (.+)$/;

  const reExploredCombo = /^(Explored|Exploring)\s+(\d+)\s+(files?|search(?:es)?|directories|directory|folders?)(?:,\s*|\s+and\s+)(\d+)\s+(files?|search(?:es)?|directories|directory|folders?)$/i;
  const reEnvVarScope = /^Environment Variable · (.+)$/;
  const reEnvVarUsed = /^Environment variable [“"]([^”"]+)[”"] is already used by (.+) in this scope\. Choose a different (environment variable|network secret) or (delete|replace) the existing credential\.$/;

  const reFixAgent = /^Fix with Agent:\s*(.+)$/;

  const reGoodToSee = /^Good to see you\. What's next\?$/;
  const reGoodToSeeName = /^Good to see you, ([\s\S]+?)\. What's next\?$/;

  const reHiName = /^Hi ([\s\S]+?), what can we get done today\?$/;
  const reHeyName = /^Hey (?!there,)([\s\S]+?), what should we build today\?$/;
  const reHeyThere = /^Hey there, what should we build today\?$/;
  const reHideFromList = /^Hide (.+) from this list$/;
  const reHiddenByPolicy = /^Hidden by policy \((.+)\)\.$/;
  const reHideNonAdmin = /^Hide non-admin \((\d+)\)$/;

  const reLowContrast = /^Low contrast ratio \((.+)\)\. Text may be hard to read\.$/i;
  const reLoadingEarlier = /^Loading earlier posts(?:…|\.\.\.) \((\d+) older\)$/;
  const reLastSeen = /^last seen (\d+)\s*([smhd])\s+ago$/i;

  const reCatTokens = /^(Rules|Skills|MCP|Plugins):\s*([\d,]+)\s*tokens$/i;
  const reMoreOptions = /^More options for (.+)$/;
  const reMoreActions = /^More actions for (.+)$/;
  const reMoveToConv = /^Move this conversation to "([\s\S]+)"\?$/;
  const reMarkedRead = /^Marked (\d+) conversations? as read$/;
  const reMoveToGroup = /^Move to Group:\s*(.+)$/;

  const reNoMsgLastSteps = /^No messages in last (\d+) steps [—·,] [Ll]oad (?:older|more)$/;
  const reNoMcpFound = /^No MCP servers found for "([\s\S]+)"$/;
  const reNoItemsMatch = /^No (automations|scheduled tasks|sidecars) match [“"]([\s\S]+)[”"]\.$/;
  const reNoMatchingLangs = /^No matching languages for "([\s\S]+)"$/;
  const reNoSettingsMatch = /^No settings match [“"]([\s\S]+)[”"]$/;
  const reNoMsgMatchingLoaded = /^No messages matching [“"]([\s\S]+)[”"] in loaded messages\.$/;
  const reNoMsgMatching = /^No messages matching [“"]([\s\S]+)[”"]\.$/;
  const reNetworkSecretScope = /^Network Secret · (.+)$/;
  const reNoCookiesFound = /^No cookies found for (.+) in Chrome\.$/;

  const reOverviewNarrator = /^overview\s+.\s+from the narrator['’]s notes$/i;
  const reOpenSchemeLink = /^Open ([a-z][a-z0-9+.-]*) link\?$/;
  const reOpenPlugin = /^Open the (.+) plugin$/;

  const rePluginName = /^Plugin:\s*(.+)$/;

  const reResetsIn = /^Resets in (.+)$/;
  const reRunningFor = /^Running for (.+)$/i;
  const reRemoveRecent = /^Remove (.+) from Recent$/;
  const reResumeDrafts = /^Resume (\d+) comment drafts?$/;
  const reRevokeAll = /^Revoke all:\s*(.+)$/;
  const reRetryEarlier = /^Retry loading (\d+) earlier posts?$/;
  const reRelaunchScreenRec = /^Relaunch (.+) to finish Screen Recording\.$/;
  const reRequiresConfirm = /^Requires manual confirmation:\s*(.+)$/;
  const reReactWith = /^React with (.+)$/;
  const reRetrySignIn = /^Retry loading sign-in for (.+)$/;
  const reResetCleared = /^Reset \((\d+) cleared\)$/;

  const reSharedWith = /^Shared with:\s*(.+)$/i;
  const reShowMoreCount = /^Show more \((\d+)\)$/i;
  const reShowBreakdowns = /^Show (\d+) breakdowns?$/;
  const reSendFeedback = /^Send feedback as (.+)$/;
  const reSeeAll = /^See all \((\d+)\)$/i;
  const reShowAll = /^Show all \((\d+)\)$/i;
  const reSeeMoreSkills = /^See (\d+) more skills and rules$/i;
  const reSeeMore = /^See (\d+) more$/i;
  const reStepOf = /^Step (\d+) of (\d+)$/;
  const reSkipAll = /^Skip \((.+)\), Skip All \((.+)\)$/;
  const reSshConfig = /^SSH Config \((.+)\)$/;
  const reShowInListAgain = /^Show (.+) in the list again$/;
  const reSelectModelCurrent = /^Select model,\s*current:\s*(.+)$/i;
  const reSelectProjectCurrent = /^Select project,\s*current:\s*(.+)$/i;
  const reShowEarlierPosts = /^Show (\d+) earlier posts? \((\d+) older\)$/;
  const reShowEarlierSteps = /^Show (\d+) earlier steps?$/;
  const reShowNumMore = /^Show (\d+) [Mm]ore$/;
  const reShowingBrowserSteps = /^Showing latest (\d+) browser steps?$/;
  const reShowInSidebar = /^Show in Sidebar \((\d+)\/(\d+)\)$/;
  const reShowAllHidden = /^Show all \((\d+) hidden\)$/;
  const reSavedApiKey = /^Saved Gemini API key ending in (.+)$/;
  const reSelectSidebarItem = /^Select Sidebar Item (\d+)$/;

  const reThoughtFor = /^Thought for (.+)$/i;
  const reThinkingFor = /^Thinking for (.+)$/i;
  const reTaskNotFound = /^Task "([\s\S]+)" not found\.$/;
  const reToUseGemini = /^to use Gemini models at API pricing for chats in (.+?)\.$/;

  const reUseBankedResets = /^Use (\d+) banked resets?\?$/;

  const reViewAll = /^View all \((\d+)\)$/i;
  const reViewHelpAndSide = /^View (\d+) help(?: items)? and (\d+) side questions?$/i;
  const reViewHelp = /^View (\d+) help(?: items)?$/i;
  const reViewSide = /^View (\d+) side questions?$/i;
  const reVersion = /^Version\s+([0-9][0-9A-Za-z._-]*)$/i;

  const reWelcomeBack = /^Welcome back\. Where should we pick up\?$/;
  const reWelcomeBackName = /^Welcome back, ([\s\S]+?)\. Where should we pick up\?$/;
  const reWorkedForMeta = /^Worked for (.+?)\s*[·•]\s*(\d+)\s+(updates?|steps?)$/i;
  const reWorkedFor = /^Worked for (.+)$/i;
  const reWorkingFor = /^Working for (.+)$/i;
  const reWaitingTimers = /^Waiting for (\d+) timers?$/;

  const reYourPlan = /^Your Plan:\s*(.+)$/;
  const reQuotaExact = /^You have used some of your (weekly|5-hour) limit, it will fully refresh in (.+)\.$/;
  const reQuotaUsed = /^You(?:'ve| have) used (some|all|most|\d+%) of your ([^,]+?)(?: limit)?,\s*(?:and )?it will (?:fully )?refresh in (.+?)\.?$/i;
  const reQuotaReached = /^You(?:'ve| have) reached your ([^,]+?)(?: limit)?,\s*(?:and )?it will (?:fully )?refresh in (.+?)\.?$/i;
  const reQuotaUnused = /^You (?:have not|haven't) used any of your ([^.]+?)(?: limit)?\.?$/i;
  const reSigningInOn = /^You're signing in on (.+)\. Your sign-in stays on that machine\.$/;
  const reYesAllowDlRun = /^Yes, allow downloads from (.+) for this run$/;
  const reYesAllowDlConv = /^Yes, allow downloads from (.+) in this conversation$/;
  const reYesAlwaysDl = /^Yes, always allow downloads from (.+)$/;
  const reYesAlwaysAllowConv = /^Yes, and always allow '(.+)' in this conversation$/;
  const reYesAlwaysAllow = /^Yes, and always allow '(.+)'$/;
  const reYesSaveRuleConv = /^Yes, save rule for '(.+)' in this conversation$/;
  const reYesSaveRuleGlobal = /^Yes, save rule for '(.+)' globally$/;
  const reYesAllowConv = /^Yes, allow (.+) in this conversation$/;
  const reYesAlwaysAllowPlain = /^Yes, always allow (.+)$/;
  const reUpgradeHigherPlan = /^You can upgrade to an? higher (.+?) plan to receive the highest rate limits\.$/;

  // Generic post-switch patterns
  const reTaskLogs = /^task logs?$/i;
  const reHasTaskLog = /task logs?/i;
  const reHasDigit = /\d/;
  const reStepFileAction = /^(Analyzed|Analyzing|Editing|Edited|Creating|Created|Updating|Updated|Deleting|Deleted|Reading|Writing|Wrote|Listing|Listed|Checking|Checked|Viewing|Viewed|Exploring|Explored|Invoking|Invoked|Starting|Started|Running)\s+(Task Logs?|[^\r\n]+?\.[a-z0-9]{1,8}(?:\s+#L\d+(?:-\d+)?)?)$/i;
  const reStepSummary = /^([A-Za-z]+)\s+(\d+)\s+([A-Za-z]+)$/;
  const reModelEffort = /^((?:Gemini|Claude|GPT|DeepSeek|Qwen|Llama)\b[^\r\n]{0,48}?)\s+(Extra High|XHigh|Low|Medium|High|Max)$/;

  return function translateDynamic(text) {
    if (!text) return null;
    const ch = text.charCodeAt(0);
    let match;

    if (ch === 0xb7 || ch === 0x2022) {
      if ((match = text.match(reBulletMeta))) {
        return `· ${match[1]} ${match[2].toLowerCase().startsWith('step') ? '步' : '条进度'}`;
      }
      return null;
    }

    if ((ch >= 48 && ch <= 57) || ch === 43) {
      if ((match = text.match(reToolsCount))) return `${match[1]} 个工具`;
      if ((match = text.match(reUnitLimit))) return `${match[1]} ${uMap[match[2].toLowerCase()]}限额`;
      if ((match = text.match(reLimitResetsIn))) {
        const m = match[1].trim().match(reUnitLimit);
        const head = m ? `${m[1]} ${uMap[m[2].toLowerCase()]}限额` : match[1].trim();
        return `${head}，${formatDuration(match[2])}后重置`;
      }
      if ((match = text.match(reProjects))) return `${match[1]} 个项目`;
      if ((match = text.match(reFilesChanged))) return `${match[1]} 个文件有更改`;
      if ((match = text.match(reFilesChangedInline))) return `${match[1]} 个文件已更改`;
      if ((match = text.match(rePctLeft))) return `剩余 ${match[1]}%`;
      if ((match = text.match(reRelSec))) return `${match[1]} 秒前`;
      if ((match = text.match(reRelMin))) return `${match[1]} 分钟前`;
      if ((match = text.match(reRelHour))) return `${match[1]} 小时前`;
      if ((match = text.match(reRelDay))) return `${match[1]} 天前`;
      if ((match = text.match(reRelWeek))) return `${match[1]} 周前`;
      if ((match = text.match(reRelMonth))) return `${match[1]} 个月前`;
      if ((match = text.match(reRelYear))) return `${match[1]} 年前`;
      if ((match = text.match(reDemoted))) return `${match[1]} 项已降级`;
      if ((match = text.match(reExcluded))) return `${match[1]} 项已排除`;
      if ((match = text.match(reToolsExcluded))) return `已排除 ${match[1]} 个工具`;
      if ((match = text.match(reActiveConvs))) {
        return match[2] ? `${match[1]} 个进行中会话和 ${match[2]} 个已归档会话` : `${match[1]} 个进行中会话`;
      }
      if ((match = text.match(reArchivedConvs))) return `${match[1]} 个已归档会话`;
      if ((match = text.match(reModelsSelected))) return `已选择 ${match[1]} 个模型`;
      if ((match = text.match(reActiveModes))) return `已启用 ${match[1]} 个模式`;
      if ((match = text.match(reMcpFailed))) return `${match[1]} 个 MCP 服务器启动失败`;
      if ((match = text.match(reAgentsWorking))) return `${match[1]} 个智能体正在工作，实时预览不可用`;
      if ((match = text.match(reHiddenHosts))) return `${match[1]} 台已隐藏主机`;
      if ((match = text.match(reRows))) return `${match[1]} 行`;
      if ((match = text.match(reEarlierFailed))) return `有 ${match[1]} 条更早消息未能加载。`;
      if ((match = text.match(reStepsRatio))) return `${match[1]} 步`;
      if ((match = text.match(reBrowserSteps))) return `${match[1]} 个浏览器步骤`;
      if ((match = text.match(reSubagentsRunning))) return `${match[1]} 个子智能体运行中`;
      if ((match = text.match(reBgTasksRunning))) return `${match[1]} 个后台任务运行中`;
      if ((match = text.match(reLinesDiff))) return `新增 ${match[1]} 行，删除 ${match[2]} 行`;
      if ((match = text.match(rePlusMatches))) return `${match[1]} 条匹配`;
      if ((match = text.match(rePctContext))) return `已使用 ${match[1]}% 的上下文窗口`;
      if ((match = text.match(reTasksRunning))) return `${match[1]} 个任务运行中`;
      if ((match = text.match(rePinnedConvs))) return `${match[1]} 个置顶会话`;
      if ((match = text.match(reHelpSide))) return `${match[1]} 条帮助 · ${match[2]} 个侧边对话`;
      if ((match = text.match(reSideQuestions))) return `${match[1]} 个侧边对话`;
      if ((match = text.match(reUnitMatch))) {
        const unit = countUnits[match[2].toLowerCase()];
        if (unit) return `${match[1]} ${unit}`;
      }
      if ((match = text.match(reSelectedMatch))) return `已选 ${match[1]} 项`;
      if ((match = text.match(reRunningMatch))) return `${match[1]} 个运行中`;
      if ((match = text.match(reWaitingMatch))) return `${match[1]} 项待处理`;
      if ((match = text.match(reUnreadMatch))) return `${match[1]} 条未读`;
      if ((match = text.match(reMoreMatch))) return `还有 ${match[1]} 项`;
      return null;
    }

    const c0 = ch | 32;
    switch (c0) {
      case 97: // 'a'
        if ((match = text.match(reAvailableCredits))) return `可用 AI 积分：${match[1]}`;
        if ((match = text.match(reAllChanges))) return `自 ${match[1]} 以来的所有更改`;
        if ((match = text.match(reAgentPerm))) return `智能体需要权限以操作 ${match[1]}`;
        if ((match = text.match(reAddCount))) return `添加 (${match[1]})`;
        if ((match = text.match(reAddResources))) return `添加 ${match[1]} 资源`;
        if ((match = text.match(reRevokeAllNotice))) return `将撤销全部 ${match[1]} 项权限。之后此插件在执行相关操作前会重新向你询问。`;
        if ((match = text.match(reAllowedIn))) return `已在 ${match[1]} 中允许`;
        if ((match = text.match(reAddingPlugins))) return `正在从 ${match[1]} 添加插件`;
        if ((match = text.match(reAddBundle))) return `添加套装 ${match[1]}`;
        if ((match = text.match(reAndOthers))) return `以及其他 ${match[1]} 人`;
        if ((match = text.match(reAddLabel))) return `为 ${match[1]} 添加标签`;
        break;
      case 99: // 'c'
        if ((match = text.match(reSubmitContinue))) return `继续 (${match[2]})`;
        if ((match = text.match(reConflictsReplace))) return `与“${match[1]}”冲突（按 Enter 替换）`;
        if ((match = text.match(reConflictAssigned))) return `冲突：同时分配给了 ${match[1]}`;
        if ((match = text.match(reConnectingTo))) return `正在连接到 ${match[1]}…`;
        if ((match = text.match(reConnectedTo))) return `已连接到 ${match[1]}`;
        if ((match = text.match(reConnectBrowse))) return `关联账号以浏览 ${match[1]}。`;
        if ((match = text.match(reConflictsAsk))) return `与你配置的“始终询问”权限冲突：${match[1]}`;
        if ((match = text.match(reContextCompacted))) return `上下文窗口已用约 ${match[1]}%，自上次回复后已压缩`;
        if ((match = text.match(reContextFull))) return `上下文窗口已用 ${match[1]}%`;
        if ((match = text.match(reChangesRestart))) return `重启 ${match[1]} 后更改生效。`;
        if ((match = text.match(reCouldNotCookies))) return `无法导入 ${match[1]} 的 Cookie。`;
        break;
      case 100: // 'd'
        if ((match = text.match(reLimitResetsIn))) return `每日限额，${formatDuration(match[2])}后重置`;
        if ((match = text.match(reDownloadsPct))) return `下载（已完成 ${match[1]}%）`;
        if ((match = text.match(reDeleteCookies))) return `删除 ${match[1]} 的 Cookie`;
        if ((match = text.match(reDetailsFor))) return `${match[1]} 详情`;
        break;
      case 101: // 'e'
        if ((match = text.match(reExploredCombo))) {
          const verb = match[1].toLowerCase() === 'exploring' ? '正在探索' : '已探索';
          const u1 = stepObjects[match[3].toLowerCase()];
          const u2 = stepObjects[match[5].toLowerCase()];
          if (u1 && u2) return `${verb} ${match[2]} ${u1}、${match[4]} ${u2}`;
        }
        if ((match = text.match(reEnvVarScope))) return `环境变量 · ${match[1]}`;
        if ((match = text.match(reEnvVarUsed))) {
          const kind = match[3] === 'network secret' ? '网络密钥' : '环境变量';
          const action = match[4] === 'replace' ? '替换' : '删除';
          return `环境变量“${match[1]}”已被此作用域中的 ${match[2]} 占用。请更换其他${kind}，或${action}现有凭据。`;
        }
        break;
      case 102: // 'f'
        if ((match = text.match(reFixAgent))) return `使用智能体修复：${match[1]}`;
        break;
      case 103: // 'g'
        if (reGoodToSee.test(text)) return '很高兴见到你，接下来做什么？';
        if ((match = text.match(reGoodToSeeName))) return `很高兴见到你，${match[1]}，接下来做什么？`;
        break;
      case 104: // 'h'
        if ((match = text.match(reHiName))) return `你好，${match[1]}，今天想完成什么？`;
        if ((match = text.match(reHeyName))) return `你好，${match[1]}，今天想构建什么？`;
        if (reHeyThere.test(text)) return '你好，今天想构建什么？';
        if ((match = text.match(reHideFromList))) return `从此列表中隐藏 ${match[1]}`;
        if ((match = text.match(reHiddenByPolicy))) return `已按策略隐藏（${match[1]}）。`;
        if ((match = text.match(reHideNonAdmin))) return `隐藏非管理员 (${match[1]})`;
        break;
      case 108: // 'l'
        if ((match = text.match(reLowContrast))) return `对比度过低（${match[1]}），文字可能难以辨认。`;
        if ((match = text.match(reLoadingEarlier))) return `正在加载更早消息…（还有 ${match[1]} 条较早消息）`;
        if ((match = text.match(reLastSeen))) return `${match[1]} ${uMap[match[2].toLowerCase()]}前活跃`;
        break;
      case 109: // 'm'
        if ((match = text.match(reCatTokens))) return `${catMap[match[1].toLowerCase()]}：${match[2]} tokens`;
        if ((match = text.match(reMoreOptions))) return `${match[1]} 的更多选项`;
        if ((match = text.match(reMoreActions))) return `${match[1]} 的更多操作`;
        if ((match = text.match(reMoveToConv))) return `要将此对话移至“${match[1]}”吗？`;
        if ((match = text.match(reMarkedRead))) return `已将 ${match[1]} 个对话标为已读`;
        if ((match = text.match(reMoveToGroup))) return `移动到分组：${match[1]}`;
        break;
      case 110: // 'n'
        if ((match = text.match(reNoMsgLastSteps))) return `最近 ${match[1]} 步内无消息 · 加载更早消息`;
        if ((match = text.match(reNoMcpFound))) return `未找到与“${match[1]}”匹配的 MCP 服务器`;
        if ((match = text.match(reNoItemsMatch))) return `没有匹配“${match[2]}”的${nounMap[match[1]]}。`;
        if ((match = text.match(reNoMatchingLangs))) return `未找到与“${match[1]}”匹配的语言`;
        if ((match = text.match(reNoSettingsMatch))) return `未找到与“${match[1]}”匹配的设置`;
        if ((match = text.match(reNoMsgMatchingLoaded))) return `在已加载消息中未找到与“${match[1]}”匹配的内容。`;
        if ((match = text.match(reNoMsgMatching))) return `未找到与“${match[1]}”匹配的消息。`;
        if ((match = text.match(reNetworkSecretScope))) return `网络密钥 · ${match[1]}`;
        if ((match = text.match(reNoCookiesFound))) return `在 Chrome 中未找到 ${match[1]} 的 Cookie。`;
        break;
      case 111: // 'o'
        if (reOverviewNarrator.test(text)) return '概览 - 来自旁白笔记';
        if ((match = text.match(reOpenSchemeLink))) return `打开 ${match[1]} 链接？`;
        if ((match = text.match(reOpenPlugin))) return `打开 ${match[1]} 插件`;
        break;
      case 112: // 'p'
        if ((match = text.match(reCatTokens))) return `${catMap[match[1].toLowerCase()]}：${match[2]} tokens`;
        if ((match = text.match(rePluginName))) return `插件：${match[1]}`;
        break;
      case 114: // 'r'
        if ((match = text.match(reResetsIn))) return `${formatDuration(match[1])}后重置`;
        if ((match = text.match(reRunningFor))) return joinDuration('已运行', match[1]);
        if ((match = text.match(reCatTokens))) return `${catMap[match[1].toLowerCase()]}：${match[2]} tokens`;
        if ((match = text.match(reRemoveRecent))) return `从最近使用中移除 ${match[1]}`;
        if ((match = text.match(reResumeDrafts))) return `继续编辑 ${match[1]} 条评论草稿`;
        if ((match = text.match(reRevokeAll))) return `全部撤销：${match[1]}`;
        if ((match = text.match(reRetryEarlier))) return `重试加载 ${match[1]} 条更早消息`;
        if ((match = text.match(reRelaunchScreenRec))) return `重启 ${match[1]} 以完成屏幕录制授权。`;
        if ((match = text.match(reRequiresConfirm))) return `需要手动确认：${match[1]}`;
        if ((match = text.match(reReactWith))) return `使用 ${match[1]} 回应`;
        if ((match = text.match(reRetrySignIn))) return `重试加载 ${match[1]} 的登录`;
        if ((match = text.match(reResetCleared))) return `重置（已清除 ${match[1]} 项）`;
        break;
      case 115: // 's'
        if ((match = text.match(reSharedWith))) return `共享额度模型：${match[1]}`;
        if ((match = text.match(reShowMoreCount))) return `显示更多 (${match[1]})`;
        if ((match = text.match(reShowBreakdowns))) return `显示 ${match[1]} 项明细`;
        if ((match = text.match(reSendFeedback))) return `以 ${match[1]} 提交反馈`;
        if ((match = text.match(reSeeAll))) return `查看全部 (${match[1]})`;
        if ((match = text.match(reShowAll))) return `显示全部 (${match[1]})`;
        if ((match = text.match(reCatTokens))) return `${catMap[match[1].toLowerCase()]}：${match[2]} tokens`;
        if ((match = text.match(reSeeMoreSkills))) return `再查看 ${match[1]} 个技能与规则`;
        if ((match = text.match(reSeeMore))) return `再看 ${match[1]} 项`;
        if ((match = text.match(reStepOf))) return `第 ${match[1]} 步，共 ${match[2]} 步`;
        if ((match = text.match(reSkipAll))) return `跳过 (${match[1]})，全部跳过 (${match[2]})`;
        if ((match = text.match(reSubmitContinue))) return `提交 (${match[2]})`;
        if ((match = text.match(reSshConfig))) return `SSH 配置（${match[1]}）`;
        if ((match = text.match(reShowInListAgain))) return `重新在列表中显示 ${match[1]}`;
        if ((match = text.match(reSelectModelCurrent))) return `选择模型，当前：${match[1]}`;
        if ((match = text.match(reSelectProjectCurrent))) return `选择项目，当前：${match[1]}`;
        if ((match = text.match(reShowEarlierPosts))) return `显示更早的 ${match[1]} 条消息（还有 ${match[2]} 条较早消息）`;
        if ((match = text.match(reShowEarlierSteps))) return `显示更早的 ${match[1]} 步`;
        if ((match = text.match(reShowNumMore))) return `显示其余 ${match[1]} 项`;
        if ((match = text.match(reShowingBrowserSteps))) return `显示最近 ${match[1]} 个浏览器步骤`;
        if ((match = text.match(reShowInSidebar))) return `在侧边栏中显示 (${match[1]}/${match[2]})`;
        if ((match = text.match(reShowAllHidden))) return `显示全部（已隐藏 ${match[1]} 项）`;
        if ((match = text.match(reSavedApiKey))) return `已保存尾号为 ${match[1]} 的 Gemini API 密钥`;
        if ((match = text.match(reSelectSidebarItem))) return `切换到侧栏第 ${match[1]} 项`;
        break;
      case 116: // 't'
        if ((match = text.match(reThoughtFor))) return joinDuration('思考了', match[1]);
        if ((match = text.match(reThinkingFor))) return joinDuration('正在思考', match[1]);
        if ((match = text.match(reTaskNotFound))) return `未找到任务“${match[1]}”。`;
        if ((match = text.match(reToUseGemini))) return `以按 API 价格在 ${match[1]} 中使用 Gemini 模型。`;
        break;
      case 117: // 'u'
        if ((match = text.match(reUseBankedResets))) return `使用 ${match[1]} 次配额重置券？`;
        break;
      case 118: // 'v'
        if ((match = text.match(reViewAll))) return `查看全部 (${match[1]})`;
        if ((match = text.match(reViewHelpAndSide))) return `查看 ${match[1]} 条帮助和 ${match[2]} 个侧边对话`;
        if ((match = text.match(reViewHelp))) return `查看 ${match[1]} 条帮助`;
        if ((match = text.match(reViewSide))) return `查看 ${match[1]} 个侧边对话`;
        if ((match = text.match(reVersion))) return `版本 ${match[1]}`;
        break;
      case 119: // 'w'
        if ((match = text.match(reLimitResetsIn))) return `周限额，${formatDuration(match[2])}后重置`;
        if (reWelcomeBack.test(text)) return '欢迎回来，我们从哪里继续？';
        if ((match = text.match(reWelcomeBackName))) return `欢迎回来，${match[1]}，我们从哪里继续？`;
        if ((match = text.match(reWorkedForMeta))) {
          const tail = match[3].toLowerCase().startsWith('step') ? `${match[2]} 步` : `${match[2]} 条进度`;
          return `${joinDuration('已工作', match[1])} · ${tail}`;
        }
        if ((match = text.match(reWorkedFor))) return joinDuration('已工作', match[1]);
        if ((match = text.match(reWorkingFor))) return joinDuration('正在工作', match[1]);
        if ((match = text.match(reWaitingTimers))) return `等待 ${match[1]} 个计时器`;
        break;
      case 121: // 'y'
        if ((match = text.match(reYourPlan))) return `当前套餐：${match[1]}`;
        if ((match = text.match(reQuotaExact))) return `${match[1] === 'weekly' ? '周额度' : '5 小时额度'}将在 ${formatDuration(match[2])}后重置。`;
        if ((match = text.match(reQuotaUsed))) {
          const amount = amountMap[match[1].toLowerCase()] || ` ${match[1]} 的`;
          return `你已使用${amount}${formatLimitName(match[2])}，将在 ${formatDuration(match[3])}后完全恢复。`;
        }
        if ((match = text.match(reQuotaReached))) return `你已达到${formatLimitName(match[1])}上限，将在 ${formatDuration(match[2])}后完全恢复。`;
        if ((match = text.match(reQuotaUnused))) return `你尚未使用${formatLimitName(match[1])}。`;
        if ((match = text.match(reSigningInOn))) return `你正在登录 ${match[1]}。登录状态仅保存在该机器上。`;
        if ((match = text.match(reYesAllowDlRun))) return `是，本次允许从 ${match[1]} 下载`;
        if ((match = text.match(reYesAllowDlConv))) return `是，在本会话中允许从 ${match[1]} 下载`;
        if ((match = text.match(reYesAlwaysDl))) return `是，始终允许从 ${match[1]} 下载`;
        if ((match = text.match(reYesAlwaysAllowConv))) return `是，并在本会话中始终允许 '${match[1]}'`;
        if ((match = text.match(reYesAlwaysAllow))) return `是，并始终允许 '${match[1]}'`;
        if ((match = text.match(reYesSaveRuleConv))) return `是，在本会话中为 '${match[1]}' 保存规则`;
        if ((match = text.match(reYesSaveRuleGlobal))) return `是，全局为 '${match[1]}' 保存规则`;
        if ((match = text.match(reYesAllowConv))) return `是，在本会话中允许 ${match[1]}`;
        if ((match = text.match(reYesAlwaysAllowPlain))) return `是，始终允许 ${match[1]}`;
        if ((match = text.match(reUpgradeHigherPlan))) return `可升级至更高阶的 ${match[1]} 套餐以获得最高速率额度。`;
        break;
    }

    if ((text.indexOf('.') !== -1 || reHasTaskLog.test(text)) && (match = text.match(reStepFileAction))) {
      const verb = verbMap[match[1].toLowerCase()];
      const target = reTaskLogs.test(match[2]) ? '任务日志' : match[2];
      if (verb) return `${verb} ${target}`;
    }

    if (reHasDigit.test(text) && (match = text.match(reStepSummary))) {
      const verb = stepVerbs[match[1].toLowerCase()];
      const obj = stepObjects[match[3].toLowerCase()];
      if (verb && obj) return `${verb} ${match[2]} ${obj}`;
    }

    if ((c0 === 103 || c0 === 99 || c0 === 100 || c0 === 113 || c0 === 108) && (match = text.match(reModelEffort))) {
      return `${match[1]} ${effortMap[match[2]]}`;
    }

    return null;
  };
}

export const translateDynamic = createDynamicTranslator();

/**
 * Merge built-in pairs with user custom dictionary entries (custom overrides built-in).
 */
export function mergeDictionaryPairs(customPairs = []) {
  const map = new Map(BUILTIN_PAIRS);
  if (Array.isArray(customPairs)) {
    for (const entry of customPairs) {
      if (!Array.isArray(entry) || entry.length < 2) continue;
      const [en, zh] = entry;
      if (typeof en === 'string' && typeof zh === 'string' && en.trim() && zh.trim()) {
        map.set(en.trim(), zh.trim());
      }
    }
  }
  return [...map.entries()];
}
