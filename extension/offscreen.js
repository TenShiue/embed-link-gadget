// Service workers cannot touch the clipboard; this offscreen document
// does the actual write for context-menu and shortcut copies.
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type !== 'copy') return;
  const ta = document.createElement('textarea');
  ta.value = msg.text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
});
