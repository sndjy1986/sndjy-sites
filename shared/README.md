# Shared appearance and screensavers

The homepage, distance checker, shift report, and DOT cameras under
`work.sndjy.us` all load `theme.css`, `theme.js`, `fireworks.js`, `snow.js`, and `holidays.js`
from `/shared/`. The root build copies the shared files and restores their
absolute URLs after Vite builds the three apps. Update the asset version in
the four HTML entry points and `build.mjs` when changing shared assets.

## Screensaver selection and synchronization

The appearance gear has one **Screensaver** dropdown: **Off**, **Snow**,
**Fireworks**, **Easter**, **July 4th**, **Halloween**, **Thanksgiving**, or
**Christmas lights**. Only the selected effect runs and only its controls are shown.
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
Off. With no saved preference, Snow and the Medshore theme are selected. Derived `snow` and `fireworks`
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

## Holidays

- **Easter:** decorated pastel eggs and petals drift with an adjustable breeze.
  Optional articulated bunny visitors crouch, push off, and land on panel tops,
  with moving feet, ears, and tails. Amount and breeze save
  separately from the other effects.
- **July 4th:** red, white, and blue rockets and bursts with tumbling star
  confetti and waving American flags in both bottom corners. The flags use
  thirteen stripes and fifty stars, with animated cloth and shading. Flags
  can be toggled separately. Launch rate, confetti density, burst size, and brightness have their
  own settings. This mode never schedules the New Year's digit burst.
- **Halloween:** translucent ghosts and flapping bats drift past; cobwebs hang
  from panel corners and quiver near the pointer. Amount, speed, and cobwebs
  can be adjusted.
- **Thanksgiving:** autumn leaves tumble in an adjustable wind, collect on the
  same panel ledges as snow, and scatter when brushed. Optional pumpkins and
  acorns add harvest details. **Pumpkins per box** adjusts from one to eight,
  limited by available space on each panel. Collection can be disabled or cleared separately.
- **Christmas lights:** a curved wire and glowing bulbs span the top edge.
  Choose multicolor, warm white, ice blue, or red/green; steady, twinkle, or
  chasing patterns; brightness; and bulb count. Bulbs sway near the pointer.

`holidays.js` renders Easter, Halloween, Thanksgiving, and lights; July 4th uses
the existing fireworks renderer with a dedicated palette and star particles.
Holiday sprites are drawn locally and cached. Each scene stops when switching
away, clears its transient particles, and retains its controls for next time.

Both effects use silent, transparent canvases that never intercept links,
forms, or camera controls. Animation pauses for hidden tabs and reduced motion.
Mobile uses lower frame rates, pixel ratios, and particle limits. Neither
renderer depends on the other or makes network requests.
