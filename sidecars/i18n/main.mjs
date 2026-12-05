import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startCdpHost } from '../../lib/cdp-host.mjs';
import { BUILTIN_PAIRS, mergeDictionaryPairs } from '../../lib/dictionary.mjs';
import { createDebugShortcutCommand, manualLaunchCommand } from '../../lib/paths.mjs';
import { createSettingsStore } from '../../lib/settings.mjs';
import { startWebUi } from '../../lib/web-ui.mjs';

const entryPath = resolve(fileURLToPath(import.meta.url));
const argPath = process.argv[1] ? resolve(process.argv[1]) : '';
const isMain = Boolean(argPath) && (process.platform === 'win32'
  ? entryPath.toLowerCase() === argPath.toLowerCase()
  : entryPath === argPath);

if (isMain) {
  process.on('unhandledRejection', err => {
    console.error('[agy-zh] Unhandled rejection:', err);
  });

  const version = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')).version;
  const settings = createSettingsStore();
  const cachedLaunchCommand = manualLaunchCommand();
  const cachedShortcutCommand = createDebugShortcutCommand();

  let customPairs = settings.loadCustomDictionary();
  let mergedPairs = mergeDictionaryPairs(customPairs);
  let lastCustomSignature = JSON.stringify(customPairs);
  let webUi = null;

  const cdpHost = startCdpHost({
    version,
    settings,
    getPairs: () => BUILTIN_PAIRS,
    getCustomPairs: () => customPairs,
    onStateChange: () => {
      webUi?.notify?.();
    }
  });

  const getSnapshot = () => ({
    settings: settings.get(),
    cdp: cdpHost.status(),
    dictionary: {
      builtinCount: BUILTIN_PAIRS.length,
      customCount: customPairs.length,
      totalCount: mergedPairs.length,
      customPath: settings.customDictionaryPath,
      customEntries: customPairs.slice(0, 500)
    },
    launchCommand: cachedLaunchCommand,
    shortcutCommand: cachedShortcutCommand
  });

  const stopWatch = settings.watchCustomDictionary(async () => {
    const nextCustom = settings.loadCustomDictionary();
    const sig = JSON.stringify(nextCustom);
    if (sig === lastCustomSignature) return;
    customPairs = nextCustom;
    mergedPairs = mergeDictionaryPairs(customPairs);
    lastCustomSignature = sig;
    await cdpHost.reloadDictionary();
    webUi?.notify?.();
  });

  const closeWebUi = await startWebUi({
    version,
    getStatus: getSnapshot,
    onSetSettings: async patch => {
      const next = settings.set(patch);
      await cdpHost.applySettings(next);
      return getSnapshot();
    },
    onReloadDictionary: async () => {
      customPairs = settings.loadCustomDictionary();
      mergedPairs = mergeDictionaryPairs(customPairs);
      lastCustomSignature = JSON.stringify(customPairs);
      await cdpHost.reloadDictionary();
      return getSnapshot();
    },
    onUpsertCustomEntry: async ({ en, zh }) => {
      customPairs = settings.setCustomEntry(en, zh);
      mergedPairs = mergeDictionaryPairs(customPairs);
      lastCustomSignature = JSON.stringify(customPairs);
      await cdpHost.reloadDictionary();
      return getSnapshot();
    },
    onDeleteCustomEntry: async ({ en }) => {
      customPairs = settings.removeCustomEntry(en);
      mergedPairs = mergeDictionaryPairs(customPairs);
      lastCustomSignature = JSON.stringify(customPairs);
      await cdpHost.reloadDictionary();
      return getSnapshot();
    },
    onGetMissing: () => cdpHost.getMissingStrings(),
    onClearMissing: () => cdpHost.clearMissingStrings(),
    onGetDiagnostics: () => cdpHost.getDiagnostics()
  }).catch(err => {
    console.error('[agy-zh] Web UI failed to start:', err?.message || err);
    const fallback = async () => {};
    fallback.notify = () => {};
    return fallback;
  });
  webUi = closeWebUi;

  const shutdown = async () => {
    stopWatch();
    await cdpHost.stop();
    await closeWebUi();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
