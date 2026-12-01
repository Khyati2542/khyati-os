// Starter profile (ticker, nav, hero, footer), shown until you publish your
// résumé from /admin. After that, everything here comes from the published content.

import type { Profile } from '@/lib/content/types';
import { projects } from './projects';
import { skills } from './skills';

const pad = (n: number) => String(n).padStart(2, '0');

export const profile: Profile = {
  name: 'Khyati Verma',
  role: 'AI/ML Engineer',
  tagline: 'I build AI agents that think, route & act — then automate whatever’s left.',
  intro:
    'LLM routers that learn which model to call. Guards that redact PII before a prompt leaves the building. MCP tools that let agents touch real systems. I like ambiguous problems, measurable results and boring work automated away.',

  email: 'khyativerma942@gmail.com',
  github: 'https://github.com/Khyati2542',
  linkedin: '',
  resume: '', // filled in when you upload your résumé at /admin

  openToWork: true,

  stats: [
    { value: pad(projects.length), label: 'Projects shipped' },
    { value: '04', label: 'Bandit strategies in one router' },
    { value: pad(skills.length), label: 'Elements in my stack' },
  ],

  ticker: ['Open to AI/ML roles', 'LLM routing', 'Agents', 'RAG', 'MCP', 'PII redaction', 'Automation', 'Observability'],

  stickers: [
    { text: 'AI/ML Engineer', tone: 'lime' },
    { text: 'Agents · RAG · MCP', tone: 'violet' },
    { text: 'Ships to prod', tone: 'orange' },
    { text: '★ Automates the boring stuff', tone: 'paper' },
  ],
};
