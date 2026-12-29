import assert from 'node:assert';
import { convertUrl, defaultSettings } from '../extension/core.js';

const s = defaultSettings();
const cases = [
  ['https://x.com/someone/status/123?s=20&t=abc', 'https://fixvx.com/someone/status/123'],
  ['https://twitter.com/someone/status/123', 'https://fixvx.com/someone/status/123'],
  ['https://www.bilibili.com/video/BV1SMaJ6nETt/?p=2&t=30&vd_source=xyz', 'https://vxbilibili.com/video/BV1SMaJ6nETt/?p=2&t=30'],
  ['https://b23.tv/abc123', 'https://vxb23.tv/abc123'],
  ['https://www.pixiv.net/artworks/123456789', 'https://phixiv.net/artworks/123456789'],
  ['https://www.facebook.com/reel/123?fbclid=xyz', 'https://facebed.com/reel/123'],
  ['https://www.instagram.com/reel/ABC/?igsh=xyz', 'https://uuinstagram.com/reel/ABC/'],
  ['https://www.tiktok.com/@someone/video/7300?is_from_webapp=1', 'https://www.tnktok.com/@someone/video/7300'],
  ['https://vm.tiktok.com/abc/', 'https://vm.tnktok.com/abc/'],
  ['https://www.reddit.com/r/aww/comments/abc/cat/?utm_source=share', 'https://vxreddit.com/r/aww/comments/abc/cat/'],
  ['https://www.threads.com/@someone/post/ABC', 'https://fzthreads.com/@someone/post/ABC'],
  ['https://bsky.app/profile/a.bsky.social/post/3l', 'https://fxbsky.app/profile/a.bsky.social/post/3l'],
];
for (const [input, expected] of cases) {
  const r = convertUrl(input, s);
  assert.equal(r.ok, true, input);
  assert.equal(r.url, expected, input);
}

// Provider choice is respected.
const s2 = defaultSettings();
s2.provider.x = 'fixupx.com';
assert.equal(convertUrl('https://x.com/a/status/1', s2).url, 'https://fixupx.com/a/status/1');

// Disabled site and unsupported/invalid inputs fall back to original.
const s3 = defaultSettings();
s3.enabled.x = false;
assert.equal(convertUrl('https://x.com/a/status/1', s3).reason, 'disabled');
assert.equal(convertUrl('https://example.com/page', s).reason, 'unsupported');
assert.equal(convertUrl('not a url', s).reason, 'invalid');

console.log(`all ${cases.length + 4} tests passed`);
