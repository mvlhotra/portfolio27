import type { Metadata } from "next";

export const metadata: Metadata = { title: "CV | Nik Malhotra" };

export default function CV() {
  return (
    <section className="page">
      <h1>CV</h1>
      <p>
        A downloadable copy is coming soon. Until then, email{" "}
        <a href="mailto:[email removed]">[email removed]</a> and I&apos;ll send it over.
      </p>
    </section>
  );
}
