import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact | Nik Malhotra" };

export default function Contact() {
  return (
    <section className="page">
      <h1>Contact</h1>
      <p>
        The fastest way to reach me is email:{" "}
        <a href="mailto:[email removed]">[email removed]</a>
      </p>
    </section>
  );
}
