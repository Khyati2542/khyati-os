// Starter career stops for "The Route So Far", oldest first. Shown until you
// publish your résumé from /admin. The dashed "Next stop" is added
// automatically while you are open to work.

import type { Stop } from '@/lib/content/types';

export const career: Stop[] = [
  {
    when: '20XX',
    title: 'Where it started',
    org: 'Your university',
    note: 'Your degree and the project that got you into ML.',
    tone: 'lime',
  },
  {
    when: '20XX',
    title: 'First role',
    org: 'Company',
    note: 'Your first internship or job, in one line.',
    tone: 'violet',
  },
  {
    when: '20XX',
    title: 'Leveling up',
    org: 'Company',
    note: 'The role where you started shipping ML to production.',
    tone: 'orange',
  },
  {
    when: 'NOW',
    title: 'AI/ML Engineer',
    org: 'Company',
    note: 'Building LLM routing, PII guardrails, MCP tooling and the automation around them.',
    tone: 'paper',
  },
];

// The dashed last stop on the line, shown while profile.openToWork is true.
export const nextStop: Stop = {
  when: 'NEXT',
  title: 'Next stop: your team?',
  org: 'Open to work',
  note: 'AI/ML engineering roles: agents, LLM infrastructure, automation.',
  tone: 'lime',
  next: true,
};
