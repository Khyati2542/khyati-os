// Reads a résumé PDF with Google Gemini and turns it into site content.
// Needs GEMINI_API_KEY (free key from https://aistudio.google.com/apikey).
// GEMINI_MODEL is optional; without it the newest stable Flash model is picked automatically.

import { GoogleGenAI } from '@google/genai';
import { normalizeContent } from './normalize';
import { SKILL_CATEGORIES, VISUAL_KEYS, type SiteContent } from './types';

export const geminiConfigured = () => Boolean(process.env.GEMINI_API_KEY);

const str = { type: 'string' };
const strList = { type: 'array', items: str };
const obj = (properties: Record<string, unknown>, required = Object.keys(properties)) => ({
  type: 'object',
  properties,
  required,
});

// JSON Schema the model must follow.
const SCHEMA = obj(
  {
    name: str,
    role: str,
    tagline: str,
    intro: str,
    email: str,
    github: str,
    linkedin: str,
    stats: { type: 'array', items: obj({ value: str, label: str }) },
    ticker: strList,
    stickers: strList,
    career: { type: 'array', items: obj({ when: str, title: str, org: str, note: str }) },
    projects: {
      type: 'array',
      items: obj(
        {
          title: str,
          kind: str,
          desc: str,
          tags: strList,
          href: str,
          visual: { type: 'string', enum: [...VISUAL_KEYS, 'none'] },
        },
        ['title', 'kind', 'desc', 'tags', 'visual'],
      ),
    },
    skills: {
      type: 'array',
      items: obj({ name: str, symbol: str, category: { type: 'string', enum: [...SKILL_CATEGORIES] } }),
    },
    achievements: strList,
    prompts: { type: 'array', items: obj({ cmd: str, question: str, answer: str }) },
  },
  ['name', 'role', 'tagline', 'intro', 'email', 'stats', 'ticker', 'stickers', 'career', 'projects', 'skills', 'achievements', 'prompts'],
);

const PROMPT = `You are filling in a personal portfolio website from the attached résumé.
Use ONLY facts stated in the résumé. Never invent employers, dates, numbers, links or achievements.
If something is missing, use an empty string or an empty list.

The site has a bold, playful, neo-brutalist style. Write short, punchy copy in the first person.

Fields:
- name: full name. role: current job title, max 4 words.
- tagline: one first-person sentence, max 110 characters, about what they build.
- intro: 2–3 first-person sentences, max 320 characters, about what they do and care about.
- email, github, linkedin: exactly as written in the résumé (full URLs if possible), else "".
- stats: exactly 3 hero numbers taken from résumé facts (e.g. years of experience, projects, users, % improvements).
  value: max 4 characters (e.g. "3+", "40%", "07"); label: max 32 characters.
- ticker: 6–10 short phrases (max 3 words each) for a scrolling banner: role keywords and key skills.
- stickers: exactly 4 very short labels (max 26 characters), e.g. the role, a skill trio "Agents · RAG · MCP", a trait.
- career: education and jobs, OLDEST FIRST, max 5 entries. when: year or range like "2023 – 24"; use "NOW" for the current role.
  title: role or degree. org: company or university. note: one line, max 110 characters, on what they did.
- projects: up to 7 notable projects or work highlights, most impressive first.
  title: a catchy short sentence, max 50 characters (e.g. "The LLM Router that learns.").
  kind: one word category in CAPS (e.g. PRODUCTION, PRIVACY, TOOLING, AUTOMATION, RESEARCH).
  desc: one sentence, max 150 characters. tags: 2–4 short tech tags. href: project URL if given, else "".
  visual: the decoration that fits best, or "none": router = LLM/model routing, pii = privacy/redaction,
  gitsage = code/repo assistant, mcp = tool integrations/MCP/APIs, estimator = planning/estimation,
  linkedin = social/content automation, observability = monitoring/tracing/metrics.
- skills: 12–30 technical skills. symbol: 1–2 letters like a chemical element ("Py", "Ts"), unique.
  category: lang = programming languages, ml = ML & data, llm = LLMs & agents, ops = deployment/cloud/tools.
- achievements: up to 8 awards, certifications, hackathons, publications or talks, each max 60 characters,
  each starting with one fitting emoji (🏆 award, 📜 certification, 🎤 talk, ⭐ metric, 📝 publication).
- prompts: 4–5 terminal Q&As for an "interrogate my agent" widget, answered in the first person, each answer max 450 characters.
  Always include cmd "whoami" (who are you?), cmd "ls ./stack" (what's in your stack?), cmd "why --hire" (why should we hire you?),
  and one "explain --<short-project-name>" about their best project. cmd max 24 characters, lowercase.`;

function explain(err: unknown, model: string): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) return 'Gemini’s free limit is used up for now. Wait a minute and try again.';
  if (/API key|API_KEY|401|403|PERMISSION_DENIED/i.test(msg)) return 'Gemini rejected the API key. Check GEMINI_API_KEY in Vercel.';
  return `Gemini (${model}) could not read the résumé: ${msg.slice(0, 300)}`;
}

let pickedModel: string | undefined;

/**
 * GEMINI_MODEL if set; otherwise asks Google which models this key can use and
 * picks the newest stable "Flash" model (fast, and on the free tier).
 */
async function chooseModel(ai: GoogleGenAI): Promise<string> {
  if (process.env.GEMINI_MODEL) return process.env.GEMINI_MODEL;
  if (pickedModel) return pickedModel;

  const names: string[] = [];
  for await (const m of await ai.models.list({ config: { pageSize: 200 } })) {
    if (m.name && m.supportedActions?.includes('generateContent')) names.push(m.name.replace(/^models\//, ''));
  }
  const version = (n: string) => Number(n.match(/gemini-(\d+(?:\.\d+)?)/)?.[1] ?? 0);
  const flash = names
    .filter((n) => /^gemini-[\d.]+-flash/.test(n) && !/lite|image|tts|audio|live|embed|thinking/.test(n))
    .sort((a, b) => {
      const stable = Number(/preview|exp/.test(a)) - Number(/preview|exp/.test(b)); // stable first
      return stable || version(b) - version(a) || a.length - b.length;
    });
  pickedModel = flash[0] ?? names.find((n) => n.includes('flash')) ?? names[0];
  if (!pickedModel) throw new Error('This Gemini key has no models available.');
  return pickedModel;
}

/** Drops empty strings/lists so that missing résumé facts keep the current content. */
function compact(o: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(o).filter(([, v]) => !(v === '' || v == null || (Array.isArray(v) && v.length === 0))),
  );
}

export async function extractFromResume(
  pdf: ArrayBuffer,
  resumeUrl: string,
  current: SiteContent,
): Promise<SiteContent> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  let raw: Record<string, unknown>;
  let model = process.env.GEMINI_MODEL || 'auto';
  try {
    model = await chooseModel(ai);
    const res = await ai.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { mimeType: 'application/pdf', data: Buffer.from(pdf).toString('base64') } },
            { text: PROMPT },
          ],
        },
      ],
      config: { responseMimeType: 'application/json', responseJsonSchema: SCHEMA, temperature: 0.4 },
    });
    raw = JSON.parse(res.text ?? '');
  } catch (err) {
    pickedModel = undefined; // re-pick next time
    throw new Error(explain(err, model));
  }

  const { career, projects, skills, achievements, prompts, ...profile } = raw;
  const draft = {
    profile: {
      ...compact(profile),
      resume: resumeUrl,
      openToWork: current.profile.openToWork,
    },
    ...compact({ career, projects, skills, achievements, prompts }),
  };
  return normalizeContent(draft, current);
}
