import type { Profile, Stop } from '@/lib/content/types';
import RouterLab from './RouterLab';
import { btn, btnFill, extProps, wrap } from './ui';

export default function Hero({ profile, current }: { profile: Profile; current?: Stop }) {
  const words = profile.name.trim().split(/\s+/);
  const last = words.length > 1 ? words.pop() : undefined;
  const first = words.join(' ');

  // "Software Engineer at Ascentt · currently curious about bandit routing"
  const org = current?.org.split(' · ')[0];
  const status = [
    current ? (org ? `${current.title} at ${org}` : current.title) : profile.openToWork ? 'Open to new roles' : '',
    profile.curious && `currently curious about ${profile.curious}`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className={`${wrap} grid items-center gap-12 py-[clamp(40px,6vw,80px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]`}>
      <div>
        {status && (
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card py-[5px] pr-3.5 pl-2.5 text-[13px] text-muted">
            <i aria-hidden className="size-2 rounded-full bg-a1 shadow-[0_0_0_4px_var(--a4)]" />
            {status}
          </span>
        )}

        <h1 className="mt-[22px] mb-3 font-display text-[clamp(48px,7vw,88px)] leading-none font-bold tracking-[-0.04em]">
          {first} {last && <span className="text-a1">{last}</span>}
        </h1>
        <p className="mb-[18px] font-display text-[clamp(18px,2vw,22px)] leading-snug font-medium">{profile.role}</p>
        <p className="mb-[26px] max-w-[52ch] text-[17px] text-muted">{profile.intro}</p>

        <div className="flex flex-wrap gap-2.5">
          <a href="#contact" className={btnFill}>
            Get in touch
          </a>
          <a href="#work" className={btn}>
            See my work
          </a>
          {profile.github && (
            <a href={profile.github} {...extProps(profile.github)} className={btn}>
              GitHub ↗
            </a>
          )}
        </div>

        {profile.stats.length > 0 && (
          <dl className="mt-8 grid max-w-[520px] grid-cols-3 gap-2.5">
            {profile.stats.map((s, i) => (
              <div key={i} className="flex flex-col-reverse justify-end border-t-2 border-a1 pt-2.5">
                <dt className="mt-1.5 text-[13px] leading-snug text-muted">{s.label}</dt>
                <dd className="font-display text-[clamp(24px,3vw,30px)] leading-none font-bold tracking-[-0.02em]">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <RouterLab />
    </div>
  );
}
