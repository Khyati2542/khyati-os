import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getContent } from '@/lib/content/store';

// The 1200×630 preview shown on LinkedIn, WhatsApp, X, Slack…
// Built from the published content, and rebuilt whenever you publish.

export const alt = 'Khyati Verma portfolio preview';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const fonts = join(process.cwd(), 'assets/fonts');
const [display, mono] = await Promise.all([
  readFile(join(fonts, 'SpaceGrotesk-Bold.ttf')),
  readFile(join(fonts, 'JetBrainsMono-ExtraBold.ttf')),
]);

const C = { bg: '#ecebe6', ink: '#1b1e2a', muted: '#5d6274', a1: '#3b4a8c', a4: '#dcdfee', on1: '#f6f5f1' };

export default async function Image() {
  const { profile } = await getContent();
  const words = profile.name.split(' ');
  const last = words.length > 1 ? words.pop() : '';
  const initials = profile.name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          backgroundColor: C.bg,
          color: C.ink,
          fontFamily: 'Space Grotesk',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 60,
              height: 60,
              borderRadius: 14,
              backgroundColor: C.a1,
              color: C.on1,
              fontSize: 26,
            }}
          >
            {initials}
          </div>
          <div style={{ display: 'flex', fontFamily: 'JetBrains Mono', fontSize: 24, color: C.muted }}>khyati.os</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 120, letterSpacing: -5, lineHeight: 1 }}>
            {words.join(' ')}
            {last && <span style={{ color: C.a1, marginLeft: 28 }}>{last}</span>}
          </div>
          <div style={{ display: 'flex', fontSize: 40, marginTop: 18 }}>{profile.role}</div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', maxWidth: 760, fontSize: 28, lineHeight: 1.3, color: C.muted }}>
            {profile.tagline}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: n === 3 ? C.a1 : C.a4, border: `4px solid ${C.a1}` }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Space Grotesk', data: display, weight: 700, style: 'normal' },
        { name: 'JetBrains Mono', data: mono, weight: 800, style: 'normal' },
      ],
    },
  );
}
