# Dewdrop Mobile Builds (Android `.apk` & iPhone `.ipa`)

So verbindest du dein GitHub-Repository und lässt die Android- und iPhone-Apps automatisch bauen:

1. **GitHub verbinden & pushen**
   - Öffne in AI Studio oben rechts den Tab **GitHub**.
   - Verbinde dein GitHub-Konto, erstelle ein neues Repository (z. B. `dewdrop`) und pushe das Projekt.

2. **GitHub-Link in Dewdrop eintragen**
   - Öffne `src/config/releases.ts` und trage dort deinen GitHub-Benutzernamen und Repo-Namen ein (oder setze `VITE_GITHUB_REPO="deinname/dewdrop"`).
   - Danach zeigen alle Download-Buttons auf der Website (`Android .apk`, `iPhone .ipa`, `GitHub`) direkt auf deine Releases.

3. **`.apk` & `.ipa` automatisch bauen lassen**
   - Öffne dein Repository auf GitHub -> Tab **Actions** -> **Build Mobile Apps (Android APK & iOS IPA)** -> **Run workflow** (z. B. Version `v1.0.0`).
   - GitHub baut automatisch:
     - `Dewdrop-android.apk` (direkt installierbar auf Android)
     - `Dewdrop-ios-unsigned.ipa` (für **AltStore**, **SideStore** oder **Sideloadly** auf dem iPhone)
   - Beide Dateien erscheinen nach wenigen Minuten automatisch unter **Releases** in deinem Repository.
