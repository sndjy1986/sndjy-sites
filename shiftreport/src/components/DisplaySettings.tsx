import { useEffect, useState } from 'react';
import { Settings } from 'lucide-react';

// Same display-settings gear as the work homepage: background blur slider
// (0-50px, drives --bg-blur on the Layout background) + bold text toggle.
// Persisted under the same localStorage keys (bgBlur / boldText).
const DEFAULT_BLUR = 2;

export function DisplaySettings() {
  const [open, setOpen] = useState(false);
  const [blur, setBlur] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('bgBlur');
      return saved !== null ? Number(saved) : DEFAULT_BLUR;
    } catch {
      return DEFAULT_BLUR;
    }
  });
  const [bold, setBold] = useState<boolean>(() => {
    try {
      return localStorage.getItem('boldText') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.body.style.setProperty('--bg-blur', `${blur}px`);
    try {
      localStorage.setItem('bgBlur', String(blur));
    } catch {
      /* storage unavailable */
    }
  }, [blur]);

  useEffect(() => {
    document.body.classList.toggle('bold-text', bold);
    try {
      localStorage.setItem('boldText', bold ? '1' : '0');
    } catch {
      /* storage unavailable */
    }
  }, [bold]);

  return (
    <>
      <button
        id="blur-gear"
        title="Background settings"
        aria-label="Background settings"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-3.5 right-3.5 z-[9991] w-11 h-11 rounded-full border border-white/20 bg-black/60 text-white flex items-center justify-center backdrop-blur-[10px] cursor-pointer transition-transform duration-200 hover:scale-110 hover:rotate-[30deg]"
      >
        <Settings className="w-[22px] h-[22px]" />
      </button>
      {open && (
        <div className="fixed bottom-[68px] right-3.5 z-[9991] w-[200px] rounded-[10px] border border-white/20 bg-black/75 p-3.5 text-white text-sm backdrop-blur-[10px]">
          <label className="flex justify-between mb-2">
            <span>Background blur</span>
            <span>{blur}px</span>
          </label>
          <input
            type="range"
            min="0"
            max="50"
            step="1"
            value={blur}
            onChange={(e) => setBlur(Number(e.target.value))}
            className="w-full accent-[#66b3ff]"
          />
          <label className="flex justify-between items-center mt-2.5 cursor-pointer">
            <span>Bold text</span>
            <input
              type="checkbox"
              checked={bold}
              onChange={(e) => setBold(e.target.checked)}
              className="w-[18px] h-[18px] accent-[#66b3ff] cursor-pointer"
            />
          </label>
        </div>
      )}
    </>
  );
}
