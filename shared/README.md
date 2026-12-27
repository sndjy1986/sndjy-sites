# Shared appearance and effects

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

## Homepage snow

The work homepage additionally loads `work/js/snow.js`. Its appearance menu has
independent **Snow** and **Fireworks** checkboxes: either, both, or neither can
run. Snow starts enabled when there is no saved snow preference; the existing
fireworks preference is preserved. Removing fireworks later does not require
changing the snow renderer.

Snowfall ranges from flurries to a snowstorm. Wind goes from left through calm
to right, and accumulation ranges from 0 to 15 CSS pixels. A shallow, uneven
ridge builds along the search bar, bookmark panel, word panel, and dock icons.
Moving the pointer close to a ridge lifts powder into short-lived wisps, and
nearby falling flakes drift away from the pointer. **Clear settled snow** clears
the ridges while snowfall continues.

The transparent canvas never intercepts links, search, or settings. It follows
the homepage's scaled layout and icon motion, limits particles and frame rate
on mobile, and stops animation in hidden tabs or with reduced motion enabled.
Turning snow off removes the overlay and clears accumulation. Snow settings
(`snow`, `snowAmount`, `snowWind`, `snowDepth`) use the same `sndjyAppearance`
storage key without changing the fireworks settings. The other three sites
keep their existing fireworks controls and do not load the snow renderer.
