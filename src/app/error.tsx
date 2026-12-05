"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="sheet">
      <p className="kicker">Hourmark</p>
      <h1>This column did not open</h1>
      <p>
        The page hit a problem while it was being set. Nothing on this screen is a prescription, and a score is not
        being read as a diagnosis.
      </p>
      {error.digest ? <p className="muted">Reference {error.digest}</p> : null}
      <button className="btn btn-copper" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
