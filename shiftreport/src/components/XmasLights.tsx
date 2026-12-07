// Seasonal Christmas light strand - remove after the holidays.
import './XmasLights.css';

const BULB_COUNT = 28;

const BULB_COLORS = [
  '#ff3b3b',
  '#3bff6e',
  '#ffdd3b',
  '#3ba8ff',
  '#ff3bf5',
  '#fffbef',
];

const BULB_GLOWS = [
  'rgba(255,45,45,.9)',
  'rgba(45,255,94,.9)',
  'rgba(255,214,45,.9)',
  'rgba(45,155,255,.9)',
  'rgba(255,45,242,.9)',
  'rgba(255,251,239,.9)',
];

// Generated once at module load so each page visit gets a fresh random pattern.
const BULBS = Array.from({ length: BULB_COUNT }, (_, i) => ({
  key: i,
  color: BULB_COLORS[i % BULB_COLORS.length],
  glow: BULB_GLOWS[i % BULB_GLOWS.length],
  animationName: Math.random() < 0.5 ? 'bulb-blink' : 'bulb-flicker',
  animationDuration: `${(0.5 + Math.random() * 1.6).toFixed(2)}s`,
  animationDelay: `${(-Math.random() * 2).toFixed(2)}s`,
}));

export default function XmasLights() {
  return (
    <div id="xmas-lights" aria-hidden="true">
      {BULBS.map((b) => (
        <div
          key={b.key}
          className="bulb"
          style={{
            background: b.color,
            boxShadow: `0 0 6px 2px ${b.color}, 0 0 18px 7px ${b.glow}`,
            animationName: b.animationName,
            animationDuration: b.animationDuration,
            animationDelay: b.animationDelay,
          }}
        />
      ))}
    </div>
  );
}
