import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/content/projects";

export const metadata: Metadata = { title: "Projects | Nik Malhotra" };

export default function Projects() {
  return (
    <section className="page">
      <h1>Projects</h1>
      {projects.length === 0 ? (
        <p className="project-empty">No projects listed yet.</p>
      ) : (
        <ul className="project-list">
          {projects.map((project) => (
            <li key={project.slug} className="project-item">
              <article className="project">
                <h2>
                  <Link
                    className="project-link"
                    href={`/projects/${project.slug}`}
                  >
                    {project.title}
                  </Link>
                </h2>
                <p className="status">{project.status}</p>
                <p>{project.summary}</p>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
