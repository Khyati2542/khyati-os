// Reads and writes the published content (one JSON file in Vercel Blob).
//
// The home page is prerendered with getContent(). Publishing from /admin
// calls updateTag(CONTENT_TAG), which makes Next.js rebuild the page with the
// new content on the next visit, so no redeploy is needed.

import { del, get, put } from '@vercel/blob';
import { cacheLife, cacheTag } from 'next/cache';
import { defaultContent } from './defaults';
import { normalizeContent } from './normalize';
import type { SiteContent } from './types';

export const CONTENT_TAG = 'site-content';
const CONTENT_PATH = 'content/site.json';

/** True once a Blob store is connected to this Vercel project. */
export const blobConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/** True for files that live in this app's Blob store (e.g. an uploaded résumé). */
export function isBlobUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname.endsWith('.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

export async function getContent(): Promise<SiteContent> {
  'use cache';
  cacheTag(CONTENT_TAG);
  cacheLife('max');

  if (!blobConfigured()) return defaultContent;

  // Not found → nothing published yet. Any other error throws on purpose, so a
  // temporary Blob outage keeps the last good page instead of the starter text.
  const res = await get(CONTENT_PATH, { access: 'public', useCache: false });
  if (!res || res.statusCode !== 200) return defaultContent;
  const json: unknown = await new Response(res.stream).json();
  return normalizeContent(json, defaultContent);
}

/** Saves content and returns what was stored. Deletes the old résumé if it was replaced. */
export async function saveContent(next: SiteContent, previous: SiteContent): Promise<SiteContent> {
  const content = { ...next, updatedAt: new Date().toISOString() };
  await put(CONTENT_PATH, JSON.stringify(content, null, 2), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
  });

  const oldResume = previous.profile.resume;
  if (oldResume && oldResume !== content.profile.resume && isBlobUrl(oldResume)) {
    await del(oldResume).catch((err) => console.warn('Could not delete old résumé:', err));
  }
  return content;
}
