// tweaks-app.jsx
// Tweaks panel wiring — theme switching + accent + grain + font scale.
// Applies tweaks live by setting attributes / CSS vars on document.documentElement / body.

const { useEffect } = React;

const THEME_OPTIONS = [
  { id: 'studio',    label: 'Studio Light',  desc: 'Clean · minimal · warm' },
  { id: 'console',   label: 'Night Console', desc: 'Dark · technical · cyan' },
  { id: 'editorial', label: 'Editorial',     desc: 'Cream · serif · sage' },
];

// Per-theme accent palettes (oklch-based hex approximations)
const ACCENTS = {
  studio: {
    default: 'oklch(0.72 0.16 55)',   // amber
    sky:     'oklch(0.65 0.14 240)',  // blue
    rose:    'oklch(0.68 0.16 15)',   // coral
    forest:  'oklch(0.55 0.12 160)',  // teal-green
  },
  console: {
    default: 'oklch(0.82 0.17 200)',  // cyan
    lime:    'oklch(0.86 0.20 130)',  // lime
    violet:  'oklch(0.72 0.20 295)',  // violet
    coral:   'oklch(0.75 0.18 30)',   // coral
  },
  editorial: {
    default: 'oklch(0.45 0.08 145)',  // sage
    ink:     'oklch(0.30 0.04 270)',  // deep ink
    rust:    'oklch(0.52 0.13 40)',   // rust
    plum:    'oklch(0.45 0.10 340)',  // plum
  },
};

const ACCENT_SWATCHES = {
  studio:    ['#d99155', '#5b8def', '#e07a78', '#5fa395'],
  console:   ['#3ed1d1', '#a4e36b', '#a584ee', '#e89970'],
  editorial: ['#6b8a6e', '#39394a', '#a36545', '#9c5e7a'],
};

function App() {
  const [t, setTweak] = useTweaks(window.__TWEAK_DEFAULTS__);

  // Apply theme attribute on body
  useEffect(() => {
    document.body.setAttribute('data-theme', t.theme);
  }, [t.theme]);

  // Apply accent override
  useEffect(() => {
    const root = document.documentElement;
    const palette = ACCENTS[t.theme] || ACCENTS.studio;
    const accentKey = palette[t.accent] ? t.accent : 'default';
    if (accentKey === 'default') {
      root.style.removeProperty('--accent');
    } else {
      root.style.setProperty('--accent', palette[accentKey]);
    }
  }, [t.theme, t.accent]);

  // Apply font scale
  useEffect(() => {
    document.documentElement.style.fontSize = (t.fontScale || 100) + '%';
  }, [t.fontScale]);

  // Apply grain
  useEffect(() => {
    const g = document.querySelector('.grain');
    if (g) g.style.display = t.grain ? '' : 'none';
  }, [t.grain]);

  const accentOpts = ACCENT_SWATCHES[t.theme] || ACCENT_SWATCHES.studio;
  const accentKeys = Object.keys(ACCENTS[t.theme] || ACCENTS.studio);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Mood / Theme" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {THEME_OPTIONS.map((opt) => {
          const active = t.theme === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => { setTweak({ theme: opt.id, accent: 'default' }); }}
              style={{
                textAlign: 'left',
                padding: '10px 12px',
                borderRadius: 10,
                border: active ? '1px solid rgba(0,0,0,0.5)' : '1px solid rgba(0,0,0,0.10)',
                background: active ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.4)',
                cursor: 'pointer',
                display: 'flex', flexDirection: 'column', gap: 2,
                font: 'inherit',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 12 }}>
                <span style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: opt.id === 'studio' ? '#fafaf7'
                    : opt.id === 'console' ? '#0a0a0d'
                    : '#f1ece0',
                  border: '1px solid rgba(0,0,0,0.15)',
                  boxShadow: opt.id === 'studio'
                    ? 'inset 0 0 0 2px #d99155'
                    : opt.id === 'console'
                    ? 'inset 0 0 0 2px #3ed1d1'
                    : 'inset 0 0 0 2px #6b8a6e',
                }} />
                {opt.label}
              </span>
              <span style={{ fontSize: 10.5, color: 'rgba(41,38,27,.55)' }}>{opt.desc}</span>
            </button>
          );
        })}
      </div>

      <TweakSection label="Accent color" />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {accentKeys.map((key, i) => (
          <button
            key={key}
            onClick={() => setTweak('accent', key)}
            title={key}
            style={{
              width: 32, height: 32, borderRadius: 10,
              background: accentOpts[i],
              border: t.accent === key ? '2px solid #29261b' : '1px solid rgba(0,0,0,0.1)',
              cursor: 'pointer',
              boxShadow: t.accent === key ? '0 0 0 2px rgba(255,255,255,0.6)' : 'none',
            }}
          />
        ))}
      </div>

      <TweakSection label="Display" />
      <TweakSlider
        label="Font scale"
        value={t.fontScale || 100}
        min={88}
        max={120}
        step={2}
        unit="%"
        onChange={(v) => setTweak('fontScale', v)}
      />
      <TweakToggle
        label="Film grain"
        value={!!t.grain}
        onChange={(v) => setTweak('grain', v)}
      />
    </TweaksPanel>
  );
}

ReactDOM.createRoot(document.getElementById('tweaks-root')).render(<App />);
