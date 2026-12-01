import type { Profile } from '@/lib/content/types';
import { navLinks } from '@/lib/site';
import { btnFill, extProps, wrap } from './ui';

export default function Header({ profile }: { profile: Profile }) {
  const initials = profile.name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const cta = profile.resume ? { href: profile.resume, label: 'Résumé ↓' } : { href: '#contact', label: 'Contact' };

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className={`${wrap} flex h-16 items-center gap-6`}>
        <a href="#top" className="mr-auto flex items-center gap-2.5 font-semibold">
          <span className="grid size-[34px] place-items-center rounded-[9px] bg-a1 font-display text-[15px] font-bold tracking-tight text-on1">
            {initials}
          </span>
          <span className="text-sm text-muted">khyati.os</span>
        </a>

        <nav aria-label="Sections" className="hidden gap-1 text-sm lg:flex">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="rounded-lg px-2.5 py-1.5 text-muted hover:bg-a4 hover:text-ink">
              {l.label}
            </a>
          ))}
        </nav>

        <a href={cta.href} {...extProps(cta.href)} className={btnFill}>
          {cta.label}
        </a>
      </div>
    </header>
  );
}
