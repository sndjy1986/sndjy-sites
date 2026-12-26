# Shared appearance and fireworks

All four sites load `theme.css`, `theme.js`, and `fireworks.js` from `/shared/`.
The root build copies these files once and restores their absolute URLs in the
three Vite apps. Update the asset version in the HTML files and `build.mjs`
when changing the shared scripts or styles.

The appearance gear includes fireworks on/off, five color palettes, four burst
styles, launch rate, spark density, burst size, brightness, and a switch for the
2027 spark burst. Preview buttons launch an ordinary burst or the 2027 burst.
Changes apply immediately and save in the browser. Themes, wallpapers, and
background/glass controls remain available under **Theme & background**.

Fireworks are a silent, transparent canvas overlay. Rockets rise before bursting;
the year burst spreads into individual spark particles that form **2027**, holds
briefly, and drifts away as embers. It appears near the start and periodically
afterward. The effect pauses for hidden tabs, when turned off, and when the
device requests reduced motion. The canvas does not intercept clicks.

Settings use the existing `sndjyAppearance` local-storage key. An explicit old
`led` preference is reused for fireworks on/off, and old light density becomes
spark density. Other appearance settings are preserved. New browsers start
with fireworks and the year burst enabled. Blocked or malformed storage falls
back to defaults; controls still work for the current page.

The former standalone Christmas strands and date-limited homepage effect have
been removed, so one renderer handles all sites. Mobile uses a lower frame rate,
pixel ratio, and particle cap. There are no external animation libraries or
network calls for this effect.
