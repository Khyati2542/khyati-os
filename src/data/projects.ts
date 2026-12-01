// Starter projects, shown until you publish your résumé from /admin.

import type { Project } from '@/lib/content/types';

export const projects: Project[] = [
  {
    id: 'llm-router',
    kind: 'Production',
    title: 'The LLM router that learns.',
    desc: 'ε-greedy, Thompson Sampling, UCB and round-robin pick the best model per task and tenant.',
    tags: ['RL', 'Bandits', 'LLMs'],
    visual: 'router',
  },
  {
    id: 'pii-guard',
    kind: 'Privacy',
    title: 'PII never leaves the building.',
    desc: 'Finds names, emails, phone numbers and IDs and masks them before a prompt reaches any model.',
    tags: ['NER', 'Guardrails'],
    visual: 'pii',
  },
  {
    id: 'gitsage',
    kind: 'Developer tools',
    title: 'GitSage reads the repo for you.',
    desc: 'An agent that walks a codebase and answers questions about it in plain English.',
    tags: ['Agents', 'RAG', 'Git'],
    visual: 'gitsage',
  },
  {
    id: 'mcp-servers',
    kind: 'Tooling',
    title: 'MCP pipes from agent to everything.',
    desc: 'Servers that give agents safe, typed access to databases, files and internal APIs.',
    tags: ['MCP', 'Tool use'],
    visual: 'mcp',
  },
];
