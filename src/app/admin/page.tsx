import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { adminConfigured, isAdmin } from '@/lib/auth';
import { geminiConfigured } from '@/lib/content/extract';
import { blobConfigured, getContent } from '@/lib/content/store';
import AdminEditor from './AdminEditor';
import LoginForm from './LoginForm';

// Private page: never indexed, and everything on it needs the admin password.
export const metadata: Metadata = {
  title: 'Admin · khyati.os',
  robots: { index: false, follow: false },
};

// Reading a résumé with Gemini can take a little while.
export const maxDuration = 60;

export default function AdminPage() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-10 sm:px-8">
      <p className="flex items-center gap-2.5 font-semibold">
        <span className="grid size-[34px] place-items-center rounded-[9px] bg-a1 font-display text-[15px] font-bold text-on1">
          KV
        </span>
        <span className="text-muted">khyati.os / admin</span>
      </p>
      <Suspense fallback={<p className="mt-10 text-sm text-muted">Loading…</p>}>
        <Gate />
      </Suspense>
    </main>
  );
}

async function Gate() {
  // Decide per request, never at build time (env vars and login state can change).
  await connection();
  if (!adminConfigured()) {
    return (
      <Notice>
        Set an <code>ADMIN_PASSWORD</code> (at least 8 characters) in Vercel → Settings → Environment Variables, then
        redeploy.
      </Notice>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;

  const content = await getContent();
  const missing = [
    !blobConfigured() && 'Connect a Blob store (Vercel → Storage), then redeploy.',
    !geminiConfigured() && 'Add GEMINI_API_KEY in Vercel → Settings → Environment Variables, then redeploy.',
  ].filter((m): m is string => Boolean(m));

  return <AdminEditor initial={content} missing={missing} />;
}

function Notice({ children }: { children: React.ReactNode }) {
  return <p className="mt-10 rounded-xl border border-a2 bg-a4 p-5 text-sm leading-relaxed">{children}</p>;
}
