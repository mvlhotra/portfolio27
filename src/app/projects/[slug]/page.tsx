import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProjectBySlug,
  projects,
  type ProjectSectionContent,
} from "@/content/projects";

const textSections = [
  { key: "problem", heading: "Problem" },
  { key: "approach", heading: "Approach" },
  { key: "architecture", heading: "Architecture" },
  { key: "decisions", heading: "Decisions" },
  { key: "whatBroke", heading: "What broke" },
  { key: "results", heading: "Results" },
  { key: "next", heading: "Next" },
] as const;

function toParagraphs(content?: ProjectSectionContent): string[] {
  if (!content) return [];
  if (typeof content === "string") {
    const trimmed = content.trim();
    return trimmed ? [trimmed] : [];
  }
  return content.map((item) => item.trim()).filter(Boolean);
}

export const ensureStatic = "navigation";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project not found | Nik Malhotra",
    };
  }

  return {
    title: `${project.title} | Nik Malhotra`,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const visibleTextSections = textSections
    .map((section) => ({
      ...section,
      paragraphs: toParagraphs(project[section.key]),
    }))
    .filter((section) => section.paragraphs.length > 0);

  const links = project.links?.filter((link) => link.label && link.url) ?? [];
  const stack = project.stack?.map((item) => item.trim()).filter(Boolean) ?? [];
  const hasOptionalSections =
    visibleTextSections.length > 0 || links.length > 0 || stack.length > 0;

  return (
    <article className="page project-detail">
      <h1>{project.title}</h1>
      <p className="status">{project.status}</p>
      <p className="project-summary">{project.summary}</p>

      {hasOptionalSections && (
        <div className="project-sections">
          {visibleTextSections.map((section) => (
            <section key={section.key} className="project-section">
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </section>
          ))}

          {links.length > 0 && (
            <section className="project-section">
              <h2>Links</h2>
              <ul className="project-links">
                {links.map((link) => (
                  <li key={link.url}>
                    <a className="project-ext-link" href={link.url}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {stack.length > 0 && (
            <section className="project-section">
              <h2>Stack</h2>
              <ul className="project-stack">
                {stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <p className="project-back">
        <Link className="project-back-link" href="/projects">
          All projects
        </Link>
      </p>
    </article>
  );
}
