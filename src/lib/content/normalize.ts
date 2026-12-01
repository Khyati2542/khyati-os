// Turns untrusted input (AI output, the admin form, the stored JSON) into a
// valid SiteContent: trims lengths and drops unsafe links. A field or list
// that is missing falls back to the current content; one that is present but
// empty is respected (e.g. you cleared your LinkedIn on purpose), except for
// lists the layout needs (career, projects, prompts, ticker).

import {
  VISUAL_KEYS,
  type Profile,
  type Project,
  type Prompt,
  type SiteContent,
  type Stop,
  type VisualKey,
} from './types';

type Rec = Record<string, unknown>;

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

  // Optional fields may be cleared on purpose, so only fall back when the key is missing.
  const has = (key: string) => key in p;
  const link = (key: 'github' | 'linkedin' | 'resume') => (has(key) ? safeUrl(p[key]) : fp[key]);

  const stats = list(p.stats)
    .map(rec)
    .map((s) => ({ value: text(s.value, 6), label: text(s.label, 40) }))
    .filter((s) => s.value && s.label)
    .slice(0, 3);

  const profile: Profile = {
    name: text(p.name, 60) || fp.name,
    role: text(p.role, 60) || fp.role,
    intro: text(p.intro, 400) || fp.intro,
    tagline: text(p.tagline, 180) || fp.tagline,
    curious: has('curious') ? text(p.curious, 60) : fp.curious,
    contactNote: text(p.contactNote, 300) || fp.contactNote,
    email: email(p.email) || fp.email,
    github: link('github'),
    linkedin: link('linkedin'),
    resume: link('resume'),
    openToWork: typeof p.openToWork === 'boolean' ? p.openToWork : fp.openToWork,
    stats: has('stats') ? stats : fp.stats,
    ticker: orFallback(strings(p.ticker, 40, 12), fp.ticker),
  };

  // Accepts content published by the earlier version too ("label" on projects).
  const career: Stop[] = list(i.career)
    .map(rec)
    .filter((s) => !s.next)
    .map((s) => ({ when: text(s.when, 28), title: text(s.title, 60), org: text(s.org, 70), note: text(s.note, 140) }))
    .filter((s) => s.title)
    .slice(0, 6);

  const usedIds = new Set<string>();
  const projects: Project[] = list(i.projects)
    .map(rec)
    .map((s) => ({ s, title: text(s.title, 80) }))
    .filter(({ title }) => title)
    .slice(0, 8)
    .map(({ s, title }, n) => {
      let id = slug(title) || `project-${n + 1}`;
      while (usedIds.has(id)) id += `-${n + 1}`;
      usedIds.add(id);
      const visual = VISUAL_KEYS.find((k) => k === s.visual) as VisualKey | undefined;
      const href = safeUrl(s.href);
      const kind = text(s.kind ?? String(s.label ?? '').replace(/^\d+\s*\/\s*/, ''), 24);
      return {
        id,
        kind: kind ? kind[0].toUpperCase() + kind.slice(1) : 'Project',
        title,
        desc: text(s.desc, 240),
        tags: strings(s.tags, 24, 4),
        ...(href && { href }),
        ...(visual && { visual }),
      };
    });

  const prompts: Prompt[] = list(i.prompts)
    .map(rec)
    .map((s) => ({ cmd: text(s.cmd, 24), question: text(s.question, 120), answer: text(s.answer, 600) }))
    .filter((s) => s.cmd && s.answer)
    .map((s) => ({ ...s, question: s.question || s.cmd }))
    .filter((s, n, all) => all.findIndex((o) => o.cmd === s.cmd) === n)
    .slice(0, 6);

  return {
    profile,
    career: orFallback(career, fallback.career),
    projects: orFallback(projects, fallback.projects),
    prompts: orFallback(prompts, fallback.prompts),
    updatedAt: text(i.updatedAt, 40) || fallback.updatedAt,
  };
}
