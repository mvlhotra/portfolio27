import Link from "next/link";

export default function Home() {
  return (
    <section className="home">
      <h1>
        Hey, I&apos;m Nik<span className="dot">.</span>
      </h1>
      <p className="intro">
        Full-stack developer with 4+ years in B2B software and 3 years working
        with <span className="nowrap">e-commerce</span> brands. I build
        integrations and AI workflows, based in Toronto.
      </p>
      <p className="now">
        Currently building:{" "}
        <Link href="/projects/quiet-layer">
          Quiet Layer, a K-beauty store with an AI support agent
        </Link>
      </p>
    </section>
  );
}
