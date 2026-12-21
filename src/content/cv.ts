export type ExperienceEntry = {
  dates: string;
  org: string;
  role: string;
  context?: string;
  bullets: readonly string[];
};

export type EducationEntry = {
  dates: string;
  org: string;
  credential: string;
  note: string;
};

export const CV_PDF_HREF = "/Nik-Malhotra-Resume.pdf";

export const CV_SUMMARY =
  "I build software and I work with the people who use it. At Relay I was one of the first developers on the platform, then a team lead. At DUSQ Labs, my own business, I worked directly with brand owners and built the AI workflows behind the content.";

export const CV_IN_PROGRESS: readonly string[] = [
  "Claude Forward Deployed Engineering learning path, Anthropic Partner Network",
  "CCDV-F certification",
];

export const CV_EXPERIENCE: readonly ExperienceEntry[] = [
  {
    dates: "Aug 2023 to Sep 2026",
    org: "DUSQ Labs, Toronto, ON",
    role: "Principal",
    context:
      "My own AI-powered content marketing business for e-commerce brands.",
    bullets: [
      "Managed relationships with brand owners across multiple e-commerce brands, leading 10 to 100+ creators per account. $2M+ in attributed sales across the top accounts.",
      "Built agentic AI workflows with Claude Code, MCP and API integrations, n8n and video-generation models. One script-to-video system generated and sequenced clips on its own and cut manual production time by about 70%.",
      "Made content end to end, on camera included: product research, production and performance analysis. Hundreds of pieces, $300K+ in sales, 100M+ lifetime views.",
      "Pitched each brand a content strategy built on its product's selling points, worked in their feedback, and reported results from platform analytics and sales data.",
      "Hired and trained 100+ creators and staff, and taught AI workflows to non-technical teams through SOPs, video walkthroughs, 1:1 coaching and live calls.",
    ],
  },
  {
    dates: "Jun 2019 to Aug 2023",
    org: "Relay Platform, Toronto, ON",
    role: "Intermediate Software Developer, Team Lead",
    context:
      "A B2B insurtech platform where hundreds of brokers compare carrier quotes instantly.",
    bullets: [
      "One of the first developers. Built quoting, proposal and new line-of-business features with Ruby on Rails, React, GraphQL and PostgreSQL.",
      "Integrated 10+ carrier APIs, working with each carrier's engineering team to map its request and response formats into one standard quote model.",
      "Built an event-driven notification system, complex forms, proposal workflows, webhooks and reusable full-stack components used to launch new lines of business.",
      "Scoped feature requests with Product, Sales and client teams, demoed new features directly to clients, and answered customers' technical questions.",
      "Led teams of 3 to 5 developers through biweekly sprints: planning, code reviews, QA and staging releases.",
    ],
  },
  {
    dates: "May 2019 to Jun 2020",
    org: "Lighthouse Labs, Toronto, ON",
    role: "Workshop Instructor + Evaluator",
    bullets: [
      "Reviewed 300+ student projects and taught web development to beginners in coding workshops at local libraries.",
    ],
  },
  {
    dates: "May 2017 to Jan 2019",
    org: "Accenture, Edmonton, AB",
    role: "Business Integration Architecture Analyst",
    bullets: [
      "Read legacy COBOL applications and turned their business logic into functional documentation, for the modernization of a provincial workers' compensation platform.",
      "Ran requirements sessions, presented proposed changes to business and technical stakeholders, and wrote, ran and reviewed 200+ UAT test scripts.",
    ],
  },
];

export const CV_EDUCATION: readonly EducationEntry[] = [
  {
    dates: "Jan 2019 to Apr 2019",
    org: "Lighthouse Labs, Toronto, ON",
    credential: "Web Development Bootcamp",
    note: '"Best Project" award at Demo Day',
  },
  {
    dates: "Sep 2012 to Apr 2017",
    org: "University of Alberta, Edmonton, AB",
    credential: "BCom, Management Information Systems",
    note: "Graduated with Distinction",
  },
];
