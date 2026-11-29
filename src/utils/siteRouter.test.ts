import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSiteRoute, routeToHash } from './siteRouter';
import { buildReleaseLinks, DEFAULT_GITHUB_REPO } from '../config/releases';

test('resolveSiteRoute maps hashes, query params, and standalone PWA mode accurately', () => {
  assert.equal(resolveSiteRoute({ hash: '', search: '' }), 'home');
  assert.equal(resolveSiteRoute({ hash: '#/', search: '' }), 'home');
  assert.equal(resolveSiteRoute({ hash: '#features', search: '' }), 'home');
  assert.equal(resolveSiteRoute({ hash: '#/app', search: '' }), 'app');
  assert.equal(resolveSiteRoute({ hash: '#/get', search: '' }), 'get');
  assert.equal(resolveSiteRoute({ hash: '#/get/android', search: '' }), 'get-android');
  assert.equal(resolveSiteRoute({ hash: '#/get/ios', search: '' }), 'get-ios');
  assert.equal(resolveSiteRoute({ hash: '#/get/iphone', search: '' }), 'get-ios');
  assert.equal(resolveSiteRoute({ hash: '#/get/web', search: '' }), 'get-web');
  assert.equal(resolveSiteRoute({ hash: '#/get/pwa', search: '' }), 'get-web');

  // Query parameter shortcuts jump straight into the web app
  assert.equal(resolveSiteRoute({ hash: '', search: '?autostart=1' }), 'app');
  assert.equal(resolveSiteRoute({ hash: '', search: '?app=1' }), 'app');

  // Installed PWA launches directly into the tracker
  assert.equal(resolveSiteRoute({ hash: '', search: '', isStandalone: true }), 'app');

  // Native Android (.apk) and iOS (.ipa) builds ALWAYS boot directly into the tracker
  assert.equal(resolveSiteRoute({ hash: '', search: '', isNativeShell: true }), 'app');
  assert.equal(resolveSiteRoute({ hash: '#/', search: '', isNativeShell: true }), 'app');
  assert.equal(resolveSiteRoute({ hash: '#/get/android', search: '', isNativeShell: true }), 'app');

  // Round-trip hashes
  assert.equal(routeToHash('app'), '#/app');
  assert.equal(routeToHash('get-android'), '#/get/android');
  assert.equal(routeToHash('get-ios'), '#/get/ios');
});

test('buildReleaseLinks generates valid GitHub Releases APK and IPA download URLs', () => {
  const defaultLinks = buildReleaseLinks(undefined);
  assert.equal(defaultLinks.repoSlug, DEFAULT_GITHUB_REPO);
  assert.equal(defaultLinks.repoSlug, 'julsn-art/dewdrop');
  assert.equal(defaultLinks.isConfigured, true);
  assert.ok(defaultLinks.androidApkUrl.endsWith('/releases/latest/download/Dewdrop-android.apk'));
  assert.ok(defaultLinks.iosIpaUrl.endsWith('/releases/latest/download/Dewdrop-ios-unsigned.ipa'));

  const placeholder = buildReleaseLinks('YOUR_GITHUB_USERNAME/dewdrop');
  assert.equal(placeholder.isConfigured, false);

  const configured = buildReleaseLinks('julian-dev/dewdrop');
  assert.equal(configured.isConfigured, true);
  assert.equal(configured.repoUrl, 'https://github.com/julian-dev/dewdrop');
  assert.equal(
    configured.androidApkUrl,
    'https://github.com/julian-dev/dewdrop/releases/latest/download/Dewdrop-android.apk'
  );
  assert.equal(
    configured.iosIpaUrl,
    'https://github.com/julian-dev/dewdrop/releases/latest/download/Dewdrop-ios-unsigned.ipa'
  );

  // Full GitHub URL normalization works too
  const fromUrl = buildReleaseLinks('https://github.com/julian-dev/dewdrop/');
  assert.equal(fromUrl.repoSlug, 'julian-dev/dewdrop');
  assert.equal(fromUrl.isConfigured, true);
});
