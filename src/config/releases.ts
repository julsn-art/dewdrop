/**
 * Central GitHub & Mobile Release Configuration for Dewdrop.
 *
 * After pushing this project via AI Studio's GitHub tab, set your GitHub
 * "username/repository" here (or via the VITE_GITHUB_REPO environment variable).
 * All website download buttons (Android .apk, iPhone .ipa, GitHub Releases)
 * update automatically.
 */
export const DEFAULT_GITHUB_REPO = 'julsn-art/dewdrop';
export const ANDROID_APK_FILENAME = 'Dewdrop-android.apk';
export const IOS_IPA_FILENAME = 'Dewdrop-ios-unsigned.ipa';

export interface ReleaseLinks {
  repoSlug: string;
  isConfigured: boolean;
  repoUrl: string;
  releasesUrl: string;
  latestReleaseUrl: string;
  androidApkUrl: string;
  iosIpaUrl: string;
  actionsUrl: string;
  apkFilename: string;
  ipaFilename: string;
}

const VALID_REPO_SLUG_RE = /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/;

export function buildReleaseLinks(rawSlug?: string): ReleaseLinks {
  const trimmed = (rawSlug ?? '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
  const slug = VALID_REPO_SLUG_RE.test(trimmed) ? trimmed : DEFAULT_GITHUB_REPO;
  const isConfigured =
    VALID_REPO_SLUG_RE.test(slug) &&
    !slug.startsWith('YOUR_GITHUB_USERNAME/');

  const base = `https://github.com/${slug}`;

  return {
    repoSlug: slug,
    isConfigured,
    repoUrl: base,
    releasesUrl: `${base}/releases`,
    latestReleaseUrl: `${base}/releases/latest`,
    androidApkUrl: `${base}/releases/latest/download/${ANDROID_APK_FILENAME}`,
    iosIpaUrl: `${base}/releases/latest/download/${IOS_IPA_FILENAME}`,
    actionsUrl: `${base}/actions`,
    apkFilename: ANDROID_APK_FILENAME,
    ipaFilename: IOS_IPA_FILENAME,
  };
}

export function getReleaseLinks(): ReleaseLinks {
  const envSlug =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_GITHUB_REPO as string | undefined)
      : undefined;
  return buildReleaseLinks(envSlug);
}
