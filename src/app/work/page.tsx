import type { Metadata } from "next";
import "./work.css";

export const metadata: Metadata = {
  title: "Work | Nik Malhotra",
};

export default function WorkPage() {
  return (
    <section className="wrap page-top" aria-labelledby="work-title">
      <h1 className="h1" id="work-title">
        Work
      </h1>
      <div className="panel rv">
        <div className="inner">
          <p className="h2">Coming soon, stay tuned.</p>
          <div className="unfinished" aria-hidden="true">
            <svg focusable="false">
              <line x1="3" y1="12" x2="60%" y2="12" />
              <circle cx="60%" cy="12" r="6" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
