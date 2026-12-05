import { PageHeader } from "@/components/bits";

export const metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <article className="prose">
      <PageHeader
        kicker="Accessibility"
        title="How the column is meant to be read"
        lede="The page is a narrow column with text labels on every band, score, and control."
      />
      <h2>Structure</h2>
      <p>
        Each view has one main heading. A skip link jumps to the content. Navigation is a list of text links, and the
        current page is marked for assistive technology.
      </p>
      <h2>Color</h2>
      <p>
        Ink black and copper are the palette, with a newsprint alternative. Copper marks rules and the winning band,
        and the winning band is also named in text. A blank band says “blank” rather than relying on an empty bar alone.
        Scores and hours use a monospace face so columns of numbers stay aligned.
      </p>
      <h2>Forms</h2>
      <p>
        Fields have visible labels. Errors are written next to the form. The mark form states which band the chosen hour
        belongs to, and whether a score of 9 or 10 will store the clinician line, before you save.
      </p>
      <h2>Theme and motion</h2>
      <p>
        The Ink and Newsprint button switches the theme and keeps the choice in this browser. If you prefer reduced
        motion, the page does not smooth-scroll.
      </p>
      <h2>Keyboard</h2>
      <p>
        Links, buttons, and fields are reachable in order. Focus is drawn with a copper outline. The print control on
        the band page is a button, and it is hidden when you print.
      </p>
      <p>
        If a barrier remains, use the contact form. The message stays on this install for the desk to read.
      </p>
    </article>
  );
}
