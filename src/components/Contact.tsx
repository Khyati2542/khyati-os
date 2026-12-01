import type { Profile } from '@/lib/content/types';
import { wrap } from './ui';

const ghost =
  'inline-flex h-[42px] items-center rounded-[10px] border border-on1/40 px-[18px] text-sm font-semibold whitespace-nowrap text-on1 transition-colors hover:border-on1';

export default function Contact({ profile }: { profile: Profile }) {
  const links = [
    { label: 'Résumé ↓', href: profile.resume },
    { label: 'GitHub', href: profile.github },
    { label: 'LinkedIn', href: profile.linkedin },
  ].filter((l) => l.href);

  return (
    <footer className="mt-10 bg-a1 text-on1">
      <div id="contact" className={`${wrap} grid items-end gap-10 py-[clamp(64px,9vw,120px)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]`}>
        <h2 className="font-display text-[clamp(40px,6vw,76px)] leading-none font-bold tracking-[-0.04em]">
          Let’s build something thoughtful.
        </h2>
        <div>
          <p className="mb-5 text-on1/80">{profile.contactNote}</p>
          <a
            href={`mailto:${profile.email}`}
            className="inline-block border-b-2 border-on1/40 pb-1 font-display text-[clamp(17px,2.2vw,22px)] font-semibold break-all transition-colors hover:border-on1"
          >
            {profile.email} ↗
          </a>
          {links.length > 0 && (
            <div className="mt-[26px] flex flex-wrap gap-2.5">
              {links.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener" className={ghost}>
                  {l.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-on1/20 text-[13px] text-on1/70">
        <div className={`${wrap} flex flex-wrap justify-between gap-3 py-5`}>
          <span>© {profile.name}</span>
          <span>Designed and built with care · Next.js on Vercel</span>
        </div>
      </div>
    </footer>
  );
}
