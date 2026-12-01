import type { VisualKey } from '@/lib/content/types';

// The small drawing at the top of a project tile. A project picks one with
// `visual` (set by Gemini or in /admin); projects without one show text only.

const bars = [
  { name: 'Model A', w: 27 },
  { name: 'Model B', w: 58 },
  { name: 'Model C', w: 15 },
];

function Redacted({ children }: { children: string }) {
  return <span className="rounded-[3px] bg-current px-0.5">{children}</span>;
}

export default function ProjectViz({ visual }: { visual: VisualKey }) {
  switch (visual) {
    case 'router':
      return (
        <div className="flex flex-col gap-1">
          {bars.map((b) => (
            <div key={b.name} className="grid grid-cols-[72px_minmax(0,1fr)_38px] items-center gap-2.5">
              <span>{b.name}</span>
              <i className="block h-2 rounded bg-current opacity-85" style={{ width: `${b.w}%` }} />
              <span>{b.w}%</span>
            </div>
          ))}
        </div>
      );
    case 'pii':
      return (
        <p className="m-0">
          Hi, I’m <Redacted>Priya Shah</Redacted>,<br />
          call me on <Redacted>+91 98765 43210</Redacted>
          <br />
          or mail <Redacted>priya@corp.com</Redacted>
        </p>
      );
    case 'gitsage':
      return (
        <p className="m-0 whitespace-pre-wrap">
          repo/{'\n'}├─ <span className="font-semibold text-a1">src/router.py</span> ← “where is retry logic?”{'\n'}├─ tests/
          {'\n'}└─ README.md
        </p>
      );
    case 'mcp':
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {['agent', 'db', 'files', 'APIs'].map((label, i) => (
            <span key={label} className="contents">
              {i > 0 && (
                <i className="block h-0.5 min-w-3.5 flex-1 bg-[repeating-linear-gradient(90deg,currentColor_0_6px,transparent_6px_10px)] opacity-60" />
              )}
              <b className="rounded-[7px] bg-card px-2 py-1 font-semibold text-ink">{label}</b>
            </span>
          ))}
        </div>
      );
  }
}
