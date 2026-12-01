'use client';

import { upload } from '@vercel/blob/client';
import { useState, type ReactNode } from 'react';
import { categories } from '@/data/skills';
import {
  SKILL_CATEGORIES,
  VISUAL_KEYS,
  type Profile,
  type SiteContent,
  type SkillCategory,
  type VisualKey,
} from '@/lib/content/types';
import { logout, publish, readResume } from './actions';

type Status = { kind: 'idle' | 'busy' | 'ok' | 'error'; text: string };
type ListKey = 'career' | 'projects' | 'skills' | 'achievements' | 'prompts';

const input =
  'w-full min-w-0 border-2 border-line-strong bg-ink px-3 py-2 text-sm text-paper focus:border-lime focus:outline-none';
const smallBtn =
  'border-2 border-line-strong px-2 py-1 font-mono text-xs font-bold hover:border-lime hover:text-lime disabled:opacity-30';
const bigBtn =
  'border-2 border-paper px-5 py-3 font-mono text-sm font-extrabold tracking-wider uppercase disabled:cursor-not-allowed disabled:opacity-50';

export default function AdminEditor({ initial, missing }: { initial: SiteContent; missing: string[] }) {
  const [live, setLive] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [status, setStatus] = useState<Status>({ kind: 'idle', text: '' });
  const busy = status.kind === 'busy';
  const dirty = JSON.stringify(draft) !== JSON.stringify(live);

  const setProfile = (patch: Partial<Profile>) => setDraft((d) => ({ ...d, profile: { ...d.profile, ...patch } }));
  const setList =
    <K extends ListKey>(key: K) =>
    (items: SiteContent[K]) =>
      setDraft((d) => ({ ...d, [key]: items }));

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setStatus({ kind: 'error', text: 'Please choose a PDF file.' });
      return;
    }
    try {
      setStatus({ kind: 'busy', text: 'Uploading résumé…' });
      const base = file.name.replace(/\.pdf$/i, '').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase() || 'resume';
      const blob = await upload(`resume/${base}.pdf`, file, {
        access: 'public',
        handleUploadUrl: '/api/resume/upload',
        contentType: 'application/pdf',
      });

      setStatus({ kind: 'busy', text: 'Reading it with Gemini… this takes 10–40 seconds.' });
      const res = await readResume(blob.url);
      if (!res.ok) {
        setStatus({ kind: 'error', text: res.error });
        return;
      }
      setDraft(res.data);
      setStatus({
        kind: 'ok',
        text: 'Done. Nothing is live yet: check everything below, fix anything that’s wrong, then click Publish.',
      });
    } catch (err) {
      setStatus({ kind: 'error', text: err instanceof Error ? err.message : 'Upload failed.' });
    }
  }

  async function onPublish() {
    setStatus({ kind: 'busy', text: 'Publishing…' });
    const res = await publish(draft);
    if (!res.ok) {
      setStatus({ kind: 'error', text: res.error });
      return;
    }
    setLive(res.data);
    setDraft(res.data);
    setStatus({ kind: 'ok', text: 'Published! The live site shows the new content within a few seconds.' });
  }

  const p = draft.profile;

  return (
    <div className="mt-8 flex flex-col gap-10 pb-32">
      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-muted">
        <p>
          Last published:{' '}
          {live.updatedAt ? new Date(live.updatedAt).toLocaleString() : 'never (the site shows starter content)'}
        </p>
        <div className="flex gap-2">
          <a href="/" target="_blank" className={smallBtn}>
            View site ↗
          </a>
          <button type="button" onClick={() => logout()} className={smallBtn}>
            Log out
          </button>
        </div>
      </div>

      {missing.length > 0 && (
        <ul className="flex flex-col gap-2 border-2 border-orange p-4 font-mono text-sm">
          <li className="font-bold text-orange">Setup needed before you can upload or publish:</li>
          {missing.map((m) => (
            <li key={m}>• {m}</li>
          ))}
        </ul>
      )}

      {/* Step 1 */}
      <Section title="1. Upload your résumé" hint="PDF, up to 10 MB. Gemini reads it and fills in everything below.">
        <label
          className={`flex cursor-pointer flex-col items-center gap-2 border-2 border-dashed border-lime p-8 text-center font-mono text-sm ${
            busy || missing.length ? 'pointer-events-none opacity-50' : 'hover:bg-surface'
          }`}
        >
          <span className="text-2xl">⬆</span>
          <span className="font-bold">Choose résumé PDF</span>
          <input
            type="file"
            accept="application/pdf"
            className="sr-only"
            disabled={busy || missing.length > 0}
            onChange={(e) => {
              onFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>
        {p.resume && (
          <p className="mt-3 font-mono text-xs text-muted">
            Résumé linked on the site:{' '}
            <a href={p.resume} target="_blank" rel="noopener" className="text-lime underline">
              open PDF ↗
            </a>
          </p>
        )}
      </Section>

      <p className="-mb-4 font-mono text-xs font-bold tracking-[0.2em] text-muted uppercase">
        2. Review and edit (you can also edit without uploading)
      </p>

      <Section title="Profile">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" value={p.name} onChange={(v) => setProfile({ name: v })} />
          <Field label="Role" value={p.role} onChange={(v) => setProfile({ role: v })} />
          <Field label="Email" value={p.email} onChange={(v) => setProfile({ email: v })} />
          <Field label="GitHub URL" value={p.github} onChange={(v) => setProfile({ github: v })} />
          <Field label="LinkedIn URL" value={p.linkedin} onChange={(v) => setProfile({ linkedin: v })} />
          <label className="flex items-center gap-3 self-end py-2 font-mono text-sm">
            <input
              type="checkbox"
              checked={p.openToWork}
              onChange={(e) => setProfile({ openToWork: e.target.checked })}
              className="size-5 accent-lime"
            />
            Open to work (badge + “next stop”)
          </label>
        </div>
        <Field label="Tagline" value={p.tagline} onChange={(v) => setProfile({ tagline: v })} multiline />
        <Field label="Intro" value={p.intro} onChange={(v) => setProfile({ intro: v })} multiline rows={4} />
        <CommaField label="Ticker words (comma separated)" value={p.ticker} onChange={(v) => setProfile({ ticker: v })} />
      </Section>

      <Section title="Hero stats" hint="Up to 3. Value is the big number (max 6 characters).">
        <Rows
          items={p.stats}
          onChange={(stats) => setProfile({ stats })}
          make={() => ({ value: '', label: '' })}
          max={3}
          addLabel="Add stat"
          render={(s, set) => (
            <div className="grid grid-cols-[100px_1fr] gap-3">
              <Field label="Value" value={s.value} onChange={(value) => set({ value })} />
              <Field label="Label" value={s.label} onChange={(label) => set({ label })} />
            </div>
          )}
        />
      </Section>

      <Section title="Stickers" hint="Up to 4 short labels floating around your name.">
        <Rows
          items={p.stickers}
          onChange={(stickers) => setProfile({ stickers })}
          make={() => ({ text: '', tone: 'lime' as const })}
          max={4}
          addLabel="Add sticker"
          render={(s, set) => <Field label="Text" value={s.text} onChange={(text) => set({ text })} />}
        />
      </Section>

      <Section title="Career" hint="Oldest first. The dashed “next stop” is added automatically when open to work.">
        <Rows
          items={draft.career}
          onChange={setList('career')}
          make={() => ({ when: '', title: '', org: '', note: '', tone: 'lime' as const })}
          max={6}
          addLabel="Add stop"
          render={(s, set) => (
            <div className="grid gap-3 sm:grid-cols-[120px_1fr_1fr]">
              <Field label="When" value={s.when} onChange={(when) => set({ when })} />
              <Field label="Title" value={s.title} onChange={(title) => set({ title })} />
              <Field label="Organisation" value={s.org} onChange={(org) => set({ org })} />
              <div className="sm:col-span-3">
                <Field label="One-line note" value={s.note} onChange={(note) => set({ note })} />
              </div>
            </div>
          )}
        />
      </Section>

      <Section title="Projects" hint="Most impressive first. Colors and tile sizes are assigned automatically.">
        <Rows
          items={draft.projects}
          onChange={setList('projects')}
          make={() => ({
            id: '',
            kind: '',
            title: '',
            desc: '',
            tags: [],
            tone: 'lime' as const,
            size: 'normal' as const,
          })}
          max={9}
          addLabel="Add project"
          render={(s, set) => (
            <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
              <Field label="Category" value={s.kind} onChange={(kind) => set({ kind })} />
              <Field label="Title" value={s.title} onChange={(title) => set({ title })} />
              <div className="sm:col-span-2">
                <Field label="Description" value={s.desc} onChange={(desc) => set({ desc })} multiline />
              </div>
              <CommaField label="Tags (comma separated)" value={s.tags} onChange={(tags) => set({ tags })} />
              <Field label="Link (optional)" value={s.href ?? ''} onChange={(href) => set({ href })} />
              <label className="flex flex-col gap-1.5 font-mono text-[11px] font-bold tracking-wider text-muted uppercase">
                Visual
                <select
                  value={s.visual ?? ''}
                  onChange={(e) => set({ visual: (e.target.value || undefined) as VisualKey | undefined })}
                  className={input}
                >
                  <option value="">None (text only)</option>
                  {VISUAL_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        />
      </Section>

      <Section title="Skills" hint="The periodic table. Symbol: 1–2 letters, like “Py”.">
        <Rows
          items={draft.skills}
          onChange={setList('skills')}
          make={() => ({ number: 0, symbol: '', name: '', category: 'ops' as SkillCategory })}
          max={36}
          addLabel="Add skill"
          compact
          render={(s, set) => (
            <div className="grid grid-cols-[70px_1fr_150px] gap-2">
              <input
                aria-label="Symbol"
                value={s.symbol}
                maxLength={2}
                onChange={(e) => set({ symbol: e.target.value })}
                className={input}
              />
              <input aria-label="Skill" value={s.name} onChange={(e) => set({ name: e.target.value })} className={input} />
              <select
                aria-label="Category"
                value={s.category}
                onChange={(e) => set({ category: e.target.value as SkillCategory })}
                className={input}
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {categories[c].label}
                  </option>
                ))}
              </select>
            </div>
          )}
        />
      </Section>

      <Section title="Achievements" hint="Awards, certifications, talks. Start each with an emoji.">
        <Rows
          items={draft.achievements}
          onChange={setList('achievements')}
          make={() => ''}
          max={10}
          addLabel="Add achievement"
          compact
          render={(s, set) => <input aria-label="Achievement" value={s} onChange={(e) => set(e.target.value)} className={input} />}
        />
      </Section>

      <Section title="“Interrogate my agent” answers">
        <Rows
          items={draft.prompts}
          onChange={setList('prompts')}
          make={() => ({ cmd: '', question: '', answer: '' })}
          max={6}
          addLabel="Add question"
          render={(s, set) => (
            <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
              <Field label="Button" value={s.cmd} onChange={(cmd) => set({ cmd })} />
              <Field label="Question" value={s.question} onChange={(question) => set({ question })} />
              <div className="sm:col-span-2">
                <Field label="Answer" value={s.answer} onChange={(answer) => set({ answer })} multiline rows={4} />
              </div>
            </div>
          )}
        />
      </Section>

      {/* Sticky publish bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-line bg-ink/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
          <p
            role="status"
            className={`min-w-0 flex-1 font-mono text-xs leading-relaxed sm:text-sm ${
              status.kind === 'error' ? 'text-orange' : status.kind === 'ok' ? 'text-lime' : 'text-muted'
            }`}
          >
            {status.text || (dirty ? 'You have unpublished changes.' : 'Everything here is live.')}
          </p>
          <button
            type="button"
            disabled={busy || !dirty}
            onClick={() => {
              setDraft(live);
              setStatus({ kind: 'idle', text: '' });
            }}
            className={bigBtn}
          >
            Discard
          </button>
          <button
            type="button"
            disabled={busy || !dirty || missing.length > 0}
            onClick={onPublish}
            className={`${bigBtn} bg-lime text-ink`}
          >
            {busy ? 'Working…' : 'Publish'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-2 border-line bg-surface p-5 sm:p-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">{title}</h2>
        {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
};

function Field({ label, value, onChange, multiline, rows = 2 }: FieldProps) {
  return (
    <label className="flex flex-col gap-1.5 font-mono text-[11px] font-bold tracking-wider text-muted uppercase">
      {label}
      {multiline ? (
        <textarea
          value={value}
          rows={rows}
          onChange={(e) => onChange(e.target.value)}
          className={`${input} font-sans normal-case`}
        />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className={`${input} font-sans normal-case`} />
      )}
    </label>
  );
}

/** A list edited as "a, b, c". Keeps what you type while focused, so trailing commas don't vanish. */
function CommaField({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  const joined = value.join(', ');
  const [text, setText] = useState(joined);
  const [focused, setFocused] = useState(false);

  return (
    <label className="flex flex-col gap-1.5 font-mono text-[11px] font-bold tracking-wider text-muted uppercase">
      {label}
      <input
        value={focused ? text : joined}
        onFocus={() => {
          setText(joined);
          setFocused(true);
        }}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          setText(e.target.value);
          onChange(
            e.target.value
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
          );
        }}
        className={`${input} font-sans normal-case`}
      />
    </label>
  );
}

type RowsProps<T> = {
  items: T[];
  onChange: (items: T[]) => void;
  make: () => T;
  render: (item: T, set: (patch: T extends object ? Partial<T> : T) => void) => ReactNode;
  max: number;
  addLabel: string;
  compact?: boolean;
};

/** A reorderable list of items with add / move / remove buttons. */
function Rows<T>({ items, onChange, make, render, max, addLabel, compact }: RowsProps<T>) {
  const update = (i: number, patch: unknown) =>
    onChange(
      items.map((item, j) =>
        j !== i ? item : typeof item === 'object' && item !== null ? { ...item, ...(patch as object) } : (patch as T),
      ),
    );
  const move = (i: number, by: number) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };

  return (
    <div className={`flex flex-col ${compact ? 'gap-2' : 'gap-4'}`}>
      {items.map((item, i) => (
        <div
          key={i}
          className={`flex items-start gap-3 ${compact ? '' : 'border-2 border-line-strong p-3 sm:p-4'}`}
        >
          <div className="min-w-0 flex-1">{render(item, (patch) => update(i, patch))}</div>
          <div className={`flex shrink-0 gap-1 ${compact ? '' : 'flex-col'}`}>
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className={smallBtn}>
              ↑
            </button>
            <button
              type="button"
              aria-label="Move down"
              disabled={i === items.length - 1}
              onClick={() => move(i, 1)}
              className={smallBtn}
            >
              ↓
            </button>
            <button
              type="button"
              aria-label="Remove"
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className={`${smallBtn} hover:border-orange hover:text-orange`}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
      {items.length < max && (
        <button type="button" onClick={() => onChange([...items, make()])} className={`${smallBtn} self-start px-3 py-2`}>
          + {addLabel}
        </button>
      )}
    </div>
  );
}
