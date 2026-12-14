// Puts our launcher icon and animated splash into the generated android/ folder. Run it after "cap add android".
import { copyFileSync, cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const design = path.join(here, '../../design/mobile-android/android-res');
const res = path.join(here, '../android/app/src/main/res');
const copy = (from, to = from) => cpSync(path.join(design, from), path.join(res, to));

copy('drawable/ic_launcher_foreground.xml');
// The template also has these two; a more specific folder or a same-named icon would win over ours.
if (existsSync(path.join(res, 'drawable-v24'))) copy('drawable/ic_launcher_foreground.xml', 'drawable-v24/ic_launcher_foreground.xml');
copy('drawable/ic_launcher_background.xml');
copy('drawable/ic_launcher_monochrome.xml');
copy('drawable/splash_icon_animated.xml');
copy('mipmap-anydpi-v26/ic_launcher.xml');
copy('mipmap-anydpi-v26/ic_launcher.xml', 'mipmap-anydpi-v26/ic_launcher_round.xml');
copyFileSync(path.join(design, 'values/colors.xml'), path.join(res, 'values/brand_colors.xml'));

// Opening screen: brand colour with the tiles snapping together.
const styles = path.join(res, 'values/styles.xml');
const launch = `<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">@color/brand_start</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/splash_icon_animated</item>
        <item name="windowSplashScreenAnimationDuration">800</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
    </style>`;
writeFileSync(styles, readFileSync(styles, 'utf8').replace(/<style name="AppTheme\.NoActionBarLaunch"[\s\S]*?<\/style>/, launch));
console.log('Icon and splash added to android/');
