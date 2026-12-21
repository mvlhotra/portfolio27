import type { Metadata } from "next";
import { Fragment } from "react";
import StackFilter from "@/components/cv/StackFilter";
import StackSprite from "@/components/cv/StackSprite";
import {
  CV_EDUCATION,
  CV_EXPERIENCE,
  CV_PDF_HREF,
  CV_SUMMARY,
} from "@/content/cv";
import "./cv.css";

export const metadata: Metadata = {
  title: "CV | Nik Malhotra",
};

function renderTextWithNowrap(text: string) {
  const parts = text.split(/(e-commerce)/);
  if (parts.length === 1) return text;

  return parts.map((part, index) =>
    part === "e-commerce" ? (
      <span className="nw" key={index}>
        {part}
      </span>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

export default function CVPage() {
  return (
    <section className="wrap page-top" aria-labelledby="cv-title">
      <StackSprite />
      <div className="cv-title">
        <h1 className="h1" id="cv-title">
          CV
        </h1>
        <a className="btn btn-primary" href={CV_PDF_HREF} download>
          Download PDF
        </a>
      </div>

      <div className="grid">
        <p className="summary">{CV_SUMMARY}</p>
      </div>

      <section
        className="cv-section stack rv"
        id="stack"
        aria-labelledby="stack-title"
      >
        <h2 className="h2" id="stack-title">
          Stack
        </h2>
        <StackFilter />
      </section>

      <section className="cv-section rv" aria-labelledby="exp">
        <h2 className="h2" id="exp">
          Experience
        </h2>

        {CV_EXPERIENCE.map((entry) => (
          <article className="entry" key={`${entry.org}-${entry.role}`}>
            <div className="side">
              <p className="small dates">{entry.dates}</p>
              <p className="small org">{entry.org}</p>
            </div>
            <div className="body">
              <h3 className="h3">{entry.role}</h3>
              {entry.context ? (
                <p className="ctx">{renderTextWithNowrap(entry.context)}</p>
              ) : null}
              <ul>
                {entry.bullets.map((bullet) => (
                  <li key={bullet}>{renderTextWithNowrap(bullet)}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      <section className="cv-section rv" aria-labelledby="edu">
        <h2 className="h2" id="edu">
          Education
        </h2>

        {CV_EDUCATION.map((entry) => (
          <article className="entry" key={`${entry.org}-${entry.credential}`}>
            <div className="side">
              <p className="small dates">{entry.dates}</p>
              <p className="small org">{entry.org}</p>
            </div>
            <div className="body">
              <h3 className="h3">{entry.credential}</h3>
              <p className="note">{entry.note}</p>
            </div>
          </article>
        ))}
      </section>
    </section>
  );
}
