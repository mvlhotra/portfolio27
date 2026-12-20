import Link from "next/link";

export default function ProjectNotFound() {
  return (
    <section className="page project-not-found">
      <p className="status">404</p>
      <h1>Project not found</h1>
      <p>There is no project at this address.</p>
      <p className="project-back">
        <Link className="project-back-link" href="/projects">
          All projects
        </Link>
      </p>
    </section>
  );
}
