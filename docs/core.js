// EmbedLink Gadget core: site rules + URL conversion.
// Data-driven on purpose: adding a site or a provider is a data change,
// not a logic change. No framework, no dependencies.

export const SITES = [
  {
    id: 'x',
    name: 'X / Twitter',
    hosts: ['x.com', 'twitter.com', 'mobile.twitter.com'],
    providers: ['fixvx.com', 'fixupx.com', 'fxtwitter.com', 'vxtwitter.com'],
  },
  {
    id: 'bilibili',
    name: 'Bilibili',
    hosts: ['bilibili.com', 'www.bilibili.com', 'm.bilibili.com'],
    providers: ['vxbilibili.com'],
    shortHosts: { 'b23.tv': 'vxb23.tv', 'bili2233.cn': 'vxb23.tv' },
    keepParams: ['p', 't'],
  },
  {
    id: 'pixiv',
    name: 'Pixiv',
    hosts: ['pixiv.net', 'www.pixiv.net'],
    providers: ['phixiv.net'],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    hosts: ['facebook.com', 'www.facebook.com', 'm.facebook.com'],
    providers: ['facebed.com'],
    keepParams: ['comment_id', 'reply_comment_id', 'v'],
  },
  {
    id: 'instagram',
    name: 'Instagram',
    hosts: ['instagram.com', 'www.instagram.com'],
    providers: ['uuinstagram.com', 'kkinstagram.com', 'oginstagram.com', 'eeinstagram.com'],
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    hosts: ['tiktok.com', 'www.tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com', 'm.tiktok.com'],
    providers: ['tnktok.com'],
    hostSuffixSwap: ['tiktok.com', 'tnktok.com'],
  },
  {
    id: 'reddit',
    name: 'Reddit',
    hosts: ['reddit.com', 'www.reddit.com', 'old.reddit.com', 'new.reddit.com'],
    providers: ['vxreddit.com', 'rxddit.com'],
  },
  {
    id: 'threads',
    name: 'Threads',
    hosts: ['threads.com', 'www.threads.com', 'threads.net', 'www.threads.net'],
    providers: ['fzthreads.com'],
  },
  {
    id: 'bluesky',
    name: 'Bluesky',
    hosts: ['bsky.app'],
    providers: ['fxbsky.app', 'vxbsky.app'],
  },
];

const TRACKING_PARAMS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'fbclid', 'igsh', 'igshid', 'si', 'feature', 'vd_source', 'is_from_webapp',
  's', 't', 'ref_src', 'ref_url', 'share_id', 'spm_id_from',
];

export function defaultSettings() {
  const enabled = {};
  const provider = {};
  for (const site of SITES) {
    enabled[site.id] = true;
    provider[site.id] = site.providers[0];
  }
  return { enabled, provider, autoRewrite: true };
}

export function findSite(hostname) {
  const host = hostname.toLowerCase();
  for (const site of SITES) {
    if (site.hosts.includes(host)) return { site, short: false };
    if (site.shortHosts && site.shortHosts[host]) return { site, short: true };
  }
  return null;
}

// Convert a URL to its embed-friendly version.
// Returns { ok, url, siteId, provider, reason }.
// reason: 'invalid' | 'unsupported' | 'disabled' when ok is false;
// url then holds the original input so callers can fall back safely.
export function convertUrl(raw, settings = defaultSettings()) {
  let url;
  try {
    url = new URL(String(raw).trim());
  } catch {
    return { ok: false, reason: 'invalid', url: raw };
  }
  if (!/^https?:$/.test(url.protocol)) {
    return { ok: false, reason: 'unsupported', url: raw };
  }
  const found = findSite(url.hostname);
  if (!found) return { ok: false, reason: 'unsupported', url: raw };
  const { site, short } = found;
  if (settings.enabled && settings.enabled[site.id] === false) {
    return { ok: false, reason: 'disabled', url: raw, siteId: site.id };
  }

  const keep = new Set(site.keepParams || []);
  for (const key of [...url.searchParams.keys()]) {
    if (TRACKING_PARAMS.includes(key) && !keep.has(key)) {
      url.searchParams.delete(key);
    }
  }

  let provider;
  if (short) {
    provider = site.shortHosts[url.hostname.toLowerCase()];
    url.hostname = provider;
  } else if (site.hostSuffixSwap) {
    const [from, to] = site.hostSuffixSwap;
    provider = to;
    url.hostname = url.hostname.toLowerCase().replace(from, to);
  } else {
    provider =
      (settings.provider && settings.provider[site.id]) || site.providers[0];
    url.hostname = provider;
  }
  url.protocol = 'https:';
  return { ok: true, url: url.toString(), siteId: site.id, provider };
}
