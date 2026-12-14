import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type Device = "ring" | "pendant";
type Screen = "welcome" | "detail" | "control" | "settings" | "guide";
type Direction = "up" | "down" | "left" | "right" | "press" | "rotate";

const tracks = [
  { title: "Quiet Orbit", duration: "3:18" },
  { title: "Slow Tide", duration: "4:02" },
  { title: "Distant Light", duration: "3:46" },
];

const deviceCopy = {
  ring: {
    name: "Joystick Ring",
  },
  pendant: {
    name: "Orbit Pendant",
  },
};

function Icon({
  children,
  size = 20,
  viewBox = "0 0 24 24",
}: {
  children: ReactNode;
  size?: number;
  viewBox?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function ArrowIcon({ direction }: { direction: "left" | "right" | "up" | "down" }) {
  const rotation = { right: 0, down: 90, left: 180, up: -90 }[direction];
  return (
    <Icon size={18}>
      <path
        d="M5 12h14m-5-5 5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={`rotate(${rotation} 12 12)`}
      />
    </Icon>
  );
}

function PlanetIcon({ saturn = false, small = false }: { saturn?: boolean; small?: boolean }) {
  const disc = useId();
  const radius = saturn ? 36 : 42;
  const frontRing = "M-65 0a65 15 0 0 0 130 0";
  return (
    <svg viewBox="0 0 144 120" className="planet-icon" aria-hidden="true">
      <defs>
        <clipPath id={disc}>
          <circle r={radius} />
        </clipPath>
      </defs>
      <g transform={saturn ? "translate(72 60) rotate(-24)" : "translate(72 60) rotate(14)"}>
        {saturn && <ellipse rx="65" ry="15" fill="none" stroke="var(--ochre)" strokeWidth="8" />}
        <circle r={radius} fill={saturn ? "var(--apricot)" : "var(--gold)"} />
        <g clipPath={`url(#${disc})`}>
          {saturn ? (
            <>
              {!small && (
                <>
                  <path d="M-40-24 Q0-5 40-24 V-14 Q0 5-40-14Z" fill="var(--peach)" />
                  <path d="M-40 17 Q0 36 40 17 V40 H-40Z" fill="var(--clay)" />
                </>
              )}
              <path d={frontRing} fill="none" stroke="var(--cream)" strokeWidth={small ? 19 : 14} />
            </>
          ) : (
            <>
              <path d="M-45-33 C-15-20 12-32 45-23 V-15 C12-26-15-11-45-23Z" fill="var(--honey)" />
              <path d="M-45-17 C-19-4 19-20 45-10 V-3 C21-11-16 5-45-10Z" fill="var(--sand)" />
              <path d="M-45 0 C-15 12 17-8 45 2 V12 C12 4-13 22-45 10Z" fill="var(--honey)" />
              <path d="M-45 16 Q-18 23 1 13 C16 5 30 9 45 13 V23 Q17 14 4 21 Q-19 32-45 23Z" fill="var(--sand)" />
              <ellipse cx="15" cy="14" rx="11" ry="6.5" fill="var(--sand)" />
              <ellipse cx="15" cy="14" rx="7" ry="4" fill="var(--clay)" />
              <path d="M-40 29 C-6 40 4 21 40 27 V42 H-40Z" fill="var(--honey)" />
            </>
          )}
        </g>
        {saturn && <path d={frontRing} fill="none" stroke="var(--gold)" strokeWidth={small ? 11 : 8} />}
      </g>
      {!small && (
        <g fill="var(--ochre)" transform={saturn ? "translate(144 0) scale(-1 1)" : undefined}>
          <path d="M117 15Q118 24 125 25Q118 26 117 35Q116 26 109 25Q116 24 117 15Z" />
          <path d="M22 73Q23 79 28 80Q23 81 22 87Q21 81 16 80Q21 79 22 73Z" />
          <circle cx="44" cy="17" r="2.5" fill="var(--gold)" />
          <circle cx="103" cy="101" r="2.3" fill="var(--apricot)" />
        </g>
      )}
    </svg>
  );
}

function SaturnMark({ large = false }: { large?: boolean }) {
  return (
    <div className={large ? "saturn-mark large" : "saturn-mark"} aria-hidden="true">
      <PlanetIcon saturn small={!large} />
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className={`toggle ${checked ? "on" : ""}`}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
    >
      <span />
    </button>
  );
}

function DeviceArtwork({
  device,
  activeGesture,
  reducedMotion,
  compact = false,
}: {
  device: Device;
  activeGesture?: Direction | null;
  reducedMotion?: boolean;
  compact?: boolean;
}) {
  const isSaturn = device === "pendant";
  const gesture = activeGesture === "rotate" ? "turned" : activeGesture ? "tilt-" + activeGesture : "";
  return (
    <div className={`device-art ${compact ? "compact" : ""}`} aria-hidden="true">
      <div className={`planet-motion ${gesture} ${reducedMotion ? "no-motion" : ""}`}>
        <PlanetIcon saturn={isSaturn} />
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [previousScreen, setPreviousScreen] = useState<Screen>("control");
  const [device, setDevice] = useState<Device>("ring");
  const [connected, setConnected] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(45);
  const [noiseCancellation, setNoiseCancellation] = useState(false);
  const [musicControl, setMusicControl] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeGesture, setActiveGesture] = useState<Direction | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const shellRef = useRef<HTMLElement>(null);
  const gestureLock = useRef(false);
  const gestureTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    shellRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [screen]);

  useEffect(() => {
    return () => {
      if (gestureTimer.current) clearTimeout(gestureTimer.current);
    };
  }, []);

  const selectDevice = (next: Device) => {
    setDevice(next);
    setConnected(false);
    setScreen("detail");
  };

  const connectDemo = () => {
    setConnected(true);
    setFeedback(null);
    setScreen("control");
  };

  const nextTrack = () => setTrackIndex((current) => (current + 1) % tracks.length);
  const previousTrack = () =>
    setTrackIndex((current) => (current - 1 + tracks.length) % tracks.length);

  const runGesture = (gesture: Direction) => {
    if (gestureLock.current) return;
    gestureLock.current = true;
    setActiveGesture(gesture);

    if (!musicControl) {
      setFeedback("Fidget movement · music unchanged");
    } else if (gesture === "up") {
      setVolume((current) => Math.min(100, current + 10));
      setFeedback("Volume raised by 10");
    } else if (gesture === "down") {
      setVolume((current) => Math.max(0, current - 10));
      setFeedback("Volume lowered by 10");
    } else if (gesture === "left") {
      previousTrack();
      setFeedback("Previous track");
    } else if (gesture === "right" || gesture === "rotate") {
      nextTrack();
      setFeedback(gesture === "rotate" ? "Rotated 180° · next track" : "Next track");
    } else if (gesture === "press") {
      setNoiseCancellation(true);
      setFeedback("Noise cancellation enabled");
    }

    gestureTimer.current = setTimeout(
      () => {
        setActiveGesture(null);
        setFeedback(null);
        gestureLock.current = false;
      },
      reducedMotion ? 180 : 520,
    );
  };

  const resetDemo = () => {
    setVolume(45);
    setTrackIndex(0);
    setPlaying(false);
    setNoiseCancellation(false);
    setMusicControl(true);
    setFeedback("Demo reset");
  };

  const openGuide = () => {
    setPreviousScreen(screen);
    setScreen("guide");
  };

  return (
    <main className={`presentation ${reducedMotion ? "reduce-motion" : ""}`}>
      <section ref={shellRef} className="phone-shell" aria-label="Pocket Universe mobile app demo">
        {screen === "welcome" && (
          <div className="page welcome-page">
            <header className="brand-header">
              <div className="brand">
                <SaturnMark />
              </div>
              <button className="icon-button" onClick={() => setScreen("settings")} aria-label="Settings">
                <Icon>
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
                  <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </Icon>
              </button>
            </header>

            <div className="welcome-copy">
              <h1>Pocket Universe</h1>
            </div>

            <div className="device-list">
              {(["ring", "pendant"] as Device[]).map((item) => (
                <button className={`device-card device-${item}`} key={item} onClick={() => selectDevice(item)}>
                  <div className="device-art-wrap">
                    <DeviceArtwork device={item} compact />
                  </div>
                  <div className="device-card-copy">
                    <h2>{deviceCopy[item].name}</h2>
                    <span className="device-arrow"><ArrowIcon direction="right" /></span>
                  </div>
                </button>
              ))}
            </div>
            <button className="text-link centered" onClick={openGuide}>How it works</button>
          </div>
        )}

        {screen === "detail" && (
          <div className="page detail-page">
            <TopBar title="Pocket Universe" onBack={() => setScreen("welcome")} onHelp={openGuide} />
            <div className={`detail-hero device-${device}`}>
              <DeviceArtwork device={device} />
            </div>
            <div className="detail-copy">
              <h1>{deviceCopy[device].name}</h1>
            </div>
            <div className="gesture-preview">
              <div>
                <span className="preview-icon">
                  {device === "ring" ? <ArrowIcon direction="up" /> : "180°"}
                </span>
                <p><b>{device === "ring" ? "Tilt" : "Rotate"}</b><br />{device === "ring" ? "Volume & tracks" : "Next track"}</p>
              </div>
              <div>
                <span className="preview-icon">
                  <Icon><circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.7" /><path d="M12 8v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></Icon>
                </span>
                <p><b>Press</b><br />Noise cancellation</p>
              </div>
            </div>
            <div className="detail-actions">
              <button className="primary-button" onClick={connectDemo}>
                Try demo <ArrowIcon direction="right" />
              </button>
            </div>
          </div>
        )}

        {screen === "control" && (
          <div className="page control-page">
            <TopBar
              title={deviceCopy[device].name}
              status="Demo connected"
              onBack={() => {
                setConnected(false);
                setScreen("welcome");
              }}
              onHelp={openGuide}
            />

            <div className="device-stage">
              <DeviceArtwork device={device} activeGesture={activeGesture} reducedMotion={reducedMotion} />
              <button
                className="switch-device"
                onClick={() => {
                  setConnected(false);
                  setScreen("welcome");
                }}
              >
                Switch device
              </button>
            </div>

            <section className="mode-card" aria-labelledby="mode-title">
              <h2 id="mode-title">Music control</h2>
              <Toggle checked={musicControl} onChange={() => setMusicControl((value) => !value)} label="Music control" />
              {!musicControl && <p className="fidget-message">Fidget only · Music stays unchanged</p>}
            </section>

            <section className="player-card" aria-label="On-screen music player">
              <div className="track-row">
                <div className="album-art"><SaturnMark large /></div>
                <div><h2>{tracks[trackIndex].title}</h2><p>Pocket Universe</p></div>
              </div>
              <div className="progress"><span style={{ width: `${27 + trackIndex * 14}%` }} /></div>
              <div className="time-row"><span>{["0:54", "1:26", "2:03"][trackIndex]}</span><span>{tracks[trackIndex].duration}</span></div>
              <div className="player-controls">
                <button onClick={previousTrack} aria-label="Previous track">
                  <Icon size={23}><path d="M5 6h2v12H5zM18 6 8 12l10 6Z" fill="currentColor" /></Icon>
                </button>
                <button className="play-button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Pause" : "Play"}>
                  {playing ? (
                    <Icon size={24}><path d="M8 6h3v12H8V6Zm5 0h3v12h-3V6Z" fill="currentColor" /></Icon>
                  ) : (
                    <Icon size={24}><path d="m9 6 9 6-9 6V6Z" fill="currentColor" /></Icon>
                  )}
                </button>
                <button onClick={nextTrack} aria-label="Next track">
                  <Icon size={23}><path d="M17 6h2v12h-2zM6 6l10 6-10 6Z" fill="currentColor" /></Icon>
                </button>
              </div>
              <div className="volume-row">
                <button onClick={() => setVolume((value) => Math.max(0, value - 5))} aria-label="Lower volume">−</button>
                <Icon><path d="M4 10v4h4l5 4V6l-5 4H4Zm12-.5c.8.7 1.2 1.5 1.2 2.5s-.4 1.8-1.2 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></Icon>
                <input aria-label="Volume" type="range" min="0" max="100" value={volume} onChange={(event) => setVolume(Number(event.target.value))} />
                <output>{volume}</output>
                <button onClick={() => setVolume((value) => Math.min(100, value + 5))} aria-label="Raise volume">+</button>
              </div>
              <div className="anc-row">
                <div><b>Noise cancellation</b><span>{noiseCancellation ? "On" : "Off"}</span></div>
                <Toggle checked={noiseCancellation} onChange={() => setNoiseCancellation((value) => !value)} label="Noise cancellation" />
              </div>
            </section>

            <GesturePanel
              device={device}
              activeGesture={activeGesture}
              feedback={feedback}
              reducedMotion={reducedMotion}
              onGesture={runGesture}
            />
            <BottomNav screen={screen} onNavigate={setScreen} />
          </div>
        )}

        {screen === "settings" && (
          <div className="page settings-page">
            <TopBar
              title="Settings & help"
              onBack={() => setScreen(connected ? "control" : "welcome")}
            />
            <section className="settings-group">
              <h2>Wearable</h2>
              <div className="device-segment" role="group" aria-label="Choose device">
                {(["ring", "pendant"] as Device[]).map((item) => (
                  <button key={item} className={device === item ? "selected" : ""} onClick={() => setDevice(item)}>
                    <DeviceArtwork device={item} compact />
                    <span>{item === "ring" ? "Ring" : "Pendant"}</span>
                  </button>
                ))}
              </div>
              <button className="setting-row" onClick={openGuide}>
                <span><b>Gesture mappings</b><small>See every movement</small></span>
                <ArrowIcon direction="right" />
              </button>
            </section>

            <section className="settings-group">
              <h2>Preferences</h2>
              <div className="setting-row">
                <span><b>Music control</b><small>{musicControl ? "Wearable gestures affect music" : "Fidget only"}</small></span>
                <Toggle checked={musicControl} onChange={() => setMusicControl((value) => !value)} label="Music control" />
              </div>
              <div className="setting-row">
                <span><b>Reduced motion</b><small>Shorten movement effects</small></span>
                <Toggle checked={reducedMotion} onChange={() => setReducedMotion((value) => !value)} label="Reduced motion" />
              </div>
            </section>

            <section className="settings-group">
              <h2>Demo</h2>
              <button className="setting-row" onClick={resetDemo}>
                <span><b>Reset demo</b><small>Restore the starting state</small></span>
                <Icon><path d="M19 8a7.5 7.5 0 1 0 .2 7.7M19 8V4m0 4h-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></Icon>
              </button>
              <div className="about-panel">
                <h3>About Pocket Universe</h3>
                <p><b>Device and audio feedback are simulated.</b> Connection, playback, and noise cancellation are demonstrations only.</p>
              </div>
            </section>
            {connected && <BottomNav screen={screen} onNavigate={setScreen} />}
          </div>
        )}

        {screen === "guide" && (
          <div className="page guide-page">
            <TopBar title="How it works" onBack={() => setScreen(previousScreen)} />
            <div className="guide-intro">
              <SaturnMark large />
              <h1>Gesture guide</h1>
            </div>
            <GuideCard
              title="Joystick Ring"
              art={<DeviceArtwork device="ring" compact />}
              rows={[
                ["Tilt up / down", "Volume ±10"],
                ["Tilt left / right", "Previous / next track"],
                ["Center press", "Enable noise cancellation"],
              ]}
            />
            <GuideCard
              title="Orbit Pendant"
              art={<DeviceArtwork device="pendant" compact />}
              rows={[
                ["Rotate 180°", "Advance exactly one track"],
                ["Press pendant", "Enable noise cancellation"],
              ]}
            />
            <div className="guide-note">
              <b>When Music control is off</b>
              <p>Every gesture still moves the simulator, but your track, volume, playback, and noise settings stay exactly as they are.</p>
            </div>
            <button className="primary-button" onClick={() => setScreen(previousScreen)}>Got it</button>
          </div>
        )}
      </section>
    </main>
  );
}

function TopBar({
  title,
  status,
  onBack,
  onHelp,
}: {
  title: string;
  status?: string;
  onBack: () => void;
  onHelp?: () => void;
}) {
  return (
    <header className="top-bar">
      <button className="icon-button" onClick={onBack} aria-label="Back"><ArrowIcon direction="left" /></button>
      <div><b>{title}</b>{status && <span className="status"><i />{status}</span>}</div>
      {onHelp ? <button className="icon-button help" onClick={onHelp} aria-label="How it works">?</button> : <span className="bar-spacer" />}
    </header>
  );
}

function GesturePanel({
  device,
  feedback,
  activeGesture,
  reducedMotion,
  onGesture,
}: {
  device: Device;
  feedback: string | null;
  activeGesture: Direction | null;
  reducedMotion: boolean;
  onGesture: (gesture: Direction) => void;
}) {
  return (
    <section className="gesture-panel">
      <div className="section-heading">
        <h2>Try the gestures</h2>
      </div>
      <div className="simulator-stage">
        <DeviceArtwork device={device} activeGesture={activeGesture} reducedMotion={reducedMotion} />
      </div>
      {device === "ring" ? (
        <div className="gesture-pad">
          <button className="up" onClick={() => onGesture("up")} aria-label="Tilt joystick up"><ArrowIcon direction="up" /></button>
          <button className="left" onClick={() => onGesture("left")} aria-label="Tilt joystick left"><ArrowIcon direction="left" /></button>
          <button className="center" onClick={() => onGesture("press")} aria-label="Press joystick">Press</button>
          <button className="right" onClick={() => onGesture("right")} aria-label="Tilt joystick right"><ArrowIcon direction="right" /></button>
          <button className="down" onClick={() => onGesture("down")} aria-label="Tilt joystick down"><ArrowIcon direction="down" /></button>
        </div>
      ) : (
        <div className="pendant-controls">
          <button onClick={() => onGesture("rotate")}>
            <Icon><path d="M5 9a7.5 7.5 0 0 1 13.5-2M19 5v4h-4M19 15A7.5 7.5 0 0 1 5.5 17M5 19v-4h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></Icon>
            Rotate 180°
          </button>
          <button onClick={() => onGesture("press")}>Press</button>
        </div>
      )}
      <div className="feedback-slot" aria-live="polite">
        {feedback && <div className="gesture-feedback" role="status"><span className={activeGesture ? "pulse" : ""} />{feedback}</div>}
      </div>
    </section>
  );
}

function GuideCard({
  title,
  art,
  rows,
}: {
  title: string;
  art: ReactNode;
  rows: string[][];
}) {
  return (
    <section className="guide-card">
      <div className="guide-card-head">{art}<h2>{title}</h2></div>
      {rows.map(([gesture, result]) => (
        <div className="mapping-row" key={gesture}><b>{gesture}</b><span>{result}</span></div>
      ))}
    </section>
  );
}

function BottomNav({ screen, onNavigate }: { screen: Screen; onNavigate: (screen: Screen) => void }) {
  return (
    <nav className="bottom-nav" aria-label="App navigation">
      <button className={screen === "control" ? "active" : ""} onClick={() => onNavigate("control")}>
        <Icon><path d="M5 15V9m4 9V6m4 9V9m4 9V6m4 9V9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></Icon>
        Control
      </button>
      <button className={screen === "settings" ? "active" : ""} onClick={() => onNavigate("settings")}>
        <Icon><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" /><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></Icon>
        Settings
      </button>
    </nav>
  );
}
