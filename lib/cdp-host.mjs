import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDynamicTranslator } from './dictionary.mjs';
import { devToolsPortFile } from './paths.mjs';

const CLIENT_SCRIPT_PATH = join(dirname(fileURLToPath(import.meta.url)), 'i18n-client.js');

const HUB_TITLE_RE = /(?:(?:^| - |\(\d+\) )Antigravity(?:\s*(?:\([^)]+\)|\[[^\]]+\]))?|(?:\s|^)(?:\((?:SSH|WSL):\s*[^)]+\)|\[(?:SSH|WSL):\s*[^\]]+\]))$/;
const HUB_PATH_RE = /^\/(?:c\/[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}|battle|customizations|automations|settings(?:-standalone)?|sidecars|feeds|forked|onboarding|terminal-standalone|artifact|view)(?:\/|$)/;
const SWARM_TARGET_RE = /^plugin:\/\/swarm--swarm_board-/i;

let cachedClientSource = '';
function getClientSource() {
  if (!cachedClientSource) {
    cachedClientSource = readFileSync(CLIENT_SCRIPT_PATH, 'utf8');
  }
  return cachedClientSource;
}

export function isLoopbackPage(target) {
  if (!target || target.type !== 'page' || typeof target.url !== 'string') return false;
  try {
    const url = new URL(target.url);
    return (url.protocol === 'http:' || url.protocol === 'https:')
      && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
  } catch {
    return false;
  }
}

export function isLoopbackHttpsPage(target) {
  if (!isLoopbackPage(target)) return false;
  try {
    return new URL(target.url).protocol === 'https:';
  } catch {
    return false;
  }
}

export function isHubTarget(target) {
  if (!isLoopbackPage(target)) return false;
  try {
    const url = new URL(target.url);
    const pathname = url.pathname;
    const title = String(target.title || '').trim();
    if (HUB_TITLE_RE.test(title) || HUB_PATH_RE.test(pathname)) return true;
    if (pathname === '/') {
      if (url.protocol === 'https:') return true;
      // Antigravity >= 2.40.0 uses http://127.0.0.1:<port>/; only match root '/' when
      // still loading (blank or bare URL/host title) so user dev servers like http://127.0.0.1:3000/ ("Other") are ignored.
      return !title || title === url.host || title === `${url.host}/` || title === target.url;
    }
    return false;
  } catch {
    return false;
  }
}

export function isSwarmTarget(target) {
  return target?.type === 'iframe' && SWARM_TARGET_RE.test(target?.url || '');
}

/**
 * Connect to a Chrome DevTools Protocol WebSocket target.
 */
export function connectCdp(url, WebSocketImpl = globalThis.WebSocket) {
  if (typeof WebSocketImpl !== 'function') {
    return Promise.reject(new Error('当前 Node 环境不支持 WebSocket'));
  }
  return new Promise((resolve, reject) => {
    const socket = new WebSocketImpl(url);
    const pending = new Map();
    const listeners = new Set();
    let sequence = 0;
    let opened = false;

    const timeout = setTimeout(() => {
      try { socket.close(); } catch {}
      reject(new Error('调试接口连接超时'));
    }, 4000);

    const failPending = () => {
      for (const entry of pending.values()) {
        clearTimeout(entry.timer);
        entry.reject(new Error('调试接口已断开'));
      }
      pending.clear();
    };

    socket.addEventListener('error', () => {
      if (!opened) {
        clearTimeout(timeout);
        reject(new Error('调试接口不可用'));
      }
    });

    socket.addEventListener('close', failPending);

    socket.addEventListener('message', event => {
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }
      const entry = pending.get(message.id);
      if (entry) {
        clearTimeout(entry.timer);
        pending.delete(message.id);
        if (message.error) entry.reject(new Error(message.error.message || 'CDP error'));
        else entry.resolve(message.result);
      } else {
        for (const listener of listeners) {
          listener(message);
        }
      }
    });

    socket.addEventListener('open', () => {
      opened = true;
      clearTimeout(timeout);
      resolve({
        socket,
        onEvent: listener => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
        send(method, params = {}) {
          if (socket.readyState !== 1) {
            return Promise.reject(new Error('调试接口已断开'));
          }
          return new Promise((res, rej) => {
            const id = ++sequence;
            const timeoutMs = method === 'Runtime.evaluate' ? 15000 : 5000;
            const timer = setTimeout(() => {
              pending.delete(id);
              rej(new Error(`${method} 超时`));
            }, timeoutMs);
            pending.set(id, { resolve: res, reject: rej, timer });
            socket.send(JSON.stringify({ id, method, params }));
          });
        },
        close() {
          try { socket.close(); } catch {}
        }
      });
    });
  });
}

function computeBuildId(version, clientSource, dynamicSource) {
  return createHash('sha256')
    .update(`${version}\0${clientSource}\0${dynamicSource}`)
    .digest('hex')
    .slice(0, 12);
}

/**
 * Build the browser-side injection payload wrapping lib/i18n-client.js.
 */
export function buildInjectionScript({
  version = '1.0.0',
  language = 'zh-CN',
  floatingButton = false,
  collectMissing = false,
  leaseTickMs = 0,
  leaseMaxMisses = 5,
  pairs = [],
  customPairs,
  customRev = 0,
  stateUpdatedAt = Date.now(),
  origin = '',
  isSwarm = false
} = {}) {
  const guard = isSwarm
    ? '/^plugin:\\/\\/swarm--swarm_board-/i.test(location.href)'
    : `location.origin === ${JSON.stringify(origin)} && window === window.top`;
  const clientSource = getClientSource();
  const dynamicSource = `(${createDynamicTranslator.toString()})()`;
  const buildId = computeBuildId(version, clientSource, dynamicSource);
  const config = {
    version,
    buildId,
    language: language === 'en' ? 'en' : 'zh-CN',
    floatingButton: isSwarm ? false : Boolean(floatingButton),
    collectMissing: Boolean(collectMissing),
    isTopFrame: !isSwarm,
    stateUpdatedAt: Number(stateUpdatedAt) || 0,
    pairs
  };
  if (Number(leaseTickMs) > 0) {
    config.leaseTickMs = Number(leaseTickMs);
    config.leaseMaxMisses = Math.max(2, Number(leaseMaxMisses) || 5);
  }
  if (Array.isArray(customPairs)) {
    config.customPairs = customPairs;
    config.customRev = Number(customRev) || 0;
  }
  return [
    `if (${guard} && (!globalThis.__agyI18n || globalThis.__agyI18n.version !== ${JSON.stringify(version)} || globalThis.__agyI18n.buildId !== ${JSON.stringify(buildId)})) {`,
    `  globalThis.__agyI18nConfig = ${JSON.stringify(config)};`,
    `  globalThis.__agyI18nConfig.translateDynamic = ${dynamicSource};`,
    clientSource,
    '}'
  ].join('\n');
}

/**
 * Start the minimal CDP host bridge polling DevToolsActivePort and managing i18n scripts.
 */
export function startCdpHost({
  version = '1.0.0',
  settings,
  getPairs,
  getCustomPairs,
  portFile,
  pollIntervalMs = 3000,
  leaseTickMs,
  leaseMaxMisses = 5,
  maxBackoffMs = 60000,
  now = () => Date.now(),
  connect = connectCdp,
  fetcher = fetch,
  onStateChange
} = {}) {
  const activePortFile = devToolsPortFile({ portFile });
  const activeLeaseTickMs = leaseTickMs !== undefined
    ? (Number(leaseTickMs) || 0)
    : (pollIntervalMs > 0 ? Math.max(5000, pollIntervalMs) : 0);
  const clients = new Map();
  const swarmClients = new Map();
  const rejectedHubTargets = new Map();
  const backoffMap = new Map();

  let stopped = false;
  let polling = false;
  let debugPortReached = false;
  let lastError = '';
  let customRev = 1;
  let stateUpdatedAt = now();

  const recordAttachFailure = (target, error) => {
    const prev = backoffMap.get(target.id);
    const attempts = (prev && prev.endpoint === target.webSocketDebuggerUrl ? prev.attempts : 0) + 1;
    const baseDelay = pollIntervalMs > 0 ? pollIntervalMs : 3000;
    const delay = Math.min(maxBackoffMs, baseDelay * (2 ** Math.min(attempts, 6)));
    const message = error?.message || String(error);
    backoffMap.set(target.id, {
      attempts,
      nextRetryAt: now() + delay,
      endpoint: target.webSocketDebuggerUrl,
      lastError: message
    });
    lastError = message;
  };

  const shouldSkipBackoff = target => {
    const entry = backoffMap.get(target.id);
    if (entry && entry.endpoint === target.webSocketDebuggerUrl && now() < entry.nextRetryAt) {
      if (!lastError && entry.lastError) lastError = entry.lastError;
      return true;
    }
    return false;
  };

  const getStatus = () => ({
    connected: clients.size > 0 || swarmClients.size > 0,
    debugPortReached,
    hubCount: clients.size,
    swarmCount: swarmClients.size,
    portFile: activePortFile,
    lastError
  });

  const emitState = () => {
    try {
      onStateChange?.({ settings: settings.get(), status: getStatus() });
    } catch {}
  };

  async function replaceBootScript(client, { origin = '', isSwarm = false } = {}) {
    const current = settings.get();
    const source = buildInjectionScript({
      version,
      language: current.language,
      floatingButton: current.floatingButton,
      collectMissing: Boolean(current.collectMissing),
      leaseTickMs: activeLeaseTickMs,
      leaseMaxMisses,
      pairs: getPairs(),
      customPairs: typeof getCustomPairs === 'function' ? getCustomPairs() : undefined,
      customRev,
      stateUpdatedAt,
      origin,
      isSwarm
    });
    try {
      if (client.scriptId) {
        await client.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: client.scriptId }).catch(() => {});
      }
      const installed = await client.send('Page.addScriptToEvaluateOnNewDocument', { source });
      client.scriptId = installed?.identifier || '';
    } catch {
      /* Some targets/iframes do not support addScriptToEvaluateOnNewDocument. */
    }
    return source;
  }

  async function applySettings(nextSettings) {
    const lang = nextSettings.language === 'en' ? 'en' : 'zh-CN';
    const floating = Boolean(nextSettings.floatingButton);
    const collect = Boolean(nextSettings.collectMissing);
    stateUpdatedAt = Math.max(now(), stateUpdatedAt + 1);
    await Promise.all([
      ...[...clients.values()].map(async client => {
        try {
          await client.send('Runtime.evaluate', {
            expression: `globalThis.__agyI18n?.apply(${JSON.stringify(lang)}, ${JSON.stringify(floating)}); globalThis.__agyI18n?.setCollectMissing?.(${JSON.stringify(collect)})`
          });
        } catch {}
      }),
      ...[...swarmClients.values()].map(async client => {
        try {
          await client.send('Runtime.evaluate', {
            expression: `globalThis.__agyI18n?.apply(${JSON.stringify(lang)}, false); globalThis.__agyI18n?.setCollectMissing?.(${JSON.stringify(collect)})`
          });
        } catch {}
      })
    ]);
    emitState();
  }

  async function reloadDictionary() {
    if (typeof getCustomPairs === 'function') {
      customRev += 1;
      const serializedCustom = JSON.stringify(getCustomPairs());
      const expr = `globalThis.__agyI18n?.updateCustomPairs(${serializedCustom}, ${customRev})`;
      await Promise.all([
        ...[...clients.values()].map(async client => {
          try {
            await client.send('Runtime.evaluate', { expression: expr });
          } catch {}
        }),
        ...[...swarmClients.values()].map(async client => {
          try {
            await client.send('Runtime.evaluate', { expression: expr });
          } catch {}
        })
      ]);
    } else {
      const serialized = JSON.stringify(getPairs());
      const expr = `globalThis.__agyI18n?.updatePairs(${serialized})`;
      await Promise.all([
        ...[...clients.values()].map(async client => {
          try {
            await client.send('Runtime.evaluate', { expression: expr });
          } catch {}
        }),
        ...[...swarmClients.values()].map(async client => {
          try {
            await client.send('Runtime.evaluate', { expression: expr });
          } catch {}
        })
      ]);
    }
    emitState();
  }

  async function attachHub(target) {
    const client = await connect(target.webSocketDebuggerUrl);
    const origin = new URL(target.url).origin;
    client.origin = origin;
    client.endpoint = target.webSocketDebuggerUrl;
    clients.set(target.id, client);
    client.socket?.addEventListener?.('close', () => {
      if (clients.get(target.id) === client) {
        clients.delete(target.id);
        emitState();
      }
    });

    const probe = await client.send('Runtime.evaluate', {
      expression: `Boolean(globalThis.electronNative||globalThis.sshRemote||globalThis.createFileRoute||(location.protocol==='https:'&&/Antigravity\\//.test(navigator.userAgent||'')))`,
      returnByValue: true
    });
    if (probe?.result?.value === false) {
      rejectedHubTargets.set(target.id, { url: target.url, endpoint: target.webSocketDebuggerUrl });
      client.close?.();
      clients.delete(target.id);
      return;
    }

    await client.send('Page.enable');
    const frameTree = await client.send('Page.getFrameTree');
    const mainFrame = frameTree?.frameTree?.frame?.id || '';
    const contexts = new Set();

    client.onEvent(async event => {
      if (event.method === 'Runtime.executionContextCreated') {
        const ctx = event.params?.context;
        if (ctx && ctx.origin === origin && ctx.auxData?.isDefault && ctx.auxData.frameId === mainFrame) {
          contexts.add(ctx.id);
        }
        return;
      }
      if (event.method === 'Runtime.executionContextDestroyed') {
        contexts.delete(event.params?.executionContextId);
        return;
      }
      if (event.method === 'Runtime.executionContextsCleared') {
        contexts.clear();
        return;
      }
      if (event.method !== 'Runtime.bindingCalled' || event.params?.name !== '__agyI18nHost') return;
      if (!contexts.has(event.params.executionContextId)) return;

      const raw = event.params.payload;
      if (typeof raw !== 'string' || raw.length > 4096) return;
      let msg;
      try {
        msg = JSON.parse(raw);
      } catch {
        return;
      }
      if (!msg || msg.type !== 'setLanguage' || (msg.language !== 'zh-CN' && msg.language !== 'en')) return;

      try {
        const next = settings.set({ language: msg.language });
        await applySettings(next);
      } catch {}
    });

    await client.send('Runtime.enable');
    await client.send('Runtime.addBinding', { name: '__agyI18nHost' });

    const source = await replaceBootScript(client, { origin, isSwarm: false });
    const evalRes = await client.send('Runtime.evaluate', { expression: source });
    if (evalRes?.exceptionDetails) {
      throw new Error(evalRes.exceptionDetails.text || '注入汉化脚本失败');
    }
    backoffMap.delete(target.id);
    rejectedHubTargets.delete(target.id);
    emitState();
  }

  async function attachSwarm(target) {
    const client = await connect(target.webSocketDebuggerUrl);
    client.url = target.url;
    client.endpoint = target.webSocketDebuggerUrl;
    swarmClients.set(target.id, client);
    client.socket?.addEventListener?.('close', () => {
      if (swarmClients.get(target.id) === client) {
        swarmClients.delete(target.id);
        emitState();
      }
    });

    await client.send('Page.enable').catch(() => {});
    const source = await replaceBootScript(client, { isSwarm: true });
    const evalRes = await client.send('Runtime.evaluate', { expression: source });
    if (evalRes?.exceptionDetails) {
      throw new Error(evalRes.exceptionDetails.text || '注入 Swarm 汉化脚本失败');
    }
    backoffMap.delete(target.id);
    emitState();
  }

  async function poll() {
    if (stopped || polling) return;
    polling = true;
    try {
      const portText = readFileSync(activePortFile, 'utf8').split(/\r?\n/)[0];
      const port = Number(portText);
      if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('调试端口不可用');
      }
      const res = await fetcher(`http://127.0.0.1:${port}/json/list`, {
        signal: AbortSignal.timeout(4000)
      });
      if (res.ok === false) throw new Error(`调试接口返回异常 (${res.status})`);
      const targets = await res.json();
      if (!Array.isArray(targets)) throw new Error('调试接口返回格式无效');

      debugPortReached = true;
      lastError = '';

      const hubs = targets.filter(t =>
        isHubTarget(t) || (isLoopbackPage(t) && clients.get(t.id)?.origin === new URL(t.url).origin)
      );

      for (const target of hubs) {
        let client = clients.get(target.id);
        try {
          if (client && (client.origin !== new URL(target.url).origin || client.endpoint !== target.webSocketDebuggerUrl)) {
            client.close?.();
            clients.delete(target.id);
            client = null;
          }
          if (!client) {
            const rejected = rejectedHubTargets.get(target.id);
            if (rejected && rejected.url === target.url && rejected.endpoint === target.webSocketDebuggerUrl) {
              continue;
            }
            if (shouldSkipBackoff(target)) {
              continue;
            }
            await attachHub(target);
          } else {
            const current = settings.get();
            const wantLang = current.language === 'en' ? 'en' : 'zh-CN';
            const wantFloating = Boolean(current.floatingButton);
            const wantCollect = Boolean(current.collectMissing);
            const check = await client.send('Runtime.evaluate', {
              expression: `(() => { if (location.origin !== ${JSON.stringify(client.origin)}) return { skip: true }; if (!globalThis.__agyI18n) return { needBoot: document.readyState !== 'loading' }; globalThis.__agyI18n.renewLease?.(); return { ready: true, lang: globalThis.__agyI18n.language, floating: globalThis.__agyI18n.floatingButton, customRev: globalThis.__agyI18n.customRev ?? 0, collectMissing: Boolean(globalThis.__agyI18n.collectMissing) }; })()`,
              returnByValue: true
            });
            const val = check?.result?.value;
            if (val === true || val?.needBoot) {
              const source = await replaceBootScript(client, { origin: client.origin, isSwarm: false });
              await client.send('Runtime.evaluate', { expression: source });
            } else if (val?.ready) {
              if (val.lang !== wantLang || Boolean(val.floating) !== wantFloating) {
                await client.send('Runtime.evaluate', {
                  expression: `globalThis.__agyI18n?.apply(${JSON.stringify(wantLang)}, ${JSON.stringify(wantFloating)})`
                });
              }
              if (Boolean(val.collectMissing) !== wantCollect) {
                await client.send('Runtime.evaluate', {
                  expression: `globalThis.__agyI18n?.setCollectMissing?.(${JSON.stringify(wantCollect)})`
                });
              }
              if (typeof getCustomPairs === 'function' && val.customRev !== customRev) {
                const serializedCustom = JSON.stringify(getCustomPairs());
                await client.send('Runtime.evaluate', {
                  expression: `globalThis.__agyI18n?.updateCustomPairs(${serializedCustom}, ${customRev})`
                });
              }
            }
          }
        } catch (error) {
          clients.get(target.id)?.close?.();
          clients.delete(target.id);
          recordAttachFailure(target, error);
        }
      }

      const activeHubIds = new Set(hubs.map(t => t.id));
      for (const [id, client] of clients) {
        if (!activeHubIds.has(id)) {
          client.close?.();
          clients.delete(id);
        }
      }

      const swarms = targets.filter(isSwarmTarget);
      for (const target of swarms) {
        let swarmClient = swarmClients.get(target.id);
        try {
          if (swarmClient && (swarmClient.url !== target.url || swarmClient.endpoint !== target.webSocketDebuggerUrl)) {
            swarmClient.close?.();
            swarmClients.delete(target.id);
            swarmClient = null;
          }
          if (!swarmClient) {
            if (shouldSkipBackoff(target)) {
              continue;
            }
            await attachSwarm(target);
          } else {
            const current = settings.get();
            const wantLang = current.language === 'en' ? 'en' : 'zh-CN';
            const wantCollect = Boolean(current.collectMissing);
            const check = await swarmClient.send('Runtime.evaluate', {
              expression: `(() => { if (!globalThis.__agyI18n) return { ready: false, lang: '' }; globalThis.__agyI18n.renewLease?.(); return { ready: true, lang: globalThis.__agyI18n.language || '', customRev: globalThis.__agyI18n.customRev ?? 0, collectMissing: Boolean(globalThis.__agyI18n.collectMissing) }; })()`,
              returnByValue: true
            });
            const val = check?.result?.value;
            if (!val?.ready) {
              const source = await replaceBootScript(swarmClient, { isSwarm: true });
              await swarmClient.send('Runtime.evaluate', { expression: source });
            } else {
              if (val.lang !== wantLang) {
                await swarmClient.send('Runtime.evaluate', {
                  expression: `globalThis.__agyI18n?.apply(${JSON.stringify(wantLang)}, false)`
                });
              }
              if (Boolean(val.collectMissing) !== wantCollect) {
                await swarmClient.send('Runtime.evaluate', {
                  expression: `globalThis.__agyI18n?.setCollectMissing?.(${JSON.stringify(wantCollect)})`
                });
              }
              if (typeof getCustomPairs === 'function' && val.customRev !== customRev) {
                const serializedCustom = JSON.stringify(getCustomPairs());
                await swarmClient.send('Runtime.evaluate', {
                  expression: `globalThis.__agyI18n?.updateCustomPairs(${serializedCustom}, ${customRev})`
                });
              }
            }
          }
        } catch (error) {
          swarmClients.get(target.id)?.close?.();
          swarmClients.delete(target.id);
          recordAttachFailure(target, error);
        }
      }

      const activeSwarmIds = new Set(swarms.map(t => t.id));
      for (const [id, swarmClient] of swarmClients) {
        if (!activeSwarmIds.has(id)) {
          swarmClient.close?.();
          swarmClients.delete(id);
        }
      }
      const allTargetIds = new Set(targets.map(t => t.id));
      for (const id of rejectedHubTargets.keys()) {
        if (!allTargetIds.has(id)) rejectedHubTargets.delete(id);
      }
      for (const id of backoffMap.keys()) {
        if (!allTargetIds.has(id)) backoffMap.delete(id);
      }
      emitState();
    } catch (error) {
      debugPortReached = false;
      lastError = error?.message || String(error);
      emitState();
    } finally {
      polling = false;
    }
  }

  const timer = pollIntervalMs > 0 ? setInterval(poll, pollIntervalMs) : null;
  timer?.unref?.();
  const initialPoll = poll();

  async function getMissingStrings() {
    const merged = new Set();
    const allClients = [...clients.values(), ...swarmClients.values()];
    await Promise.all(allClients.map(async client => {
      try {
        const res = await client.send('Runtime.evaluate', {
          expression: 'globalThis.__agyI18n?.missing || []',
          returnByValue: true
        });
        const items = res?.result?.value;
        if (Array.isArray(items)) {
          for (const item of items) {
            if (typeof item === 'string' && item) merged.add(item);
          }
        }
      } catch {}
    }));
    return [...merged].sort().slice(0, 500);
  }

  async function clearMissingStrings() {
    const allClients = [...clients.values(), ...swarmClients.values()];
    await Promise.all(allClients.map(async client => {
      try {
        await client.send('Runtime.evaluate', {
          expression: 'globalThis.__agyI18n?.clearMissing?.()'
        });
      } catch {}
    }));
  }

  async function getDiagnostics() {
    const windows = [];
    const probeTarget = async (id, kind, client) => {
      try {
        const res = await client.send('Runtime.evaluate', {
          expression: `(() => { const a = globalThis.__agyI18n; if (!a) return null; return { version: a.version, buildId: a.buildId, language: a.language, customRev: a.customRev ?? 0, collectMissing: Boolean(a.collectMissing), stats: a.stats }; })()`,
          returnByValue: true
        });
        windows.push({
          id,
          kind,
          origin: client.origin || client.url || '',
          client: res?.result?.value || null
        });
      } catch (error) {
        windows.push({
          id,
          kind,
          origin: client.origin || client.url || '',
          error: error?.message || String(error)
        });
      }
    };
    await Promise.all([
      ...[...clients.entries()].map(([id, client]) => probeTarget(id, 'hub', client)),
      ...[...swarmClients.entries()].map(([id, client]) => probeTarget(id, 'swarm', client))
    ]);
    return {
      version,
      nodeVersion: process.versions.node,
      platform: process.platform,
      arch: process.arch,
      settings: settings.get(),
      cdp: getStatus(),
      windows
    };
  }

  return {
    ready: initialPoll,
    checkNow: poll,
    status: getStatus,
    applySettings,
    reloadDictionary,
    getMissingStrings,
    clearMissingStrings,
    getDiagnostics,
    async stop() {
      stopped = true;
      if (timer) clearInterval(timer);
      for (const client of clients.values()) {
        try {
          if (client.scriptId) {
            await client.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: client.scriptId }).catch(() => {});
          }
          await client.send('Runtime.evaluate', { expression: 'globalThis.__agyI18n?.dispose()' }).catch(() => {});
        } catch {}
        client.close?.();
      }
      clients.clear();

      for (const swarmClient of swarmClients.values()) {
        try {
          if (swarmClient.scriptId) {
            await swarmClient.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: swarmClient.scriptId }).catch(() => {});
          }
          await swarmClient.send('Runtime.evaluate', { expression: 'globalThis.__agyI18n?.dispose()' }).catch(() => {});
        } catch {}
        swarmClient.close?.();
      }
      swarmClients.clear();
      rejectedHubTargets.clear();
      backoffMap.clear();
      emitState();
    }
  };
}
