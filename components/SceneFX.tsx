"use client";

type Props = {
  running: boolean;
  muted: boolean;
  vols: Record<string, number>;
};

function on(vols: Record<string, number>, id: string) {
  return (vols[id] ?? 0) > 0.05;
}

function Drops({ n, heavy }: { n: number; heavy?: boolean }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          className={heavy ? "fx-drop fx-drop-heavy" : "fx-drop"}
          style={{
            left: `${(i * 23 + 7) % 100}%`,
            animationDelay: `${(i * 0.22) % 2.2}s`,
            animationDuration: `${heavy ? 0.7 : 1.15 + (i % 3) * 0.15}s`
          }}
        />
      ))}
    </>
  );
}

function Tree({ side }: { side: "left" | "right" }) {
  return (
    <div className={`fx-tree fx-tree-${side}`}>
      <svg viewBox="0 0 90 160" width="90" height="160" fill="none">
        <rect x="40" y="108" width="10" height="48" rx="3" fill="#6b4a32" />
        <ellipse cx="45" cy="92" rx="28" ry="36" fill="#3f8a4a" />
        <ellipse cx="28" cy="72" rx="22" ry="28" fill="#4fa05a" />
        <ellipse cx="62" cy="70" rx="20" ry="26" fill="#347844" />
        <ellipse cx="45" cy="52" rx="18" ry="22" fill="#5bb86a" />
      </svg>
      {[0, 1, 2, 3].map((i) => (
        <i
          key={i}
          className="fx-canopy-leaf"
          style={{
            left: `${18 + i * 14}px`,
            top: `${36 + (i % 2) * 18}px`,
            animationDelay: `${1.5 + i * 0.7}s`,
            animationDuration: `${3.8 + i * 0.4}s`
          }}
        />
      ))}
    </div>
  );
}

export default function SceneFX({ running, muted, vols }: Props) {
  if (!running || muted) return null;
  const rain = on(vols, "rain");
  const storm = on(vols, "storm");
  const cafe = on(vols, "cafe");
  const forest = on(vols, "forest");
  const waves = on(vols, "waves");
  const lofi = on(vols, "lofi");
  const fire = on(vols, "fire");
  const wind = on(vols, "wind");
  if (!rain && !storm && !cafe && !forest && !waves && !lofi && !fire && !wind) return null;

  return (
    <div className="fx-stage" aria-hidden>
      {rain && <Drops n={12} />}
      {storm && (
        <>
          <Drops n={18} heavy />
          <div className="fx-flash" />
        </>
      )}
      {wind &&
        [0, 1, 2, 3, 4].map((i) => (
          <i
            key={`g${i}`}
            className="fx-gust"
            style={{
              top: `${16 + i * 14}%`,
              animationDelay: `${i * 0.7}s`,
              animationDuration: `${3.2 + (i % 3) * 0.4}s`
            }}
          />
        ))}
      {waves && (
        <>
          <div className="fx-wave fx-wave-a" />
          <div className="fx-wave fx-wave-b" />
        </>
      )}

      {forest && (
        <>
          <Tree side="left" />
          <Tree side="right" />
        </>
      )}

      {fire && (
        <div className="fx-camp">
          <div className="fx-camp-glow" />
          <i className="fx-flame fx-flame-a" />
          <i className="fx-flame fx-flame-b" />
          <i className="fx-flame fx-flame-c" />
          <svg className="fx-logs" viewBox="0 0 80 22" width="80" height="22">
            <rect x="4" y="8" width="72" height="8" rx="4" fill="#6b3f24" transform="rotate(-12 40 12)" />
            <rect x="6" y="10" width="68" height="8" rx="4" fill="#8a542e" transform="rotate(10 40 14)" />
          </svg>
          {[0, 1, 2, 3].map((i) => (
            <i
              key={i}
              className="fx-spark"
              style={{
                animationDelay: `${i * 0.55}s`,
                left: `${28 + i * 8}px`
              }}
            />
          ))}
        </div>
      )}

      {cafe && (
        <div className="fx-cafe">
          <svg viewBox="0 0 72 70" width="72" height="70">
            <ellipse cx="30" cy="64" rx="18" ry="4" fill="rgba(40,20,10,0.18)" />
            <path d="M14 28h32c1 0 4 2 4 14s-3 18-16 18H26C13 60 10 50 10 42c0-12 3-14 4-14z" fill="#f4ece3" stroke="#c4a07a" strokeWidth="2" />
            <path d="M46 34c10 0 14 6 14 12s-4 12-14 12" fill="none" stroke="#c4a07a" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="30" cy="30" rx="16" ry="5" fill="#6f4a2e" />
            <ellipse cx="30" cy="28" rx="10" ry="3" fill="#4a2e1c" />
          </svg>
          <i className="fx-cup-steam s1" />
          <i className="fx-cup-steam s2" />
          <i className="fx-cup-steam s3" />
        </div>
      )}

      {lofi && (
        <div className="fx-lofi">
          <div className="fx-vinyl">
            <span />
          </div>
          <i className="fx-arm" />
          {[0, 1, 2].map((i) => (
            <b
              key={i}
              className="fx-note"
              style={{
                animationDelay: `${i * 1.1}s`,
                left: `${48 + i * 10}px`
              }}
            >
              {i === 1 ? "♫" : "♪"}
            </b>
          ))}
        </div>
      )}
    </div>
  );
}
