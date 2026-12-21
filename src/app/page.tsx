import Link from "next/link";
import Signature from "@/components/Signature";
import "./home.css";

export default function Home() {
  return (
    <section className="home wrap page-top" aria-labelledby="hero">
      <h1 className="display" id="hero">
        <span>Hey, </span>
        <span className="l2">
          I&apos;m Nik<span className="dot">.</span>
        </span>
      </h1>
      <p className="lead-text tagline">Jack of all trades, master of a few.</p>

      <Signature />

      <div className="rv">
        <p className="lead-text intro">
          I&apos;ve spent 7+ years building B2B SaaS products, leading product
          engineering teams, and running my own{" "}
          <span className="nw">AI-powered</span> content marketing business for{" "}
          <span className="nw">e-commerce</span> brands. I do my best work where
          technology, <span className="nw">problem-solving</span> and people
          meet: understanding what a client needs, building the solution, and
          explaining it clearly to technical and business audiences.
        </p>
        <div className="actions">
          <Link className="btn btn-primary" href="/cv">
            Read my CV
          </Link>
          <Link className="btn btn-secondary" href="/contact">
            Contact
          </Link>
        </div>
      </div>
    </section>
  );
}
