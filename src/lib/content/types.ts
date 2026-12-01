// The shape of everything the site shows. It is published from /admin (built
// from your résumé) and stored as one JSON file in Vercel Blob. Until you
// publish for the first time, the site falls back to the files in src/data/.

import type { Article } from '@/data/articles';
import type { Tone } from '@/lib/tones';

export type { Article };

export type Profile = {
  name: string; // shown as FIRST_ / LAST in the hero
  role: string;
  tagline: string;
  intro: string;
  email: string;
  github: string; // '' hides the button
  linkedin: string; // '' hides the button
  resume: string; // URL of the résumé PDF; '' hides the CV links
  openToWork: boolean;
  stats: { value: string; label: string }[]; // up to 3
  ticker: string[];
  stickers: { text: string; tone: Tone }[]; // up to 4
};

export type Stop = {
  when: string; // "2022", "2023 – 24", "NOW"
  title: string; // role
  org: string; // company / university
  note: string; // one line on what you did there
  tone: 'lime' | 'violet' | 'orange' | 'paper';
  next?: boolean; // the dashed "next stop" (added automatically when open to work)
};

// Decorative visuals that exist in src/components/tiles/. A project can pick one.
export const VISUAL_KEYS = ['router', 'pii', 'gitsage', 'mcp', 'estimator', 'linkedin', 'observability'] as const;
export type VisualKey = (typeof VISUAL_KEYS)[number];

export type Project = {
  id: string;
  kind: string; // "PRODUCTION" → shown as "01 / PRODUCTION"
  title: string;
  desc: string;
  tags: string[];
  tone: Tone;
  size: 'wide' | 'normal';
  href?: string; // case study or GitHub link
  visual?: VisualKey;
};

export const SKILL_CATEGORIES = ['lang', 'ml', 'llm', 'ops'] as const;
export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export type Skill = {
  number: number;
  symbol: string; // 1–2 letters, like a real element
  name: string;
  category: SkillCategory;
};

export type Prompt = {
  cmd: string; // short label on the button
  question: string; // what the terminal shows as the asked question
  answer: string;
};

export type SiteContent = {
  profile: Profile;
  projects: Project[];
  skills: Skill[];
  career: Stop[];
  achievements: string[];
  prompts: Prompt[];
  updatedAt?: string; // ISO date of the last publish
};
