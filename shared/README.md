# Shared appearance and screensavers

The homepage, distance checker, shift report, and DOT cameras under
`work.sndjy.us` all load `theme.css`, `theme.js`, `fireworks.js`, and `snow.js`
from `/shared/`. The root build copies the shared files and restores their
absolute URLs after Vite builds the three apps. Update the asset version in
the four HTML entry points and `build.mjs` when changing shared assets.

## Screensaver selection and synchronization

The appearance gear has one **Screensaver** dropdown: **Off**, **Snow**, or
**Fireworks**. Only the selected effect runs and only its controls are shown.
Themes, wallpapers, background blur, and glass controls remain available under
**Theme & background**. Each effect keeps its settings when switching away.

Selection and settings use the existing `sndjyAppearance` browser-storage key.
All four pages share the same origin, so choices persist through navigation
and reloads. Storage events update both the renderer and any open appearance
menu in other tabs. An update from another tab never writes settings back.
If storage is blocked, controls still work for the current page.

The `screensaver` field is authoritative. Old settings migrate as follows:
snow enabled selects Snow (including when both effects were enabled), otherwise
fireworks enabled selects Fireworks, and an explicit disabled preference stays
Off. With no saved preference, Snow is selected. Derived `snow` and `fireworks`
flags remain for compatibility with older cached pages. Existing theme, glass,
wallpaper, and effect settings are preserved.

## Snow

Snowfall ranges from flurries to a snowstorm. Wind goes from left through calm
to right, and accumulation ranges from 0 to 15 CSS pixels. A shallow, uneven
ridge builds along the homepage panels and dock icons, distance-checker cards,
shift-report cards, and camera panels. App components mark their ledges with
`data-snow-surface`; newly rendered or rearranged panels are picked up during
layout measurements. Clipped or covered ledges are excluded.

Moving the pointer close to a ridge lifts powder into short-lived wisps, and
nearby falling flakes drift away from the pointer. **Clear settled snow** clears
the ridges while snowfall continues. Switching away from Snow clears its
accumulation. Snow settings are `snowAmount`, `snowWind`, and `snowDepth`.

## Fireworks

Controls include five palettes, four burst styles, launch rate, spark density,
burst size, brightness, and a switch for the sparkling 2027 burst. Preview
buttons launch an ordinary burst or the year burst. Rockets rise before
bursting; year particles form **2027**, hold briefly, and drift away as embers.
The year burst appears near the start and periodically afterward.

Both effects use silent, transparent canvases that never intercept links,
forms, or camera controls. Animation pauses for hidden tabs and reduced motion.
Mobile uses lower frame rates, pixel ratios, and particle limits. Neither
renderer depends on the other or makes network requests.
