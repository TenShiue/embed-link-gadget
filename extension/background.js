import { convertUrl, defaultSettings } from './core.js';

async function getSettings() {
  const stored = await chrome.storage.local.get('settings');
  const defaults = defaultSettings();
  if (!stored.settings) return defaults;
  return {
    ...defaults,
    ...stored.settings,
    enabled: { ...defaults.enabled, ...(stored.settings.enabled || {}) },
    provider: { ...defaults.provider, ...(stored.settings.provider || {}) },
  };
}

let offscreenReady = null;
async function ensureOffscreen() {
  if (offscreenReady) return offscreenReady;
  offscreenReady = (async () => {
    const contexts = await chrome.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT'],
    });
    if (contexts.length === 0) {
      await chrome.offscreen.createDocument({
        url: 'offscreen.html',
        reasons: ['CLIPBOARD'],
        justification: 'Copy embed-friendly link to clipboard',
      });
    }
  })();
  try {
    await offscreenReady;
  } catch (e) {
    offscreenReady = null;
    throw e;
  }
}

async function copyText(text) {
  await ensureOffscreen();
  await chrome.runtime.sendMessage({ type: 'copy', text });
}

async function copyConverted(rawUrl) {
  if (!rawUrl) return;
  const settings = await getSettings();
  const result = convertUrl(rawUrl, settings);
  await copyText(result.ok ? result.url : rawUrl);
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'copy-embed-link',
    title: chrome.i18n.getMessage('menuCopy') || 'Copy embed-friendly link',
    contexts: ['link', 'page'],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  copyConverted(info.linkUrl || info.pageUrl || tab?.url);
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'copy-embed-link') return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  copyConverted(tab?.url);
});
