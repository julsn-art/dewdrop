import type { SupportedLanguage } from './translations';

export interface SiteCopy {
  // Header (strict 3-zone top bar)
  navFeatures: string;
  navGetApp: string;
  navAndroid: string;
  navIphone: string;
  openApp: string;
  menuLabel: string;

  // Hero
  heroTagline: string;
  heroScroll: string;
  heroGithub: string;

  // Editorial statement
  statementTitle: string;
  statementCta: string;
  statementMeta: string;

  // Capabilities
  capabilitiesTitle: string;
  cap01Title: string;
  cap01Body: string;
  cap01Meta: string;
  cap02Title: string;
  cap02Body: string;
  cap02Meta: string;
  cap03Title: string;
  cap03Body: string;
  cap03Meta: string;
  cap04Title: string;
  cap04Body: string;
  cap04Meta: string;
  tryInBrowser: string;

  // Get Dewdrop section on home
  getTitlePrefix: string;
  getBrowser: string;
  getAndroid: string;
  getIphone: string;
  getWebApp: string;
  getNote: string;

  // Footer
  inShortTitle: string;
  inShortBody: string;
  inShortPoints: [string, string, string, string];
  footerDisclaimer: string;
  footerProduct: string;
  footerProject: string;
  footerThemeLight: string;
  footerThemeDark: string;
  footerReleases: string;
  backToTop: string;
  tapLetters: string;

  // Get App pages
  backToOverview: string;
  tabOverview: string;
  tabAndroid: string;
  tabIphone: string;
  tabWeb: string;
  getPageTitle: string;
  getPageSubtitle: string;

  // Overview cards
  overviewWebTitle: string;
  overviewWebDesc: string;
  overviewWebAction: string;
  overviewAndroidTitle: string;
  overviewAndroidDesc: string;
  overviewAndroidAction: string;
  overviewIosTitle: string;
  overviewIosDesc: string;
  overviewIosAction: string;
  overviewPwaTitle: string;
  overviewPwaDesc: string;
  overviewPwaAction: string;

  // Android .apk page
  androidTitle: string;
  androidSubtitle: string;
  androidMeta: string;
  androidDownloadBtn: string;
  androidAllReleasesBtn: string;
  androidStepsTitle: string;
  androidSteps: [string, string, string];
  androidNote: string;

  // iPhone .ipa sideloading page
  iosTitle: string;
  iosSubtitle: string;
  iosMeta: string;
  iosDownloadBtn: string;
  iosAllReleasesBtn: string;
  iosMethodAltStore: string;
  iosMethodSideloadly: string;
  iosMethodSafari: string;
  iosAltStoreSteps: [string, string, string, string];
  iosAltStoreNote: string;
  iosSideloadlySteps: [string, string, string, string];
  iosSideloadlyNote: string;
  iosSafariSteps: [string, string, string];
  iosSafariNote: string;

  // Web App / PWA page
  webTitle: string;
  webSubtitle: string;
  webMeta: string;
  webInstallBtn: string;
  webInstalledBadge: string;
  webStartBrowserBtn: string;
  webChromeTitle: string;
  webChromeSteps: [string, string];
  webSafariTitle: string;
  webSafariSteps: [string, string];

  // Repo placeholder note (only shown when repo still uses placeholder)
  repoSetupNoticeTitle: string;
  repoSetupNoticeBody: string;

  // PWA & Offline UI
  pwaInstallApp: string;
  pwaInstallOnIos: string;
  pwaIosGuideTitle: string;
  pwaIosGuideStep1: string;
  pwaIosGuideStep2: string;
  pwaClose: string;
  offlineBanner: string;
  backToWebsite: string;
}

const DE: SiteCopy = {
  navFeatures: 'Funktionen',
  navGetApp: 'App holen',
  navAndroid: 'Android',
  navIphone: 'iPhone',
  openApp: 'App öffnen',
  menuLabel: 'Menü öffnen',

  heroTagline: 'Deine Routinen und dein Wasser – auf jedem Gerät.',
  heroScroll: 'Scrollen',
  heroGithub: 'GitHub',

  statementTitle: 'Gute Routinen sind schwer genug. Dein Tracker muss es nicht sein.',
  statementCta: 'Im Browser öffnen',
  statementMeta: 'Kostenlos · Ohne Werbung · Optionaler Cloud-Sync',

  capabilitiesTitle: 'Was Dewdrop kann',
  cap01Title: '01. Eigene Routinen mit einem Tipp',
  cap01Body:
    'Erstelle genau die Morgen-, Nachmittags- und Abendroutinen, die zu deinem Alltag passen. Ein Tipp hakt ab – ohne vorgefertigte Listen oder Ballast.',
  cap01Meta: 'Frei anpassbar · Mehrstufige Ziele',
  cap02Title: '02. Wasser-Tracker mit Schutzfunktion',
  cap02Body:
    'Erfasse Tassen, Gläser und Flaschen in ml oder oz in einer Sekunde. Die integrierte Überwässerungs-Warnung meldet sich, falls du zu viel auf einmal trinkst.',
  cap02Meta: 'Schnell-Buttons · ml & oz',
  cap03Title: '03. 7-Tage-Serienringe auf einen Blick',
  cap03Body:
    'Doppelte Ringe zeigen dir für jeden Tag der Woche sofort, wie stabil deine Routinen und dein Tagesziel beim Trinken laufen.',
  cap03Meta: 'Wochenübersicht · Serien-Zähler',
  cap04Title: '04. Wecker & geräteübergreifender Sync',
  cap04Body:
    'Stelle dir Trink-Intervalle und eigene Routinen-Erinnerungen ein. Mit Google oder E-Mail & Passwort bleiben deine Daten zwischen Handy und Laptop synchron.',
  cap04Meta: 'Google & E-Mail Login · Sofort offline nutzbar',
  tryInBrowser: 'Jetzt im Browser starten',

  getTitlePrefix: 'Hol dir',
  getBrowser: 'Im Browser öffnen',
  getAndroid: 'Android (.apk)',
  getIphone: 'iPhone (.ipa)',
  getWebApp: 'Web-App (PWA)',
  getNote: 'Kostenlos, ohne Werbung und überall mit demselben Konto nutzbar.',

  inShortTitle: 'Dewdrop in Kürze',
  inShortBody:
    'Dewdrop ist ein ruhiger, freier Tracker für tägliche Routinen und ausreichendes Trinken. Du startest direkt im Browser, installierst die Web-App auf dem Home-Bildschirm oder lädst die Android-.apk und iPhone-.ipa direkt über GitHub Releases herunter.',
  inShortPoints: [
    'Individuelle Routinen statt starrer Vorlagen',
    'Kostenlos und komplett ohne Werbung',
    'Deutsch, Englisch, Spanisch, Französisch & Italienisch',
    'Browser, Android (.apk), iPhone (.ipa) & PWA',
  ],
  footerDisclaimer: 'Unabhängiges Open-Source-Projekt · Deine Daten gehören nur dir.',
  footerProduct: 'Produkt',
  footerProject: 'Projekt',
  footerThemeLight: 'Hell',
  footerThemeDark: 'Dunkel',
  footerReleases: 'Releases',
  backToTop: 'Nach oben',
  tapLetters: 'Tippe auf die Buchstaben.',

  backToOverview: 'Zurück zur Startseite',
  tabOverview: 'Übersicht',
  tabAndroid: 'Android (.apk)',
  tabIphone: 'iPhone (.ipa)',
  tabWeb: 'Web-App',
  getPageTitle: 'Hol dir Dewdrop.',
  getPageSubtitle:
    'Wähle deine Plattform: direkt im Browser starten, als Web-App speichern oder über GitHub als Android-.apk bzw. iPhone-.ipa installieren.',

  overviewWebTitle: 'Im Browser öffnen',
  overviewWebDesc: 'Sofort starten – ohne Download, mit vollem Funktionsumfang auf Laptop, Tablet und Handy.',
  overviewWebAction: 'Web-App öffnen',
  overviewAndroidTitle: 'Android (.apk)',
  overviewAndroidDesc: 'Direkter APK-Download über GitHub Releases – in unter einer Minute installiert.',
  overviewAndroidAction: 'Zur Android-Anleitung',
  overviewIosTitle: 'iPhone (.ipa Sideloading)',
  overviewIosDesc: 'Signiere die .ipa über AltStore, SideStore oder Sideloadly – oder nutze die Safari Web-App ohne PC.',
  overviewIosAction: 'Zur iPhone-Anleitung',
  overviewPwaTitle: 'Web-App zum Home-Bildschirm',
  overviewPwaDesc: 'Installiere Dewdrop direkt aus Chrome oder Safari als eigenständige App mit Offline-Unterstützung.',
  overviewPwaAction: 'PWA installieren',

  androidTitle: 'Dewdrop für Android',
  androidSubtitle: 'Lade die aktuelle .apk-Datei direkt von GitHub Releases herunter und installiere Dewdrop ohne Play Store.',
  androidMeta: 'Android 8.0+ · Universal .apk · GitHub Releases',
  androidDownloadBtn: 'Dewdrop-android.apk laden',
  androidAllReleasesBtn: 'Alle GitHub Releases ansehen',
  androidStepsTitle: 'Installation in 3 Schritten',
  androidSteps: [
    'Tippe oben auf „Dewdrop-android.apk laden“, um die aktuelle APK-Datei von GitHub herunterzuladen.',
    'Öffne die Datei in deinen Downloads. Falls Android fragt, aktiviere einmalig „Apps aus dieser Quelle zulassen“.',
    'Tippe auf „Installieren“ und öffne Dewdrop – melde dich mit deinem Konto an, um deine Routinen zu synchronisieren.',
  ],
  androidNote:
    'Tipp: Updates findest du jederzeit unter GitHub Releases – einfach die neue .apk darüber installieren, deine Daten bleiben erhalten.',

  iosTitle: 'Dewdrop für iPhone',
  iosSubtitle:
    'Installiere die .ipa-Datei über ein Sideloading-Tool wie AltStore, SideStore oder Sideloadly – oder füge Dewdrop ohne PC direkt über Safari zum Home-Bildschirm hinzu.',
  iosMeta: 'iOS 15+ · Unsignierte .ipa · AltStore, SideStore & Sideloadly',
  iosDownloadBtn: 'Dewdrop-ios-unsigned.ipa laden',
  iosAllReleasesBtn: 'Alle GitHub Releases ansehen',
  iosMethodAltStore: 'AltStore / SideStore',
  iosMethodSideloadly: 'Sideloadly (PC / Mac)',
  iosMethodSafari: 'Ohne PC (Safari Web-App)',
  iosAltStoreSteps: [
    'Lade oben die Datei „Dewdrop-ios-unsigned.ipa“ direkt auf dein iPhone (in die Dateien-App).',
    'Öffne AltStore oder SideStore auf deinem iPhone und wechsle zum Tab „My Apps“.',
    'Tippe oben links auf das „+“-Symbol und wähle die heruntergeladene Dewdrop-.ipa aus.',
    'Melde dich bei Bedarf mit deiner Apple-ID an – AltStore signiert und installiert Dewdrop direkt auf deinem Home-Bildschirm.',
  ],
  iosAltStoreNote:
    'Hinweis: Mit einer kostenlosen Apple-ID müssen Sideloading-Apps alle 7 Tage kurz erneuert werden – AltStore und SideStore erledigen das automatisch im WLAN.',
  iosSideloadlySteps: [
    'Installiere Sideloadly auf deinem Windows-PC oder Mac und verbinde dein iPhone per USB-Kabel.',
    'Lade oben „Dewdrop-ios-unsigned.ipa“ auf deinen Computer herunter und ziehe die Datei in das IPA-Feld von Sideloadly.',
    'Gib deine Apple-ID ein und klicke auf „Start“. Nach wenigen Sekunden erscheint Dewdrop auf deinem iPhone.',
    'Öffne auf dem iPhone Einstellungen → Allgemein → VPN & Geräteverwaltung, tippe auf dein Entwicklerprofil und wähle „Vertrauen“.',
  ],
  iosSideloadlyNote:
    'Falls iOS zusätzlich den Entwicklermodus verlangt: Einstellungen → Datenschutz & Sicherheit → Entwicklermodus aktivieren.',
  iosSafariSteps: [
    'Öffne Dewdrop in Safari auf deinem iPhone und tippe unten in der Leiste auf das Teilen-Symbol.',
    'Scrolle etwas nach unten und tippe auf „Zum Home-Bildschirm“.',
    'Tippe oben rechts auf „Hinzufügen“ – Dewdrop startet danach im Vollbild wie eine native App, ganz ohne 7-Tage-Limit.',
  ],
  iosSafariNote:
    'Die Safari-Web-App braucht keinen Computer und kein Sideloading und aktualisiert sich automatisch.',

  webTitle: 'Dewdrop als Web-App (PWA)',
  webSubtitle:
    'Installiere Dewdrop direkt über deinen Browser auf dem Startbildschirm – blitzschnell, offline-fähig und immer auf dem neuesten Stand.',
  webMeta: 'Chrome, Edge, Safari · Vollbildmodus · Offline-Cache',
  webInstallBtn: 'Jetzt installieren',
  webInstalledBadge: 'Bereits als App installiert',
  webStartBrowserBtn: 'Direkt im Browser öffnen',
  webChromeTitle: 'Android & Desktop (Chrome / Edge)',
  webChromeSteps: [
    'Tippe oben auf „App installieren“ oder im Browser-Menü (⋮) auf „App installieren“ / „Zum Startbildschirm hinzufügen“.',
    'Bestätige mit „Installieren“ – Dewdrop erscheint als eigenes App-Icon auf deinem Gerät.',
  ],
  webSafariTitle: 'iPhone & iPad (Safari)',
  webSafariSteps: [
    'Tippe in Safari auf das Teilen-Symbol (Quadrat mit Pfeil nach oben).',
    'Wähle „Zum Home-Bildschirm“ und tippe auf „Hinzufügen“.',
  ],

  repoSetupNoticeTitle: 'GitHub-Repository noch nicht hinterlegt',
  repoSetupNoticeBody:
    'Sobald du das Projekt im AI-Studio-Tab „GitHub“ hochlädst und dein Repo in src/config/releases.ts einträgst, laden diese Buttons automatisch deine eigene .apk und .ipa.',

  pwaInstallApp: 'App installieren',
  pwaInstallOnIos: 'Auf iPhone installieren',
  pwaIosGuideTitle: 'Auf iPhone / iPad installieren',
  pwaIosGuideStep1: 'Tippe in Safari unten auf das Teilen-Symbol.',
  pwaIosGuideStep2: 'Wähle „Zum Home-Bildschirm“ und bestätige mit „Hinzufügen“.',
  pwaClose: 'Schließen',
  offlineBanner: 'Offline-Modus – lokale Daten sind aktiv.',
  backToWebsite: 'Website & Downloads',
};

const EN: SiteCopy = {
  navFeatures: 'Features',
  navGetApp: 'Get the app',
  navAndroid: 'Android',
  navIphone: 'iPhone',
  openApp: 'Open app',
  menuLabel: 'Open menu',

  heroTagline: 'Your daily habits and hydration — calm, clear, on every device.',
  heroScroll: 'Scroll',
  heroGithub: 'GitHub',

  statementTitle: 'Building good habits is hard enough. Your tracker doesn’t have to be.',
  statementCta: 'Open in the browser',
  statementMeta: 'Free · No ads · Optional cloud sync',

  capabilitiesTitle: 'What Dewdrop does',
  cap01Title: '01. Your own habits, one tap away',
  cap01Body:
    'Start with a clean slate and add only the morning, afternoon, and evening routines that fit your life. Check in with a single tap.',
  cap01Meta: 'Custom routines · Multi-step targets',
  cap02Title: '02. Hydration tracking with safety alerts',
  cap02Body:
    'Log cups, glasses, and bottles in ml or oz in one tap. Built-in overhydration guidance alerts you if you drink too much too fast.',
  cap02Meta: 'One-tap vessels · ml & oz',
  cap03Title: '03. Dual 7-day streak rings',
  cap03Body:
    'At-a-glance concentric rings show how consistently your daily habits and water target come together across the week.',
  cap03Meta: '7-day overview · Active streak counter',
  cap04Title: '04. Custom reminders & cross-device sync',
  cap04Body:
    'Set interval water chimes and personal routine alarms. Sign in with Google or email & password to keep phone and laptop in sync.',
  cap04Meta: 'Google & email auth · Works offline',
  tryInBrowser: 'Open web app now',

  getTitlePrefix: 'Get',
  getBrowser: 'Open in the browser',
  getAndroid: 'Android (.apk)',
  getIphone: 'iPhone (.ipa)',
  getWebApp: 'Web app (PWA)',
  getNote: 'Free, no ads, and synced across every device with one account.',

  inShortTitle: 'Dewdrop in short',
  inShortBody:
    'Dewdrop is a calm, independent habit and hydration tracker. Open it directly in your browser, install the web app to your home screen, or download the Android .apk and iPhone .ipa releases from GitHub.',
  inShortPoints: [
    'Start completely fresh with your own routines',
    'Free and completely ad-free',
    'English, German, Spanish, French & Italian',
    'Browser, Android (.apk), iPhone (.ipa) & PWA',
  ],
  footerDisclaimer: 'Independent open-source project · Your data stays yours.',
  footerProduct: 'Product',
  footerProject: 'Project',
  footerThemeLight: 'Light',
  footerThemeDark: 'Dark',
  footerReleases: 'Releases',
  backToTop: 'Back to top',
  tapLetters: 'Tap the letters.',

  backToOverview: 'Back to home',
  tabOverview: 'Overview',
  tabAndroid: 'Android (.apk)',
  tabIphone: 'iPhone (.ipa)',
  tabWeb: 'Web app',
  getPageTitle: 'Get Dewdrop.',
  getPageSubtitle:
    'Choose how you want to use Dewdrop: open right in your browser, install the PWA, or grab the Android .apk and iPhone .ipa from GitHub.',

  overviewWebTitle: 'Open in the browser',
  overviewWebDesc: 'Start right away with no download on desktop, tablet, or phone.',
  overviewWebAction: 'Launch web app',
  overviewAndroidTitle: 'Android (.apk)',
  overviewAndroidDesc: 'Direct universal APK download from GitHub Releases — ready in under a minute.',
  overviewAndroidAction: 'Android guide',
  overviewIosTitle: 'iPhone (.ipa sideloading)',
  overviewIosDesc: 'Install the unsigned .ipa via AltStore, SideStore, or Sideloadly — or add via Safari with no computer.',
  overviewIosAction: 'iPhone guide',
  overviewPwaTitle: 'Install as Web App (PWA)',
  overviewPwaDesc: 'Add Dewdrop to your home screen directly from Chrome or Safari with offline caching.',
  overviewPwaAction: 'Install PWA',

  androidTitle: 'Dewdrop for Android',
  androidSubtitle: 'Download the latest .apk package directly from GitHub Releases and install without the Play Store.',
  androidMeta: 'Android 8.0+ · Universal .apk · GitHub Releases',
  androidDownloadBtn: 'Download Dewdrop-android.apk',
  androidAllReleasesBtn: 'View all GitHub Releases',
  androidStepsTitle: 'Install in 3 steps',
  androidSteps: [
    'Tap “Download Dewdrop-android.apk” above to fetch the latest release from GitHub.',
    'Open the downloaded file. If prompted by Android, allow installing apps from your browser once.',
    'Tap Install and launch Dewdrop — sign in to sync your routines across devices.',
  ],
  androidNote:
    'Tip: Whenever a new release is posted on GitHub, installing the newer .apk updates the app in place without losing data.',

  iosTitle: 'Dewdrop for iPhone',
  iosSubtitle:
    'Install the .ipa package using a sideloading tool such as AltStore, SideStore, or Sideloadly — or add Dewdrop via Safari with no computer required.',
  iosMeta: 'iOS 15+ · Unsigned .ipa · AltStore, SideStore & Sideloadly',
  iosDownloadBtn: 'Download Dewdrop-ios-unsigned.ipa',
  iosAllReleasesBtn: 'View all GitHub Releases',
  iosMethodAltStore: 'AltStore / SideStore',
  iosMethodSideloadly: 'Sideloadly (PC / Mac)',
  iosMethodSafari: 'No PC (Safari Web App)',
  iosAltStoreSteps: [
    'Download “Dewdrop-ios-unsigned.ipa” above directly to your iPhone Files app.',
    'Open AltStore or SideStore on your iPhone and go to the “My Apps” tab.',
    'Tap the “+” button in the top-left corner and pick the downloaded Dewdrop .ipa file.',
    'Sign in with your Apple ID if asked — AltStore signs and installs Dewdrop onto your home screen.',
  ],
  iosAltStoreNote:
    'Note: Free Apple IDs require refreshing sideloaded apps every 7 days — AltStore and SideStore handle this automatically over Wi-Fi.',
  iosSideloadlySteps: [
    'Install Sideloadly on your Windows PC or Mac and connect your iPhone via USB.',
    'Download “Dewdrop-ios-unsigned.ipa” above and drag the file into Sideloadly’s IPA slot.',
    'Enter your Apple ID and click “Start” to sign and install Dewdrop onto your iPhone.',
    'On your iPhone, open Settings → General → VPN & Device Management, tap your profile, and choose Trust.',
  ],
  iosSideloadlyNote:
    'If iOS asks for Developer Mode, enable it under Settings → Privacy & Security → Developer Mode.',
  iosSafariSteps: [
    'Open Dewdrop in Safari on your iPhone and tap the Share button in the toolbar.',
    'Scroll down and choose “Add to Home Screen”.',
    'Tap “Add” — Dewdrop opens full-screen like a native app with no 7-day refresh needed.',
  ],
  iosSafariNote:
    'The Safari web app requires no computer or sideloading and stays up to date automatically.',

  webTitle: 'Dewdrop Web App (PWA)',
  webSubtitle:
    'Install Dewdrop directly from your browser onto your home screen — instant startup, offline support, and automatic updates.',
  webMeta: 'Chrome, Edge, Safari · Standalone mode · Offline cache',
  webInstallBtn: 'Install app now',
  webInstalledBadge: 'Already installed as an app',
  webStartBrowserBtn: 'Open in browser',
  webChromeTitle: 'Android & Desktop (Chrome / Edge)',
  webChromeSteps: [
    'Click “Install app” above or open the browser menu (⋮) and choose “Install app” / “Add to Home screen”.',
    'Confirm installation to place Dewdrop on your launcher or desktop.',
  ],
  webSafariTitle: 'iPhone & iPad (Safari)',
  webSafariSteps: [
    'Tap the Share icon (square with upward arrow) in Safari.',
    'Select “Add to Home Screen” and tap “Add”.',
  ],

  repoSetupNoticeTitle: 'GitHub repository not linked yet',
  repoSetupNoticeBody:
    'Once you push this project via the GitHub tab in AI Studio and set your repo in src/config/releases.ts, these buttons download your live .apk and .ipa automatically.',

  pwaInstallApp: 'Install app',
  pwaInstallOnIos: 'Install on iPhone',
  pwaIosGuideTitle: 'Install on iPhone / iPad',
  pwaIosGuideStep1: 'Tap the Share button in Safari’s toolbar.',
  pwaIosGuideStep2: 'Scroll down and tap “Add to Home Screen”, then tap “Add”.',
  pwaClose: 'Close',
  offlineBanner: 'Offline mode — using cached local data.',
  backToWebsite: 'Website & downloads',
};

const ES: SiteCopy = {
  ...EN,
  navFeatures: 'Funciones',
  navGetApp: 'Descargar',
  openApp: 'Abrir app',
  heroTagline: 'Tus hábitos y tu hidratación, en un solo lugar tranquilo.',
  heroScroll: 'Desplazar',
  statementTitle: 'Crear buenos hábitos ya cuesta bastante. Tu tracker no tiene por qué.',
  statementCta: 'Abrir en el navegador',
  statementMeta: 'Gratis · Sin anuncios · Sincronización opcional',
  capabilitiesTitle: 'Qué hace Dewdrop',
  getTitlePrefix: 'Obtén',
  getBrowser: 'Abrir en el navegador',
  getWebApp: 'App web (PWA)',
  getPageTitle: 'Obtén Dewdrop.',
  backToOverview: 'Volver al inicio',
  tabOverview: 'Resumen',
  tabWeb: 'App web',
  androidDownloadBtn: 'Descargar Dewdrop-android.apk',
  iosDownloadBtn: 'Descargar Dewdrop-ios-unsigned.ipa',
  backToTop: 'Volver arriba',
  pwaInstallApp: 'Instalar app',
  backToWebsite: 'Web y descargas',
  offlineBanner: 'Modo sin conexión — datos locales activos.',
};

const FR: SiteCopy = {
  ...EN,
  navFeatures: 'Fonctions',
  navGetApp: 'Télécharger',
  openApp: 'Ouvrir l’app',
  heroTagline: 'Vos habitudes et votre hydratation, sur tous vos appareils.',
  heroScroll: 'Défiler',
  statementTitle: 'Tenir de bonnes habitudes est déjà assez difficile. Votre outil ne devrait pas l’être.',
  statementCta: 'Ouvrir dans le navigateur',
  statementMeta: 'Gratuit · Sans pub · Synchronisation cloud optionnelle',
  capabilitiesTitle: 'Ce que fait Dewdrop',
  getTitlePrefix: 'Obtenir',
  getBrowser: 'Ouvrir dans le navigateur',
  getWebApp: 'App web (PWA)',
  getPageTitle: 'Obtenir Dewdrop.',
  backToOverview: 'Retour à l’accueil',
  tabOverview: 'Aperçu',
  tabWeb: 'App web',
  androidDownloadBtn: 'Télécharger Dewdrop-android.apk',
  iosDownloadBtn: 'Télécharger Dewdrop-ios-unsigned.ipa',
  backToTop: 'Haut de page',
  pwaInstallApp: 'Installer l’app',
  backToWebsite: 'Site & téléchargements',
  offlineBanner: 'Mode hors ligne — données locales actives.',
};

const IT: SiteCopy = {
  ...EN,
  navFeatures: 'Funzioni',
  navGetApp: 'Scarica l’app',
  openApp: 'Apri app',
  heroTagline: 'Le tue abitudini e la tua idratazione, su ogni dispositivo.',
  heroScroll: 'Scorri',
  statementTitle: 'Costruire buone abitudini è già abbastanza difficile. Il tuo tracker non deve esserlo.',
  statementCta: 'Apri nel browser',
  statementMeta: 'Gratuito · Senza pubblicità · Sync cloud opzionale',
  capabilitiesTitle: 'Cosa fa Dewdrop',
  getTitlePrefix: 'Ottieni',
  getBrowser: 'Apri nel browser',
  getWebApp: 'Web app (PWA)',
  getPageTitle: 'Ottieni Dewdrop.',
  backToOverview: 'Torna alla home',
  tabOverview: 'Panoramica',
  tabWeb: 'Web app',
  androidDownloadBtn: 'Scarica Dewdrop-android.apk',
  iosDownloadBtn: 'Scarica Dewdrop-ios-unsigned.ipa',
  backToTop: 'Torna su',
  pwaInstallApp: 'Installa app',
  backToWebsite: 'Sito e download',
  offlineBanner: 'Modalità offline — dati locali attivi.',
};

const SITE_DICTIONARIES: Record<SupportedLanguage, SiteCopy> = {
  de: DE,
  en: EN,
  es: ES,
  fr: FR,
  it: IT,
};

export function getSiteCopy(lang: SupportedLanguage): SiteCopy {
  return SITE_DICTIONARIES[lang] ?? EN;
}
