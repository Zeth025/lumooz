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
            left: `${(i * 23 + 9) % 100}%`,
            animationDelay: `${(i * 0.24) % 2.4}s`,
            animationDuration: `${heavy ? 0.75 : 1.2 + (i % 3) * 0.18}s`
          }}
        />
      ))}
    </>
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
      {waves && <div className="fx-bg waves" />}
      {fire && <div className="fx-bg fire" />}
      {forest && <div className="fx-bg forest" />}
      {cafe && <div className="fx-bg cafe" />}
      {lofi && <div className="fx-bg lofi" />}
      {wind && <div className="fx-bg wind" />}
      {(rain || storm) && <div className={`fx-bg rain ${storm ? "storm" : ""}`} />}

      {rain && <Drops n={14} />}
      {storm && (
        <>
          <Drops n={20} heavy />
          <div className="fx-flash" />
        </>
      )}
      {forest &&
        [0, 1, 2, 3].map((i) => (
          <i
            key={`g${i}`}
            className="fx-fall-leaf green"
            style={{ left: `${18 + i * 22}%`, animationDelay: `${1.2 + i * 0.8}s` }}
          />
        ))}
      {cafe &&
        [0, 1, 2, 3].map((i) => (
          <i
            key={`a${i}`}
            className="fx-fall-leaf autumn"
            style={{ left: `${14 + i * 20}%`, animationDelay: `${i * 0.9}s` }}
          />
        ))}
    </div>
  );
}
