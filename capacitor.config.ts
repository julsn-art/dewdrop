// Capacitor configuration used by .github/workflows/build-mobile.yml
// to package the Dewdrop web bundle into Android (.apk) and iOS (.ipa).
const config = {
  appId: 'app.dewdrop.tracker',
  appName: 'Dewdrop',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
  },
  ios: {
    contentInset: 'automatic',
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
