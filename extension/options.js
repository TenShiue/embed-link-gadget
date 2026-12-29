import { SITES, defaultSettings } from './core.js';

let settings = defaultSettings();
const container = document.getElementById('sites');
const saved = document.getElementById('saved');

async function save() {
  await chrome.storage.local.set({ settings });
  saved.textContent = '已儲存。';
}

function render() {
  container.innerHTML = '';
  for (const site of SITES) {
    const row = document.createElement('div');
    row.className = 'site-row';

    const name = document.createElement('div');
    name.className = 'nm';
    name.textContent = site.name;

    const select = document.createElement('select');
    for (const provider of site.providers) {
      const option = document.createElement('option');
      option.value = provider;
      option.textContent = provider;
      option.selected = settings.provider[site.id] === provider;
      select.appendChild(option);
    }
    select.addEventListener('change', () => {
      settings.provider[site.id] = select.value;
      save();
    });

    const label = document.createElement('label');
    label.className = 'switch';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = settings.enabled[site.id] !== false;
    checkbox.addEventListener('change', () => {
      settings.enabled[site.id] = checkbox.checked;
      save();
    });
    label.append(checkbox, document.createElement('i'));

    row.append(name, select, label);
    container.appendChild(row);
  }
}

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
  render();
})();
