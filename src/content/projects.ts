export type ProjectStatus = "In progress" | "Shipped";

export interface ProjectLink {
  label: string;
  url: string;
}

export type ProjectSectionContent = string | readonly string[];

export interface Project {
  slug: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  problem?: ProjectSectionContent;
  approach?: ProjectSectionContent;
  architecture?: ProjectSectionContent;
  decisions?: ProjectSectionContent;
  whatBroke?: ProjectSectionContent;
  results?: ProjectSectionContent;
  next?: ProjectSectionContent;
  links?: readonly ProjectLink[];
  stack?: readonly string[];
}

export const projects: readonly Project[] = [
  {
    slug: "quiet-layer",
    title: "Quiet Layer",
    status: "In progress",
    summary:
      "A K-beauty skincare store on Shopify, built with Claude Code, with Gorgias connected. Its AI Agent uses a skincare knowledge base and a custom action that recommends a skincare routine.",
    next: "More custom AI Agent actions and automated evaluations of the agent's answers.",
  },
  {
    slug: "trading-command-center",
    title: "Trading Command Center",
    status: "In progress",
    summary:
      "A personal trading app I built and use every day, which I am now making production ready.",
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
