// The shape of everything the site shows. It is published from /admin (built
// from your résumé) and stored as one JSON file in Vercel Blob. Until you
// publish for the first time, the site falls back to the files in src/data/.

export type Profile = {
  name: string; // the last word is shown in the accent colour
  role: string; // "Software Engineer · AI/ML"
  intro: string; // hero paragraph
  tagline: string; // one sentence for search engines and share previews
  curious: string; // "bandit routing" → "currently curious about bandit routing" ('' hides it)
  contactNote: string; // paragraph in the contact band
  email: string;
  github: string; // '' hides the link
  linkedin: string; // '' hides the link
  resume: string; // URL of the résumé PDF; '' hides the résumé buttons
  openToWork: boolean;
  stats: { value: string; label: string }[]; // up to 3
  ticker: string[];
};

export type Stop = {
  when: string; // "May 2025 – Present"
  title: string; // role or degree
  org: string; // "Ascentt · Indore, India"
  note: string; // one line on what you did there
  next?: boolean; // the dashed "next stop" (added automatically when open to work)
};

// Small drawings that exist in src/components/ProjectViz.tsx. A project can pick one.
export const VISUAL_KEYS = ['router', 'pii', 'gitsage', 'mcp'] as const;
export type VisualKey = (typeof VISUAL_KEYS)[number];

export type Project = {
  id: string;
  kind: string; // "Production" → shown as "01 · Production"
  title: string;
  desc: string;
  tags: string[];
  href?: string; // case study or GitHub link
  visual?: VisualKey;
};

export type Prompt = {
  cmd: string; // short label on the button
  question: string; // what the terminal shows as the asked question
  answer: string;
};

export type SiteContent = {
  profile: Profile;
  career: Stop[]; // oldest first
  projects: Project[]; // most impressive first
  prompts: Prompt[];
  updatedAt?: string; // ISO date of the last publish
};
