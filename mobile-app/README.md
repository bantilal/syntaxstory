# QuickToolBox Android app

The app uses the website's own tool components (`../src/tools`), so a fix there reaches both.
Files are processed on the phone. No website ads are shown.

## Run it in a browser
    npm --prefix mobile-app run build
    npm --prefix mobile-app run preview     # http://127.0.0.1:3103

## Refresh tools and blogs after the website content changes
    npm --prefix mobile-app run catalog

## Make the APK
Needs JDK 21 and the Android SDK (`platform-tools`, `platforms;android-37.0`, `build-tools;36.0.0`); set
`ANDROID_HOME` to its folder.

    cd mobile-app
    npm install
    npm run build
    npx cap add android            # first time only
    node scripts/android-setup.mjs # launcher icon and animated splash
    npx cap sync android
    cd android && ./gradlew assembleDebug    # app/build/outputs/apk/debug/app-debug.apk

## Not in the app yet
- The link page editor (needs an account): the app opens the website.
- Ads: website ad units are not allowed inside apps; AdMob would be a separate step.
- Play Store release: needs a signing key and a Play Console account.
