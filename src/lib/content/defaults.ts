// What the site shows before anything has been published from /admin.

import { career, profile, prompts } from '@/data/profile';
import { projects } from '@/data/projects';
import type { SiteContent } from './types';

export const defaultContent: SiteContent = {
  profile,
  career,
  projects,
  prompts,
};
