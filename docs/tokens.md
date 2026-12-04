# Design tokens

Source: page 4 of `design/ui-design.pdf`. Change values only in `src/styles/tokens.css`.
Themes: `src/styles/themes/` (light, dark, high contrast).
Depth classes: `ex-1/2/3`, `well-1/2`, `press` (neumorphism.css); `glass`, `tilt`,
`float`, `orb`, `ring` (spatial.css).

Do not add a `-webkit-backdrop-filter` line next to `backdrop-filter`: the build then
drops both. Prefixes are added automatically.
