(() => {
  const cfg = globalThis.__agyI18nConfig || {};
  const version = typeof cfg.version === 'string' ? cfg.version : '1.0.0';
  const buildId = typeof cfg.buildId === 'string' ? cfg.buildId : '';
  const STATE_STORAGE_KEY = 'agy-i18n-state';
  const CUSTOM_STORAGE_KEY = 'agy-i18n-custom-pairs';
  const bootStateUpdatedAt = Number(cfg.stateUpdatedAt) || 0;
  const leaseTickMs = Number(cfg.leaseTickMs) || 0;
  const leaseMaxMisses = Math.max(2, Number(cfg.leaseMaxMisses) || 5);
  let missedHeartbeats = 0;
  let leaseTimer = null;
  let language = cfg.language === 'en' ? 'en' : 'zh-CN';
  let floatingButton = Boolean(cfg.floatingButton);
  let collectMissing = Boolean(cfg.collectMissing);
  const missingStrings = new Set();
  const MISSING_LIMIT = 500;
  const isTopFrame = cfg.isTopFrame !== undefined
    ? Boolean(cfg.isTopFrame)
    : (typeof window === 'undefined' || window === window.top);
  const translateDynamic = typeof cfg.translateDynamic === 'function' ? cfg.translateDynamic : null;

  let initialCustomPairs = Array.isArray(cfg.customPairs) ? cfg.customPairs : [];
  let customRev = Number(cfg.customRev) || 0;

  try {
    const ls = globalThis.localStorage;
    if (ls && typeof ls.getItem === 'function') {
      const rawState = ls.getItem(STATE_STORAGE_KEY);
      let usedStoredState = false;
      if (rawState) {
        const parsed = JSON.parse(rawState);
        if (parsed && typeof parsed.updatedAt === 'number' && parsed.updatedAt > bootStateUpdatedAt &&
            (parsed.language === 'zh-CN' || parsed.language === 'en')) {
          language = parsed.language;
          if (isTopFrame && typeof parsed.floatingButton === 'boolean') {
            floatingButton = parsed.floatingButton;
          }
          usedStoredState = true;
        }
      }
      if (!usedStoredState && bootStateUpdatedAt > 0 && typeof ls.setItem === 'function') {
        ls.setItem(STATE_STORAGE_KEY, JSON.stringify({
          language,
          floatingButton: isTopFrame ? floatingButton : false,
          updatedAt: bootStateUpdatedAt
        }));
      }

      if (Array.isArray(cfg.customPairs)) {
        const rawCustom = ls.getItem(CUSTOM_STORAGE_KEY);
        let usedStoredCustom = false;
        if (rawCustom) {
          const parsedCustom = JSON.parse(rawCustom);
          if (parsedCustom && typeof parsedCustom.rev === 'number' && parsedCustom.rev > customRev &&
              Array.isArray(parsedCustom.pairs)) {
            initialCustomPairs = parsedCustom.pairs;
            customRev = parsedCustom.rev;
            usedStoredCustom = true;
          }
        }
        if (!usedStoredCustom && customRev > 0 && typeof ls.setItem === 'function') {
          ls.setItem(CUSTOM_STORAGE_KEY, JSON.stringify({
            pairs: initialCustomPairs,
            rev: customRev
          }));
        }
      }
    }
  } catch {}

  function normalizeLookupKey(text) {
    return String(text || '')
      .replace(/\s+/g, ' ')
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .trim();
  }

  function buildLookupMaps(pairs) {
    const exact = new Map();
    const lower = new Map();
    if (Array.isArray(pairs)) {
      for (const entry of pairs) {
        if (!Array.isArray(entry) || entry.length < 2) continue;
        const [k, v] = entry;
        if (typeof k !== 'string' || typeof v !== 'string') continue;
        exact.set(k, v);
        const normKey = normalizeLookupKey(k);
        if (normKey !== k && !exact.has(normKey)) {
          exact.set(normKey, v);
        }
        if (normKey.includes(' ') && normKey.length >= 5) {
          const lk = normKey.toLowerCase();
          if (!lower.has(lk)) lower.set(lk, v);
        }
      }
    }
    return { exact, lower };
  }

  let baseMaps = buildLookupMaps(cfg.pairs);
  let customMaps = buildLookupMaps(initialCustomPairs);
  let disposed = false;

  const ATTR_EXCLUDED_ITEMS = [
    '[data-agy-i18n-ui]',
    '[data-no-translate]',
    '[translate="no"]',
    '[data-testid="planner-response-text"]',
    '[data-testid="progress-update-response-text"]',
    '[data-testid="user-input-step"]',
    '[data-testid="user-message-bubble"]',
    '[data-testid="user-message-content"]',
    '[data-testid="side-question-followup-user"]',
    '[data-testid="browser-subagent-thinking"]',
    '[data-testid="background-task-command"]',
    '[data-testid="setup-script-output"]',
    '[data-testid="comment-card-text"]',
    '[data-testid="markdown-code-block-preview"]',
    '[data-testid="voice-transcript-summary"]',
    '[data-testid="terminal-tab-surface"]',
    '[data-testid="csv-scroll-viewport"]',
    '[data-testid="browser-url-display"]',
    '[data-testid="project-selector-item"]',
    '[data-testid="branch-option"]',
    '[data-testid="ssh-host-project-item"]',
    '[data-testid="project-selector-github-repo-item"]',
    '[data-testid="webview-download-filename"]',
    '[data-testid="url-security-host"]',
    '[data-testid="url-security-origin"]',
    '[data-testid="automation-name"]',
    '[data-testid="automation-instructions-markdown"]',
    '[data-testid="automation-instructions-text"]',
    '[data-testid="voice-picker-name"]',
    '[data-testid="plugin-sidebar-item"]',
    '[data-testid="plugin-sidebar-mcp-app-item"]',
    '[data-testid="resource-link"]',
    '[data-testid="coordinator-hover-card-title"]',
    '[data-testid="coordinator-hover-card-description"]',
    '[data-testid="sidebar-agent-hover-card-title"]',
    '[data-testid="sidebar-agent-hover-card-description"]',
    '[data-testid="coordinators-show-item"]',
    '[data-testid="sidebar-wsl-label"]',
    '[data-testid="running-group-title"]',
    '[data-testid="inline-card-freeform-answer"]',
    '[data-testid="ask-question-entry-readonly"]',
    '[data-testid="plugin-permission-name"]',
    '[data-testid="plugin-permission-default-row"]',
    '[data-testid^="dictation-language-option-"]',
    '[data-testid^="dictation-language-pill-"]',
    '[data-testid="project-selector-clone-remote-item"]',
    '[data-testid="project-selector-clone-local-item"]',
    '[data-testid="pdf-text-layer"]',
    '[data-testid="sidecar-logs-content"]',
    '[data-testid="lsp-hover-body"]',
    '[data-testid="lsp-hover-signature"]',
    '[data-testid="transcript-line-text"]',
    '[data-testid="voice-transcript-summary-lead"]',
    '[data-testid="voice-transcript-summary-point"]',
    '[data-testid="credential-host-chips"]',
    '[data-testid="file-title-name"]',
    '[data-testid="branch-pill-label"]',
    '[data-testid="branch-repo-label"]',
    '[data-testid="ssh-host-label"]',
    '[data-testid="ssh-config-file-name"]',
    '[data-testid="markdown-frontmatter"]',
    '[data-testid="pill-comment-anchor-text"]',
    '[data-testid="agent-remote-session-search-highlight"]',
    '[data-testid="sidebar-agents-show-item"]',
    '[data-testid="chat-credential-card-hosts"]',
    '[data-testid="credential-plugin-pill"]',
    '[data-testid="agent-remote-session-search-result"]',
    '[data-testid="chat-mention-menu"]',
    '[data-testid="chat-mention-chip"]',
    '[data-testid="session-ref-title"]',
    '[data-testid="session-ref-snippet"]',
    '[data-testid="session-ref-hover-messages"]',
    '[data-testid="session-speaker-label"]',
    '[data-testid="feed-card-body"]',
    '[data-testid="feed-card-plan"]',
    '[data-testid="feed-card-latest-reply"]',
    '[data-testid="feed-card-gdoc"]',
    '[data-testid="feed-details-plan-content"]',
    '[data-testid="feed-details-step-plan"]',
    '[data-testid="session-reaction-reactor-row"]',
    '[data-testid="session-reaction-tooltip"]',
    '[data-testid="session-message-quote-block"]',
    '[data-testid="session-live-thinking-body"]',
    '[data-testid="session-live-step"]',
    '[data-testid="automation-command-text"]',
    '[data-testid="workspace-trust-folder"]',
    '[data-testid="live-browser-tab-address"]',
    '[data-testid="dynamic-oauth-callback-uri"]',
    '[data-testid="computer-confirmation-message"]',
    '[data-testid="live-browser-tab"]',
    '[data-testid="mobile-back-stack-title"]',
    '[data-testid="session-message-retry-error"]',
    '[data-testid="jetbox-access-blocked-message"]',
    '[data-testid="permission-workflow-header"]',
    '[data-testid="conversation-hover-card-machine-name"]',
    '[data-testid="image-gen-delight-pill"]',
    '[data-testid="image-gen-delight-msg-tag"]',
    '[data-testid="topic-feed-thread-summary"]',
    '[data-testid="topic-feed-thread-last-reply"]',
    '[data-testid="topic-feed-thread-artifact"]',
    '[data-testid="topic-route-thought-summary"]',
    '[data-testid="topic-route-error-message"]',
    '[data-testid="topic-route-match-reason"]',
    '[data-testid="topic-route-match-title"]',
    '[data-testid="agent-remote-session-attachment-file"]',
    '[data-testid="sidebar-agent-row-summary"]',
    '[data-testid="session-status-single"]',
    '[data-testid="session-status-group-list"]',
    '[data-testid="session-status-latest"]',
    '[data-testid="computer-live-window-tab"]',
    '[data-testid="mobile-deployment-name"]',
    '[data-testid="computer-subagent-label"]',
    '[data-testid="queued-message-drag-overlay"]',
    '[data-testid="sidebar-agent-drag-overlay"]',
    '[data-testid="plugins-nav-show-item"]',
    '[data-testid="project-invites-error"]',
    '[data-testid="thinking-collapsible-content"]',
    '[data-testid="automation-raw-args-text"]',
    '[data-testid="automation-detail-error"]',
    '[data-testid="live-browser-ime-preedit"]',
    '[data-testid="permission-mcp-server-header"]',
    '[data-testid="permission-tool-summary"]',
    '[data-testid="markdown-table-modal-scroll"]',
    '[data-testid="rc-pairing-code"]',
    '[data-testid="computer-subagent-thinking"]',
    '[data-testid="computer-app-policy-path"]',
    '[data-testid="computer-app-policy-signer"]',
    '[data-testid="permission-upload-file-path"]',
    '[data-testid="permission-upload-file-label"]',
    '[data-testid="permission-tool-full-description"]',
    '[data-testid="declared-permissions-arg-list"]',
    '[data-testid="custom-mcp-server-url-readonly"]',
    '[data-testid="configure-branches-folder-label"]',
    '[data-testid="compact-media-caption"]',
    '[contenteditable]',
    'pre',
    'code',
    'kbd',
    'samp',
    'script',
    'style',
    'iframe',
    'webview',
    '.monaco-editor',
    '.monaco-diff-editor',
    '.view-lines',
    '.cm-editor',
    '.cm-content',
    '.xterm',
    '.code-block',
    '.shiki',
    '.hljs',
    '[data-markdown-root]',
    '.post-body',
    '.post-md',
    '#ov-frame',
    '.raw',
    '.raw-pre',
    '.swarm-title'
  ];

  const DYNAMIC_TITLE_CONTAINERS = [
    '[data-testid^="conversation-row-"]',
    '[data-testid="side-question-row"]',
    '[data-testid="breadcrumb-segment"]',
    '[data-testid="subagent-node"]'
  ].join(',');

  const TEXT_EXCLUDED_SELECTOR = [...ATTR_EXCLUDED_ITEMS, 'textarea', 'input'].join(',');
  const ATTR_EXCLUDED_SELECTOR = ATTR_EXCLUDED_ITEMS.join(',');

  const TRANSLATED_ATTRS = ['placeholder', 'title', 'data-tooltip-content', 'data-tooltip'];
  const TRANSLATED_ATTRS_SELECTOR = TRANSLATED_ATTRS.map(name => `[${name}]`).join(',');
  const PILL_STORAGE_KEY = 'agy-i18n-pill-pos';

  const originals = new Map();
  const attrs = new Map();
  const lookupCache = new Map();
  const LOOKUP_CACHE_LIMIT = 2048;
  let hardTextExcludedCache = new WeakMap();
  let hardAttrExcludedCache = new WeakMap();

  function resetExcludedCaches() {
    hardTextExcludedCache = new WeakMap();
    hardAttrExcludedCache = new WeakMap();
  }

  let pillEl = null;
  let zhBadge = null;
  let enBadge = null;
  let lastPruneAt = 0;

  function lookupInExact(map, candidate) {
    if (map.size === 0) return null;
    if (map.has(candidate)) return map.get(candidate);
    if (candidate.includes('...')) {
      const unicodeEllipsis = candidate.replace(/\.\.\./g, '…');
      if (map.has(unicodeEllipsis)) return map.get(unicodeEllipsis);
    } else if (candidate.includes('…')) {
      const asciiEllipsis = candidate.replace(/…/g, '...');
      if (map.has(asciiEllipsis)) return map.get(asciiEllipsis);
    }
    return null;
  }

  function lookupStatic(candidate) {
    if (!candidate) return null;
    let hit = lookupInExact(customMaps.exact, candidate);
    if (hit != null) return hit;
    hit = lookupInExact(baseMaps.exact, candidate);
    if (hit != null) return hit;
    if (candidate.includes(' ') && candidate.length >= 5) {
      const lower = candidate.toLowerCase();
      hit = lookupInExact(customMaps.lower, lower);
      if (hit != null) return hit;
      hit = lookupInExact(baseMaps.lower, lower);
      if (hit != null) return hit;
    }
    return null;
  }

  function translateExactOrDynamic(text) {
    if (!text) return null;
    if (lookupCache.has(text)) return lookupCache.get(text);
    let result = null;
    if (customMaps.exact.has(text)) {
      result = customMaps.exact.get(text);
    } else if (baseMaps.exact.has(text)) {
      result = baseMaps.exact.get(text);
    } else {
      const norm = normalizeLookupKey(text);
      if (norm && /[A-Za-z]/.test(norm)) {
        const direct = lookupStatic(norm);
        if (direct != null) {
          result = direct;
        } else if (norm.endsWith(':') && norm.length > 1) {
          const stem = norm.slice(0, -1).trim();
          const stemTranslation = lookupStatic(stem);
          result = stemTranslation != null ? `${stemTranslation}：` : (translateDynamic ? translateDynamic(norm) : null);
        } else {
          result = translateDynamic ? translateDynamic(norm) : null;
        }
      }
    }
    if (lookupCache.size >= LOOKUP_CACHE_LIMIT) {
      lookupCache.delete(lookupCache.keys().next().value);
    }
    lookupCache.set(text, result);
    return result;
  }

  function computeHardExcluded(el, selector) {
    if (el.closest(selector)) return true;
    if (el.closest('.font-mono') && el.closest('[data-testid="permission-trigger-command"]')) return true;
    const lockedModelItem = el.closest('[data-testid="model-selector-plan-locked-item"]');
    if (lockedModelItem) {
      let cur = el;
      while (cur && cur.parentElement && cur.parentElement !== lockedModelItem) {
        cur = cur.parentElement;
      }
      if (cur && cur.parentElement === lockedModelItem && cur.tagName === 'SPAN') {
        const firstSpan = [...(lockedModelItem.childNodes || [])].find(n => n?.nodeType === 1 && n.tagName === 'SPAN');
        if (cur === firstSpan) return true;
      }
    }
    return false;
  }

  function isHardExcluded(el, selector = TEXT_EXCLUDED_SELECTOR) {
    if (!el || typeof el.closest !== 'function') return false;
    const cache = selector === ATTR_EXCLUDED_SELECTOR ? hardAttrExcludedCache : hardTextExcludedCache;
    if (cache.has(el)) return cache.get(el);
    const res = computeHardExcluded(el, selector);
    if (el.isConnected !== false) {
      cache.set(el, res);
    }
    return res;
  }

  function isExcludedElement(el, selector = TEXT_EXCLUDED_SELECTOR) {
    if (!el || typeof el.closest !== 'function') return false;
    if (isHardExcluded(el, selector)) return true;
    const dynamicContainer = el.closest(DYNAMIC_TITLE_CONTAINERS);
    if (dynamicContainer) {
      const interactive = el.closest('button,[role="button"],time');
      if (!interactive || interactive === dynamicContainer) return true;
    }
    const btn = el.closest('button');
    if (btn) {
      const btnText = btn.textContent || '';
      if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(btnText) &&
          !/^\s*(?:Send feedback as |以\s+[^\s@]+@[^\s@]+\.[^\s@]+\s+提交反馈\s*$)/i.test(btnText)) {
        return true;
      }
    }
    return false;
  }

  function recordMissing(rawText) {
    if (!collectMissing || language !== 'zh-CN' || missingStrings.size >= MISSING_LIMIT) return;
    const norm = normalizeLookupKey(rawText);
    if (!norm || norm.length < 2 || norm.length > 200) return;
    if (!/[A-Za-z]/.test(norm) || /[\u4e00-\u9fff]/.test(norm)) return;
    if (/^(?:https?:\/\/|mailto:|file:\/\/|wss?:\/\/)/i.test(norm)) return;
    if (/^(?:[A-Za-z]:\\|\/[\w.-]+)/.test(norm)) return;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm)) return;
    if (/^[0-9a-f]{16,}$/i.test(norm) || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(norm)) return;
    if (/^v?\d+\.\d+(?:\.\d+)?(?:[-+][0-9A-Za-z.-]+)?$/i.test(norm)) return;
    missingStrings.add(norm);
  }

  function processTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    const parent = node.parentElement;
    if (!parent || isExcludedElement(parent, TEXT_EXCLUDED_SELECTOR)) return;

    const entry = originals.get(node);
    const current = node.nodeValue ?? '';
    if (language === 'en') {
      if (entry && current === entry.last && current !== entry.original) {
        node.nodeValue = entry.original;
      }
      originals.delete(node);
      return;
    }

    const original = entry && current === entry.last ? entry.original : current;
    const trimmed = original.trim();
    const translation = translateExactOrDynamic(trimmed);

    if (translation == null) {
      if (entry && current === entry.last && current !== entry.original) {
        node.nodeValue = entry.original;
      }
      originals.delete(node);
      recordMissing(trimmed);
      return;
    }

    const translated = original.replace(trimmed, () => translation);
    if (current !== translated) {
      node.nodeValue = translated;
    }
    originals.set(node, { original, last: translated });
  }

  function translateMultiTextElement(el) {
    if (!el || el.nodeType !== 1 || isExcludedElement(el, TEXT_EXCLUDED_SELECTOR)) return false;
    const children = el.childNodes;
    if (!children || children.length < 2) return false;

    const textNodes = [];
    for (const child of children) {
      if (child.nodeType === 1) return false;
      if (child.nodeType === 3) textNodes.push(child);
    }
    if (textNodes.length < 2) return false;

    if (language === 'en') {
      let restored = false;
      for (let i = 0; i < textNodes.length; i++) {
        const n = textNodes[i];
        const entry = originals.get(n);
        if (entry?.multi) {
          restored = true;
          const cur = n.nodeValue ?? '';
          if (cur === entry.last && cur !== entry.original) {
            n.nodeValue = entry.original;
          }
          originals.delete(n);
        }
      }
      return restored;
    }

    let hadMulti = false;
    const origParts = textNodes.map(n => {
      const entry = originals.get(n);
      const cur = n.nodeValue ?? '';
      if (entry?.multi) hadMulti = true;
      return entry && cur === entry.last ? entry.original : cur;
    });
    const combined = origParts.join('');
    const trimmed = combined.trim();
    const translation = translateExactOrDynamic(trimmed);

    if (translation == null) {
      if (hadMulti) {
        for (let i = 0; i < textNodes.length; i++) {
          const n = textNodes[i];
          const entry = originals.get(n);
          const cur = n.nodeValue ?? '';
          if (entry && cur === entry.last && cur !== entry.original) {
            n.nodeValue = entry.original;
          }
          if (entry?.multi) originals.delete(n);
        }
        return true;
      }
      recordMissing(trimmed);
      return false;
    }

    const translated = combined.replace(trimmed, () => translation);
    for (let i = 0; i < textNodes.length; i++) {
      const n = textNodes[i];
      const nextVal = i === 0 ? translated : '';
      if ((n.nodeValue ?? '') !== nextVal) {
        n.nodeValue = nextVal;
      }
      originals.set(n, { original: origParts[i], last: nextVal, multi: true });
    }
    return true;
  }

  function processAttributes(el) {
    if (!el || el.nodeType !== 1 || isExcludedElement(el, ATTR_EXCLUDED_SELECTOR)) return;

    let state = attrs.get(el);
    for (const attrName of TRANSLATED_ATTRS) {
      const origAttr = `data-agy-i18n-orig-${attrName}`;
      const current = el.getAttribute?.(attrName);
      if (current == null) {
        if (el.hasAttribute?.(origAttr)) el.removeAttribute(origAttr);
        if (state) delete state[attrName];
        continue;
      }

      const prev = state?.[attrName];
      const storedOrig = el.getAttribute?.(origAttr);
      const original = prev && current === prev.last
        ? prev.original
        : (storedOrig && !prev ? storedOrig : current);

      if (language === 'en') {
        if (prev && current === prev.last && current !== prev.original) {
          el.setAttribute(attrName, prev.original);
        } else if (storedOrig && current !== storedOrig && !prev) {
          el.setAttribute(attrName, storedOrig);
        }
        if (el.hasAttribute?.(origAttr)) el.removeAttribute(origAttr);
        if (state) delete state[attrName];
        continue;
      }

      const trimmed = original.trim();
      const translation = translateExactOrDynamic(trimmed);

      if (translation == null) {
        if (prev && current === prev.last && current !== prev.original) {
          el.setAttribute(attrName, prev.original);
        } else if (storedOrig && current !== storedOrig && !prev) {
          el.setAttribute(attrName, storedOrig);
        }
        if (el.hasAttribute?.(origAttr)) el.removeAttribute(origAttr);
        if (state) delete state[attrName];
        recordMissing(trimmed);
        continue;
      }

      const translated = original.replace(trimmed, () => translation);
      el.setAttribute(origAttr, original);
      if (current !== translated) {
        el.setAttribute(attrName, translated);
      }
      if (!state) {
        state = {};
        attrs.set(el, state);
      }
      state[attrName] = { original, last: translated };
    }

    if (state && !TRANSLATED_ATTRS.some(name => state[name])) {
      attrs.delete(el);
    }
  }

  function scan(root) {
    if (disposed || !root || typeof document === 'undefined') return;
    if (root.nodeType === 3) {
      if (root.parentElement && translateMultiTextElement(root.parentElement)) return;
      processTextNode(root);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;

    let skipWalker = false;
    if (root.nodeType === 1) {
      if (isHardExcluded(root, ATTR_EXCLUDED_SELECTOR)) return;
      processAttributes(root);
      if (isHardExcluded(root, TEXT_EXCLUDED_SELECTOR)) return;
      skipWalker = translateMultiTextElement(root);
    }

    if (!skipWalker && typeof document.createTreeWalker === 'function') {
      const hasFilter = typeof NodeFilter !== 'undefined';
      const SHOW_ELEMENT = hasFilter && NodeFilter.SHOW_ELEMENT ? NodeFilter.SHOW_ELEMENT : 1;
      const SHOW_TEXT = hasFilter && NodeFilter.SHOW_TEXT ? NodeFilter.SHOW_TEXT : 4;
      const FILTER_ACCEPT = hasFilter && NodeFilter.FILTER_ACCEPT ? NodeFilter.FILTER_ACCEPT : 1;
      const FILTER_REJECT = hasFilter && NodeFilter.FILTER_REJECT ? NodeFilter.FILTER_REJECT : 2;
      const FILTER_SKIP = hasFilter && NodeFilter.FILTER_SKIP ? NodeFilter.FILTER_SKIP : 3;

      const walker = document.createTreeWalker(root, SHOW_ELEMENT | SHOW_TEXT, {
        acceptNode(node) {
          if (node.nodeType === 1) {
            if (isHardExcluded(node, TEXT_EXCLUDED_SELECTOR)) return FILTER_REJECT;
            if (translateMultiTextElement(node)) return FILTER_REJECT;
            return FILTER_SKIP;
          }
          return FILTER_ACCEPT;
        }
      });
      let node;
      while ((node = walker.nextNode())) {
        processTextNode(node);
      }
    }

    if (typeof root.querySelectorAll === 'function') {
      const elements = root.querySelectorAll(TRANSLATED_ATTRS_SELECTOR);
      for (const el of elements) {
        processAttributes(el);
      }
    }
  }

  function pruneDisconnected() {
    for (const [node] of originals) {
      if (node.isConnected === false) originals.delete(node);
    }
    for (const [el] of attrs) {
      if (el.isConnected === false) attrs.delete(el);
    }
  }

  function updatePillStyle() {
    if (!pillEl || !zhBadge || !enBadge) return;
    const isZh = language === 'zh-CN';
    const activeStyle = 'padding:3px 9px;border-radius:9999px;background:var(--primary,#2563eb);color:var(--primary-foreground,#ffffff);transition:all 120ms ease;';
    const inactiveStyle = 'padding:3px 9px;border-radius:9999px;background:transparent;color:inherit;opacity:0.72;transition:all 120ms ease;';
    zhBadge.style.cssText = isZh ? activeStyle : inactiveStyle;
    enBadge.style.cssText = isZh ? inactiveStyle : activeStyle;
    pillEl.setAttribute(
      'title',
      isZh ? '点击切换界面语言（简体中文 / English），可拖动' : 'Click to toggle UI language (中文 / EN), drag to move'
    );
  }

  function restorePillPosition(el) {
    try {
      const raw = globalThis.localStorage?.getItem?.(PILL_STORAGE_KEY);
      if (!raw) return;
      const pos = JSON.parse(raw);
      if (typeof pos?.left === 'number' && typeof pos?.top === 'number' && Number.isFinite(pos.left) && Number.isFinite(pos.top)) {
        const maxX = Math.max(8, (globalThis.innerWidth || 1200) - 96);
        const maxY = Math.max(8, (globalThis.innerHeight || 800) - 40);
        el.style.right = 'auto';
        el.style.bottom = 'auto';
        el.style.left = `${Math.min(maxX, Math.max(8, pos.left))}px`;
        el.style.top = `${Math.min(maxY, Math.max(8, pos.top))}px`;
      }
    } catch {}
  }

  function syncFloatingPill() {
    if (disposed || typeof document === 'undefined') return;
    if (!floatingButton || !isTopFrame || !document.body) {
      if (pillEl) {
        pillEl.remove?.();
        pillEl = null;
        zhBadge = null;
        enBadge = null;
      }
      return;
    }

    if (pillEl && pillEl.isConnected !== false) {
      updatePillStyle();
      return;
    }

    pillEl = document.createElement('button');
    pillEl.type = 'button';
    pillEl.id = 'agy-i18n-floating-pill';
    pillEl.setAttribute('data-agy-i18n-ui', 'true');
    pillEl.setAttribute('aria-label', 'Toggle UI Language');
    pillEl.style.cssText = [
      'position:fixed',
      'right:16px',
      'bottom:16px',
      'z-index:2147483000',
      'display:inline-flex',
      'align-items:center',
      'gap:2px',
      'padding:3px',
      'border-radius:9999px',
      'border:1px solid var(--border,rgba(148,163,184,0.35))',
      'background:var(--popover,rgba(15,23,42,0.88))',
      'color:var(--popover-foreground,#f8fafc)',
      'box-shadow:0 4px 16px rgba(0,0,0,0.22)',
      'backdrop-filter:blur(8px)',
      'font-family:system-ui,-apple-system,"Segoe UI",sans-serif',
      'font-size:12px',
      'font-weight:600',
      'line-height:1.2',
      'cursor:pointer',
      'user-select:none'
    ].join(';');

    zhBadge = document.createElement('span');
    zhBadge.textContent = '中';
    enBadge = document.createElement('span');
    enBadge.textContent = 'EN';
    pillEl.appendChild(zhBadge);
    pillEl.appendChild(enBadge);

    restorePillPosition(pillEl);
    updatePillStyle();

    let dragState = null;
    let suppressNextClick = false;

    const onPointerMove = event => {
      if (!dragState || !pillEl) return;
      const dx = event.clientX - dragState.startX;
      const dy = event.clientY - dragState.startY;
      if (!dragState.moved && Math.hypot(dx, dy) > 5) {
        dragState.moved = true;
      }
      if (!dragState.moved) return;
      const maxX = Math.max(8, (globalThis.innerWidth || 1200) - dragState.width - 8);
      const maxY = Math.max(8, (globalThis.innerHeight || 800) - dragState.height - 8);
      const nextLeft = Math.min(maxX, Math.max(8, dragState.origLeft + dx));
      const nextTop = Math.min(maxY, Math.max(8, dragState.origTop + dy));
      pillEl.style.right = 'auto';
      pillEl.style.bottom = 'auto';
      pillEl.style.left = `${Math.round(nextLeft)}px`;
      pillEl.style.top = `${Math.round(nextTop)}px`;
    };

    const onPointerUp = () => {
      if (!dragState) return;
      const moved = dragState.moved;
      dragState = null;
      globalThis.removeEventListener?.('pointermove', onPointerMove);
      globalThis.removeEventListener?.('pointerup', onPointerUp);
      if (moved && pillEl) {
        suppressNextClick = true;
        try {
          const rect = pillEl.getBoundingClientRect();
          globalThis.localStorage?.setItem?.(PILL_STORAGE_KEY, JSON.stringify({ left: rect.left, top: rect.top }));
        } catch {}
      }
    };

    pillEl.addEventListener?.('pointerdown', event => {
      if (event.button !== undefined && event.button !== 0) return;
      const rect = pillEl.getBoundingClientRect?.() || { left: 0, top: 0, width: 84, height: 28 };
      dragState = {
        startX: event.clientX,
        startY: event.clientY,
        origLeft: rect.left,
        origTop: rect.top,
        width: rect.width || 84,
        height: rect.height || 28,
        moved: false
      };
      globalThis.addEventListener?.('pointermove', onPointerMove);
      globalThis.addEventListener?.('pointerup', onPointerUp);
    });

    pillEl.addEventListener?.('click', () => {
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      const nextLang = language === 'zh-CN' ? 'en' : 'zh-CN';
      apply(nextLang, floatingButton);
      try {
        globalThis.__agyI18nHost?.(JSON.stringify({ type: 'setLanguage', language: nextLang }));
      } catch {}
    });

    document.body.appendChild(pillEl);
  }

  let observer = null;
  let observing = false;
  const OBSERVER_OPTIONS = {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: TRANSLATED_ATTRS
  };
  function syncObserver() {
    if (!observer || typeof document === 'undefined') return;
    const want = !disposed && language === 'zh-CN';
    if (want && !observing) {
      observer.observe(document, OBSERVER_OPTIONS);
      observing = true;
    } else if (!want && observing) {
      observer.disconnect();
      observing = false;
    }
  }
  if (typeof MutationObserver === 'function' && typeof document !== 'undefined') {
    observer = new MutationObserver(records => {
      if (disposed) return;
      const dirtyParents = new Set();
      const dirtyTexts = new Set();
      const dirtyAttrs = new Set();
      const dirtyElements = new Set();

      for (const record of records) {
        if (record.type === 'characterData') {
          const target = record.target;
          if (target) {
            dirtyTexts.add(target);
            if (target.parentElement?.childNodes?.length >= 2) {
              dirtyParents.add(target.parentElement);
            }
          }
        } else if (record.type === 'attributes') {
          if (record.target) dirtyAttrs.add(record.target);
        } else if (record.type === 'childList') {
          if (record.target?.nodeType === 1 && record.target.childNodes?.length >= 2) {
            dirtyParents.add(record.target);
          }
          if (record.addedNodes) {
            for (const node of record.addedNodes) {
              if (node?.nodeType === 3) dirtyTexts.add(node);
              else if (node?.nodeType === 1) dirtyElements.add(node);
            }
          }
        }
      }

      const handledParents = new Set();
      for (const parent of dirtyParents) {
        if (translateMultiTextElement(parent)) {
          handledParents.add(parent);
        }
      }
      for (const textNode of dirtyTexts) {
        if (!handledParents.has(textNode.parentElement)) {
          processTextNode(textNode);
        }
      }
      for (const el of dirtyAttrs) {
        processAttributes(el);
      }
      for (const el of dirtyElements) {
        scan(el);
      }

      const now = Date.now();
      if (now - lastPruneAt >= 2000) {
        lastPruneAt = now;
        pruneDisconnected();
      }
      if (floatingButton && (!pillEl || pillEl.isConnected === false)) {
        syncFloatingPill();
      }
      observer?.takeRecords?.();
    });
    syncObserver();
  }

  function persistState() {
    try {
      globalThis.localStorage?.setItem?.(STATE_STORAGE_KEY, JSON.stringify({
        language,
        floatingButton: isTopFrame ? floatingButton : false,
        updatedAt: Math.max(Date.now(), bootStateUpdatedAt + 1)
      }));
    } catch {}
  }

  function renewLease() {
    missedHeartbeats = 0;
  }

  function apply(nextLang, nextFloating = floatingButton) {
    if (disposed) return;
    renewLease();
    const normalizedLang = nextLang === 'en' ? 'en' : 'zh-CN';
    const normalizedFloating = Boolean(nextFloating);
    const langChanged = language !== normalizedLang;
    language = normalizedLang;
    floatingButton = normalizedFloating;
    persistState();
    resetExcludedCaches();
    if (typeof document !== 'undefined') {
      if (langChanged || language === 'zh-CN') {
        scan(document.body || document.documentElement || document);
      }
      syncFloatingPill();
      syncObserver();
      observer?.takeRecords?.();
    }
  }

  function updatePairs(nextPairs) {
    if (disposed || !Array.isArray(nextPairs)) return;
    renewLease();
    baseMaps = buildLookupMaps(nextPairs);
    customMaps = buildLookupMaps([]);
    lookupCache.clear();
    missingStrings.clear();
    resetExcludedCaches();
    if (typeof document !== 'undefined') {
      scan(document.body || document.documentElement || document);
      observer?.takeRecords?.();
    }
  }

  function updateCustomPairs(nextCustomPairs, rev) {
    if (disposed || !Array.isArray(nextCustomPairs)) return;
    renewLease();
    customMaps = buildLookupMaps(nextCustomPairs);
    customRev = typeof rev === 'number' ? rev : (customRev + 1);
    try {
      globalThis.localStorage?.setItem?.(CUSTOM_STORAGE_KEY, JSON.stringify({
        pairs: nextCustomPairs,
        rev: customRev
      }));
    } catch {}
    lookupCache.clear();
    missingStrings.clear();
    resetExcludedCaches();
    if (typeof document !== 'undefined') {
      scan(document.body || document.documentElement || document);
      observer?.takeRecords?.();
    }
  }

  function setCollectMissing(enabled) {
    if (disposed) return;
    renewLease();
    collectMissing = Boolean(enabled);
    if (!collectMissing) {
      missingStrings.clear();
      return;
    }
    if (language === 'zh-CN' && typeof document !== 'undefined') {
      scan(document.body || document.documentElement || document);
      observer?.takeRecords?.();
    }
  }

  function clearMissing() {
    missingStrings.clear();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (leaseTimer) {
      clearInterval(leaseTimer);
      leaseTimer = null;
    }
    observer?.disconnect?.();
    observing = false;
    for (const [node, entry] of originals) {
      if (node.isConnected !== false && node.nodeValue === entry.last) {
        node.nodeValue = entry.original;
      }
    }
    for (const [el, state] of attrs) {
      for (const attrName of TRANSLATED_ATTRS) {
        const entry = state?.[attrName];
        if (entry && el.isConnected !== false && el.getAttribute?.(attrName) === entry.last) {
          el.setAttribute(attrName, entry.original);
        }
        const origAttr = `data-agy-i18n-orig-${attrName}`;
        if (el.hasAttribute?.(origAttr)) {
          el.removeAttribute(origAttr);
        }
      }
    }
    originals.clear();
    attrs.clear();
    lookupCache.clear();
    missingStrings.clear();
    resetExcludedCaches();
    if (pillEl) {
      pillEl.remove?.();
      pillEl = null;
      zhBadge = null;
      enBadge = null;
    }
    if (globalThis.__agyI18n === api) {
      delete globalThis.__agyI18n;
    }
  }

  globalThis.__agyI18n?.dispose?.();
  const api = {
    version,
    buildId,
    apply,
    updatePairs,
    updateCustomPairs,
    setCollectMissing,
    clearMissing,
    renewLease,
    dispose,
    get language() {
      return language;
    },
    get floatingButton() {
      return floatingButton;
    },
    get customRev() {
      return customRev;
    },
    get collectMissing() {
      return collectMissing;
    },
    get missing() {
      return [...missingStrings];
    },
    get stats() {
      const dictionarySize = customMaps.exact.size === 0
        ? baseMaps.exact.size
        : new Set([...baseMaps.exact.keys(), ...customMaps.exact.keys()]).size;
      return {
        textNodes: originals.size,
        attributes: attrs.size,
        dictionarySize,
        missingCount: missingStrings.size
      };
    }
  };
  globalThis.__agyI18n = api;

  if (leaseTickMs > 0 && typeof setInterval === 'function') {
    leaseTimer = setInterval(() => {
      if (disposed) {
        if (leaseTimer) {
          clearInterval(leaseTimer);
          leaseTimer = null;
        }
        return;
      }
      missedHeartbeats += 1;
      if (missedHeartbeats >= leaseMaxMisses) {
        dispose();
      }
    }, leaseTickMs);
  }

  if (typeof document !== 'undefined') {
    const startDom = () => {
      if (disposed) return;
      scan(document.body || document.documentElement || document);
      syncFloatingPill();
      observer?.takeRecords?.();
    };
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', startDom, { once: true });
    } else {
      startDom();
    }
  }
})();
