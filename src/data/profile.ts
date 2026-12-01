// Starter content, shown until you publish your résumé from /admin.
// After the first publish, everything here comes from the published content.

import type { Profile, Prompt, Stop } from '@/lib/content/types';

export const profile: Profile = {
  name: 'Khyati Verma',
  role: 'Software Engineer · AI/ML',
  intro:
    'I build AI agents that think, route and act, and I sweat the details that make them dependable: guardrails, observability and the small automations nobody asked for.',
  tagline: 'Software engineer working in AI/ML: agents, LLM infrastructure and automation.',
  curious: 'bandit routing',
  contactNote:
    'Open to software engineering roles in AI/ML: agents, LLM infrastructure and automation. Email is the fastest way to reach me.',
  email: 'khyativerma942@gmail.com',
  github: 'https://github.com/Khyati2542',
  linkedin: '',
  resume: '', // filled in when you upload your résumé at /admin
  openToWork: true,
  stats: [
    { value: '04', label: 'Projects shipped' },
    { value: '04', label: 'Bandit strategies in one router' },
    { value: '∞', label: 'Questions still open' },
  ],
  ticker: [
    'Software Engineer · AI/ML',
    'LLM routing',
    'Agents',
    'RAG',
    'MCP',
    'PII redaction',
    'Automation',
    'Observability',
  ],
};

// Oldest first. From LinkedIn.
export const career: Stop[] = [
  {
    when: 'Jul 2023 – Feb 2025',
    title: 'Project Intern',
    org: 'TNGS.ES · Valencia, Spain · Hybrid',
    note: 'Web scraping and Python.',
  },
  {
    when: 'May 2024 – Feb 2025',
    title: 'Data Science Intern',
    org: 'Talent Catalyst AI · Hybrid',
    note: 'Machine learning algorithms and deep learning.',
  },
  {
    when: 'Feb 2025 – Jun 2025',
    title: 'Trainee Engineer',
    org: 'Ascentt · Internship',
    note: 'Joined Ascentt as a trainee engineer.',
  },
  {
    when: 'May 2025 – Present',
    title: 'Software Engineer',
    org: 'Ascentt · Indore, India',
    note: 'Python and Azure Databricks.',
  },
];

// The dashed last stop on the route, shown while profile.openToWork is true.
export const nextStop: Stop = {
  when: 'Next',
  title: 'Your team?',
  org: 'Open to work',
  note: 'Agents, LLM infrastructure, automation.',
  next: true,
};

export const prompts: Prompt[] = [
  {
    cmd: 'whoami',
    question: 'who are you?',
    answer:
      'Khyati Verma, software engineer at Ascentt, working in AI/ML. I build agents that think, route and act: routers that learn which model to call, guards that redact PII before a prompt leaves the building, and MCP tools that let agents touch real systems.',
  },
  {
    cmd: 'explain --router',
    question: 'how does your LLM router work?',
    answer:
      'Every model is an arm of a multi-armed bandit. ε-greedy, Thompson Sampling, UCB and round-robin compete per task and tenant. Feedback flows back after each call, so the router keeps learning which model suits which job.',
  },
  {
    cmd: 'ls ./stack',
    question: "what's in your stack?",
    answer:
      'Python, Azure Databricks, PyTorch, Hugging Face, LangGraph, RAG, MCP, FastAPI, Docker … and whatever the next problem needs.',
  },
  {
    cmd: 'why --hire',
    question: 'why should we hire you?',
    answer:
      'Because I ship, and I notice the details others skip. I like ambiguous problems, measurable results and pipelines that run while I sleep.',
  },
];
