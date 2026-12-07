import type { Metadata } from "next";

export const metadata: Metadata = { title: "Projects | Nik Malhotra" };

export default function Projects() {
  return (
    <section className="page">
      <h1>Projects</h1>
      <article className="project">
        <h2>Support agent for Shopify stores</h2>
        <p className="status">In progress</p>
        <p>
          An AI agent that answers order questions and takes real actions on a
          Shopify store, such as cancelling an order or starting a return, and
          hands the conversation to a person when something fails.
        </p>
      </article>
    </section>
  );
}
