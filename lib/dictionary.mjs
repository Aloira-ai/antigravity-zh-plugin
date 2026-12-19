/**
 * Built-in Simplified Chinese UI dictionary for Antigravity 2.0.
 *
 * Derived from:
 * - WhiteBr1ck/agy-powertools (lib/native-i18n.js) — Copyright (c) 2026 WhiteBr1ck, MIT
 * - zhangsubo/antigravity-chinese-patch (locales/src/) — Copyright (c) 2026 TeacherXuAI, MIT
 * - guuguo/antigravity-zh-launcher (dynamic greeting/pattern conventions) — Copyright (c) 2026 guuguo, MIT
 */
import { readFileSync } from 'node:fs';

function loadPairsJson(relativePath) {
  return JSON.parse(readFileSync(new URL(relativePath, import.meta.url), 'utf8'));
}

const dedupedPairs = new Map();
for (const file of ['./base-pairs.json', './extra-pairs.json', './community-pairs.json']) {
  const raw = loadPairsJson(file);
  for (const [en, zh] of Object.entries(raw)) {
    if (typeof en === 'string' && typeof zh === 'string' && en.trim() && zh.trim() && !dedupedPairs.has(en)) {
      dedupedPairs.set(en, zh);
    }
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
  const reNewCount = /^(\d+) new$/;
  const reNewAgentsAvail = /^(\d+) new agents? available$/;
  const reNewTeamAgentsAvail = /^(\d+) new team agents? available$/;
  const reEarlierUpdates = /^(\d+) earlier updates?$/;
  const reStatusUpdates = /^(\d+) status updates?$/;
  const reInvitesCount = /^(\d+) invites?$/;
  const reAgentInvitations = /^(\d+) agent invitations?$/;
  const reProjectInvitations = /^(\d+) project invitations?$/;
  const reItemsSelected = /^(\d+) items? selected$/;
  const reRuleItemsSelected = /^(\d+) rule items? from selected apps$/;
  const reRecentLocalSessions = /^(\d+) recent local sessions? from the last 30 days$/;
  const reSkippedChats = /^(\d+) chats? (?:was|were) already imported and (?:was|were) skipped\.$/;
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
  const reAddedServerFailedStart = /^Added (.+), but it failed to start$/;

  const reBlockedSlowEmbed = /^Blocked or slow to embed\. Open it in (.+?)\.?$/;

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
  const reChangesRelaunch = /^Changes take effect after relaunching (.+)\.$/;
  const reCollapseStatusUpdates = /^Collapse (\d+) status updates?$/;
  const reCombinedAttachLimit = /^Combined attachments can't exceed ([0-9.,]+\s*[KMGT]?B) per message\.$/;
  const reCouldNotCookies = /^Could not import cookies for (.+)\.$/;

  const reDownloadsPct = /^Downloads, (\d+)% complete$/;
  const reDeleteCookies = /^Delete cookies for (.+)$/;
  const reDeclineInvite = /^Decline invitation to (.+)$/;
  const reDetailsFor = /^Details for (.+)$/;
  const reDirectUploadLimits = /^Direct upload limits: up to (\d+) files? and ([0-9.,]+\s*[KMGT]?B) per message, or ([\d,]+) files per folder\.$/;

  const reExploredCombo = /^(Explored|Exploring)\s+(\d+)\s+(files?|search(?:es)?|directories|directory|folders?)(?:,\s*|\s+and\s+)(\d+)\s+(files?|search(?:es)?|directories|directory|folders?)$/i;
  const reExpandEarlierUpdates = /^Expand (\d+) earlier updates?$/;
  const reExpandStatusUpdates = /^Expand (\d+) status updates?$/;
  const reEnvVarScope = /^Environment Variable · (.+)$/;
  const reEnvVarUsed = /^Environment variable [“"]([^”"]+)[”"] is already used by (.+) in this scope\. Choose a different (environment variable|network secret) or (delete|replace) the existing credential\.$/;

  const reFixAgent = /^Fix with Agent:\s*(.+)$/;
  const reFailedRelaunch = /^Failed to relaunch (.+)\. Please relaunch manually\.$/;
  const reFoundApps = /^Found (.+) on this computer\.$/;

  const reGoodToSee = /^Good to see you\. What's next\?$/;
  const reGoodToSeeName = /^Good to see you, ([\s\S]+?)\. What's next\?$/;

  const reHiName = /^Hi ([\s\S]+?), what can we get done today\?$/;
  const reHeyName = /^Hey (?!there,)([\s\S]+?), what should we build today\?$/;
  const reHeyThere = /^Hey there, what should we build today\?$/;
  const reHideFromList = /^Hide (.+) from this list$/;
  const reHiddenByPolicy = /^Hidden by policy \((.+)\)\.$/;
  const reHideNonAdmin = /^Hide non-admin \((\d+)\)$/;

  const reInvitedBy = /^Invited by (.+)$/;
  const reImportedItems = /^Imported (\d+) items? into Antigravity\.$/;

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
  const reOpenAutomationDetails = /^Open (.+) automation details$/;

  const rePluginName = /^Plugin:\s*(.+)$/;
  const reProceedWithComments = /^Proceed with implementation plan and (\d+) comments?$/;
  const rePreparingToolCalls = /^Preparing tool calls \((\d+)\)$/;
  const rePluginsEnvOffline = /^Plugins environment: (.+) \(Offline\)$/;
  const rePluginsEnvLabel = /^Plugins environment: (.+)$/;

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
  const reReviewComments = /^Review (\d+) comments?$/;

  const reSharedWith = /^Shared with:\s*(.+)$/i;
  const reScrollBottomUnread = /^Scroll to Bottom \((\d+) unread\)$/;
  const reSwitchTo = /^Switch to (.+)$/;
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
  const reFileExceedsLimit = /^This file exceeds the ([0-9.,]+\s*[KMGT]?B) upload limit\.$/;
  const reFolderFileCountLimit = /^The folder "(.+)" exceeds the ([\d,]+) files? upload limit\.$/;
  const reFolderSizeLimit = /^The folder "(.+)" exceeds the ([0-9.,]+\s*[KMGT]?B) upload limit\.$/;
  const reFolderDepthLimit = /^The folder "(.+)" is nested deeper than (\d+) levels?\.$/;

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
  const reAttachCountLimit = /^You can attach up to (\d+) files? per message\.$/;
  const reUpdateInterruptResume = /^You have (\d+) conversations in progress\. Updating will interrupt them, and they will automatically resume once the update completes\.$/;
  const reUpdateCancelManual = /^You have (\d+) conversations in progress\. Updating will cancel them and you'll need to manually restart them\.$/;

  // Generic post-switch patterns
  const reBlockedByOrgPolicy = /^(.+) blocked by organization policy$/;
  const reBrowserCuaDisabled = /^(.+) can't be controlled by Computer Use\. Browser Use is disabled by your organization's administrator\.$/;
  const reBrowserCuaUnavailable = /^(.+) can't be controlled by Computer Use\. Browser Use isn't available to handle web pages right now\.$/;
  const reBrowserCuaSetup = /^(.+) can't be controlled by Computer Use\. Set up Browser Use in Browser Settings to handle web pages\.$/;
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
      if ((match = text.match(reNewCount))) return `${match[1]} 个新增`;
      if ((match = text.match(reNewAgentsAvail))) return `有 ${match[1]} 个新增智能体可用`;
      if ((match = text.match(reNewTeamAgentsAvail))) return `有 ${match[1]} 个新增团队智能体可用`;
      if ((match = text.match(reEarlierUpdates))) return `${match[1]} 条较早状态更新`;
      if ((match = text.match(reStatusUpdates))) return `${match[1]} 条状态更新`;
      if ((match = text.match(reInvitesCount))) return `${match[1]} 条邀请`;
      if ((match = text.match(reAgentInvitations))) return `${match[1]} 条智能体邀请`;
      if ((match = text.match(reProjectInvitations))) return `${match[1]} 条项目邀请`;
      if ((match = text.match(reItemsSelected))) return `已选 ${match[1]} 项`;
      if ((match = text.match(reRuleItemsSelected))) return `来自所选应用的 ${match[1]} 条规则`;
      if ((match = text.match(reRecentLocalSessions))) return `最近 30 天内的 ${match[1]} 个本地会话`;
      if ((match = text.match(reSkippedChats))) return `已跳过 ${match[1]} 个先前已导入的对话。`;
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
        if ((match = text.match(reAddedServerFailedStart))) return `已添加 ${match[1]}，但启动失败`;
        break;
      case 98: // 'b'
        if ((match = text.match(reBlockedSlowEmbed))) return `无法内嵌或加载过慢，请在 ${match[1]} 中打开。`;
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
        if ((match = text.match(reChangesRelaunch))) return `重新启动 ${match[1]} 后更改生效。`;
        if ((match = text.match(reCollapseStatusUpdates))) return `收起 ${match[1]} 条状态更新`;
        if ((match = text.match(reCombinedAttachLimit))) return `每条消息的附件总大小不能超过 ${match[1]}。`;
        if ((match = text.match(reCouldNotCookies))) return `无法导入 ${match[1]} 的 Cookie。`;
        break;
      case 100: // 'd'
        if ((match = text.match(reLimitResetsIn))) return `每日限额，${formatDuration(match[2])}后重置`;
        if ((match = text.match(reDownloadsPct))) return `下载（已完成 ${match[1]}%）`;
        if ((match = text.match(reDeleteCookies))) return `删除 ${match[1]} 的 Cookie`;
        if ((match = text.match(reDeclineInvite))) return `拒绝加入 ${match[1]} 的邀请`;
        if ((match = text.match(reDetailsFor))) return `${match[1]} 详情`;
        if ((match = text.match(reDirectUploadLimits))) return `直接上传限制：每条消息最多 ${match[1]} 个文件且总计不超过 ${match[2]}，或单个文件夹最多 ${match[3]} 个文件。`;
        break;
      case 101: // 'e'
        if ((match = text.match(reExploredCombo))) {
          const verb = match[1].toLowerCase() === 'exploring' ? '正在探索' : '已探索';
          const u1 = stepObjects[match[3].toLowerCase()];
          const u2 = stepObjects[match[5].toLowerCase()];
          if (u1 && u2) return `${verb} ${match[2]} ${u1}、${match[4]} ${u2}`;
        }
        if ((match = text.match(reExpandEarlierUpdates))) return `展开 ${match[1]} 条较早状态更新`;
        if ((match = text.match(reExpandStatusUpdates))) return `展开 ${match[1]} 条状态更新`;
        if ((match = text.match(reEnvVarScope))) return `环境变量 · ${match[1]}`;
        if ((match = text.match(reEnvVarUsed))) {
          const kind = match[3] === 'network secret' ? '网络密钥' : '环境变量';
          const action = match[4] === 'replace' ? '替换' : '删除';
          return `环境变量“${match[1]}”已被此作用域中的 ${match[2]} 占用。请更换其他${kind}，或${action}现有凭据。`;
        }
        break;
      case 102: // 'f'
        if ((match = text.match(reFixAgent))) return `使用智能体修复：${match[1]}`;
        if ((match = text.match(reFailedRelaunch))) return `无法重新启动 ${match[1]}，请手动重启。`;
        if ((match = text.match(reFoundApps))) return `在此电脑上检测到 ${match[1]}。`;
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
      case 105: // 'i'
        if ((match = text.match(reInvitedBy))) return `由 ${match[1]} 邀请`;
        if ((match = text.match(reImportedItems))) return `已将 ${match[1]} 项导入 Antigravity。`;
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
        if ((match = text.match(reOpenAutomationDetails))) return `打开 ${match[1]} 自动化详情`;
        break;
      case 112: // 'p'
        if ((match = text.match(reCatTokens))) return `${catMap[match[1].toLowerCase()]}：${match[2]} tokens`;
        if ((match = text.match(rePluginName))) return `插件：${match[1]}`;
        if ((match = text.match(reProceedWithComments))) return `附带 ${match[1]} 条评论继续执行实施计划`;
        if ((match = text.match(rePreparingToolCalls))) return `正在准备工具调用（${match[1]}）`;
        if ((match = text.match(rePluginsEnvOffline))) return `插件环境：${match[1]}（离线）`;
        if ((match = text.match(rePluginsEnvLabel))) return `插件环境：${match[1]}`;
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
        if ((match = text.match(reReviewComments))) return `审阅 ${match[1]} 条评论`;
        break;
      case 115: // 's'
        if ((match = text.match(reSharedWith))) return `共享额度模型：${match[1]}`;
        if ((match = text.match(reScrollBottomUnread))) return `回到底部（${match[1]} 条未读）`;
        if ((match = text.match(reSwitchTo))) return `切换至 ${match[1]}`;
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
        if ((match = text.match(reFileExceedsLimit))) return `此文件超出了 ${match[1]} 的上传大小限制。`;
        if ((match = text.match(reFolderFileCountLimit))) return `文件夹“${match[1]}”超出了 ${match[2]} 个文件的上传数量限制。`;
        if ((match = text.match(reFolderSizeLimit))) return `文件夹“${match[1]}”超出了 ${match[2]} 的上传大小限制。`;
        if ((match = text.match(reFolderDepthLimit))) return `文件夹“${match[1]}”的嵌套深度超过了 ${match[2]} 层。`;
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
        if ((match = text.match(reAttachCountLimit))) return `每条消息最多可附加 ${match[1]} 个文件。`;
        if ((match = text.match(reUpdateInterruptResume))) return `当前有 ${match[1]} 个进行中的对话。更新将暂时中断对话，并在更新完成后自动恢复。`;
        if ((match = text.match(reUpdateCancelManual))) return `当前有 ${match[1]} 个进行中的对话。更新将取消对话，之后需要手动重新启动。`;
        break;
    }

    if (text.endsWith(' blocked by organization policy') && (match = text.match(reBlockedByOrgPolicy))) {
      return `${match[1]} 已被组织策略阻止`;
    }

    if (text.includes(" can't be controlled by Computer Use. ")) {
      if ((match = text.match(reBrowserCuaDisabled))) return `电脑操控无法控制 ${match[1]}，浏览器控制已被组织管理员禁用。`;
      if ((match = text.match(reBrowserCuaUnavailable))) return `电脑操控无法控制 ${match[1]}，浏览器控制当前不可用。`;
      if ((match = text.match(reBrowserCuaSetup))) return `电脑操控无法控制 ${match[1]}，请在浏览器设置中配置浏览器控制以处理网页。`;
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
