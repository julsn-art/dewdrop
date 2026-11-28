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
}

/**
 * Resolve current SiteRoute from URL hash, query parameters, and PWA standalone mode.
 * Hash routing keeps deep links working across static hosting, GitHub Pages, and AI Studio.
 */
export function resolveSiteRoute(input: RouteResolveInput): SiteRoute {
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

export function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}
