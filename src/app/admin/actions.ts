'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { checkPassword, endSession, requireAdmin, startSession } from '@/lib/auth';
import { defaultContent } from '@/lib/content/defaults';
import { extractFromResume, geminiConfigured } from '@/lib/content/extract';
import { normalizeContent } from '@/lib/content/normalize';
import { CONTENT_TAG, getContent, isBlobUrl, saveContent } from '@/lib/content/store';
import type { SiteContent } from '@/lib/content/types';

const MAX_PDF_BYTES = 10 * 1024 * 1024;

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get('password') ?? '');
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 1000)); // slow down password guessing
    return { error: 'Wrong password.' };
  }
  await startSession();
  redirect('/admin');
}

export async function logout(): Promise<void> {
  await endSession();
  redirect('/admin');
}

export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

/** Reads an uploaded résumé with Gemini and returns a draft for review. Nothing is published. */
export async function readResume(resumeUrl: string): Promise<Result<SiteContent>> {
  try {
    await requireAdmin();
    if (!geminiConfigured()) return { ok: false, error: 'GEMINI_API_KEY is not set in Vercel yet.' };
    if (!isBlobUrl(resumeUrl) || !new URL(resumeUrl).pathname.startsWith('/resume/')) {
      return { ok: false, error: 'That file is not an uploaded résumé.' };
    }

    const res = await fetch(resumeUrl, { cache: 'no-store' });
    if (!res.ok) return { ok: false, error: `Could not download the résumé (${res.status}).` };
    const pdf = await res.arrayBuffer();
    if (pdf.byteLength > MAX_PDF_BYTES) return { ok: false, error: 'The PDF is larger than 10 MB.' };

    const current = await getContent();
    return { ok: true, data: await extractFromResume(pdf, resumeUrl, current) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Something went wrong.' };
  }
}

/** Saves the reviewed content and refreshes the live site. */
export async function publish(draft: SiteContent): Promise<Result<SiteContent>> {
  try {
    await requireAdmin();
    const previous = await getContent();
    const clean = normalizeContent(draft, defaultContent);
    const saved = await saveContent(clean, previous);
    updateTag(CONTENT_TAG);
    return { ok: true, data: saved };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Something went wrong.';
    return { ok: false, error: `Publish failed: ${msg}` };
  }
}
