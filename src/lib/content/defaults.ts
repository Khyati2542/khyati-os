// What the site shows before anything has been published from /admin.

import { achievements } from '@/data/articles';
import { career } from '@/data/career';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { prompts } from '@/data/prompts';
import { skills } from '@/data/skills';
import type { SiteContent } from './types';

export const defaultContent: SiteContent = {
  profile,
  projects,
  skills,
  career,
  achievements,
  prompts,
};
