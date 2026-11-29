export type SiteRoute =
  | 'home'
  | 'app'
  | 'get'
  | 'get-android'
  | 'get-ios'
  | 'get-web';

const ROUTE_HASH_MAP: Record<SiteRoute, string> = {
  home: '#/',
  app: '#/app',
  get: '#/get',
  'get-android': '#/get/android',
  'get-ios': '#/get/ios',
  'get-web': '#/get/web',
};

export function routeToHash(route: SiteRoute): string {
  return ROUTE_HASH_MAP[route];
}

export interface RouteResolveInput {
  hash: string;
  search: string;
  isStandalone?: boolean;
  isNativeShell?: boolean;
}

/**
 * Resolve current SiteRoute from URL hash, query parameters, PWA standalone mode,
 * and native Capacitor shell (.apk / .ipa).
 * Installed native builds always boot directly into the Dewdrop tracker app.
 */
export function resolveSiteRoute(input: RouteResolveInput): SiteRoute {
  if (input.isNativeShell) {
    return 'app';
  }

  const params = new URLSearchParams(input.search);
  if (params.get('autostart') === '1' || params.get('app') === '1') {
    return 'app';
  }

  const normalizedHash = input.hash
    .replace(/^#/, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .toLowerCase();

  switch (normalizedHash) {
    case 'app':
      return 'app';
    case 'get':
      return 'get';
    case 'get/android':
      return 'get-android';
    case 'get/ios':
    case 'get/iphone':
      return 'get-ios';
    case 'get/web':
    case 'get/pwa':
      return 'get-web';
    case '':
      // Installed PWAs launch straight into the tracker
      return input.isStandalone ? 'app' : 'home';
    default:
      // Section anchor on landing page (e.g. #features) stays on home
      return 'home';
  }
}

export function isRunningNativeApp(): boolean {
  const buildFlag = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  ).env?.VITE_NATIVE_SHELL;
  if (buildFlag === 'true') return true;

  if (typeof window === 'undefined') return false;

  const cap = (
    window as unknown as {
      Capacitor?: { isNativePlatform?: () => boolean };
    }
  ).Capacitor;
  if (typeof cap?.isNativePlatform === 'function' && cap.isNativePlatform()) {
    return true;
  }

  const protocol = window.location?.protocol ?? '';
  if (protocol === 'capacitor:' || protocol === 'ionic:') {
    return true;
  }

  // Capacitor Android WebView serves on https://localhost
  const hostname = window.location?.hostname ?? '';
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  if (protocol === 'https:' && hostname === 'localhost' && /Android|iPhone|iPad/i.test(ua)) {
    return true;
  }

  return false;
}

export function isRunningStandalone(): boolean {
  if (isRunningNativeApp()) return true;
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}
