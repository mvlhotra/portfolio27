export type StackCategoryId =
  | "ai-and-automation"
  | "data-and-apis"
  | "languages"
  | "frameworks"
  | "deployment-and-tools"
  | "content-creation"
  | "currently-learning";

export type StackLogo =
  | { kind: "sprite"; symbolId: string }
  | { kind: "mask"; className: "logo-capcut" | "logo-hermes" }
  | { kind: "fallback"; letter: string };

export type StackItem = {
  name: string;
  parts?: readonly [string, string];
  logo: StackLogo;
};

export type StackGroup = {
  id: StackCategoryId;
  label: string;
  items: readonly StackItem[];
};

export const DEFAULT_STACK_CATEGORY: StackCategoryId = "languages";

export const STACK_GROUPS: readonly StackGroup[] = [
  {
    id: "ai-and-automation",
    label: "AI and automation",
    items: [
      { name: "Claude", logo: { kind: "sprite", symbolId: "i-claude" } },
      {
        name: "Claude Code",
        logo: { kind: "sprite", symbolId: "i-claudecode" },
      },
      { name: "Codex", logo: { kind: "sprite", symbolId: "i-codex" } },
      {
        name: "ChatGPT/OpenAI",
        parts: ["ChatGPT/", "OpenAI"],
        logo: { kind: "sprite", symbolId: "i-openai" },
      },
      { name: "Gemini", logo: { kind: "sprite", symbolId: "i-googlegemini" } },
      {
        name: "Antigravity CLI",
        logo: { kind: "sprite", symbolId: "i-antigravity" },
      },
      { name: "Cursor", logo: { kind: "sprite", symbolId: "i-cursor" } },
      {
        name: "MCP",
        logo: { kind: "sprite", symbolId: "i-modelcontextprotocol" },
      },
      { name: "n8n", logo: { kind: "sprite", symbolId: "i-n8n" } },
    ],
  },
  {
    id: "data-and-apis",
    label: "Data and APIs",
    items: [
      { name: "REST APIs", logo: { kind: "fallback", letter: "R" } },
      { name: "GraphQL", logo: { kind: "sprite", symbolId: "i-graphql" } },
      { name: "Webhooks", logo: { kind: "fallback", letter: "W" } },
      { name: "API authentication", logo: { kind: "fallback", letter: "A" } },
      { name: "JSON", logo: { kind: "sprite", symbolId: "i-json" } },
      { name: "SQL", logo: { kind: "fallback", letter: "S" } },
      {
        name: "PostgreSQL",
        logo: { kind: "sprite", symbolId: "i-postgresql" },
      },
      { name: "Postman", logo: { kind: "sprite", symbolId: "i-postman" } },
      { name: "cURL", logo: { kind: "sprite", symbolId: "i-curl" } },
    ],
  },
  {
    id: "languages",
    label: "Languages",
    items: [
      {
        name: "JavaScript",
        logo: { kind: "sprite", symbolId: "i-javascript" },
      },
      { name: "Python", logo: { kind: "sprite", symbolId: "i-python" } },
      { name: "Ruby", logo: { kind: "sprite", symbolId: "i-ruby" } },
      { name: "HTML", logo: { kind: "sprite", symbolId: "i-html5" } },
      { name: "CSS", logo: { kind: "sprite", symbolId: "i-css" } },
      { name: "Sass", logo: { kind: "sprite", symbolId: "i-sass" } },
    ],
  },
  {
    id: "frameworks",
    label: "Frameworks",
    items: [
      {
        name: "Ruby on Rails",
        logo: { kind: "sprite", symbolId: "i-rubyonrails" },
      },
      { name: "React", logo: { kind: "sprite", symbolId: "i-react" } },
      { name: "React Native", logo: { kind: "sprite", symbolId: "i-react" } },
      { name: "Node.js", logo: { kind: "sprite", symbolId: "i-nodedotjs" } },
      { name: "Express.js", logo: { kind: "sprite", symbolId: "i-express" } },
    ],
  },
  {
    id: "deployment-and-tools",
    label: "Deployment and tools",
    items: [
      { name: "GitHub", logo: { kind: "sprite", symbolId: "i-github" } },
      {
        name: "SemaphoreCI",
        logo: { kind: "sprite", symbolId: "i-semaphoreci" },
      },
      { name: "Docker", logo: { kind: "sprite", symbolId: "i-docker" } },
      { name: "Vercel", logo: { kind: "sprite", symbolId: "i-vercel" } },
      { name: "Netlify", logo: { kind: "sprite", symbolId: "i-netlify" } },
      { name: "Sentry", logo: { kind: "sprite", symbolId: "i-sentry" } },
      { name: "Jira", logo: { kind: "sprite", symbolId: "i-jira" } },
    ],
  },
  {
    id: "content-creation",
    label: "Content creation",
    items: [
      { name: "CapCut", logo: { kind: "mask", className: "logo-capcut" } },
      { name: "Google Veo", logo: { kind: "sprite", symbolId: "i-veo" } },
      {
        name: "ElevenLabs",
        logo: { kind: "sprite", symbolId: "i-elevenlabs" },
      },
      { name: "Hermes", logo: { kind: "mask", className: "logo-hermes" } },
    ],
  },
  {
    id: "currently-learning",
    label: "Currently learning",
    items: [
      {
        name: "TypeScript",
        logo: { kind: "sprite", symbolId: "i-typescript" },
      },
      { name: "Next.js", logo: { kind: "sprite", symbolId: "i-nextdotjs" } },
    ],
  },
];
