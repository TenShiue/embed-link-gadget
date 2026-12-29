import { convertUrl, defaultSettings } from './core.js';

const input = document.getElementById('input');
const output = document.getElementById('output');
const hint = document.getElementById('hint');
const toast = document.getElementById('toast');
let settings = defaultSettings();

const REASONS = {
  invalid: '這不是有效的連結',
  unsupported: '不支援的網站，原連結不變',
  disabled: '這個網站已在設定中關閉，原連結不變',
};

function render() {
  const raw = input.value.trim();
  if (!raw) {
    output.textContent = '（貼上連結後顯示）';
    hint.textContent = '';
    return;
  }
  const result = convertUrl(raw, settings);
  output.textContent = result.ok ? result.url : raw;
  hint.textContent = result.ok
    ? `使用服務：${result.provider}`
    : REASONS[result.reason] || '';
}

function showToast(text) {
  toast.textContent = text;
  toast.hidden = false;
}

async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(message);
  } catch {
    showToast('複製失敗，請手動選取上方連結複製。');
  }
}

document.getElementById('copyBtn').addEventListener('click', () => {
  const result = convertUrl(input.value, settings);
  copy(result.ok ? result.url : input.value.trim(), '已複製友善連結，貼到 Discord 就能直接預覽。');
});
document.getElementById('origBtn').addEventListener('click', () => {
  copy(input.value.trim(), '已複製原連結。');
});
document.getElementById('optionsLink').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});
input.addEventListener('input', render);

(async () => {
  const stored = await chrome.storage.local.get('settings');
  if (stored.settings) {
    const defaults = defaultSettings();
    settings = {
      ...defaults,
      ...stored.settings,
      enabled: { ...defaults.enabled, ...(stored.settings.enabled || {}) },
      provider: { ...defaults.provider, ...(stored.settings.provider || {}) },
    };
  }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.url && /^https?:/.test(tab.url)) input.value = tab.url;
  render();
  input.select();
})();
