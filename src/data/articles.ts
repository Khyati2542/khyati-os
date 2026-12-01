// "Field notes": your articles (not on a résumé, so they live here in code).
// An article without a `url` shows a "Drafting" label instead of a link.
// Delete every entry to hide the section.

export type Article = {
  title: string;
  platform: string; // "Medium", "LinkedIn", "Blog"…
  date?: string; // "Oct 2026"
  url?: string;
};

export const articles: Article[] = [
  { title: 'Teaching an LLM router to pick its own model', platform: 'Medium' },
  { title: 'Redact first, prompt later: PII guards for LLM apps', platform: 'LinkedIn' },
  { title: 'Wiring agents to real tools with MCP', platform: 'Medium' },
];
