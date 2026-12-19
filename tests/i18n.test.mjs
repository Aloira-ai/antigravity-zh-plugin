import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { buildInjectionScript } from '../lib/cdp-host.mjs';
import { BUILTIN_PAIRS, createDynamicTranslator, mergeDictionaryPairs, translateDynamic } from '../lib/dictionary.mjs';
import { createDebugShortcutCommand } from '../lib/paths.mjs';
import { createSettingsStore, DEFAULT_SETTINGS } from '../lib/settings.mjs';
import { startWebUi } from '../lib/web-ui.mjs';

const CLIENT_SOURCE = readFileSync(new URL('../lib/i18n-client.js', import.meta.url), 'utf8');

function createDomMock() {
  const listeners = new Map();
  let observerInstance = null;

  class MockNode {
    constructor(nodeType) {
      this.nodeType = nodeType;
      this.parentElement = null;
      this.childNodes = [];
    }
    get isConnected() {
      let cur = this;
      while (cur) {
        if (cur === doc || cur === doc.documentElement) return true;
        cur = cur.parentElement;
      }
      return false;
    }
  }

  class MockText extends MockNode {
    constructor(text) {
      super(3);
      this.nodeValue = text;
    }
  }

  class MockElement extends MockNode {
    constructor(tagName) {
      super(1);
      this.tagName = String(tagName).toUpperCase();
      this.attributes = new Map();
      this.style = {};
      this.listeners = new Map();
      this.id = '';
    }
    setAttribute(name, value) {
      const val = String(value);
      this.attributes.set(name, val);
      if (name === 'id') this.id = val;
    }
    getAttribute(name) {
      return this.attributes.has(name) ? this.attributes.get(name) : null;
    }
    hasAttribute(name) {
      return this.attributes.has(name);
    }
    removeAttribute(name) {
      this.attributes.delete(name);
      if (name === 'id') this.id = '';
    }
    appendChild(child) {
      child.parentElement = this;
      this.childNodes.push(child);
      return child;
    }
    remove() {
      if (!this.parentElement) return;
      const idx = this.parentElement.childNodes.indexOf(this);
      if (idx >= 0) this.parentElement.childNodes.splice(idx, 1);
      this.parentElement = null;
    }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(fn);
    }
    dispatchEvent(type, event = {}) {
      for (const fn of this.listeners.get(type) || []) {
        fn(event);
      }
    }
    getBoundingClientRect() {
      return { left: 100, top: 100, width: 80, height: 28 };
    }
    set textContent(value) {
      this.childNodes = [];
      if (value !== '') {
        this.appendChild(new MockText(String(value)));
      }
    }
    get textContent() {
      return this.childNodes.map(c => (c.nodeType === 3 ? c.nodeValue : c.textContent)).join('');
    }
    matchesSingle(sel) {
      const s = sel.trim();
      if (!s) return false;
      const attrMatch = s.match(/^\[([a-zA-Z0-9_-]+)(?:(\^?=)"([^"]*)")?\]$/);
      if (attrMatch) {
        const [, attr, op, expected] = attrMatch;
        if (!this.hasAttribute(attr)) return false;
        if (!op) return true;
        const actual = this.getAttribute(attr);
        return op === '^=' ? actual.startsWith(expected) : actual === expected;
      }
      if (s.startsWith('.')) return (this.getAttribute('class') || '').split(/\s+/).includes(s.slice(1));
      if (s.startsWith('#')) return this.id === s.slice(1);
      return this.tagName === s.toUpperCase();
    }
    closest(selectorList) {
      const selectors = selectorList.split(',').map(s => s.trim()).filter(Boolean);
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (selectors.some(sel => cur.matchesSingle(sel))) return cur;
        cur = cur.parentElement;
      }
      return null;
    }
    querySelectorAll(selectorList) {
      const selectors = selectorList.split(',').map(s => s.trim()).filter(Boolean);
      const out = [];
      const walk = node => {
        for (const child of node.childNodes || []) {
          if (child.nodeType === 1) {
            if (selectors.some(sel => child.matchesSingle(sel))) out.push(child);
            walk(child);
          }
        }
      };
      walk(this);
      return out;
    }
  }

  const doc = {
    nodeType: 9,
    readyState: 'complete',
    documentElement: new MockElement('html'),
    body: new MockElement('body'),
    createElement(tag) {
      return new MockElement(tag);
    },
    createTextNode(text) {
      return new MockText(text);
    },
    createTreeWalker(root, whatToShow = 4, filter = null) {
      const collected = [];
      const SHOW_ELEMENT = 1;
      const SHOW_TEXT = 4;
      const FILTER_ACCEPT = 1;
      const FILTER_REJECT = 2;

      const visit = (node, includeSelf) => {
        if (includeSelf) {
          const matchesMask =
            (node.nodeType === 1 && (whatToShow & SHOW_ELEMENT)) ||
            (node.nodeType === 3 && (whatToShow & SHOW_TEXT));
          if (matchesMask) {
            const verdict = filter?.acceptNode ? filter.acceptNode(node) : FILTER_ACCEPT;
            if (verdict === FILTER_REJECT) return;
            if (verdict === FILTER_ACCEPT) collected.push(node);
          }
        }
        for (const child of node.childNodes || []) {
          visit(child, true);
        }
      };
      visit(root, false);
      let idx = 0;
      return {
        nextNode() {
          return idx < collected.length ? collected[idx++] : null;
        }
      };
    },
    querySelectorAll(selectorList) {
      return this.documentElement.querySelectorAll(selectorList);
    }
  };
  doc.documentElement.parentElement = null;
  doc.documentElement.appendChild(doc.body);

  class MockMutationObserver {
    constructor(cb) {
      this.cb = cb;
      this.disconnected = false;
      observerInstance = this;
    }
    observe() {
      this.disconnected = false;
    }
    disconnect() {
      this.disconnected = true;
    }
    trigger(records) {
      if (!this.disconnected) this.cb(records);
    }
  }

  const storage = new Map();
  const win = {
    innerWidth: 1280,
    innerHeight: 800,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    }
  };
  win.top = win;

  return {
    doc,
    win,
    storage,
    MockText,
    MockElement,
    getObserver: () => observerInstance,
    MockMutationObserver
  };
}

test('dictionary integrity: pruned, deduplicated, and dynamic rules work', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const manifest = JSON.parse(readFileSync(new URL('../plugin.json', import.meta.url), 'utf8'));
  assert.equal(pkg.version, manifest.version, 'package.json and plugin.json versions must match');

  assert.ok(BUILTIN_PAIRS.length >= 2500 && BUILTIN_PAIRS.length <= 5000, `expected 2500..5000 pairs, got ${BUILTIN_PAIRS.length}`);
  const payloadBytes = Buffer.byteLength(JSON.stringify(BUILTIN_PAIRS), 'utf8');
  assert.ok(payloadBytes <= 350 * 1024, `BUILTIN_PAIRS JSON payload exceeded 350KB budget: ${payloadBytes}`);
  for (const jsonName of ['base-pairs.json', 'extra-pairs.json', 'community-pairs.json']) {
    const obj = JSON.parse(readFileSync(new URL(`../lib/${jsonName}`, import.meta.url), 'utf8'));
    assert.ok(obj && typeof obj === 'object' && !Array.isArray(obj), `${jsonName} must be a JSON object`);
    for (const [k, v] of Object.entries(obj)) {
      assert.equal(typeof k, 'string');
      assert.equal(typeof v, 'string');
      assert.ok(k.trim().length > 0 && v.trim().length > 0, `${jsonName} contains empty key/value`);
    }
  }
  const map = new Map(BUILTIN_PAIRS);
  assert.equal(map.size, BUILTIN_PAIRS.length, 'BUILTIN_PAIRS must not contain duplicate keys');

  for (const [k, v] of BUILTIN_PAIRS) {
    assert.equal(k, k.trim(), `Untrimmed dictionary key: ${JSON.stringify(k)}`);
    assert.equal(v, v.trim(), `Untrimmed dictionary value for ${k}: ${JSON.stringify(v)}`);
    assert.notEqual(k, v, `Identity dictionary entry found: ${JSON.stringify(k)}`);
  }

  for (const excluded of ['Compact layout', 'Context ring', 'Usage heatmap', 'Official prices', 'API equivalent']) {
    assert.equal(map.has(excluded), false, `Powertools-only entry should be pruned: ${excluded}`);
  }
  for (const [k, v] of BUILTIN_PAIRS) {
    assert.equal(/TeacherXu|徐老师/i.test(v), false, `Third-party branding should be filtered: ${k}`);
  }
  for (const kept of [
    'Settings', 'Copy', 'Close', 'Cancel', 'Delete', 'Rename',
    'Files Changed', 'Terminals', 'Plan Mode', 'Thinking effort',
    'No Model Selected', 'Permission Preset', 'Allow Once', 'Discard'
  ]) {
    assert.equal(map.has(kept), true, `Expected UI entry should be present: ${kept}`);
  }
  assert.equal(map.get('Explored files'), '已探索文件');
  assert.equal(map.get('Analyzed'), '已分析');
  assert.equal(map.get('Exploring files'), '正在探索文件');
  assert.equal(map.get('Ran command'), '已运行命令');
  assert.equal(map.get('Edited files'), '已编辑文件');
  assert.equal(map.get('Waiting for approval'), '等待批准');
  assert.equal(map.get('Background Task Output'), '后台任务输出');
  assert.equal(map.get('+ Add Hook'), '+ 添加钩子');
  assert.equal(map.get('Access rules'), '访问规则');
  assert.equal(map.get('Orchestrator'), '编排器（Orchestrator）');
  assert.equal(map.get('Inbox Mode'), '收件箱模式');
  assert.equal(map.get('Auto-Resolve'), '自动解决');
  assert.equal(map.get('Plugin permissions'), '插件权限');
  assert.equal(map.get('Dictation languages'), '听写语言');
  assert.equal(map.get('Yes, allow for this task'), '是，仅在本次任务中允许');
  assert.equal(map.get('Could not load earlier posts'), '无法加载更早消息');
  assert.equal(map.get('Save Image As...'), '图片另存为…');
  assert.equal(map.get('Conversation Log'), '对话日志');
  assert.equal(map.get('Extra High'), '极高');
  assert.equal(map.get('Leaving Soon'), '即将下线');
  assert.equal(map.get('Applies to /btw and messages sent after this turn'), '适用于 /btw 及本轮之后发送的消息');
  assert.equal(map.get('Applies to messages sent after this turn'), '适用于本轮之后发送的消息');
  assert.equal(map.get('Delete Skill'), '删除技能');
  assert.equal(map.get('Enable Recommended Skills'), '启用推荐技能');
  assert.equal(map.get('Copy Config File Path'), '复制配置文件路径');
  assert.equal(map.get('Marketplace notice'), '市场提示');
  assert.equal(map.get('Starting...'), '正在启动…');
  assert.equal(map.get('Stopping...'), '正在停止…');
  assert.equal(map.get('Credentials'), '凭据');
  assert.equal(map.get('Environment variables'), '环境变量');
  assert.equal(map.get('Network secrets'), '网络密钥');
  assert.equal(map.get('Toggle Thumbnails'), '切换缩略图');
  assert.equal(map.get('Previous Page'), '上一页');
  assert.equal(map.get('Commit succeeded'), '提交成功');
  assert.equal(map.get('Stage change'), '暂存更改');
  assert.equal(map.get('Fork in New Git Worktree'), '在新建 Git Worktree 中分支');
  assert.equal(map.get('CEL Expression Reference'), 'CEL 表达式参考');
  assert.equal(map.get('Waiting for approval to grant administrator access'), '等待批准授予管理员权限');
  assert.equal(
    map.get('Ask a quick question without interrupting the main conversation.'),
    '发起侧边对话，不打断主对话。'
  );
  assert.equal(map.get('Set up or change a remote automation in chat'), '在对话中设置或修改远程自动化');
  assert.equal(map.get('Edit in chat'), '在对话中编辑');
  assert.equal(map.get('Quoted message'), '引用消息');
  assert.equal(map.get('Copy thread link'), '复制对话链接');
  assert.equal(map.get('Antigravity Starter Quota'), 'Antigravity 入门额度');
  assert.equal(map.get('Higher limits on AI Pro'), 'AI Pro 享更高额度');
  assert.equal(map.get('Upgrade to AI Ultra'), '升级至 AI Ultra');
  assert.equal(map.get('Not available on your plan'), '当前套餐不可用');
  assert.equal(map.get("You're all caught up"), '已全部处理完毕');
  assert.equal(map.get('Steer while it works…'), '在执行时补充引导…');
  assert.equal(map.get('Add Environment Variable'), '添加环境变量');
  assert.equal(map.get('Delete project'), '删除项目');
  assert.equal(map.get('API Keys'), 'API 密钥');
  assert.equal(map.get('Gemini API Key'), 'Gemini API 密钥');
  assert.equal(map.get('Banked Resets'), '配额重置券');
  assert.equal(map.get('This project is in Restricted Mode'), '此项目处于受限模式');
  assert.equal(map.get('Computer use: app permissions'), '电脑操控：应用权限');
  assert.equal(map.get('Deny & Stop'), '拒绝并停止');
  assert.equal(map.get('Live browser'), '实时浏览器');
  assert.equal(map.get('Import from Chrome'), '从 Chrome 导入');
  assert.equal(map.get('Approved Sites'), '已批准网站');
  assert.equal(map.get('Same conversation each run'), '每次运行复用同一会话');
  assert.equal(map.get('Hide name and email'), '隐藏姓名与邮箱');
  assert.equal(map.get('Seasonal touches'), '节日氛围特效');
  assert.equal(map.get('Queued for delivery to the agent'), '已排队，等待发送给智能体');
  assert.equal(map.get('Delivered to agent'), '已送达智能体');
  assert.equal(map.get('Rate call'), '为通话评分');
  assert.equal(map.get('Pin Entire Project'), '置顶整个项目');
  assert.equal(map.get('Snooze'), '稍后提醒');
  assert.equal(map.get('Snoozed'), '已暂缓');
  assert.equal(map.get('Wake now'), '立即唤醒');
  assert.equal(map.get('Guided model selection'), '引导式模型选择');
  assert.equal(map.get('Your MCP servers'), '你的 MCP 服务器');
  assert.equal(map.get('Use enterprise SSO'), '使用企业 SSO');
  assert.equal(map.get('Select plan'), '选择套餐');
  assert.equal(map.get('Computer Use'), '电脑操控');
  assert.equal(map.get('Starting computer view…'), '正在启动电脑实时画面…');
  assert.equal(map.get('Agent emotes'), '智能体表情动画');
  assert.equal(map.get('Copy message link'), '复制消息链接');
  assert.equal(map.get('Quote in reply'), '引用并回复');
  assert.equal(map.get('Create new thread instead'), '改为新建话题');
  assert.equal(map.get('Original conversation was deleted'), '原始对话已被删除');
  assert.equal(map.get('Create a token'), '创建 Token');
  assert.equal(map.get('Build me a web app'), '帮我构建一个 Web 应用');
  assert.equal(map.get('Mute tab'), '静音标签页');
  assert.equal(map.get('Unmute tab'), '取消标签页静音');
  assert.equal(map.get('Scroll to Top'), '回到顶部');
  assert.equal(map.get('Banked resets vault'), '配额重置券金库');
  assert.equal(map.get('Use reset'), '使用重置券');
  assert.equal(map.get('Watch live'), '实时查看');
  assert.equal(map.get('Take control'), '接管控制');
  assert.equal(map.get('Open the Swarm UI'), '打开 Swarm 界面');
  assert.equal(
    map.get('Installed plugins sync across your desktop and remote sessions.'),
    '已安装的插件会在桌面端与远程会话间自动同步。'
  );
  assert.equal(map.get('Browser is disabled by administrator'), '管理员已禁用内置浏览器');
  assert.equal(map.get('Scroll to Bottom'), '回到底部');
  assert.equal(map.get('Collapse Plugins'), '折叠插件');
  assert.equal(map.get('Expand Plugins'), '展开插件');
  assert.equal(map.get('Refresh plan and quota'), '刷新套餐与配额');
  assert.equal(map.get('Refresh models'), '刷新模型');
  assert.equal(map.get('Migrate your stuff?'), '迁移你的配置与数据？');
  assert.equal(map.get('Import to Antigravity'), '导入到 Antigravity');
  assert.equal(map.get('Expand table'), '展开表格');
  assert.equal(map.get('Copy as Markdown'), '复制为 Markdown');
  assert.equal(map.get('Exit split'), '退出分屏');
  assert.equal(map.get('Add a page element to chat'), '将页面元素添加到对话');
  assert.equal(map.get('Too many files to upload'), '上传文件数量过多');
  assert.equal(map.get('Use Google Drive for large uploads'), '大文件上传请使用 Google Drive');
  assert.equal(map.get('Blocked by Organization Policy'), '已被组织策略阻止');
  assert.equal(map.get('Review hooks before installing'), '安装前审阅钩子（Hooks）');
  assert.equal(map.get('Preferences'), '偏好设置');
  assert.equal(map.get('Add to chat'), '添加到对话');
  assert.equal(map.get('Needs review'), '需要审阅');
  assert.equal(map.get('Update all'), '全部更新');
  assert.equal(map.get('Plugin updates'), '插件更新');
  assert.equal(map.get('Auto-update plugins'), '自动更新插件');
  assert.equal(map.get('Pair a new device'), '配对新设备');
  assert.equal(map.get('Configure branches'), '配置分支');
  assert.equal(map.get('Add custom MCP server'), '添加自定义 MCP 服务器');
  assert.equal(map.get('Native audio dictation'), '原生音频语音听写');
  assert.equal(map.get('Reset zoom'), '重置缩放');

  assert.equal(translateDynamic('Your Plan: Ultra'), '当前套餐：Ultra');
  assert.equal(translateDynamic('Resets in 2h 30m'), '2 小时 30 分钟后重置');
  assert.equal(translateDynamic('5 tools'), '5 个工具');
  assert.equal(translateDynamic('See all (12)'), '查看全部 (12)');
  assert.equal(translateDynamic('View all (8)'), '查看全部 (8)');
  assert.equal(translateDynamic('Available AI Credits: $10.00'), '可用 AI 积分：$10.00');
  assert.equal(translateDynamic('3 files changed'), '3 个文件已更改');
  assert.equal(translateDynamic('45% left'), '剩余 45%');
  assert.equal(translateDynamic('3 minutes ago'), '3 分钟前');
  assert.equal(translateDynamic('2h ago'), '2 小时前');
  assert.equal(translateDynamic('2y ago'), '2 年前');
  assert.equal(translateDynamic('Thought for 12s'), '思考了 12 秒');
  assert.equal(translateDynamic('Worked for 1m 20s'), '已工作 1 分钟 20 秒');
  assert.equal(translateDynamic('Working for 45s'), '正在工作 45 秒');
  assert.equal(translateDynamic('Running for 2m 5s'), '已运行 2 分钟 5 秒');
  assert.equal(translateDynamic('Thought for <1s'), '思考了 <1 秒');
  assert.equal(translateDynamic('Thought for less than a second'), '思考了不到 1 秒');
  assert.equal(translateDynamic('Thought for less than a minute'), '思考了不到 1 分钟');
  assert.equal(translateDynamic('Explored 3 files'), '已探索 3 个文件');
  assert.equal(translateDynamic('Analyzed 2 files'), '已分析 2 个文件');
  assert.equal(translateDynamic('Ran 4 commands'), '已运行 4 条命令');
  assert.equal(translateDynamic('Explored 2 files, 1 search'), '已探索 2 个文件、1 次搜索');
  assert.equal(translateDynamic('Explored 1 file and 2 searches'), '已探索 1 个文件、2 次搜索');
  assert.equal(translateDynamic('Analyzed dictionary.mjs #L1-120'), '已分析 dictionary.mjs #L1-120');
  assert.equal(translateDynamic('Analyzed Task Logs'), '已分析 任务日志');
  assert.equal(translateDynamic('Hi Alice, what can we get done today?'), '你好，Alice，今天想完成什么？');
  assert.equal(translateDynamic('Welcome back, Bob. Where should we pick up?'), '欢迎回来，Bob，我们从哪里继续？');
  assert.equal(translateDynamic("You haven't used any of your weekly limit."), '你尚未使用周额度。');
  assert.equal(translateDynamic('10m limit'), '10 分钟限额');
  assert.equal(translateDynamic('Rules: 1,200 tokens'), '规则：1,200 tokens');
  assert.equal(translateDynamic('3 excluded'), '3 项已排除');
  assert.equal(translateDynamic('See 5 more'), '再看 5 项');
  assert.equal(translateDynamic('Step 2 of 5'), '第 2 步，共 5 步');
  assert.equal(translateDynamic('Connecting to dev-box…'), '正在连接到 dev-box…');
  assert.equal(translateDynamic('More options for GitHub'), 'GitHub 的更多选项');
  assert.equal(translateDynamic('4 subagents'), '4 个子智能体');
  assert.equal(translateDynamic('2 warnings'), '2 条警告');
  assert.equal(translateDynamic('Version 2.34.0'), '版本 2.34.0');
  assert.equal(translateDynamic('Version 2.35.1'), '版本 2.35.1');
  assert.equal(translateDynamic('Version 2.35.2'), '版本 2.35.2');
  assert.equal(translateDynamic('+3 more'), '还有 3 项');
  assert.equal(translateDynamic('Move this conversation to "My Project"?'), '要将此对话移至“My Project”吗？');
  assert.equal(translateDynamic('Revoke all: GitHub'), '全部撤销：GitHub');
  assert.equal(translateDynamic('All 3 will be revoked. The plugin will ask before doing this again.'), '将撤销全部 3 项权限。之后此插件在执行相关操作前会重新向你询问。');
  assert.equal(translateDynamic('Allowed in demo-repo'), '已在 demo-repo 中允许');
  assert.equal(translateDynamic('Allowed in this conversation'), null);
  assert.equal(translateDynamic('No matching languages for "xyz"'), '未找到与“xyz”匹配的语言');
  assert.equal(translateDynamic('Show 20 earlier posts (45 older)'), '显示更早的 20 条消息（还有 45 条较早消息）');
  assert.equal(translateDynamic('Loading earlier posts… (45 older)'), '正在加载更早消息…（还有 45 条较早消息）');
  assert.equal(translateDynamic('Retry loading 20 earlier posts'), '重试加载 20 条更早消息');
  assert.equal(translateDynamic('20 earlier posts could not be loaded.'), '有 20 条更早消息未能加载。');
  assert.equal(translateDynamic('2 waiting'), '2 项待处理');
  assert.equal(translateDynamic('Gemini 4 Neon Extra High'), 'Gemini 4 Neon 极高');
  assert.equal(translateDynamic('Claude Opus 5.5 Medium'), 'Claude Opus 5.5 中');
  assert.equal(translateDynamic('GPT-OSS 120B (Medium)'), null);
  assert.equal(translateDynamic('3/3 steps'), '3/3 步');
  assert.equal(translateDynamic('Open the agy-zh plugin'), '打开 agy-zh 插件');
  assert.equal(translateDynamic('Worked for 1m 20s · 3 updates'), '已工作 1 分钟 20 秒 · 3 条进度');
  assert.equal(translateDynamic('Worked for 12s · 4 steps'), '已工作 12 秒 · 4 步');
  assert.equal(translateDynamic('· 2 updates'), '· 2 条进度');
  assert.equal(translateDynamic('Explored 2 artifacts'), '已探索 2 个产物');
  assert.equal(translateDynamic('Show 5 earlier steps'), '显示更早的 5 步');
  assert.equal(translateDynamic('Showing latest 10 browser steps'), '显示最近 10 个浏览器步骤');
  assert.equal(translateDynamic('3 subagents running'), '3 个子智能体运行中');
  assert.equal(translateDynamic('2 background tasks running'), '2 个后台任务运行中');
  assert.equal(translateDynamic('12 lines added, 4 lines removed'), '新增 12 行，删除 4 行');
  assert.equal(translateDynamic('Plugin: GitHub'), '插件：GitHub');
  assert.equal(translateDynamic('Yes, allow downloads from example.com for this run'), '是，本次允许从 example.com 下载');
  assert.equal(
    translateDynamic("Yes, and always allow 'git status' in this conversation"),
    "是，并在本会话中始终允许 'git status'"
  );
  assert.equal(translateDynamic("Yes, save rule for 'npm test' globally"), "是，全局为 'npm test' 保存规则");
  assert.equal(translateDynamic('Version 2.36.0'), '版本 2.36.0');
  assert.equal(translateDynamic('3 bundles'), '3 个套装');
  assert.equal(translateDynamic('No settings match "theme"'), '未找到与“theme”匹配的设置');
  assert.equal(translateDynamic('No settings match “theme”'), '未找到与“theme”匹配的设置');
  assert.equal(
    translateDynamic('No messages matching "foo" in loaded messages.'),
    '在已加载消息中未找到与“foo”匹配的内容。'
  );
  assert.equal(translateDynamic('Show in Sidebar (3/5)'), '在侧边栏中显示 (3/5)');
  assert.equal(translateDynamic('Hide non-admin (4)'), '隐藏非管理员 (4)');
  assert.equal(translateDynamic('Show all (7 hidden)'), '显示全部（已隐藏 7 项）');
  assert.equal(translateDynamic('Reset (2 cleared)'), '重置（已清除 2 项）');
  assert.equal(translateDynamic('Marked 3 conversations as read'), '已将 3 个对话标为已读');
  assert.equal(translateDynamic('2 replies'), '2 条回复');
  assert.equal(translateDynamic('5 Comments'), '5 条评论');
  assert.equal(translateDynamic('0+ matches'), '0+ 条匹配');
  assert.equal(translateDynamic('Network Secret · Global'), '网络密钥 · Global');
  assert.equal(translateDynamic('Environment Variable · demo'), '环境变量 · demo');
  assert.equal(translateDynamic('React with 👍'), '使用 👍 回应');
  assert.equal(translateDynamic('and 3 others'), '以及其他 3 人');
  assert.equal(translateDynamic('4 people'), '4 人');
  assert.equal(translateDynamic('Retry loading sign-in for GitHub'), '重试加载 GitHub 的登录');
  assert.equal(translateDynamic('Add label for GitHub'), '为 GitHub 添加标签');
  assert.equal(
    translateDynamic(
      'Environment variable "API_KEY" is already used by GitHub in this scope. Choose a different network secret or replace the existing credential.'
    ),
    '环境变量“API_KEY”已被此作用域中的 GitHub 占用。请更换其他网络密钥，或替换现有凭据。'
  );
  assert.equal(translateDynamic('Thinking for 12s…'), '正在思考 12 秒…');
  assert.equal(translateDynamic('Version 2.37.0'), '版本 2.37.0');
  assert.equal(translateDynamic('Show 5 More'), '显示其余 5 项');
  assert.equal(
    translateDynamic('Context window about 72% full, compacted since the last response'),
    '上下文窗口已用约 72%，自上次回复后已压缩'
  );
  assert.equal(translateDynamic('Context window 45% full'), '上下文窗口已用 45%');
  assert.equal(translateDynamic('45% of the context window used'), '已使用 45% 的上下文窗口');
  assert.equal(translateDynamic('Changes take effect after restarting Antigravity.'), '重启 Antigravity 后更改生效。');
  assert.equal(translateDynamic('Saved Gemini API key ending in abcd'), '已保存尾号为 abcd 的 Gemini API 密钥');
  assert.equal(translateDynamic('No cookies found for example.com in Chrome.'), '在 Chrome 中未找到 example.com 的 Cookie。');
  assert.equal(translateDynamic('Could not import cookies for example.com.'), '无法导入 example.com 的 Cookie。');
  assert.equal(translateDynamic('Use 1 banked reset?'), '使用 1 次配额重置券？');
  assert.equal(
    translateDynamic('You can upgrade to a higher Google AI Ultra plan to receive the highest rate limits.'),
    '可升级至更高阶的 Google AI Ultra 套餐以获得最高速率额度。'
  );
  assert.equal(
    translateDynamic('to use Gemini models at API pricing for chats in Antigravity.'),
    '以按 API 价格在 Antigravity 中使用 Gemini 模型。'
  );
  assert.equal(translateDynamic('Select Sidebar Item 3'), '切换到侧栏第 3 项');
  assert.equal(translateDynamic('Move to Group: Work'), '移动到分组：Work');
  assert.equal(translateDynamic('2 tasks running'), '2 个任务运行中');
  assert.equal(translateDynamic('4 pinned conversations'), '4 个置顶会话');
  assert.equal(translateDynamic('last seen 5m ago'), '5 分钟前活跃');
  assert.equal(translateDynamic('2 Help · 3 Side Questions'), '2 条帮助 · 3 个侧边对话');
  assert.equal(translateDynamic('View 2 help items and 3 side questions'), '查看 2 条帮助和 3 个侧边对话');
  assert.equal(translateDynamic('Version 2.38.0'), '版本 2.38.0');
  assert.equal(translateDynamic('Changes take effect after relaunching Antigravity.'), '重新启动 Antigravity 后更改生效。');
  assert.equal(translateDynamic('Failed to relaunch Antigravity. Please relaunch manually.'), '无法重新启动 Antigravity，请手动重启。');
  assert.equal(translateDynamic('3 new'), '3 个新增');
  assert.equal(translateDynamic('1 new agent available'), '有 1 个新增智能体可用');
  assert.equal(translateDynamic('2 new agents available'), '有 2 个新增智能体可用');
  assert.equal(translateDynamic('4 new team agents available'), '有 4 个新增团队智能体可用');
  assert.equal(translateDynamic('1 earlier update'), '1 条较早状态更新');
  assert.equal(translateDynamic('3 earlier updates'), '3 条较早状态更新');
  assert.equal(translateDynamic('5 status updates'), '5 条状态更新');
  assert.equal(translateDynamic('Collapse 5 status updates'), '收起 5 条状态更新');
  assert.equal(translateDynamic('Expand 1 earlier update'), '展开 1 条较早状态更新');
  assert.equal(translateDynamic('Expand 5 status updates'), '展开 5 条状态更新');
  assert.equal(translateDynamic('Version 2.39.0'), '版本 2.39.0');
  assert.equal(
    translateDynamic('Blocked or slow to embed. Open it in Chrome.'),
    '无法内嵌或加载过慢，请在 Chrome 中打开。'
  );
  assert.equal(translateDynamic('Decline invitation to Alpha'), '拒绝加入 Alpha 的邀请');
  assert.equal(translateDynamic('Invited by @alice'), '由 @alice 邀请');
  assert.equal(translateDynamic('Version 2.40.0'), '版本 2.40.0');
  assert.equal(translateDynamic('Scroll to Bottom (3 unread)'), '回到底部（3 条未读）');
  assert.equal(translateDynamic('You can attach up to 10 files per message.'), '每条消息最多可附加 10 个文件。');
  assert.equal(translateDynamic('This file exceeds the 25 MB upload limit.'), '此文件超出了 25 MB 的上传大小限制。');
  assert.equal(
    translateDynamic("Combined attachments can't exceed 50 MB per message."),
    '每条消息的附件总大小不能超过 50 MB。'
  );
  assert.equal(
    translateDynamic('The folder "src" exceeds the 1,000 files upload limit.'),
    '文件夹“src”超出了 1,000 个文件的上传数量限制。'
  );
  assert.equal(
    translateDynamic('The folder "src" exceeds the 100 MB upload limit.'),
    '文件夹“src”超出了 100 MB 的上传大小限制。'
  );
  assert.equal(
    translateDynamic('The folder "a/b" is nested deeper than 5 levels.'),
    '文件夹“a/b”的嵌套深度超过了 5 层。'
  );
  assert.equal(
    translateDynamic('Direct upload limits: up to 10 files and 50 MB per message, or 1,000 files per folder.'),
    '直接上传限制：每条消息最多 10 个文件且总计不超过 50 MB，或单个文件夹最多 1,000 个文件。'
  );
  assert.equal(translateDynamic('2 invites'), '2 条邀请');
  assert.equal(translateDynamic('3 agent invitations'), '3 条智能体邀请');
  assert.equal(translateDynamic('1 project invitation'), '1 条项目邀请');
  assert.equal(translateDynamic('Invited by Alice'), '由 Alice 邀请');
  assert.equal(translateDynamic('Proceed with implementation plan and 2 comments'), '附带 2 条评论继续执行实施计划');
  assert.equal(translateDynamic('Review 4 comments'), '审阅 4 条评论');
  assert.equal(translateDynamic('3 items selected'), '已选 3 项');
  assert.equal(translateDynamic('Imported 5 items into Antigravity.'), '已将 5 项导入 Antigravity。');
  assert.equal(translateDynamic('2 rule items from selected apps'), '来自所选应用的 2 条规则');
  assert.equal(translateDynamic('7 recent local sessions from the last 30 days'), '最近 30 天内的 7 个本地会话');
  assert.equal(
    translateDynamic('2 chats were already imported and were skipped.'),
    '已跳过 2 个先前已导入的对话。'
  );
  assert.equal(
    translateDynamic(
      'You have 2 conversations in progress. Updating will interrupt them, and they will automatically resume once the update completes.'
    ),
    '当前有 2 个进行中的对话。更新将暂时中断对话，并在更新完成后自动恢复。'
  );
  assert.equal(
    translateDynamic(
      "You have 2 conversations in progress. Updating will cancel them and you'll need to manually restart them."
    ),
    '当前有 2 个进行中的对话。更新将取消对话，之后需要手动重新启动。'
  );
  assert.equal(translateDynamic('Preparing tool calls (3)'), '正在准备工具调用（3）');
  assert.equal(translateDynamic('GitHub blocked by organization policy'), 'GitHub 已被组织策略阻止');
  assert.equal(translateDynamic('Plugins environment: dev-box (Offline)'), '插件环境：dev-box（离线）');
  assert.equal(translateDynamic('Plugins environment: Local'), '插件环境：Local');
  assert.equal(translateDynamic('Switch to Local'), '切换至 Local');
  assert.equal(translateDynamic('Found Cursor on this computer.'), '在此电脑上检测到 Cursor。');
  assert.equal(translateDynamic('Version 2.41.1'), '版本 2.41.1');
  assert.equal(translateDynamic('Added GitHub, but it failed to start'), '已添加 GitHub，但启动失败');
  assert.equal(translateDynamic('Open Daily Sync automation details'), '打开 Daily Sync 自动化详情');
  assert.equal(
    translateDynamic("Chrome can't be controlled by Computer Use. Browser Use is disabled by your organization's administrator."),
    '电脑操控无法控制 Chrome，浏览器控制已被组织管理员禁用。'
  );
  assert.equal(
    translateDynamic("Web browsers can't be controlled by Computer Use. Browser Use isn't available to handle web pages right now."),
    '电脑操控无法控制 Web browsers，浏览器控制当前不可用。'
  );
  assert.equal(
    translateDynamic("Edge can't be controlled by Computer Use. Set up Browser Use in Browser Settings to handle web pages."),
    '电脑操控无法控制 Edge，请在浏览器设置中配置浏览器控制以处理网页。'
  );
  assert.equal(translateDynamic('Version 2.42.0'), '版本 2.42.0');
});

test('settings store validates, persists atomically, and merges custom dictionary', () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'agy-i18n-settings-'));
  try {
    const store = createSettingsStore(tempDir);
    assert.deepEqual(store.get(), DEFAULT_SETTINGS);

    const updated = store.set({ language: 'en', floatingButton: true });
    assert.deepEqual(updated, { language: 'en', floatingButton: true, collectMissing: false });
    assert.deepEqual(createSettingsStore(tempDir).get(), { language: 'en', floatingButton: true, collectMissing: false });

    const withCollect = store.set({ collectMissing: true });
    assert.deepEqual(withCollect, { language: 'en', floatingButton: true, collectMissing: true });

    assert.throws(() => store.set({ language: 'zh-TW' }));
    assert.throws(() => store.set({ floatingButton: 'yes' }));
    assert.throws(() => store.set({ collectMissing: 'yes' }));
    assert.throws(() => store.set({ unknownKey: true }));
    assert.throws(() => store.set([]));

    writeFileSync(
      store.customDictionaryPath,
      JSON.stringify({
        Settings: '偏好设置',
        'Custom Item': '自定义条目',
        BadNumber: 123,
        Empty: '   '
      }),
      'utf8'
    );
    const customPairs = store.loadCustomDictionary();
    assert.deepEqual(customPairs, [
      ['Settings', '偏好设置'],
      ['Custom Item', '自定义条目']
    ]);

    const merged = new Map(mergeDictionaryPairs(customPairs));
    assert.equal(merged.get('Settings'), '偏好设置');
    assert.equal(merged.get('Custom Item'), '自定义条目');
    assert.equal(merged.get('Copy'), '复制');

    writeFileSync(store.customDictionaryPath, '{invalid json', 'utf8');
    assert.deepEqual(store.loadCustomDictionary(), []);

    // Custom entry upsert, overwrite, and delete
    assert.deepEqual(store.setCustomEntry('  Hello  ', '  你好  '), [['Hello', '你好']]);
    assert.deepEqual(store.setCustomEntry('Hello', '哈喽'), [['Hello', '哈喽']]);
    assert.deepEqual(store.setCustomEntry('World', '世界'), [['Hello', '哈喽'], ['World', '世界']]);
    assert.deepEqual(createSettingsStore(tempDir).loadCustomDictionary(), [['Hello', '哈喽'], ['World', '世界']]);
    assert.throws(() => store.setCustomEntry('', '空'));
    assert.throws(() => store.setCustomEntry('EmptyVal', '   '));
    assert.deepEqual(store.removeCustomEntry('Hello'), [['World', '世界']]);
    assert.deepEqual(createSettingsStore(tempDir).loadCustomDictionary(), [['World', '世界']]);
    assert.throws(() => store.removeCustomEntry('   '));

    const winShortcutCmd = createDebugShortcutCommand({ platform: 'win32', env: {}, home: 'C:\\DemoHome', exists: () => false });
    assert.ok(winShortcutCmd.includes('--remote-debugging-port=0'));
    assert.ok(winShortcutCmd.includes('Antigravity (调试模式).lnk'));
    assert.equal(createDebugShortcutCommand({ platform: 'darwin' }), '');
    assert.equal(createDebugShortcutCommand({ platform: 'linux' }), '');
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('DOM localizer translates UI, respects exclusions and aria-label, toggles EN/ZH, and disposes cleanly', () => {
  const { doc, win, storage, MockText, MockElement, getObserver, MockMutationObserver } = createDomMock();

  const sidebar = new MockElement('nav');
  sidebar.setAttribute('aria-label', 'Sidebar');
  const settingsBtn = new MockElement('button');
  const settingsText = new MockText('  Settings  ');
  settingsBtn.appendChild(settingsText);
  settingsBtn.setAttribute('title', 'Resets in 2h 30m');
  const searchInput = new MockElement('input');
  searchInput.setAttribute('placeholder', 'Search projects');
  const multilineBtn = new MockElement('span');
  const multilineText = new MockText('Check for\n  updates');
  multilineBtn.appendChild(multilineText);
  const uppercaseHeading = new MockElement('span');
  const uppercaseText = new MockText('GLOBAL SETTINGS');
  uppercaseHeading.appendChild(uppercaseText);
  const lowerHeading = new MockElement('span');
  const lowerText = new MockText('new conversation');
  lowerHeading.appendChild(lowerText);
  const singleUnknown = new MockElement('span');
  const singleUnknownText = new MockText('settings-custom-token');
  singleUnknown.appendChild(singleUnknownText);
  const colonLabel = new MockElement('span');
  const colonText = new MockText('Model:');
  colonLabel.appendChild(colonText);
  const ellipsisLabel = new MockElement('span');
  const ellipsisText = new MockText('Loading…');
  ellipsisLabel.appendChild(ellipsisText);
  const exploredFilesLabel = new MockElement('span');
  const exploredFilesText = new MockText('Explored files');
  exploredFilesLabel.appendChild(exploredFilesText);
  const analyzedRow = new MockElement('div');
  const analyzedVerb = new MockElement('span');
  const analyzedVerbText = new MockText('Analyzed ');
  analyzedVerb.appendChild(analyzedVerbText);
  const analyzedTarget = new MockElement('span');
  const analyzedTargetText = new MockText('i18n-client.js #L1-505');
  analyzedTarget.appendChild(analyzedTargetText);
  analyzedRow.appendChild(analyzedVerb);
  analyzedRow.appendChild(analyzedTarget);
  const tooltipBtn = new MockElement('button');
  tooltipBtn.setAttribute('aria-label', 'Copy');
  tooltipBtn.setAttribute('data-tooltip-content', 'Copy link');
  const tooltipBtnText = new MockText('Copy');
  tooltipBtn.appendChild(tooltipBtnText);

  const multiLabel = new MockElement('span');
  const multiPrefix = new MockText('Thought for ');
  const multiNum = new MockText('12s');
  multiLabel.appendChild(multiPrefix);
  multiLabel.appendChild(multiNum);

  const creditsLabel = new MockElement('span');
  const creditsText = new MockText('Available AI Credits: $10.00');
  creditsLabel.appendChild(creditsText);

  const convRow = new MockElement('div');
  convRow.setAttribute('data-testid', 'conversation-row-1');
  const convTitle = new MockElement('span');
  const convTitleText = new MockText('Settings');
  convTitle.appendChild(convTitleText);
  const convTime = new MockElement('time');
  const convTimeText = new MockText('2h ago');
  convTime.appendChild(convTimeText);
  const convBtn = new MockElement('button');
  convBtn.setAttribute('title', 'More options');
  const convBtnText = new MockText('Rename');
  convBtn.appendChild(convBtnText);
  convRow.appendChild(convTitle);
  convRow.appendChild(convTime);
  convRow.appendChild(convBtn);

  const accountBtn = new MockElement('button');
  const accountSpan1 = new MockElement('span');
  const accountSpan1Text = new MockText('Default');
  accountSpan1.appendChild(accountSpan1Text);
  const accountSpan2 = new MockElement('span');
  const accountSpan2Text = new MockText('alice@example.com');
  accountSpan2.appendChild(accountSpan2Text);
  accountBtn.appendChild(accountSpan1);
  accountBtn.appendChild(accountSpan2);

  const feedbackBtn = new MockElement('button');
  const feedbackText = new MockText('Send feedback as alice@example.com');
  feedbackBtn.appendChild(feedbackText);

  const breadcrumbSegment = new MockElement('span');
  breadcrumbSegment.setAttribute('data-testid', 'breadcrumb-segment');
  breadcrumbSegment.setAttribute('role', 'button');
  const breadcrumbLabel = new MockElement('span');
  const breadcrumbText = new MockText('Settings');
  breadcrumbLabel.appendChild(breadcrumbText);
  breadcrumbSegment.appendChild(breadcrumbLabel);

  const permTriggerCmd = new MockElement('div');
  permTriggerCmd.setAttribute('data-testid', 'permission-trigger-command');
  const permLabel = new MockElement('span');
  const permLabelText = new MockText('Permission');
  permLabel.appendChild(permLabelText);
  const permMono = new MockElement('span');
  permMono.setAttribute('class', 'font-mono');
  const permMonoText = new MockText('Settings');
  permMono.appendChild(permMonoText);
  permTriggerCmd.appendChild(permLabel);
  permTriggerCmd.appendChild(permMono);

  const dictationOption = new MockElement('div');
  dictationOption.setAttribute('data-testid', 'dictation-language-option-en');
  const dictationSpan = new MockElement('span');
  const dictationText = new MockText('English');
  dictationSpan.appendChild(dictationText);
  dictationOption.appendChild(dictationSpan);

  const coordHoverTitle = new MockElement('div');
  coordHoverTitle.setAttribute('data-testid', 'coordinator-hover-card-title');
  const coordHoverSpan = new MockElement('span');
  const coordHoverText = new MockText('Settings');
  coordHoverSpan.appendChild(coordHoverText);
  coordHoverTitle.appendChild(coordHoverSpan);

  sidebar.appendChild(settingsBtn);
  sidebar.appendChild(searchInput);
  sidebar.appendChild(multilineBtn);
  sidebar.appendChild(uppercaseHeading);
  sidebar.appendChild(lowerHeading);
  sidebar.appendChild(singleUnknown);
  sidebar.appendChild(colonLabel);
  sidebar.appendChild(ellipsisLabel);
  sidebar.appendChild(exploredFilesLabel);
  sidebar.appendChild(analyzedRow);
  sidebar.appendChild(tooltipBtn);
  sidebar.appendChild(multiLabel);
  sidebar.appendChild(creditsLabel);
  sidebar.appendChild(convRow);
  sidebar.appendChild(accountBtn);
  sidebar.appendChild(feedbackBtn);
  sidebar.appendChild(breadcrumbSegment);
  sidebar.appendChild(permTriggerCmd);
  sidebar.appendChild(dictationOption);
  sidebar.appendChild(coordHoverTitle);

  const chatReply = new MockElement('div');
  chatReply.setAttribute('data-testid', 'planner-response-text');
  const chatText = new MockText('Settings');
  chatReply.appendChild(chatText);

  const codeBlock = new MockElement('pre');
  const codeText = new MockText('Cancel');
  codeBlock.appendChild(codeText);

  const editable = new MockElement('div');
  editable.setAttribute('contenteditable', 'true');
  const editableText = new MockText('Copy');
  editable.appendChild(editableText);

  const monaco = new MockElement('div');
  monaco.setAttribute('class', 'monaco-editor');
  const monacoText = new MockText('Settings');
  monaco.appendChild(monacoText);

  const xterm = new MockElement('div');
  xterm.setAttribute('class', 'xterm');
  const xtermText = new MockText('Settings');
  xterm.appendChild(xtermText);

  const monacoDiff = new MockElement('div');
  monacoDiff.setAttribute('class', 'monaco-diff-editor');
  const monacoDiffText = new MockText('Settings');
  monacoDiff.appendChild(monacoDiffText);

  const viewLines = new MockElement('div');
  viewLines.setAttribute('class', 'view-lines');
  const viewLinesText = new MockText('Copy');
  viewLines.appendChild(viewLinesText);

  const codeBlockCls = new MockElement('div');
  codeBlockCls.setAttribute('class', 'code-block');
  const codeBlockClsText = new MockText('Settings');
  codeBlockCls.appendChild(codeBlockClsText);

  const kbdEl = new MockElement('kbd');
  const kbdText = new MockText('Copy');
  kbdEl.appendChild(kbdText);

  const pdfBtn = new MockElement('button');
  pdfBtn.setAttribute('data-tooltip', 'Toggle Thumbnails');

  const excluded236Ids = [
    'pdf-text-layer',
    'sidecar-logs-content',
    'lsp-hover-body',
    'transcript-line-text',
    'branch-pill-label',
    'credential-host-chips'
  ];
  const excluded236Texts = excluded236Ids.map(id => {
    const el = new MockElement('div');
    el.setAttribute('data-testid', id);
    const t = new MockText(id === 'branch-pill-label' ? 'Copy' : 'Settings');
    el.appendChild(t);
    doc.body.appendChild(el);
    return { id, t };
  });

  const excluded237Ids = [
    'session-message-quote-block',
    'session-live-thinking-body',
    'session-live-step',
    'session-reaction-reactor-row',
    'feed-card-body',
    'session-ref-title'
  ];
  const excluded237Texts = excluded237Ids.map(id => {
    const el = new MockElement('div');
    el.setAttribute('data-testid', id);
    const t = new MockText(id === 'session-ref-title' ? 'Copy' : 'Settings');
    el.appendChild(t);
    doc.body.appendChild(el);
    return { id, t };
  });

  const excluded238Ids = [
    'automation-command-text',
    'workspace-trust-folder',
    'live-browser-tab-address',
    'dynamic-oauth-callback-uri',
    'computer-confirmation-message'
  ];
  const excluded238Texts = excluded238Ids.map(id => {
    const el = new MockElement('div');
    el.setAttribute('data-testid', id);
    const t = new MockText(id === 'live-browser-tab-address' ? 'Copy' : 'Settings');
    el.appendChild(t);
    doc.body.appendChild(el);
    return { id, t };
  });

  const excluded239Ids = [
    'session-status-single',
    'session-status-group-list',
    'session-status-latest',
    'computer-live-window-tab',
    'topic-feed-thread-summary',
    'agent-remote-session-attachment-file',
    'conversation-hover-card-machine-name'
  ];
  const excluded239Texts = excluded239Ids.map(id => {
    const el = new MockElement('div');
    el.setAttribute('data-testid', id);
    const t = new MockText(id === 'computer-live-window-tab' ? 'Copy' : 'Settings');
    el.appendChild(t);
    doc.body.appendChild(el);
    return { id, t };
  });

  const excluded240Ids = [
    'mobile-deployment-name',
    'computer-subagent-label',
    'queued-message-drag-overlay',
    'plugins-nav-show-item',
    'project-invites-error'
  ];
  const excluded240Texts = excluded240Ids.map(id => {
    const el = new MockElement('div');
    el.setAttribute('data-testid', id);
    const t = new MockText(id === 'computer-subagent-label' ? 'Copy' : 'Settings');
    el.appendChild(t);
    doc.body.appendChild(el);
    return { id, t };
  });

  const excluded241Ids = [
    'thinking-collapsible-content',
    'automation-raw-args-text',
    'automation-detail-error',
    'live-browser-ime-preedit',
    'permission-mcp-server-header',
    'permission-tool-summary',
    'markdown-table-modal-scroll'
  ];
  const excluded241Texts = excluded241Ids.map(id => {
    const el = new MockElement('div');
    el.setAttribute('data-testid', id);
    const t = new MockText(id === 'permission-tool-summary' ? 'Copy' : 'Settings');
    el.appendChild(t);
    doc.body.appendChild(el);
    return { id, t };
  });

  const excluded242Ids = [
    'rc-pairing-code',
    'computer-subagent-thinking',
    'computer-app-policy-path',
    'permission-upload-file-path',
    'permission-tool-full-description',
    'declared-permissions-arg-list',
    'custom-mcp-server-url-readonly',
    'configure-branches-folder-label',
    'compact-media-caption'
  ];
  const excluded242Texts = excluded242Ids.map(id => {
    const el = new MockElement('div');
    el.setAttribute('data-testid', id);
    const t = new MockText(id === 'permission-tool-full-description' ? 'Copy' : 'Settings');
    el.appendChild(t);
    doc.body.appendChild(el);
    return { id, t };
  });

  const lockedModelItem = new MockElement('div');
  lockedModelItem.setAttribute('data-testid', 'model-selector-plan-locked-item');
  const lockedModelNameSpan = new MockElement('span');
  const lockedModelNameTxt = new MockText('Settings');
  lockedModelNameSpan.appendChild(lockedModelNameTxt);
  const lockedModelActionSpan = new MockElement('span');
  const lockedModelActionTxt = new MockText('Upgrade for access');
  lockedModelActionSpan.appendChild(lockedModelActionTxt);
  lockedModelItem.appendChild(lockedModelNameSpan);
  lockedModelItem.appendChild(lockedModelActionSpan);
  doc.body.appendChild(lockedModelItem);

  doc.body.appendChild(sidebar);
  doc.body.appendChild(pdfBtn);
  doc.body.appendChild(chatReply);
  doc.body.appendChild(codeBlock);
  doc.body.appendChild(editable);
  doc.body.appendChild(monaco);
  doc.body.appendChild(xterm);
  doc.body.appendChild(monacoDiff);
  doc.body.appendChild(viewLines);
  doc.body.appendChild(codeBlockCls);
  doc.body.appendChild(kbdEl);

  const hostEvents = [];
  let dynamicCalls = 0;
  const trackedTranslateDynamic = text => {
    dynamicCalls++;
    return translateDynamic(text);
  };
  const context = vm.createContext({
    document: doc,
    window: win,
    MutationObserver: MockMutationObserver,
    NodeFilter: { SHOW_ELEMENT: 1, SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2, FILTER_SKIP: 3 },
    localStorage: {
      getItem: k => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, String(v))
    },
    __agyI18nHost: payload => hostEvents.push(JSON.parse(payload)),
    __agyI18nConfig: {
      version: '1.1.0',
      language: 'zh-CN',
      floatingButton: true,
      isTopFrame: true,
      pairs: mergeDictionaryPairs([['Custom Entry', '自定义项']]),
      translateDynamic: trackedTranslateDynamic
    }
  });
  context.globalThis = context;
  vm.runInContext(CLIENT_SOURCE, context);

  // Regular UI translated while whitespace preserved
  assert.equal(settingsText.nodeValue, '  设置  ');
  assert.equal(settingsBtn.getAttribute('title'), '2 小时 30 分钟后重置');
  assert.equal(searchInput.getAttribute('placeholder'), '搜索项目');
  assert.equal(multilineText.nodeValue, '检查更新');
  assert.equal(uppercaseText.nodeValue, '全局设置');
  assert.equal(lowerText.nodeValue, '新建会话');
  assert.equal(singleUnknownText.nodeValue, 'settings-custom-token');
  assert.equal(colonText.nodeValue, '模型：');
  assert.equal(ellipsisText.nodeValue, '正在加载…');
  assert.equal(exploredFilesText.nodeValue, '已探索文件');
  assert.equal(analyzedVerbText.nodeValue, '已分析 ');
  assert.equal(analyzedTargetText.nodeValue, 'i18n-client.js #L1-505');
  assert.equal(tooltipBtn.getAttribute('data-tooltip-content'), '复制链接');
  assert.equal(tooltipBtn.getAttribute('aria-label'), 'Copy');
  assert.equal(tooltipBtnText.nodeValue, '复制');
  assert.equal(multiPrefix.nodeValue, '思考了 12 秒');
  assert.equal(multiNum.nodeValue, '');
  assert.equal(creditsText.nodeValue, '可用 AI 积分：$10.00');
  assert.equal(convTitleText.nodeValue, 'Settings');
  assert.equal(convTimeText.nodeValue, '2 小时前');
  assert.equal(convBtnText.nodeValue, '重命名');
  assert.equal(convBtn.getAttribute('title'), '更多操作');
  assert.equal(accountSpan1Text.nodeValue, 'Default');
  assert.equal(accountSpan2Text.nodeValue, 'alice@example.com');
  assert.equal(feedbackText.nodeValue, '以 alice@example.com 提交反馈');
  assert.equal(breadcrumbText.nodeValue, 'Settings');
  assert.equal(permLabelText.nodeValue, '权限');
  assert.equal(permMonoText.nodeValue, 'Settings');
  assert.equal(dictationText.nodeValue, 'English');
  assert.equal(coordHoverText.nodeValue, 'Settings');

  // Simulate React updating split text child node
  multiNum.nodeValue = '13s';
  getObserver().trigger([{ type: 'characterData', target: multiNum }]);
  assert.equal(multiPrefix.nodeValue, '思考了 13 秒');
  assert.equal(multiNum.nodeValue, '');

  // aria-label untouched
  assert.equal(sidebar.getAttribute('aria-label'), 'Sidebar');

  // Excluded nodes untouched
  assert.equal(chatText.nodeValue, 'Settings');
  assert.equal(codeText.nodeValue, 'Cancel');
  assert.equal(editableText.nodeValue, 'Copy');
  assert.equal(monacoText.nodeValue, 'Settings');
  assert.equal(xtermText.nodeValue, 'Settings');
  assert.equal(monacoDiffText.nodeValue, 'Settings');
  assert.equal(viewLinesText.nodeValue, 'Copy');
  assert.equal(codeBlockClsText.nodeValue, 'Settings');
  assert.equal(kbdText.nodeValue, 'Copy');
  assert.equal(pdfBtn.getAttribute('data-tooltip'), '切换缩略图');
  for (const { id, t } of excluded236Texts) {
    assert.equal(t.nodeValue, id === 'branch-pill-label' ? 'Copy' : 'Settings', `2.36 excluded node untouched: ${id}`);
  }
  for (const { id, t } of excluded237Texts) {
    assert.equal(t.nodeValue, id === 'session-ref-title' ? 'Copy' : 'Settings', `2.37 excluded node untouched: ${id}`);
  }
  assert.equal(lockedModelNameTxt.nodeValue, 'Settings');
  assert.equal(lockedModelActionTxt.nodeValue, '升级以获取访问权限');
  for (const { id, t } of excluded238Texts) {
    assert.equal(t.nodeValue, id === 'live-browser-tab-address' ? 'Copy' : 'Settings', `2.38 excluded node untouched: ${id}`);
  }
  for (const { id, t } of excluded239Texts) {
    assert.equal(t.nodeValue, id === 'computer-live-window-tab' ? 'Copy' : 'Settings', `2.39 excluded node untouched: ${id}`);
  }
  for (const { id, t } of excluded240Texts) {
    assert.equal(t.nodeValue, id === 'computer-subagent-label' ? 'Copy' : 'Settings', `2.40 excluded node untouched: ${id}`);
  }
  for (const { id, t } of excluded241Texts) {
    assert.equal(t.nodeValue, id === 'permission-tool-summary' ? 'Copy' : 'Settings', `2.41 excluded node untouched: ${id}`);
  }
  for (const { id, t } of excluded242Texts) {
    assert.equal(t.nodeValue, id === 'permission-tool-full-description' ? 'Copy' : 'Settings', `2.42 excluded node untouched: ${id}`);
  }

  // Floating pill mounted and toggles language + notifies host
  const pill = doc.body.childNodes.find(el => el.id === 'agy-i18n-floating-pill');
  assert.ok(pill, 'floating pill should be mounted');
  assert.equal(pill.getAttribute('data-agy-i18n-ui'), 'true');
  pill.dispatchEvent('click', {});
  assert.equal(context.__agyI18n.language, 'en');
  assert.equal(getObserver().disconnected, true);
  assert.deepEqual(hostEvents, [{ type: 'setLanguage', language: 'en' }]);
  assert.equal(settingsText.nodeValue, '  Settings  ');
  assert.equal(exploredFilesText.nodeValue, 'Explored files');
  assert.equal(analyzedVerbText.nodeValue, 'Analyzed ');
  assert.equal(analyzedTargetText.nodeValue, 'i18n-client.js #L1-505');
  assert.equal(tooltipBtn.getAttribute('data-tooltip-content'), 'Copy link');
  assert.equal(tooltipBtnText.nodeValue, 'Copy');
  assert.equal(pdfBtn.getAttribute('data-tooltip'), 'Toggle Thumbnails');
  assert.equal(multiPrefix.nodeValue, 'Thought for ');
  assert.equal(multiNum.nodeValue, '13s');
  assert.equal(feedbackText.nodeValue, 'Send feedback as alice@example.com');
  assert.equal(settingsBtn.getAttribute('title'), 'Resets in 2h 30m');
  assert.equal(searchInput.getAttribute('placeholder'), 'Search projects');

  // English mode short-circuits without invoking translateDynamic on DOM mutations
  const callsAtEn = dynamicCalls;
  const enMutatedLabel = new MockElement('span');
  const enMutatedText = new MockText('Thought for 99s');
  enMutatedLabel.appendChild(enMutatedText);
  enMutatedLabel.setAttribute('title', 'Resets in 9h');
  sidebar.appendChild(enMutatedLabel);
  getObserver().trigger([{ type: 'childList', addedNodes: [enMutatedLabel] }]);
  assert.equal(dynamicCalls, callsAtEn, 'English mode must short-circuit before translateDynamic');
  assert.equal(enMutatedText.nodeValue, 'Thought for 99s');
  assert.equal(enMutatedLabel.getAttribute('title'), 'Resets in 9h');

  // Switch back to zh-CN and test MutationObserver + updatePairs
  context.__agyI18n.apply('zh-CN', true);
  assert.equal(getObserver().disconnected, false);
  assert.equal(settingsText.nodeValue, '  设置  ');
  assert.equal(exploredFilesText.nodeValue, '已探索文件');
  assert.equal(analyzedVerbText.nodeValue, '已分析 ');
  assert.equal(tooltipBtn.getAttribute('data-tooltip-content'), '复制链接');
  assert.equal(pdfBtn.getAttribute('data-tooltip'), '切换缩略图');
  assert.equal(multiPrefix.nodeValue, '思考了 13 秒');
  assert.equal(multiNum.nodeValue, '');
  assert.equal(feedbackText.nodeValue, '以 alice@example.com 提交反馈');

  const addedLabel = new MockElement('span');
  const addedText = new MockText('Custom Entry');
  addedLabel.appendChild(addedText);
  sidebar.appendChild(addedLabel);
  getObserver().trigger([{ type: 'childList', addedNodes: [addedLabel] }]);
  assert.equal(addedText.nodeValue, '自定义项');

  // Remove custom entry via updatePairs -> restores original English for that node
  context.__agyI18n.updatePairs(BUILTIN_PAIRS);
  assert.equal(addedText.nodeValue, 'Custom Entry');
  assert.equal(settingsText.nodeValue, '  设置  ');

  // Dispose restores everything and disconnects observer
  context.__agyI18n.dispose();
  assert.equal(getObserver().disconnected, true);
  assert.equal(settingsText.nodeValue, '  Settings  ');
  assert.equal(multilineText.nodeValue, 'Check for\n  updates');
  assert.equal(uppercaseText.nodeValue, 'GLOBAL SETTINGS');
  assert.equal(colonText.nodeValue, 'Model:');
  assert.equal(ellipsisText.nodeValue, 'Loading…');
  assert.equal(exploredFilesText.nodeValue, 'Explored files');
  assert.equal(analyzedVerbText.nodeValue, 'Analyzed ');
  assert.equal(analyzedTargetText.nodeValue, 'i18n-client.js #L1-505');
  assert.equal(tooltipBtn.getAttribute('data-tooltip-content'), 'Copy link');
  assert.equal(tooltipBtn.hasAttribute('data-agy-i18n-orig-data-tooltip-content'), false);
  assert.equal(pdfBtn.getAttribute('data-tooltip'), 'Toggle Thumbnails');
  assert.equal(pdfBtn.hasAttribute('data-agy-i18n-orig-data-tooltip'), false);
  assert.equal(tooltipBtn.getAttribute('aria-label'), 'Copy');
  assert.equal(multiPrefix.nodeValue, 'Thought for ');
  assert.equal(multiNum.nodeValue, '13s');
  assert.equal(feedbackText.nodeValue, 'Send feedback as alice@example.com');
  assert.equal(settingsBtn.getAttribute('title'), 'Resets in 2h 30m');
  assert.equal(searchInput.getAttribute('placeholder'), 'Search projects');
  assert.equal(settingsBtn.hasAttribute('data-agy-i18n-orig-title'), false);
  assert.equal(lockedModelNameTxt.nodeValue, 'Settings');
  assert.equal(lockedModelActionTxt.nodeValue, 'Upgrade for access');
  assert.equal(doc.body.childNodes.some(el => el.id === 'agy-i18n-floating-pill'), false);
  assert.equal(context.__agyI18n, undefined);
});

test('buildInjectionScript serializes self-contained translateDynamic and runs in isolated VM', () => {
  const { doc, win, MockElement, MockText, MockMutationObserver } = createDomMock();
  const label = new MockElement('span');
  const txt = new MockText('Thought for 1m 20s');
  label.appendChild(txt);
  const comboLabel = new MockElement('span');
  const comboTxt = new MockText('Explored 2 files, 1 search');
  comboLabel.appendChild(comboTxt);
  const actionLabel = new MockElement('span');
  const actionTxt = new MockText('Analyzed dictionary.mjs #L1-120');
  actionLabel.appendChild(actionTxt);
  const splitLabel = new MockElement('span');
  const splitPrefix = new MockText('Thought for ');
  const splitDur = new MockText('5s');
  splitLabel.appendChild(splitPrefix);
  splitLabel.appendChild(splitDur);
  const swarmEarlierLabel = new MockElement('span');
  const swarmEarlierTxt = new MockText('Show 20 earlier posts (45 older)');
  swarmEarlierLabel.appendChild(swarmEarlierTxt);
  const modelEffortLabel = new MockElement('span');
  modelEffortLabel.setAttribute('class', 'opacity-70');
  const modelEffortLead = new MockText(' ');
  const modelEffortTxt = new MockText('Gemini 4 Neon Extra High');
  modelEffortLabel.appendChild(modelEffortLead);
  modelEffortLabel.appendChild(modelEffortTxt);
  const workedMetaLabel = new MockElement('span');
  const workedMetaTxt = new MockText('Worked for 1m 20s · 3 updates');
  workedMetaLabel.appendChild(workedMetaTxt);
  const permDownloadLabel = new MockElement('span');
  const permDownloadTxt = new MockText('Yes, allow downloads from example.com for this run');
  permDownloadLabel.appendChild(permDownloadTxt);
  const reactLabel = new MockElement('span');
  const reactTxt = new MockText('React with 👍');
  reactLabel.appendChild(reactTxt);
  const noSettingsLabel = new MockElement('span');
  const noSettingsTxt = new MockText('No settings match "foo"');
  noSettingsLabel.appendChild(noSettingsTxt);
  const ctxUsageLabel = new MockElement('span');
  const ctxUsageTxt = new MockText('Context window 45% full');
  ctxUsageLabel.appendChild(ctxUsageTxt);
  const bankedResetLabel = new MockElement('span');
  const bankedResetTxt = new MockText('Use 1 banked reset?');
  bankedResetLabel.appendChild(bankedResetTxt);
  const expandStatusLabel = new MockElement('span');
  const expandStatusTxt = new MockText('Expand 5 status updates');
  expandStatusLabel.appendChild(expandStatusTxt);
  const teamAgentsLabel = new MockElement('span');
  const teamAgentsTxt = new MockText('2 new team agents available');
  teamAgentsLabel.appendChild(teamAgentsTxt);
  const invitedByLabel = new MockElement('span');
  const invitedByTxt = new MockText('Invited by @alice');
  invitedByLabel.appendChild(invitedByTxt);
  const pluginEnvOfflineLabel = new MockElement('span');
  const pluginEnvOfflineTxt = new MockText('Plugins environment: dev-box (Offline)');
  pluginEnvOfflineLabel.appendChild(pluginEnvOfflineTxt);
  const blockedOrgLabel = new MockElement('span');
  const blockedOrgTxt = new MockText('GitHub blocked by organization policy');
  blockedOrgLabel.appendChild(blockedOrgTxt);
  const addedServerFailedLabel = new MockElement('span');
  const addedServerFailedTxt = new MockText('Added GitHub, but it failed to start');
  addedServerFailedLabel.appendChild(addedServerFailedTxt);
  doc.body.appendChild(label);
  doc.body.appendChild(comboLabel);
  doc.body.appendChild(actionLabel);
  doc.body.appendChild(splitLabel);
  doc.body.appendChild(swarmEarlierLabel);
  doc.body.appendChild(modelEffortLabel);
  doc.body.appendChild(workedMetaLabel);
  doc.body.appendChild(permDownloadLabel);
  doc.body.appendChild(reactLabel);
  doc.body.appendChild(noSettingsLabel);
  doc.body.appendChild(ctxUsageLabel);
  doc.body.appendChild(bankedResetLabel);
  doc.body.appendChild(expandStatusLabel);
  doc.body.appendChild(teamAgentsLabel);
  doc.body.appendChild(invitedByLabel);
  doc.body.appendChild(pluginEnvOfflineLabel);
  doc.body.appendChild(blockedOrgLabel);
  doc.body.appendChild(addedServerFailedLabel);

  const script = buildInjectionScript({
    version: '1.6.4',
    language: 'zh-CN',
    floatingButton: false,
    pairs: BUILTIN_PAIRS,
    origin: 'https://127.0.0.1:8443',
    isSwarm: false
  });
  const vmWin = { ...win };
  vmWin.top = vmWin;
  let staleDisposed = false;
  const ctx = vm.createContext({
    document: doc,
    window: vmWin,
    location: { origin: 'https://127.0.0.1:8443', href: 'https://127.0.0.1:8443/c/1' },
    MutationObserver: MockMutationObserver,
    NodeFilter: { SHOW_ELEMENT: 1, SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2, FILTER_SKIP: 3 },
    __agyI18n: {
      version: '1.6.4',
      dispose() {
        staleDisposed = true;
      }
    }
  });
  ctx.globalThis = ctx;
  vm.runInContext(script, ctx);

  assert.equal(staleDisposed, true);
  assert.match(ctx.__agyI18n.buildId, /^[0-9a-f]{12}$/);

  const freshInstance = ctx.__agyI18n;
  let freshDisposed = false;
  const origDispose = freshInstance.dispose;
  freshInstance.dispose = () => {
    freshDisposed = true;
    origDispose();
  };
  vm.runInContext(script, ctx);
  assert.equal(freshDisposed, false);
  assert.equal(ctx.__agyI18n, freshInstance);
  freshInstance.dispose = origDispose;

  assert.equal(txt.nodeValue, '思考了 1 分钟 20 秒');
  assert.equal(comboTxt.nodeValue, '已探索 2 个文件、1 次搜索');
  assert.equal(actionTxt.nodeValue, '已分析 dictionary.mjs #L1-120');
  assert.equal(splitPrefix.nodeValue, '思考了 5 秒');
  assert.equal(splitDur.nodeValue, '');
  assert.equal(swarmEarlierTxt.nodeValue, '显示更早的 20 条消息（还有 45 条较早消息）');
  assert.equal(modelEffortLead.nodeValue, ' Gemini 4 Neon 极高');
  assert.equal(modelEffortTxt.nodeValue, '');
  assert.equal(workedMetaTxt.nodeValue, '已工作 1 分钟 20 秒 · 3 条进度');
  assert.equal(permDownloadTxt.nodeValue, '是，本次允许从 example.com 下载');
  assert.equal(reactTxt.nodeValue, '使用 👍 回应');
  assert.equal(noSettingsTxt.nodeValue, '未找到与“foo”匹配的设置');
  assert.equal(ctxUsageTxt.nodeValue, '上下文窗口已用 45%');
  assert.equal(bankedResetTxt.nodeValue, '使用 1 次配额重置券？');
  assert.equal(expandStatusTxt.nodeValue, '展开 5 条状态更新');
  assert.equal(teamAgentsTxt.nodeValue, '有 2 个新增团队智能体可用');
  assert.equal(invitedByTxt.nodeValue, '由 @alice 邀请');
  assert.equal(pluginEnvOfflineTxt.nodeValue, '插件环境：dev-box（离线）');
  assert.equal(blockedOrgTxt.nodeValue, 'GitHub 已被组织策略阻止');
  assert.equal(addedServerFailedTxt.nodeValue, '已添加 GitHub，但启动失败');
  ctx.__agyI18n.dispose();
  assert.equal(splitPrefix.nodeValue, 'Thought for ');
  assert.equal(splitDur.nodeValue, '5s');
  assert.equal(modelEffortLead.nodeValue, ' ');
  assert.equal(modelEffortTxt.nodeValue, 'Gemini 4 Neon Extra High');
  assert.equal(workedMetaTxt.nodeValue, 'Worked for 1m 20s · 3 updates');
  assert.equal(permDownloadTxt.nodeValue, 'Yes, allow downloads from example.com for this run');
  assert.equal(reactTxt.nodeValue, 'React with 👍');
  assert.equal(noSettingsTxt.nodeValue, 'No settings match "foo"');
  assert.equal(ctxUsageTxt.nodeValue, 'Context window 45% full');
  assert.equal(bankedResetTxt.nodeValue, 'Use 1 banked reset?');
  assert.equal(expandStatusTxt.nodeValue, 'Expand 5 status updates');
  assert.equal(teamAgentsTxt.nodeValue, '2 new team agents available');
  assert.equal(invitedByTxt.nodeValue, 'Invited by @alice');
  assert.equal(pluginEnvOfflineTxt.nodeValue, 'Plugins environment: dev-box (Offline)');
  assert.equal(blockedOrgTxt.nodeValue, 'GitHub blocked by organization policy');
  assert.equal(addedServerFailedTxt.nodeValue, 'Added GitHub, but it failed to start');
});

test('Web UI HTTP server handles auth, language toggle, validation, and dictionary reload', async () => {
  let state = { language: 'zh-CN', floatingButton: false };
  let reloads = 0;
  let customMap = new Map();

  const buildSnapshot = () => ({
    settings: state,
    cdp: { connected: true, debugPortReached: true, hubCount: 1, swarmCount: 0 },
    dictionary: {
      builtinCount: BUILTIN_PAIRS.length,
      customCount: customMap.size,
      customEntries: [...customMap.entries()]
    },
    launchCommand: 'Antigravity.exe --remote-debugging-port=0',
    shortcutCommand: 'powershell -NoProfile -Command "..."'
  });

  const close = await startWebUi({
    port: 0,
    allowEphemeral: true,
    token: 'secret-token',
    version: '1.6.4',
    getStatus: buildSnapshot,
    onSetSettings: async patch => {
      if (patch.language && !['zh-CN', 'en'].includes(patch.language)) {
        throw new Error('无效语言');
      }
      state = { ...state, ...patch };
      return buildSnapshot();
    },
    onReloadDictionary: async () => {
      reloads++;
      return {
        settings: state,
        dictionary: { builtinCount: BUILTIN_PAIRS.length, customCount: 2, customEntries: [...customMap.entries()] }
      };
    },
    onUpsertCustomEntry: async ({ en, zh }) => {
      if (!en.trim() || !zh.trim()) throw new Error('词条不能为空');
      customMap.set(en.trim(), zh.trim());
      return buildSnapshot();
    },
    onDeleteCustomEntry: async ({ en }) => {
      if (!en.trim()) throw new Error('英文原文不能为空');
      customMap.delete(en.trim());
      return buildSnapshot();
    }
  });

  try {
    const base = `http://127.0.0.1:${close.port}`;

    const htmlRes = await fetch(`${base}/?token=secret-token`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes('<script src="/preload.js"></script>'));
    assert.ok(html.includes('简体中文'));
    assert.ok(html.includes('English'));
    assert.ok(html.includes('id="custom-en"'));
    assert.ok(html.includes('id="custom-zh"'));
    assert.ok(html.includes('id="custom-add-btn"'));
    assert.ok(html.includes('https://github.com/Aloira-ai/antigravity-zh-plugin/releases'));
    assert.ok(html.includes('Antigravity 界面汉化'));

    const unauth = await fetch(`${base}/api/status`);
    assert.equal(unauth.status, 401);

    const unauthDict = await fetch(`${base}/api/custom-dictionary`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ en: 'Test', zh: '测试' })
    });
    assert.equal(unauthDict.status, 401);

    const statusRes = await fetch(`${base}/api/status`, {
      headers: { 'x-sidecar-token': 'secret-token' }
    });
    assert.equal(statusRes.status, 200);
    const statusJson = await statusRes.json();
    assert.equal(statusJson.settings.language, 'zh-CN');

    const badRes = await fetch(`${base}/api/settings`, {
      method: 'POST',
      headers: { 'x-sidecar-token': 'secret-token', 'content-type': 'application/json' },
      body: JSON.stringify({ language: 'ja' })
    });
    assert.equal(badRes.status, 400);

    const toggleRes = await fetch(`${base}/api/settings`, {
      method: 'POST',
      headers: { 'x-sidecar-token': 'secret-token', 'content-type': 'application/json' },
      body: JSON.stringify({ language: 'en', floatingButton: true })
    });
    assert.equal(toggleRes.status, 200);
    const toggleJson = await toggleRes.json();
    assert.deepEqual(toggleJson.settings, { language: 'en', floatingButton: true });

    const reloadRes = await fetch(`${base}/api/reload-dictionary`, {
      method: 'POST',
      headers: { 'x-sidecar-token': 'secret-token', 'content-type': 'application/json' },
      body: '{}'
    });
    assert.equal(reloadRes.status, 200);
    assert.equal(reloads, 1);

    const badCustomRes = await fetch(`${base}/api/custom-dictionary`, {
      method: 'POST',
      headers: { 'x-sidecar-token': 'secret-token', 'content-type': 'application/json' },
      body: JSON.stringify({ en: 'OnlyEn' })
    });
    assert.equal(badCustomRes.status, 400);

    const addCustomRes = await fetch(`${base}/api/custom-dictionary`, {
      method: 'POST',
      headers: { 'x-sidecar-token': 'secret-token', 'content-type': 'application/json' },
      body: JSON.stringify({ en: 'Workspace', zh: '工作空间' })
    });
    assert.equal(addCustomRes.status, 200);
    const addCustomJson = await addCustomRes.json();
    assert.equal(addCustomJson.dictionary.customCount, 1);
    assert.deepEqual(addCustomJson.dictionary.customEntries, [['Workspace', '工作空间']]);

    const badDelRes = await fetch(`${base}/api/custom-dictionary`, {
      method: 'DELETE',
      headers: { 'x-sidecar-token': 'secret-token', 'content-type': 'application/json' },
      body: JSON.stringify({ en: '  ' })
    });
    assert.equal(badDelRes.status, 400);

    const delCustomRes = await fetch(`${base}/api/custom-dictionary`, {
      method: 'DELETE',
      headers: { 'x-sidecar-token': 'secret-token', 'content-type': 'application/json' },
      body: JSON.stringify({ en: 'Workspace' })
    });
    assert.equal(delCustomRes.status, 200);
    const delCustomJson = await delCustomRes.json();
    assert.equal(delCustomJson.dictionary.customCount, 0);
    assert.deepEqual(delCustomJson.dictionary.customEntries, []);
  } finally {
    await close();
  }
});

test('Web UI HTTP server handles split UTF-8 chunks and enforces byte-length 413 limit', async () => {
  const customMap = new Map();
  const buildSnapshot = () => ({
    settings: { language: 'zh-CN', floatingButton: false },
    cdp: { connected: false, debugPortReached: false, hubCount: 0, swarmCount: 0 },
    dictionary: {
      builtinCount: BUILTIN_PAIRS.length,
      customCount: customMap.size,
      customEntries: [...customMap.entries()]
    }
  });

  const close = await startWebUi({
    port: 0,
    allowEphemeral: true,
    token: 'secret-token',
    version: '1.3.6',
    getStatus: buildSnapshot,
    onUpsertCustomEntry: async ({ en, zh }) => {
      customMap.set(en.trim(), zh.trim());
      return buildSnapshot();
    }
  });

  const sendRaw = (path, chunks, delayMs = 0) => new Promise((resolve, reject) => {
    const req = httpRequest(
      {
        hostname: '127.0.0.1',
        port: close.port,
        path,
        method: 'POST',
        headers: {
          'x-sidecar-token': 'secret-token',
          'content-type': 'application/json'
        }
      },
      res => {
        const resChunks = [];
        res.on('data', c => resChunks.push(c));
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            body: Buffer.concat(resChunks).toString('utf8')
          });
        });
      }
    );
    req.on('error', reject);
    (async () => {
      for (let i = 0; i < chunks.length; i++) {
        req.write(chunks[i]);
        if (delayMs > 0 && i < chunks.length - 1) {
          await new Promise(r => setTimeout(r, delayMs));
        }
      }
      req.end();
    })().catch(reject);
  });

  try {
    const payload = Buffer.from(JSON.stringify({ en: 'Split', zh: '中文切分测试' }), 'utf8');
    // Split right in the middle of the first 3-byte UTF-8 sequence for '中' (0xe4 0xb8 0xad)
    const splitAt = payload.indexOf(0xe4) + 2;
    assert.ok(splitAt > 2, 'should locate multi-byte UTF-8 character');
    const splitRes = await sendRaw('/api/custom-dictionary', [
      payload.subarray(0, splitAt),
      payload.subarray(splitAt)
    ], 15);
    assert.equal(splitRes.status, 200);
    const splitJson = JSON.parse(splitRes.body);
    assert.deepEqual(splitJson.dictionary.customEntries, [['Split', '中文切分测试']]);

    // Byte length > 4096 even though JS string length < 4096 (1500 Chinese chars ~= 4500 bytes)
    const oversizedBuf = Buffer.from(JSON.stringify({ en: 'Big', zh: '中'.repeat(1500) }), 'utf8');
    assert.ok(oversizedBuf.length > 4096);
    const largeRes = await sendRaw('/api/custom-dictionary', [oversizedBuf]);
    assert.equal(largeRes.status, 413);
  } finally {
    await close();
  }
});

test('createDynamicTranslator builds independent self-contained translators', () => {
  const fn = createDynamicTranslator();
  assert.equal(fn('· 4 steps'), '· 4 步');
  assert.equal(fn('+12 more'), '还有 12 项');
  assert.equal(fn('Version 2.38.0'), '版本 2.38.0');
  assert.equal(fn('Version 2.39.0'), '版本 2.39.0');
  assert.equal(fn('Version 2.40.0'), '版本 2.40.0');
  assert.equal(fn('Version 2.41.1'), '版本 2.41.1');
  assert.equal(fn('Version 2.42.0'), '版本 2.42.0');
  assert.equal(fn('Expand 5 status updates'), '展开 5 条状态更新');
  assert.equal(fn('Running server.mjs'), '正在运行 server.mjs');
  assert.equal(fn('Explored 2 files, 1 search'), '已探索 2 个文件、1 次搜索');
  assert.equal(fn('Claude Opus 4.5 High'), 'Claude Opus 4.5 高');
  assert.equal(fn('Unmatched arbitrary text'), null);
});

test('DOM localizer supports two-tier updateCustomPairs and localStorage state/revision sync on reload', () => {
  const sharedStorage = new Map();
  const makeEnv = (bootCfg) => {
    const { doc, win, MockText, MockElement, MockMutationObserver } = createDomMock();
    const label = new MockElement('span');
    const txt = new MockText('Settings');
    label.appendChild(txt);
    doc.body.appendChild(label);

    const ctx = vm.createContext({
      document: doc,
      window: win,
      MutationObserver: MockMutationObserver,
      NodeFilter: { SHOW_ELEMENT: 1, SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2, FILTER_SKIP: 3 },
      localStorage: {
        getItem: k => sharedStorage.get(k) ?? null,
        setItem: (k, v) => sharedStorage.set(k, String(v))
      },
      __agyI18nConfig: bootCfg
    });
    ctx.globalThis = ctx;
    vm.runInContext(CLIENT_SOURCE, ctx);
    return { ctx, txt };
  };

  // Boot 1: language=zh-CN, stateUpdatedAt=1000, customRev=1
  const boot1 = makeEnv({
    version: '1.4.0',
    language: 'zh-CN',
    floatingButton: false,
    isTopFrame: true,
    stateUpdatedAt: 1000,
    customRev: 1,
    pairs: [['Settings', '设置']],
    customPairs: [],
    translateDynamic
  });
  assert.equal(boot1.txt.nodeValue, '设置');

  boot1.ctx.__agyI18n.apply('en', true);
  assert.equal(boot1.txt.nodeValue, 'Settings');
  boot1.ctx.__agyI18n.updateCustomPairs([['Settings', '自定义设置']], 2);
  assert.equal(boot1.ctx.__agyI18n.customRev, 2);
  boot1.ctx.__agyI18n.dispose();

  // Simulated reload with stale boot script config: localStorage newer state & rev=2 win
  const boot2 = makeEnv({
    version: '1.4.0',
    language: 'zh-CN',
    floatingButton: false,
    isTopFrame: true,
    stateUpdatedAt: 1000,
    customRev: 1,
    pairs: [['Settings', '设置']],
    customPairs: [],
    translateDynamic
  });
  assert.equal(boot2.ctx.__agyI18n.language, 'en');
  assert.equal(boot2.ctx.__agyI18n.floatingButton, true);
  assert.equal(boot2.ctx.__agyI18n.customRev, 2);
  assert.equal(boot2.txt.nodeValue, 'Settings');
  boot2.ctx.__agyI18n.apply('zh-CN', true);
  assert.equal(boot2.txt.nodeValue, '自定义设置');
  boot2.ctx.__agyI18n.dispose();

  // Simulated Sidecar restart with a much newer boot stateUpdatedAt: boot config wins over stale localStorage
  const boot3 = makeEnv({
    version: '1.4.0',
    language: 'zh-CN',
    floatingButton: false,
    isTopFrame: true,
    stateUpdatedAt: Date.now() + 60_000,
    customRev: 5,
    pairs: [['Settings', '设置']],
    customPairs: [['Settings', '新覆盖设置']],
    translateDynamic
  });
  assert.equal(boot3.ctx.__agyI18n.language, 'zh-CN');
  assert.equal(boot3.ctx.__agyI18n.floatingButton, false);
  assert.equal(boot3.ctx.__agyI18n.customRev, 5);
  assert.equal(boot3.txt.nodeValue, '新覆盖设置');
  boot3.ctx.__agyI18n.dispose();
});

test('watchCustomDictionary fires debounced callback on external file change', async () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'agy-zh-watch-'));
  let stopWatch = () => {};
  let retryTimer = null;
  let timeoutTimer = null;
  try {
    const store = createSettingsStore(tempDir);
    writeFileSync(store.customDictionaryPath, '{}\n', 'utf8');

    let hits = 0;
    const fired = new Promise(resolve => {
      stopWatch = store.watchCustomDictionary(() => {
        hits++;
        resolve();
      }, { debounceMs: 40 });
    });

    await new Promise(r => setTimeout(r, 80));
    writeFileSync(store.customDictionaryPath, JSON.stringify({ WatchKey: '监听测试' }), 'utf8');

    retryTimer = setTimeout(() => {
      try {
        writeFileSync(store.customDictionaryPath, JSON.stringify({ WatchKey: '监听测试' }) + '\n', 'utf8');
      } catch {}
    }, 500);

    await Promise.race([
      fired,
      new Promise((_, reject) => {
        timeoutTimer = setTimeout(() => reject(new Error('watchCustomDictionary timed out')), 5000);
      })
    ]);
    assert.ok(hits >= 1);
    assert.deepEqual(store.loadCustomDictionary(), [['WatchKey', '监听测试']]);
  } finally {
    if (retryTimer) clearTimeout(retryTimer);
    if (timeoutTimer) clearTimeout(timeoutTimer);
    stopWatch();
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('Web UI HTTP server streams live state via SSE /api/events and closes cleanly', async () => {
  let lang = 'zh-CN';
  const buildSnapshot = () => ({
    settings: { language: lang, floatingButton: false },
    cdp: { connected: true, debugPortReached: true, hubCount: 1, swarmCount: 0 },
    dictionary: { builtinCount: BUILTIN_PAIRS.length, customCount: 0, customEntries: [] }
  });

  const close = await startWebUi({
    port: 0,
    allowEphemeral: true,
    token: 'secret-token',
    version: '1.4.0',
    getStatus: buildSnapshot
  });

  try {
    const unauth = await fetch(`http://127.0.0.1:${close.port}/api/events`);
    assert.equal(unauth.status, 401);

    const received = [];
    await new Promise((resolve, reject) => {
      const req = httpRequest(
        {
          hostname: '127.0.0.1',
          port: close.port,
          path: '/api/events',
          method: 'GET',
          headers: { 'x-sidecar-token': 'secret-token' }
        },
        res => {
          assert.equal(res.statusCode, 200);
          assert.ok(String(res.headers['content-type']).includes('text/event-stream'));
          let buf = '';
          res.on('data', chunk => {
            buf += chunk.toString('utf8');
            const frames = buf.split('\n\n');
            buf = frames.pop() || '';
            for (const frame of frames) {
              const dataLine = frame.split('\n').find(line => line.startsWith('data: '));
              if (dataLine) {
                received.push(JSON.parse(dataLine.slice(6)));
              }
            }
            if (received.length === 1) {
              lang = 'en';
              close.notify();
            } else if (received.length >= 2) {
              req.destroy();
              resolve();
            }
          });
        }
      );
      req.on('error', err => {
        if (received.length >= 2) resolve();
        else reject(err);
      });
      req.end();
      setTimeout(() => reject(new Error('SSE timed out')), 3000).unref?.();
    });

    assert.equal(received[0].settings.language, 'zh-CN');
    assert.equal(received[1].settings.language, 'en');
  } finally {
    await close();
  }
});

test('dictionary adheres to GLOSSARY terminology rules', () => {
  for (const [k, v] of BUILTIN_PAIRS) {
    if (/\bartifacts?\b/i.test(k)) {
      assert.equal(/工件|制品/.test(v), false, `Artifact must be 产物, got ${k} -> ${v}`);
    }
    if (/\bworkspaces?\b/i.test(k)) {
      assert.equal(v.includes('工作空间'), false, `Workspace must be 工作区, got ${k} -> ${v}`);
    }
    if (/\bsubagents?\b/i.test(k)) {
      assert.equal(v.includes('子代理'), false, `Subagent must be 子智能体, got ${k} -> ${v}`);
    }
    if (/\bagents?\b/i.test(k)) {
      assert.equal(v.includes('代理'), false, `Agent must not use 代理, got ${k} -> ${v}`);
    }
    if (/\btokens?\b/i.test(k)) {
      assert.equal(/令牌|词元/.test(v), false, `Token must remain Token, got ${k} -> ${v}`);
    }
  }
});

test('DOM localizer missing-string collector respects opt-in flag, filters noise, and clears on translation', () => {
  const { doc, win, MockText, MockElement, MockMutationObserver } = createDomMock();

  const wrap = new MockElement('div');
  const unmatchedEl = new MockElement('span');
  const unmatchedTxt = new MockText('Brand New Feature');
  unmatchedEl.appendChild(unmatchedTxt);
  unmatchedEl.setAttribute('title', 'New Tooltip');

  const noiseUrl = new MockElement('span');
  noiseUrl.appendChild(new MockText('https://example.com/docs'));
  const noisePath = new MockElement('span');
  noisePath.appendChild(new MockText('/usr/bin/node'));
  const noiseEmail = new MockElement('span');
  noiseEmail.appendChild(new MockText('a@b.com'));
  const noiseZh = new MockElement('span');
  noiseZh.appendChild(new MockText('已是中文'));
  const noiseCode = new MockElement('code');
  noiseCode.appendChild(new MockText('Excluded Code'));

  wrap.appendChild(unmatchedEl);
  wrap.appendChild(noiseUrl);
  wrap.appendChild(noisePath);
  wrap.appendChild(noiseEmail);
  wrap.appendChild(noiseZh);
  wrap.appendChild(noiseCode);
  doc.body.appendChild(wrap);

  const ctx = vm.createContext({
    document: doc,
    window: win,
    MutationObserver: MockMutationObserver,
    NodeFilter: { SHOW_ELEMENT: 1, SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2, FILTER_SKIP: 3 },
    __agyI18nConfig: {
      version: '1.5.0',
      language: 'zh-CN',
      floatingButton: false,
      collectMissing: false,
      isTopFrame: true,
      pairs: [['Settings', '设置']],
      customPairs: [],
      translateDynamic
    }
  });
  ctx.globalThis = ctx;
  vm.runInContext(CLIENT_SOURCE, ctx);

  assert.equal(ctx.__agyI18n.collectMissing, false);
  assert.deepEqual([...ctx.__agyI18n.missing], []);

  ctx.__agyI18n.setCollectMissing(true);
  assert.equal(ctx.__agyI18n.collectMissing, true);
  assert.deepEqual([...ctx.__agyI18n.missing], ['Brand New Feature', 'New Tooltip']);
  assert.equal(ctx.__agyI18n.stats.missingCount, 2);

  // Translating via custom dictionary removes the matched item from missing
  ctx.__agyI18n.updateCustomPairs([['Brand New Feature', '全新功能']], 2);
  assert.equal(unmatchedTxt.nodeValue, '全新功能');
  assert.deepEqual([...ctx.__agyI18n.missing], ['New Tooltip']);

  ctx.__agyI18n.clearMissing();
  assert.deepEqual([...ctx.__agyI18n.missing], []);

  ctx.__agyI18n.setCollectMissing(false);
  assert.equal(ctx.__agyI18n.collectMissing, false);
  ctx.__agyI18n.dispose();
});

test('Web UI HTTP server exposes /api/missing and /api/diagnostics with auth and UI controls', async () => {
  let missing = ['Unmatched Label'];
  const close = await startWebUi({
    port: 0,
    allowEphemeral: true,
    token: 'secret-token',
    version: '1.5.0',
    getStatus: () => ({
      settings: { language: 'zh-CN', floatingButton: false, collectMissing: true },
      cdp: { connected: true, debugPortReached: true, hubCount: 1, swarmCount: 0 },
      dictionary: { builtinCount: BUILTIN_PAIRS.length, customCount: 0, customEntries: [] }
    }),
    onGetMissing: async () => missing,
    onClearMissing: async () => {
      missing = [];
    },
    onGetDiagnostics: async () => ({
      version: '1.5.0',
      nodeVersion: process.versions.node,
      windows: [{ id: 'hub-1', kind: 'hub', client: { buildId: 'abc123', stats: { textNodes: 10 } } }]
    })
  });

  try {
    const base = `http://127.0.0.1:${close.port}`;
    const html = await (await fetch(`${base}/?token=secret-token`)).text();
    for (const marker of ['id="collect-switch"', 'id="missing-list"', 'id="diag-output"', 'id="custom-filter"', 'id="export-dict-btn"']) {
      assert.ok(html.includes(marker), `HTML should include ${marker}`);
    }

    assert.equal((await fetch(`${base}/api/missing`)).status, 401);
    assert.equal((await fetch(`${base}/api/missing`, { method: 'DELETE' })).status, 401);
    assert.equal((await fetch(`${base}/api/diagnostics`)).status, 401);

    const missingRes = await fetch(`${base}/api/missing`, { headers: { 'x-sidecar-token': 'secret-token' } });
    assert.equal(missingRes.status, 200);
    const missingJson = await missingRes.json();
    assert.equal(missingJson.enabled, true);
    assert.deepEqual(missingJson.items, ['Unmatched Label']);

    const clearRes = await fetch(`${base}/api/missing`, {
      method: 'DELETE',
      headers: { 'x-sidecar-token': 'secret-token' }
    });
    assert.equal(clearRes.status, 200);
    assert.deepEqual((await clearRes.json()).items, []);

    const diagRes = await fetch(`${base}/api/diagnostics`, { headers: { 'x-sidecar-token': 'secret-token' } });
    assert.equal(diagRes.status, 200);
    const diagJson = await diagRes.json();
    assert.equal(diagJson.version, '1.5.0');
    assert.equal(diagJson.windows[0].client.buildId, 'abc123');
  } finally {
    await close();
  }
});

test('DOM localizer auto-disposes after missed lease heartbeats and resets on renewLease', () => {
  const { doc, win, MockText, MockElement, MockMutationObserver } = createDomMock();
  const label = new MockElement('span');
  const txt = new MockText('Settings');
  label.appendChild(txt);
  doc.body.appendChild(label);

  let intervalIdSeq = 0;
  const intervals = new Map();
  const fakeSetInterval = (fn, ms) => {
    const id = ++intervalIdSeq;
    intervals.set(id, { fn, ms });
    return id;
  };
  const fakeClearInterval = id => {
    intervals.delete(id);
  };

  const ctx = vm.createContext({
    document: doc,
    window: win,
    MutationObserver: MockMutationObserver,
    NodeFilter: { SHOW_ELEMENT: 1, SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2, FILTER_SKIP: 3 },
    setInterval: fakeSetInterval,
    clearInterval: fakeClearInterval,
    __agyI18nConfig: {
      version: '1.6.0',
      language: 'zh-CN',
      floatingButton: false,
      leaseTickMs: 5000,
      leaseMaxMisses: 3,
      isTopFrame: true,
      pairs: [['Settings', '设置']],
      customPairs: [],
      translateDynamic
    }
  });
  ctx.globalThis = ctx;
  vm.runInContext(CLIENT_SOURCE, ctx);

  assert.equal(txt.nodeValue, '设置');
  assert.equal(intervals.size, 1);
  const [{ fn: tick, ms }] = [...intervals.values()];
  assert.equal(ms, 5000);

  // 2 missed ticks -> still active
  tick();
  tick();
  assert.equal(txt.nodeValue, '设置');
  assert.ok(ctx.__agyI18n);

  // Renew resets missed count
  ctx.__agyI18n.renewLease();
  tick();
  tick();
  assert.equal(txt.nodeValue, '设置');
  assert.ok(ctx.__agyI18n);

  // 3rd consecutive missed tick triggers dispose and restores English
  tick();
  assert.equal(txt.nodeValue, 'Settings');
  assert.equal(ctx.__agyI18n, undefined);
  assert.equal(intervals.size, 0);
});
