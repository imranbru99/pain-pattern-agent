"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#0e0d0b", color: "#f3ecdf", margin: 0 }}>
        <main id="main" style={{ maxWidth: "40rem", margin: "0 auto", padding: "2rem 1.2rem", borderLeft: "1px solid #d4894a", borderRight: "1px solid #d4894a", minHeight: "100vh" }}>
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#d4894a", fontFamily: "Consolas, monospace", fontSize: "0.75rem" }}>
            Hourmark
          </p>
          <h1>The column failed before it could render</h1>
          <p>
            Hourmark does not prescribe pain medicine and does not name a diagnosis. A score of 9 or 10, on a page that
            does open, stores “Contact your clinician.”
          </p>
          {error.digest ? <p>Reference {error.digest}</p> : null}
          <button type="button" onClick={() => reset()} style={{ background: "#d4894a", color: "#1a1008", border: 0, padding: "0.5rem 0.8rem" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
