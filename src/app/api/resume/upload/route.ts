// Lets the admin page upload a résumé PDF straight from the browser to Vercel
// Blob. This route only hands out a short-lived upload permit, and only to a
// logged-in admin.

import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      request,
      body,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await isAdmin())) throw new Error('Not logged in.');
        if (!pathname.startsWith('resume/') || !pathname.toLowerCase().endsWith('.pdf')) {
          throw new Error('Only PDF résumés can be uploaded.');
        }
        return {
          allowedContentTypes: ['application/pdf'],
          maximumSizeInBytes: 10 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Upload failed.' }, { status: 400 });
  }
}
