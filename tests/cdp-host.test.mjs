import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { isHubTarget, isSwarmTarget, startCdpHost } from '../lib/cdp-host.mjs';
import { BUILTIN_PAIRS } from '../lib/dictionary.mjs';
import { createSettingsStore } from '../lib/settings.mjs';
import { installI18nPlugin } from '../scripts/install.mjs';
import { uninstallI18nPlugin } from '../scripts/uninstall.mjs';

function createMockCdpClient(id, { frameId = 'frame-main', isHub = true } = {}) {
  const calls = [];
  const listeners = new Set();
  const socketListeners = new Map();
  let closed = false;
  let scriptSeq = 0;

  return {
    id,
    calls,
    get closed() {
      return closed;
    },
    socket: {
      addEventListener(type, fn) {
        if (!socketListeners.has(type)) socketListeners.set(type, new Set());
        socketListeners.get(type).add(fn);
      }
    },
    onEvent(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    emitEvent(event) {
      for (const fn of listeners) fn(event);
    },
    async send(method, params = {}) {
      calls.push({ method, params });
      if (method === 'Runtime.evaluate') {
        if (String(params.expression || '').includes('navigator.userAgent')) {
          return { result: { value: isHub } };
        }
        if (String(params.expression || '').includes('!globalThis.__agyI18n')) {
          return { result: { value: false } };
        }
        if (String(params.expression || '').includes('ready:')) {
          return { result: { value: { ready: true, lang: 'zh-CN' } } };
        }
        return { result: { value: undefined } };
      }
      if (method === 'Page.getFrameTree') {
        return { frameTree: { frame: { id: frameId } } };
      }
      if (method === 'Page.addScriptToEvaluateOnNewDocument') {
        return { identifier: `script-${++scriptSeq}` };
      }
      return {};
    },
    close() {
      closed = true;
    }
  };
}

test('target matchers identify hub pages and swarm iframes accurately', () => {
  assert.equal(isHubTarget({ type: 'page', url: 'https://127.0.0.1:443/c/abc123', title: 'Antigravity' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'https://localhost:8443/customizations', title: 'Custom' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'https://127.0.0.1:8443/settings-standalone', title: 'Settings' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'https://127.0.0.1:8443/sidecars/triggers/t1', title: 'Triggers' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'https://127.0.0.1:8443/feeds', title: 'Feeds' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'https://127.0.0.1:8443/forked/a/b', title: 'Forked' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'http://127.0.0.1:8443/settings-standalone', title: 'Settings' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'http://127.0.0.1:62929/c/abc123', title: 'Antigravity' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'http://127.0.0.1:62929/battle/b1', title: 'Battle' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'http://127.0.0.1:62929/', title: 'Antigravity' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'http://127.0.0.1:62929/', title: '' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'http://127.0.0.1:62929/', title: '127.0.0.1:62929' }), true);
  assert.equal(isHubTarget({ type: 'page', url: 'https://example.com/settings', title: 'Settings' }), false);
  assert.equal(isHubTarget({ type: 'page', url: 'http://example.com/settings-standalone', title: 'Settings' }), false);
  assert.equal(isHubTarget({ type: 'page', url: 'http://127.0.0.1:3000/', title: 'Other' }), false);
  assert.equal(isHubTarget({ type: 'page', url: 'http://127.0.0.1:3000/dashboard', title: 'My App' }), false);
  assert.equal(isHubTarget({ type: 'page', url: 'https://example.com/', title: 'Antigravity' }), false);
  assert.equal(isSwarmTarget({ type: 'iframe', url: 'plugin://swarm--swarm_board-1/index.html' }), true);
  assert.equal(isSwarmTarget({ type: 'page', url: 'plugin://swarm--swarm_board-1/index.html' }), false);
});

test('CDP host attaches to hub/swarm targets, handles trusted binding toggles, and disposes cleanly', async () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'agy-i18n-cdp-'));
  try {
    const portFile = join(tempDir, 'DevToolsActivePort');
    writeFileSync(portFile, '45678\n/devtools/browser/test\n', 'utf8');

    const settings = createSettingsStore(join(tempDir, 'data'));
    const hubTarget = {
      id: 'hub-1',
      type: 'page',
      url: 'https://127.0.0.1:9443/c/conv-1',
      title: 'Antigravity',
      webSocketDebuggerUrl: 'ws://127.0.0.1:45678/devtools/page/hub-1'
    };
    const swarmTarget = {
      id: 'swarm-1',
      type: 'iframe',
      url: 'plugin://swarm--swarm_board-abc/index.html',
      webSocketDebuggerUrl: 'ws://127.0.0.1:45678/devtools/page/swarm-1'
    };

    const mockClients = new Map([
      [hubTarget.webSocketDebuggerUrl, createMockCdpClient('hub-1', { frameId: 'main-frame-1', isHub: true })],
      [swarmTarget.webSocketDebuggerUrl, createMockCdpClient('swarm-1')]
    ]);

    const host = startCdpHost({
      version: '1.0.0',
      settings,
      getPairs: () => BUILTIN_PAIRS.slice(0, 10),
      portFile,
      pollIntervalMs: 0,
      connect: async url => mockClients.get(url),
      fetcher: async () => ({
        ok: true,
        status: 200,
        json: async () => [hubTarget, swarmTarget]
      })
    });

    await host.ready;
    const status = host.status();
    assert.equal(status.connected, true);
    assert.equal(status.debugPortReached, true);
    assert.equal(status.hubCount, 1);
    assert.equal(status.swarmCount, 1);

    const hubClient = mockClients.get(hubTarget.webSocketDebuggerUrl);
    const swarmClient = mockClients.get(swarmTarget.webSocketDebuggerUrl);

    assert.ok(hubClient.calls.some(c => c.method === 'Runtime.addBinding' && c.params.name === '__agyI18nHost'));
    assert.ok(hubClient.calls.some(c => c.method === 'Page.addScriptToEvaluateOnNewDocument'));
    assert.ok(swarmClient.calls.some(c => c.method === 'Page.addScriptToEvaluateOnNewDocument'));

    // Register main-frame default context vs untrusted context
    hubClient.emitEvent({
      method: 'Runtime.executionContextCreated',
      params: {
        context: {
          id: 101,
          origin: 'https://127.0.0.1:9443',
          auxData: { isDefault: true, frameId: 'main-frame-1' }
        }
      }
    });
    hubClient.emitEvent({
      method: 'Runtime.executionContextCreated',
      params: {
        context: {
          id: 202,
          origin: 'https://untrusted.example',
          auxData: { isDefault: true, frameId: 'subframe-9' }
        }
      }
    });

    // Untrusted context call must be ignored
    hubClient.emitEvent({
      method: 'Runtime.bindingCalled',
      params: {
        name: '__agyI18nHost',
        executionContextId: 202,
        payload: JSON.stringify({ type: 'setLanguage', language: 'en' })
      }
    });
    await new Promise(r => setTimeout(r, 20));
    assert.equal(settings.get().language, 'zh-CN');

    // Trusted context call updates settings & broadcasts to both hub and swarm
    hubClient.emitEvent({
      method: 'Runtime.bindingCalled',
      params: {
        name: '__agyI18nHost',
        executionContextId: 101,
        payload: JSON.stringify({ type: 'setLanguage', language: 'en' })
      }
    });
    await new Promise(r => setTimeout(r, 30));
    assert.equal(settings.get().language, 'en');
    assert.ok(hubClient.calls.some(c => c.method === 'Runtime.evaluate' && String(c.params.expression).includes('apply("en", false)')));
    assert.ok(swarmClient.calls.some(c => c.method === 'Runtime.evaluate' && String(c.params.expression).includes('apply("en", false)')));

    // Explicit settings push & dictionary reload
    await host.applySettings({ language: 'zh-CN', floatingButton: true });
    assert.ok(hubClient.calls.some(c => c.method === 'Runtime.evaluate' && String(c.params.expression).includes('apply("zh-CN", true)')));
    await host.reloadDictionary();
    assert.ok(hubClient.calls.some(c => c.method === 'Runtime.evaluate' && String(c.params.expression).includes('updatePairs(')));

    await host.stop();
    assert.equal(hubClient.closed, true);
    assert.equal(swarmClient.closed, true);
    assert.ok(hubClient.calls.some(c => c.method === 'Page.removeScriptToEvaluateOnNewDocument'));
    assert.ok(hubClient.calls.some(c => c.method === 'Runtime.evaluate' && c.params.expression === 'globalThis.__agyI18n?.dispose()'));
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('install and uninstall manage plugin files safely without touching config.json', async () => {
  const tempHome = mkdtempSync(join(tmpdir(), 'agy-zh-home-'));
  try {
    const installed = await installI18nPlugin({ home: tempHome });
    assert.equal(installed.name, 'agy-zh');
    assert.equal(installed.replacement, 'directory');
    assert.ok(existsSync(join(installed.destination, 'plugin.json')));
    assert.ok(existsSync(join(installed.destination, 'sidecars', 'i18n', 'sidecar.json')));
    assert.ok(existsSync(join(installed.destination, 'sidecars', 'i18n', 'main.mjs')));
    assert.ok(existsSync(join(installed.destination, 'lib', 'base-pairs.json')));
    assert.ok(existsSync(join(installed.destination, 'lib', 'extra-pairs.json')));
    assert.ok(existsSync(join(installed.destination, 'lib', 'community-pairs.json')));
    assert.ok(existsSync(join(installed.destination, 'lib', 'dictionary.mjs')));
    assert.ok(existsSync(join(installed.destination, 'lib', 'i18n-client.js')));
    assert.ok(existsSync(join(installed.destination, 'skills', 'agy-zh', 'SKILL.md')));

    const configPath = join(tempHome, '.gemini', 'config', 'config.json');
    assert.equal(existsSync(configPath), false, 'installer must never create or modify config.json');

    // Create plugin_data to verify --purge behavior
    const dataDir = join(tempHome, '.gemini', 'antigravity', 'plugin_data', 'agy-zh');
    mkdirSync(dataDir, { recursive: true });
    writeFileSync(join(dataDir, 'settings.json'), '{"language":"en"}\n', 'utf8');

    const resKeep = uninstallI18nPlugin({ home: tempHome, purge: false });
    assert.equal(resKeep.removedPlugin, true);
    assert.equal(resKeep.purgedData, false);
    assert.equal(existsSync(installed.destination), false);
    assert.equal(existsSync(dataDir), true);

    // Protect unrelated plugin directories
    mkdirSync(installed.destination, { recursive: true });
    writeFileSync(join(installed.destination, 'plugin.json'), '{"name":"other-plugin"}', 'utf8');
    await assert.rejects(() => installI18nPlugin({ home: tempHome }), /其他插件/);
    assert.throws(() => uninstallI18nPlugin({ home: tempHome, purge: true }), /不属于 agy-zh/);

    // Clean up unrelated test folder and verify purge
    rmSync(installed.destination, { recursive: true, force: true });
    await installI18nPlugin({ home: tempHome });
    const resPurge = uninstallI18nPlugin({ home: tempHome, purge: true });
    assert.equal(resPurge.removedPlugin, true);
    assert.equal(resPurge.purgedData, true);
    assert.equal(existsSync(dataDir), false);
  } finally {
    rmSync(tempHome, { recursive: true, force: true });
  }
});

test('CDP host applies exponential backoff on attach failures, caches non-hub rejections, and records swarm errors', async () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'agy-zh-backoff-'));
  try {
    const portFile = join(tempDir, 'DevToolsActivePort');
    writeFileSync(portFile, '45678\n/devtools/browser/test\n', 'utf8');

    const settings = createSettingsStore(join(tempDir, 'data'));
    const hubFailTarget = {
      id: 'hub-fail',
      type: 'page',
      url: 'https://127.0.0.1:9443/c/fail',
      title: 'Antigravity',
      webSocketDebuggerUrl: 'ws://127.0.0.1:45678/devtools/page/hub-fail'
    };
    const nonHubTarget = {
      id: 'non-hub',
      type: 'page',
      url: 'https://127.0.0.1:9443/c/other-app',
      title: 'Antigravity',
      webSocketDebuggerUrl: 'ws://127.0.0.1:45678/devtools/page/non-hub'
    };
    const swarmFailTarget = {
      id: 'swarm-fail',
      type: 'iframe',
      url: 'plugin://swarm--swarm_board-fail/index.html',
      webSocketDebuggerUrl: 'ws://127.0.0.1:45678/devtools/page/swarm-fail'
    };

    let fakeNow = 10_000;
    let currentTargets = [hubFailTarget, nonHubTarget];
    const connectCounts = new Map();

    const host = startCdpHost({
      version: '1.3.6',
      settings,
      getPairs: () => BUILTIN_PAIRS.slice(0, 5),
      portFile,
      pollIntervalMs: 0,
      now: () => fakeNow,
      connect: async url => {
        connectCounts.set(url, (connectCounts.get(url) || 0) + 1);
        if (url === hubFailTarget.webSocketDebuggerUrl) {
          throw new Error('ECONNREFUSED');
        }
        if (url === swarmFailTarget.webSocketDebuggerUrl) {
          throw new Error('Swarm attach boom');
        }
        return createMockCdpClient('non-hub', { isHub: false });
      },
      fetcher: async () => ({
        ok: true,
        status: 200,
        json: async () => currentTargets
      })
    });

    await host.ready;
    assert.equal(connectCounts.get(hubFailTarget.webSocketDebuggerUrl), 1);
    assert.equal(connectCounts.get(nonHubTarget.webSocketDebuggerUrl), 1);
    assert.equal(host.status().lastError, 'ECONNREFUSED');

    // Immediate re-poll must skip both the failing hub (backoff) and rejected non-hub target
    await host.checkNow();
    assert.equal(connectCounts.get(hubFailTarget.webSocketDebuggerUrl), 1);
    assert.equal(connectCounts.get(nonHubTarget.webSocketDebuggerUrl), 1);

    // Just before 6s backoff expires: still skipped
    fakeNow += 5999;
    await host.checkNow();
    assert.equal(connectCounts.get(hubFailTarget.webSocketDebuggerUrl), 1);

    // At 6s: retries once and enters 12s backoff
    fakeNow += 1;
    await host.checkNow();
    assert.equal(connectCounts.get(hubFailTarget.webSocketDebuggerUrl), 2);
    assert.equal(connectCounts.get(nonHubTarget.webSocketDebuggerUrl), 1);

    fakeNow += 11_999;
    await host.checkNow();
    assert.equal(connectCounts.get(hubFailTarget.webSocketDebuggerUrl), 2);

    fakeNow += 1;
    await host.checkNow();
    assert.equal(connectCounts.get(hubFailTarget.webSocketDebuggerUrl), 3);

    // Non-hub target is re-probed only if its URL changes
    nonHubTarget.url = 'https://127.0.0.1:9443/c/other-app-v2';
    await host.checkNow();
    assert.equal(connectCounts.get(nonHubTarget.webSocketDebuggerUrl), 2);

    // Swarm attach failure is recorded in lastError and backed off
    currentTargets = [swarmFailTarget];
    await host.checkNow();
    assert.equal(connectCounts.get(swarmFailTarget.webSocketDebuggerUrl), 1);
    assert.equal(host.status().lastError, 'Swarm attach boom');

    await host.checkNow();
    assert.equal(connectCounts.get(swarmFailTarget.webSocketDebuggerUrl), 1);

    await host.stop();
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('uninstall purge only cleans legacy agy-i18n data when legacy plugin is absent', async () => {
  const tempHome = mkdtempSync(join(tmpdir(), 'agy-zh-purge-legacy-'));
  try {
    await installI18nPlugin({ home: tempHome });
    const legacyPluginDir = join(tempHome, '.gemini', 'config', 'plugins', 'agy-i18n');
    const legacyDataDir = join(tempHome, '.gemini', 'antigravity', 'plugin_data', 'agy-i18n');
    const legacySidecarDir = join(tempHome, '.gemini', 'antigravity', 'sidecar_data', 'agy-i18n');
    mkdirSync(legacyPluginDir, { recursive: true });
    mkdirSync(legacyDataDir, { recursive: true });
    mkdirSync(legacySidecarDir, { recursive: true });
    writeFileSync(join(legacyPluginDir, 'plugin.json'), '{"name":"agy-i18n","version":"1.2.0"}\n', 'utf8');
    writeFileSync(join(legacyDataDir, 'settings.json'), '{"language":"en"}\n', 'utf8');
    writeFileSync(join(legacySidecarDir, 'state.json'), '{}\n', 'utf8');

    const resWithLegacy = uninstallI18nPlugin({ home: tempHome, purge: true });
    assert.equal(resWithLegacy.removedPlugin, true);
    assert.equal(existsSync(legacyDataDir), true, 'legacy plugin_data must remain while legacy plugin is still installed');
    assert.equal(existsSync(legacySidecarDir), true, 'legacy sidecar_data must remain while legacy plugin is still installed');

    rmSync(legacyPluginDir, { recursive: true, force: true });
    const resWithoutLegacy = uninstallI18nPlugin({ home: tempHome, purge: true });
    assert.equal(resWithoutLegacy.purgedData, true);
    assert.equal(existsSync(legacyDataDir), false, 'legacy plugin_data should be purged once legacy plugin is gone');
    assert.equal(existsSync(legacySidecarDir), false, 'legacy sidecar_data should be purged once legacy plugin is gone');
  } finally {
    rmSync(tempHome, { recursive: true, force: true });
  }
});

test('install falls back to in-place sync on EPERM directory lock and prunes stale files', async () => {
  const tempHome = mkdtempSync(join(tmpdir(), 'agy-zh-eperm-'));
  try {
    const first = await installI18nPlugin({ home: tempHome });
    const staleFile = join(first.destination, 'stale.txt');
    const staleDir = join(first.destination, 'stale-dir');
    writeFileSync(staleFile, 'old', 'utf8');
    mkdirSync(staleDir, { recursive: true });
    writeFileSync(join(staleDir, 'nested.txt'), 'old-nested', 'utf8');

    const lockError = () => Object.assign(new Error('EPERM: operation not permitted'), { code: 'EPERM' });
    const second = await installI18nPlugin({
      home: tempHome,
      renameRetries: 2,
      renameDelayMs: 5,
      renameFn: () => {
        throw lockError();
      },
      rmFn: (target, options) => {
        if (target === first.destination) throw lockError();
        return rmSync(target, options);
      }
    });

    assert.equal(second.replacement, 'in-place');
    assert.ok(existsSync(join(second.destination, 'plugin.json')));
    assert.ok(existsSync(join(second.destination, 'sidecars', 'i18n', 'sidecar.json')));
    assert.ok(existsSync(join(second.destination, 'lib', 'i18n-client.js')));
    assert.equal(existsSync(staleFile), false, 'stale file should be pruned during in-place sync');
    assert.equal(existsSync(staleDir), false, 'stale directory should be pruned during in-place sync');
  } finally {
    rmSync(tempHome, { recursive: true, force: true });
  }
});

test('install falls back to in-place sync on ENOTEMPTY lock and reclaims empty dirs safely', async () => {
  const tempHome = mkdtempSync(join(tmpdir(), 'agy-zh-enotempty-'));
  try {
    const dest = join(tempHome, '.gemini', 'config', 'plugins', 'agy-zh');
    mkdirSync(join(dest, 'sidecars'), { recursive: true });

    const lockError = () => Object.assign(new Error('ENOTEMPTY: directory not empty'), { code: 'ENOTEMPTY' });
    const res = await installI18nPlugin({
      home: tempHome,
      renameRetries: 1,
      renameDelayMs: 5,
      renameFn: () => {
        throw lockError();
      }
    });

    assert.equal(res.replacement, 'in-place');
    assert.ok(existsSync(join(dest, 'plugin.json')));
    assert.ok(existsSync(join(dest, 'lib', 'community-pairs.json')));

    const tempHomeUnknown = mkdtempSync(join(tmpdir(), 'agy-zh-unknown-'));
    try {
      const unknownDest = join(tempHomeUnknown, '.gemini', 'config', 'plugins', 'agy-zh');
      mkdirSync(unknownDest, { recursive: true });
      writeFileSync(join(unknownDest, 'unrelated.txt'), 'keep me', 'utf8');
      await assert.rejects(() => installI18nPlugin({ home: tempHomeUnknown }), /未知目录/);
    } finally {
      rmSync(tempHomeUnknown, { recursive: true, force: true });
    }
  } finally {
    rmSync(tempHome, { recursive: true, force: true });
  }
});

test('install migrates legacy agy-i18n data without overwriting existing agy-zh files and detects legacy plugin', async () => {
  const tempHome = mkdtempSync(join(tmpdir(), 'agy-zh-migrate-'));
  try {
    const legacyDataDir = join(tempHome, '.gemini', 'antigravity', 'plugin_data', 'agy-i18n');
    const legacyPluginDir = join(tempHome, '.gemini', 'config', 'plugins', 'agy-i18n');
    mkdirSync(legacyDataDir, { recursive: true });
    mkdirSync(legacyPluginDir, { recursive: true });
    writeFileSync(join(legacyDataDir, 'settings.json'), '{"language":"en"}\n', 'utf8');
    writeFileSync(join(legacyDataDir, 'custom-dictionary.json'), '{"Foo":"福"}\n', 'utf8');
    writeFileSync(join(legacyPluginDir, 'plugin.json'), '{"name":"agy-i18n","version":"1.2.0"}\n', 'utf8');

    const first = await installI18nPlugin({ home: tempHome });
    assert.equal(first.legacyPluginDetected, true);
    assert.deepEqual(first.migratedDataFiles.sort(), ['custom-dictionary.json', 'settings.json']);

    const newSettingsPath = join(tempHome, '.gemini', 'antigravity', 'plugin_data', 'agy-zh', 'settings.json');
    const newDictPath = join(tempHome, '.gemini', 'antigravity', 'plugin_data', 'agy-zh', 'custom-dictionary.json');
    assert.equal(readFileSync(newSettingsPath, 'utf8'), '{"language":"en"}\n');
    assert.equal(readFileSync(newDictPath, 'utf8'), '{"Foo":"福"}\n');
    assert.ok(existsSync(legacyDataDir), 'legacy data dir must stay intact');

    writeFileSync(newSettingsPath, '{"language":"zh-CN"}\n', 'utf8');
    const second = await installI18nPlugin({ home: tempHome });
    assert.deepEqual(second.migratedDataFiles, []);
    assert.equal(readFileSync(newSettingsPath, 'utf8'), '{"language":"zh-CN"}\n', 'existing agy-zh settings must not be overwritten');
  } finally {
    rmSync(tempHome, { recursive: true, force: true });
  }
});

test('CDP host pushes lightweight settings and custom-dictionary deltas without re-registering boot script', async () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'agy-zh-delta-'));
  try {
    const portFile = join(tempDir, 'DevToolsActivePort');
    writeFileSync(portFile, '45678\n/devtools/browser/test\n', 'utf8');

    const settings = createSettingsStore(join(tempDir, 'data'));
    let customPairs = [['InitialKey', '初始值']];

    const hubTarget = {
      id: 'hub-delta',
      type: 'page',
      url: 'https://127.0.0.1:9443/c/conv-delta',
      title: 'Antigravity',
      webSocketDebuggerUrl: 'ws://127.0.0.1:45678/devtools/page/hub-delta'
    };
    const swarmTarget = {
      id: 'swarm-delta',
      type: 'iframe',
      url: 'plugin://swarm--swarm_board-delta/index.html',
      webSocketDebuggerUrl: 'ws://127.0.0.1:45678/devtools/page/swarm-delta'
    };

    const hubClient = createMockCdpClient('hub-delta', { frameId: 'frame-delta', isHub: true });
    const swarmClient = createMockCdpClient('swarm-delta');
    const clientsByUrl = new Map([
      [hubTarget.webSocketDebuggerUrl, hubClient],
      [swarmTarget.webSocketDebuggerUrl, swarmClient]
    ]);

    const host = startCdpHost({
      version: '1.4.0',
      settings,
      getPairs: () => BUILTIN_PAIRS.slice(0, 10),
      getCustomPairs: () => customPairs,
      portFile,
      pollIntervalMs: 0,
      connect: async url => clientsByUrl.get(url),
      fetcher: async () => ({
        ok: true,
        status: 200,
        json: async () => [hubTarget, swarmTarget]
      })
    });

    await host.ready;
    const countBootCalls = c => c.calls.filter(x => x.method === 'Page.addScriptToEvaluateOnNewDocument').length;
    assert.equal(countBootCalls(hubClient), 1);
    assert.equal(countBootCalls(swarmClient), 1);

    await host.applySettings({ language: 'en', floatingButton: true });
    assert.equal(countBootCalls(hubClient), 1, 'applySettings must not re-register hub boot script');
    assert.equal(countBootCalls(swarmClient), 1, 'applySettings must not re-register swarm boot script');
    assert.ok(hubClient.calls.some(c => c.method === 'Runtime.evaluate' && String(c.params.expression).includes('apply("en", true)')));
    assert.ok(swarmClient.calls.some(c => c.method === 'Runtime.evaluate' && String(c.params.expression).includes('apply("en", false)')));

    customPairs = [['CustomDelta', '差量词条']];
    await host.reloadDictionary();
    assert.equal(countBootCalls(hubClient), 1, 'reloadDictionary must not re-register hub boot script');
    assert.equal(countBootCalls(swarmClient), 1, 'reloadDictionary must not re-register swarm boot script');

    const hubCustomCalls = hubClient.calls.filter(c => c.method === 'Runtime.evaluate' && String(c.params.expression).startsWith('globalThis.__agyI18n?.updateCustomPairs('));
    const swarmCustomCalls = swarmClient.calls.filter(c => c.method === 'Runtime.evaluate' && String(c.params.expression).startsWith('globalThis.__agyI18n?.updateCustomPairs('));
    assert.equal(hubCustomCalls.length, 1);
    assert.equal(swarmCustomCalls.length, 1);
    assert.equal(String(hubCustomCalls[0].params.expression).includes('Conversations'), false, 'delta push must not contain built-in pairs');
    assert.equal(hubClient.calls.some(c => c.method === 'Runtime.evaluate' && String(c.params.expression).startsWith('globalThis.__agyI18n?.updatePairs(')), false);

    await host.stop();
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('CDP host aggregates missing strings, clears them, and collects diagnostics across targets', async () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'agy-zh-diag-'));
  try {
    const portFile = join(tempDir, 'DevToolsActivePort');
    writeFileSync(portFile, '45678\n/devtools/browser/test\n', 'utf8');

    const settings = createSettingsStore(join(tempDir, 'data'));
    const hubTarget = {
      id: 'hub-diag',
      type: 'page',
      url: 'https://127.0.0.1:9443/c/conv-diag',
      title: 'Antigravity',
      webSocketDebuggerUrl: 'ws://127.0.0.1:45678/devtools/page/hub-diag'
    };
    const swarmTarget = {
      id: 'swarm-diag',
      type: 'iframe',
      url: 'plugin://swarm--swarm_board-diag/index.html',
      webSocketDebuggerUrl: 'ws://127.0.0.1:45678/devtools/page/swarm-diag'
    };

    const wrapDiagClient = (baseClient, missingList, diagPayload) => {
      const origSend = baseClient.send.bind(baseClient);
      baseClient.send = async (method, params = {}) => {
        if (method === 'Runtime.evaluate') {
          const expr = String(params.expression || '');
          if (expr === 'globalThis.__agyI18n?.missing || []') {
            return { result: { value: missingList } };
          }
          if (expr.includes('stats: a.stats')) {
            return { result: { value: diagPayload } };
          }
        }
        return origSend(method, params);
      };
      return baseClient;
    };

    const hubClient = wrapDiagClient(
      createMockCdpClient('hub-diag', { frameId: 'frame-diag', isHub: true }),
      ['Beta Feature', 'Alpha Feature'],
      { version: '1.5.0', buildId: 'hubhash123', language: 'zh-CN', customRev: 1, collectMissing: true, stats: { textNodes: 42 } }
    );
    const swarmClient = wrapDiagClient(
      createMockCdpClient('swarm-diag'),
      ['Beta Feature', 'Gamma Item'],
      { version: '1.5.0', buildId: 'swarmhash456', language: 'zh-CN', customRev: 1, collectMissing: true, stats: { textNodes: 9 } }
    );

    const clientsByUrl = new Map([
      [hubTarget.webSocketDebuggerUrl, hubClient],
      [swarmTarget.webSocketDebuggerUrl, swarmClient]
    ]);

    const host = startCdpHost({
      version: '1.5.0',
      settings,
      getPairs: () => BUILTIN_PAIRS.slice(0, 5),
      getCustomPairs: () => [],
      portFile,
      pollIntervalMs: 0,
      connect: async url => clientsByUrl.get(url),
      fetcher: async () => ({
        ok: true,
        status: 200,
        json: async () => [hubTarget, swarmTarget]
      })
    });

    await host.ready;
    const missing = await host.getMissingStrings();
    assert.deepEqual(missing, ['Alpha Feature', 'Beta Feature', 'Gamma Item']);

    await host.clearMissingStrings();
    assert.ok(hubClient.calls.some(c => c.method === 'Runtime.evaluate' && c.params.expression === 'globalThis.__agyI18n?.clearMissing?.()'));
    assert.ok(swarmClient.calls.some(c => c.method === 'Runtime.evaluate' && c.params.expression === 'globalThis.__agyI18n?.clearMissing?.()'));

    const diag = await host.getDiagnostics();
    assert.equal(diag.version, '1.5.0');
    assert.equal(diag.nodeVersion, process.versions.node);
    assert.equal(diag.platform, process.platform);
    assert.equal(diag.cdp.hubCount, 1);
    assert.equal(diag.cdp.swarmCount, 1);
    assert.equal(diag.windows.length, 2);
    assert.equal(diag.windows[0].client.stats.textNodes, 42);
    assert.equal(diag.windows[1].client.stats.textNodes, 9);

    await host.stop();
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('CDP host configures lease heartbeats on boot script and renews lease during polls', async () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'agy-zh-lease-'));
  try {
    const portFile = join(tempDir, 'DevToolsActivePort');
    writeFileSync(portFile, '45678\n/devtools/browser/test\n', 'utf8');

    const settings = createSettingsStore(join(tempDir, 'data'));
    const hubTarget = {
      id: 'hub-lease',
      type: 'page',
      url: 'https://127.0.0.1:9443/c/conv-lease',
      title: 'Antigravity',
      webSocketDebuggerUrl: 'ws://127.0.0.1:45678/devtools/page/hub-lease'
    };
    const swarmTarget = {
      id: 'swarm-lease',
      type: 'iframe',
      url: 'plugin://swarm--swarm_board-lease/index.html',
      webSocketDebuggerUrl: 'ws://127.0.0.1:45678/devtools/page/swarm-lease'
    };

    const hubClient = createMockCdpClient('hub-lease', { frameId: 'frame-lease', isHub: true });
    const swarmClient = createMockCdpClient('swarm-lease');
    const clientsByUrl = new Map([
      [hubTarget.webSocketDebuggerUrl, hubClient],
      [swarmTarget.webSocketDebuggerUrl, swarmClient]
    ]);

    const host = startCdpHost({
      version: '1.6.0',
      settings,
      getPairs: () => BUILTIN_PAIRS.slice(0, 5),
      getCustomPairs: () => [],
      portFile,
      pollIntervalMs: 0,
      leaseTickMs: 5000,
      leaseMaxMisses: 4,
      connect: async url => clientsByUrl.get(url),
      fetcher: async () => ({
        ok: true,
        status: 200,
        json: async () => [hubTarget, swarmTarget]
      })
    });

    await host.ready;
    const bootCall = hubClient.calls.find(c => c.method === 'Page.addScriptToEvaluateOnNewDocument');
    assert.ok(bootCall.params.source.includes('"leaseTickMs":5000'));
    assert.ok(bootCall.params.source.includes('"leaseMaxMisses":4'));

    await host.checkNow();
    assert.ok(hubClient.calls.some(c => c.method === 'Runtime.evaluate' && String(c.params.expression).includes('renewLease?.()')));
    assert.ok(swarmClient.calls.some(c => c.method === 'Runtime.evaluate' && String(c.params.expression).includes('renewLease?.()')));

    await host.stop();
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('CDP host attaches to Antigravity 2.40+ http loopback hub targets and preserves session across navigation', async () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'agy-i18n-http-hub-'));
  try {
    const portFile = join(tempDir, 'DevToolsActivePort');
    writeFileSync(portFile, '62926\n/devtools/browser/test-http\n', 'utf8');
    const settings = createSettingsStore(join(tempDir, 'data'));

    let targets = [
      {
        id: 'hub-http',
        type: 'page',
        url: 'http://127.0.0.1:62929/c/conv-240',
        title: 'conv - Antigravity',
        webSocketDebuggerUrl: 'ws://127.0.0.1:62926/devtools/page/hub-http'
      },
      {
        id: 'dev-server',
        type: 'page',
        url: 'http://127.0.0.1:3000/',
        title: '',
        webSocketDebuggerUrl: 'ws://127.0.0.1:62926/devtools/page/dev-server'
      }
    ];

    const hubClient = createMockCdpClient('hub-http', { frameId: 'main-frame-240', isHub: true });
    const nonHubClient = createMockCdpClient('dev-server', { frameId: 'frame-dev', isHub: false });

    const clientsByUrl = new Map([
      [targets[0].webSocketDebuggerUrl, hubClient],
      [targets[1].webSocketDebuggerUrl, nonHubClient]
    ]);

    const host = startCdpHost({
      version: '1.6.2',
      settings,
      getPairs: () => BUILTIN_PAIRS.slice(0, 5),
      getCustomPairs: () => [],
      portFile,
      pollIntervalMs: 0,
      connect: async url => clientsByUrl.get(url),
      fetcher: async () => ({
        ok: true,
        status: 200,
        json: async () => targets
      })
    });

    await host.ready;
    assert.equal(host.status().connected, true);
    assert.equal(host.status().hubCount, 1);
    assert.equal(nonHubClient.closed, true);
    assert.ok(hubClient.calls.some(c => c.method === 'Page.addScriptToEvaluateOnNewDocument'));

    // Same-origin navigation to an unlisted route keeps attachment and skips re-attaching cached dev server
    targets = [
      {
        id: 'hub-http',
        type: 'page',
        url: 'http://127.0.0.1:62929/unknown-route',
        title: 'New View',
        webSocketDebuggerUrl: 'ws://127.0.0.1:62926/devtools/page/hub-http'
      },
      targets[1]
    ];
    const devCallsBefore = nonHubClient.calls.length;
    await host.checkNow();
    assert.equal(host.status().hubCount, 1);
    assert.equal(nonHubClient.calls.length, devCallsBefore);

    await host.stop();
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});
