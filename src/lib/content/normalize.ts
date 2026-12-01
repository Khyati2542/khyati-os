// Turns untrusted input (AI output, the admin form, the stored JSON) into a
// valid SiteContent: trims lengths, drops unsafe links, and assigns colors and
// tile sizes so the layout always looks right. Empty sections fall back to the
// current content instead of breaking the page.

import type { Tone } from '@/lib/tones';
import {
  SKILL_CATEGORIES,
  VISUAL_KEYS,
  type Profile,
  type Project,
  type Prompt,
  type SiteContent,
  type Skill,
  type SkillCategory,
  type Stop,
  type VisualKey,
} from './types';

type Rec = Record<string, unknown>;

const STOP_TONES = ['lime', 'violet', 'orange', 'paper'] as const;
const PROJECT_TONES: Tone[] = ['lime', 'violet', 'paper', 'orange', 'dark', 'lime', 'dark'];
const PROJECT_SIZES = ['wide', 'normal', 'normal', 'wide', 'normal', 'normal', 'wide'] as const;

const rec = (v: unknown): Rec => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Rec) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** A single-line string, whitespace collapsed, cut to `max` characters. */
function text(v: unknown, max: number): string {
  if (typeof v !== 'string' && typeof v !== 'number') return '';
  return String(v).replace(/\s+/g, ' ').trim().slice(0, max).trim();
}

function strings(v: unknown, maxLen: number, maxItems: number): string[] {
  const out = list(v)
    .map((s) => text(typeof s === 'object' ? rec(s).text : s, maxLen))
    .filter(Boolean);
  return [...new Set(out)].slice(0, maxItems);
}

/** Only http(s) links survive. "github.com/me" becomes "https://github.com/me". */
export function safeUrl(v: unknown): string {
  const raw = text(v, 500);
  if (!raw) return '';
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch {
    return '';
  }
}

function email(v: unknown): string {
  const e = text(v, 100).replace(/^mailto:/i, '');
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : '';
}

function symbolFor(symbol: unknown, name: string): string {
  let s = text(symbol, 2).replace(/[^A-Za-z0-9+#]/g, '');
  if (!s) s = name.replace(/[^A-Za-z]/g, '').slice(0, 2);
  if (!s) return '?';
  return s[0].toUpperCase() + s.slice(1).toLowerCase();
}

function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
}

const orFallback = <T,>(items: T[], fallback: T[]) => (items.length ? items : fallback);

export function normalizeContent(input: unknown, fallback: SiteContent): SiteContent {
  const i = rec(input);
  const p = rec(i.profile);
  const fp = fallback.profile;

  // Links may be cleared on purpose, so only fall back when the key is missing.
  const link = (key: 'github' | 'linkedin' | 'resume') => (key in p ? safeUrl(p[key]) : fp[key]);

  const stats = list(p.stats)
    .map(rec)
    .map((s) => ({ value: text(s.value, 6), label: text(s.label, 40) }))
    .filter((s) => s.value && s.label)
    .slice(0, 3);

  const profile: Profile = {
    name: text(p.name, 60) || fp.name,
    role: text(p.role, 60) || fp.role,
    tagline: text(p.tagline, 180) || fp.tagline,
    intro: text(p.intro, 700) || fp.intro,
    email: email(p.email) || fp.email,
    github: link('github'),
    linkedin: link('linkedin'),
    resume: link('resume'),
    openToWork: typeof p.openToWork === 'boolean' ? p.openToWork : fp.openToWork,
    stats: orFallback(stats, fp.stats),
    ticker: orFallback(strings(p.ticker, 40, 12), fp.ticker),
    stickers: orFallback(
      strings(p.stickers, 36, 4).map((t, n) => ({ text: t, tone: STOP_TONES[n % STOP_TONES.length] })),
      fp.stickers,
    ),
  };

  const career: Stop[] = list(i.career)
    .map(rec)
    .filter((s) => !s.next)
    .map((s) => ({ when: text(s.when, 20), title: text(s.title, 80), org: text(s.org, 80), note: text(s.note, 220) }))
    .filter((s) => s.title)
    .slice(0, 6)
    .map((s, n) => ({ ...s, tone: STOP_TONES[n % STOP_TONES.length] }));

  const usedIds = new Set<string>();
  const projects: Project[] = list(i.projects)
    .map(rec)
    .map((s) => ({ s, title: text(s.title, 90) }))
    .filter(({ title }) => title)
    .slice(0, 9)
    .map(({ s, title }, n) => {
      let id = slug(title) || `project-${n + 1}`;
      while (usedIds.has(id)) id += `-${n + 1}`;
      usedIds.add(id);
      const visual = VISUAL_KEYS.find((k) => k === s.visual) as VisualKey | undefined;
      const href = safeUrl(s.href);
      return {
        id,
        kind: text(s.kind, 24).toUpperCase() || 'PROJECT',
        title,
        desc: text(s.desc, 300),
        tags: strings(s.tags, 24, 5),
        tone: PROJECT_TONES[n % PROJECT_TONES.length],
        size: PROJECT_SIZES[n % PROJECT_SIZES.length],
        ...(href && { href }),
        ...(visual && { visual }),
      };
    });

  const skills: Skill[] = list(i.skills)
    .map(rec)
    .map((s) => ({ s, name: text(s.name, 24) }))
    .filter(({ name }) => name)
    .slice(0, 36)
    .map(({ s, name }, n) => ({
      number: n + 1,
      symbol: symbolFor(s.symbol, name),
      name,
      category: (SKILL_CATEGORIES.find((c) => c === s.category) ?? 'ops') as SkillCategory,
    }));

  const prompts: Prompt[] = list(i.prompts)
    .map(rec)
    .map((s) => ({ cmd: text(s.cmd, 28), question: text(s.question, 140), answer: text(s.answer, 900) }))
    .filter((s) => s.cmd && s.answer)
    .map((s) => ({ ...s, question: s.question || s.cmd }))
    .filter((s, n, all) => all.findIndex((o) => o.cmd === s.cmd) === n)
    .slice(0, 6);

  return {
    profile,
    career: orFallback(career, fallback.career),
    projects: orFallback(projects, fallback.projects),
    skills: orFallback(skills, fallback.skills),
    prompts: orFallback(prompts, fallback.prompts),
    achievements: Array.isArray(i.achievements) ? strings(i.achievements, 120, 10) : fallback.achievements,
    updatedAt: text(i.updatedAt, 40) || fallback.updatedAt,
  };
}
