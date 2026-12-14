# QuickToolBox Android design

- `index.html`: open in a browser to see the logo, the opening animation and all screens.
- `screens/*.svg`, `logo/*.svg`: drag into Figma. Layers stay editable. Fonts: Plus Jakarta Sans and Inter (both free in Figma).
- `android-res/`: copy into `app/src/main/res/` for the launcher icon and the animated splash screen.
- `build.py`: makes every file again after a change.

## Design tokens
| Token | Light | Dark |
|---|---|---|
| page | #F6F6FB | #0C0E1D |
| card | #FFFFFF | #151A30 |
| soft | #F4F2FF | #1C2140 |
| text | #0F172A | #E9EBF8 |
| muted | #525C70 | #A6ACC9 |
| line | #E6E8F2 | #262C4D |
| primary | #5B3DF0 | #A78BFA |
| tint | #EFEAFF | #2A2356 |

Brand gradient #6D4AFF to #4F7CFF. Accent #FBBF24 (fill only). Frame 412x915 dp. Spacing 4 dp steps.
Corner radius: 16 to 26 dp for cards, fully round for buttons. Touch targets at least 44 dp.

## Opening animation
0.15s to 0.31s: three white tiles snap in from their corners. 0.55s: the amber tile lands as the Q tail.
1.0s: a ring spreads and the name rises. Respect "remove animations" on the phone (Android does this for the splash icon).

## Getting it into Figma
Make a new design file, then drag all SVG files onto the canvas. For a click-through prototype,
join the frames in the Prototype tab: splash -> onboarding -> home -> tool -> result.

## Not done yet
The QR squares are drawings, not real codes. The Android resources have not been compiled in Android Studio.
