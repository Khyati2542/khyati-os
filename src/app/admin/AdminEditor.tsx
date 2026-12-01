'use client';

import { upload } from '@vercel/blob/client';
import { useState, type ReactNode } from 'react';
import { VISUAL_KEYS, type Profile, type SiteContent, type VisualKey } from '@/lib/content/types';
import { logout, publish, readResume } from './actions';

type Status = { kind: 'idle' | 'busy' | 'ok' | 'error'; text: string };
type ListKey = 'career' | 'projects' | 'prompts';

const input =
  'w-full min-w-0 rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink focus:border-a1 focus:outline-none';
const smallBtn =
  'cursor-pointer rounded-md border border-line bg-card px-2 py-1 text-xs font-semibold hover:border-a2 disabled:cursor-default disabled:opacity-30';
const bigBtn =
  'cursor-pointer rounded-[10px] border px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50';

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
    <div className="mt-8 flex flex-col gap-8 pb-32">
      <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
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
        <ul className="flex flex-col gap-2 rounded-xl border border-a2 bg-a4 p-4 text-sm">
          <li className="font-semibold">Setup needed before you can upload or publish:</li>
          {missing.map((m) => (
            <li key={m}>• {m}</li>
          ))}
        </ul>
      )}

      <Section title="1. Upload your résumé" hint="PDF, up to 10 MB. Gemini reads it and fills in everything below.">
        <label
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-a2 p-8 text-center text-sm ${
            busy || missing.length ? 'pointer-events-none opacity-50' : 'hover:bg-a4'
          }`}
        >
          <span className="text-2xl text-a1">⬆</span>
          <span className="font-semibold">Choose résumé PDF</span>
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
          <p className="text-[13px] text-muted">
            Résumé linked on the site:{' '}
            <a href={p.resume} target="_blank" rel="noopener" className="text-a1 underline">
              open PDF ↗
            </a>
          </p>
        )}
      </Section>

      <p className="-mb-3 text-[13px] font-semibold text-muted">2. Review and edit (you can also edit without uploading)</p>

      <Section title="Hero">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" value={p.name} onChange={(v) => setProfile({ name: v })} />
          <Field label="Role · domain" value={p.role} onChange={(v) => setProfile({ role: v })} />
          <Field
            label="Currently curious about (optional)"
            value={p.curious}
            onChange={(v) => setProfile({ curious: v })}
          />
          <label className="flex items-center gap-3 self-end py-2 text-sm">
            <input
              type="checkbox"
              checked={p.openToWork}
              onChange={(e) => setProfile({ openToWork: e.target.checked })}
              className="size-5 accent-[var(--a1)]"
            />
            Open to work (adds the dashed “next stop”)
          </label>
        </div>
        <Field label="Intro" value={p.intro} onChange={(v) => setProfile({ intro: v })} multiline rows={3} />
        <Field
          label="Tagline (search results and share previews)"
          value={p.tagline}
          onChange={(v) => setProfile({ tagline: v })}
        />
        <CommaField label="Ticker (comma separated)" value={p.ticker} onChange={(v) => setProfile({ ticker: v })} />
      </Section>

      <Section title="Hero numbers" hint="Up to 3. Value is the big number (max 6 characters).">
        <Rows
          items={p.stats}
          onChange={(stats) => setProfile({ stats })}
          make={() => ({ value: '', label: '' })}
          max={3}
          addLabel="Add number"
          render={(s, set) => (
            <div className="grid grid-cols-[100px_1fr] gap-3">
              <Field label="Value" value={s.value} onChange={(value) => set({ value })} />
              <Field label="Label" value={s.label} onChange={(label) => set({ label })} />
            </div>
          )}
        />
      </Section>

      <Section title="Interrogate my agent" hint="Questions and answers in the terminal.">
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
                <Field label="Answer" value={s.answer} onChange={(answer) => set({ answer })} multiline rows={3} />
              </div>
            </div>
          )}
        />
      </Section>

      <Section title="Things I shipped" hint="Most impressive first. The first one is the solid indigo tile.">
        <Rows
          items={draft.projects}
          onChange={setList('projects')}
          make={() => ({ id: '', kind: '', title: '', desc: '', tags: [] })}
          max={8}
          addLabel="Add project"
          render={(s, set) => (
            <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
              <Field label="Category" value={s.kind} onChange={(kind) => set({ kind })} />
              <Field label="Title" value={s.title} onChange={(title) => set({ title })} />
              <div className="sm:col-span-2">
                <Field label="Description" value={s.desc} onChange={(desc) => set({ desc })} multiline />
              </div>
              <CommaField label="Tags (comma separated)" value={s.tags} onChange={(tags) => set({ tags })} />
              <Field label="Link (optional)" value={s.href ?? ''} onChange={(href) => set({ href })} />
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted">
                Drawing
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

      <Section title="The route so far" hint="Oldest first; the last one is shown as your current role.">
        <Rows
          items={draft.career}
          onChange={setList('career')}
          make={() => ({ when: '', title: '', org: '', note: '' })}
          max={6}
          addLabel="Add stop"
          render={(s, set) => (
            <div className="grid gap-3 sm:grid-cols-[170px_1fr_1fr]">
              <Field label="When" value={s.when} onChange={(when) => set({ when })} />
              <Field label="Title" value={s.title} onChange={(title) => set({ title })} />
              <Field label="Organisation · place" value={s.org} onChange={(org) => set({ org })} />
              <div className="sm:col-span-3">
                <Field label="One-line note" value={s.note} onChange={(note) => set({ note })} />
              </div>
            </div>
          )}
        />
      </Section>

      <Section title="Contact">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Email" value={p.email} onChange={(v) => setProfile({ email: v })} />
          <Field label="GitHub URL" value={p.github} onChange={(v) => setProfile({ github: v })} />
          <Field label="LinkedIn URL" value={p.linkedin} onChange={(v) => setProfile({ linkedin: v })} />
        </div>
        <Field
          label="Contact note"
          value={p.contactNote}
          onChange={(v) => setProfile({ contactNote: v })}
          multiline
        />
      </Section>

      {/* Sticky publish bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-bg/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
          <p
            role="status"
            className={`min-w-0 flex-1 text-[13px] leading-relaxed sm:text-sm ${
              status.kind === 'error' ? 'font-semibold text-[#b3261e]' : status.kind === 'ok' ? 'text-a1' : 'text-muted'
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
            className={`${bigBtn} border-line bg-card`}
          >
            Discard
          </button>
          <button
            type="button"
            disabled={busy || !dirty || missing.length > 0}
            onClick={onPublish}
            className={`${bigBtn} border-a1 bg-a1 text-on1`}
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
    <section className="flex flex-col gap-4 rounded-[18px] border border-line bg-card p-5 sm:p-6">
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
    <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted">
      {label}
      {multiline ? (
        <textarea value={value} rows={rows} onChange={(e) => onChange(e.target.value)} className={`${input} font-normal`} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className={`${input} font-normal`} />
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
    <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted">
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
        className={`${input} font-normal`}
      />
    </label>
  );
}

type RowsProps<T> = {
  items: T[];
  onChange: (items: T[]) => void;
  make: () => T;
  render: (item: T, set: (patch: Partial<T>) => void) => ReactNode;
  max: number;
  addLabel: string;
};

/** A reorderable list of items with add / move / remove buttons. */
function Rows<T extends object>({ items, onChange, make, render, max, addLabel }: RowsProps<T>) {
  const update = (i: number, patch: Partial<T>) =>
    onChange(items.map((item, j) => (j === i ? { ...item, ...patch } : item)));
  const move = (i: number, by: number) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-4">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-3 rounded-xl border border-line p-3 sm:p-4">
          <div className="min-w-0 flex-1">{render(item, (patch) => update(i, patch))}</div>
          <div className="flex shrink-0 flex-col gap-1">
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
              className={smallBtn}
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
