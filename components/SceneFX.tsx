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
      {waves && <div className="fx-waves" />}
      {(rain || storm) && <img className="fx-rain-frame" src="/fx/rain.png" alt="" />}
      {rain && <Drops n={14} />}
      {storm && (
        <>
          <Drops n={20} heavy />
          <div className="fx-flash" />
        </>
      )}
      {wind &&
        [0, 1, 2, 3].map((i) => (
          <i
            key={i}
            className="fx-gust"
            style={{ top: `${18 + i * 16}%`, animationDelay: `${i * 0.8}s` }}
          />
        ))}

      {forest && (
        <>
          <img className="fx-tree-img left" src="/fx/tree.png" alt="" />
          <img className="fx-tree-img right" src="/fx/tree.png" alt="" />
          {[0, 1, 2, 3, 4].map((i) => (
            <i
              key={i}
              className="fx-fall-leaf green"
              style={{
                left: `${8 + (i % 2) * 78}%`,
                animationDelay: `${1.4 + i * 0.7}s`,
                animationDuration: `${4.2 + i * 0.3}s`
              }}
            />
          ))}
        </>
      )}

      {fire && <img className="fx-camp-img" src="/fx/campfire.png" alt="" />}

      {cafe && (
        <>
          <img className="fx-cafe-img" src="/fx/cafe.png" alt="" />
          {[0, 1, 2, 3, 4].map((i) => (
            <i
              key={i}
              className="fx-fall-leaf autumn"
              style={{
                left: `${12 + i * 16}%`,
                animationDelay: `${i * 0.8}s`,
                animationDuration: `${5 + (i % 3) * 0.5}s`
              }}
            />
          ))}
        </>
      )}

      {lofi && <img className="fx-player-img" src="/fx/player.png" alt="" />}
    </div>
  );
}
