export function PageHeader({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header>
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function Saved({
  saved,
  error,
  text,
}: {
  saved?: string;
  error?: string;
  text?: Record<string, string>;
}) {
  if (saved) return <p className="flash flash-ok" role="status">Saved.</p>;
  if (error) {
    return (
      <p className="flash flash-bad" role="alert">
        {text?.[error] ?? "That action did not finish."}
      </p>
    );
  }
  return null;
}

export function Meter({ label, value, max, note, win }: { label: string; value: number; max: number; note: string; win?: boolean }) {
  const width = max <= 0 ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="bar-row">
      <span className={win ? "win" : undefined}>{label}</span>
      <div className="bar-track" role="img" aria-label={`${label} ${note}`}>
        <div className="bar-fill" style={{ width: `${width}%` }} />
      </div>
      <span className="mono">{note}</span>
    </div>
  );
}
