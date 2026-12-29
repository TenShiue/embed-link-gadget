import { convertUrl } from './core.js';

const input = document.getElementById('input');
const output = document.getElementById('output');
const hint = document.getElementById('hint');
const toast = document.getElementById('toast');

// Apps often share "some text https://..." together; pull the URL out.
export function extractUrl(text) {
  const match = String(text || '').match(/https?:\/\/[^\s<>"']+/);
  return match ? match[0].replace(/[)\]}>」』】,，。]+$/, '') : '';
}

const REASONS = {
  invalid: '找不到有效的連結',
  unsupported: '不支援的網站，原連結不變',
  disabled: '這個網站已關閉，原連結不變',
};

function current() {
  const url = extractUrl(input.value);
  return url ? convertUrl(url) : null;
}

function render() {
  const result = current();
  if (!result) {
    output.textContent = '（貼上連結後顯示）';
    hint.textContent = '';
    return;
  }
  output.textContent = result.ok ? result.url : extractUrl(input.value);
  hint.textContent = result.ok ? `使用服務：${result.provider}` : REASONS[result.reason] || '';
}

function showToast(text) {
  toast.textContent = text;
  toast.hidden = false;
}

document.getElementById('copyBtn').addEventListener('click', async () => {
  const result = current();
  if (!result) return showToast('先貼上或分享一條連結進來。');
  try {
    await navigator.clipboard.writeText(result.ok ? result.url : extractUrl(input.value));
    showToast('已複製，切去 Discord 貼上就能預覽了。');
  } catch {
    showToast('複製失敗，請長按上方連結手動複製。');
  }
});

document.getElementById('pasteBtn').addEventListener('click', async () => {
  try {
    input.value = await navigator.clipboard.readText();
    render();
  } catch {
    showToast('讀不到剪貼簿，請長按輸入框貼上。');
    input.focus();
  }
});

input.addEventListener('input', render);

// Web Share Target: Android delivers shared title/text/url as query params.
const params = new URLSearchParams(location.search);
const shared = [params.get('url'), params.get('text'), params.get('title')]
  .filter(Boolean)
  .join(' ');
if (shared) input.value = extractUrl(shared) || shared;
render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
