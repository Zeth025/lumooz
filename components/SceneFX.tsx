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
            left: `${(i * 17 + (i % 7) * 3) % 100}%`,
            animationDelay: `${(i * 0.11) % 2.4}s`,
            animationDuration: `${heavy ? 0.55 : 0.85 + (i % 5) * 0.12}s`,
            opacity: heavy ? 0.55 : 0.4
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
      {rain && <Drops n={28} />}
      {storm && (
        <>
          <Drops n={48} heavy />
          <div className="fx-flash" />
        </>
      )}
      {cafe &&
        Array.from({ length: 10 }, (_, i) => (
          <i
            key={`st${i}`}
            className="fx-steam"
            style={{
              left: `${12 + (i * 9) % 76}%`,
              bottom: `${8 + (i % 4) * 10}%`,
              animationDelay: `${i * 0.4}s`,
              animationDuration: `${3.2 + (i % 3) * 0.5}s`
            }}
          />
        ))}
      {forest &&
        Array.from({ length: 12 }, (_, i) => (
          <i
            key={`lf${i}`}
            className="fx-leaf"
            style={{
              left: `${(i * 13) % 100}%`,
              animationDelay: `${i * 0.55}s`,
              animationDuration: `${6 + (i % 4)}s`
            }}
          />
        ))}
      {waves && (
        <>
          <div className="fx-wave fx-wave-a" />
          <div className="fx-wave fx-wave-b" />
          <div className="fx-wave fx-wave-c" />
        </>
      )}
      {lofi &&
        Array.from({ length: 8 }, (_, i) => (
          <i
            key={`nt${i}`}
            className="fx-note"
            style={{
              left: `${10 + (i * 11) % 80}%`,
              animationDelay: `${i * 0.7}s`,
              animationDuration: `${4.5 + (i % 3)}s`
            }}
          >
            {i % 2 ? "♪" : "♫"}
          </i>
        ))}
      {fire &&
        Array.from({ length: 16 }, (_, i) => (
          <i
            key={`em${i}`}
            className="fx-ember"
            style={{
              left: `${18 + (i * 5) % 64}%`,
              animationDelay: `${i * 0.28}s`,
              animationDuration: `${2.1 + (i % 4) * 0.35}s`
            }}
          />
        ))}
      {wind &&
        Array.from({ length: 14 }, (_, i) => (
          <i
            key={`wd${i}`}
            className="fx-gust"
            style={{
              top: `${8 + (i * 7) % 80}%`,
              animationDelay: `${i * 0.35}s`,
              animationDuration: `${2.4 + (i % 5) * 0.3}s`
            }}
          />
        ))}
    </div>
  );
}
