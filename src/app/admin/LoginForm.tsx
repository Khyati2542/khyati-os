'use client';

import { useActionState } from 'react';
import { login, type LoginState } from './actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="mt-10 flex max-w-sm flex-col gap-4 border-2 border-paper bg-surface p-6 shadow-hard">
      <label className="flex flex-col gap-2 font-mono text-xs font-bold tracking-wider uppercase">
        Password
        <input
          type="password"
          name="password"
          required
          autoFocus
          autoComplete="current-password"
          className="border-2 border-line-strong bg-ink px-3 py-2 text-base font-normal tracking-normal normal-case focus:border-lime focus:outline-none"
        />
      </label>
      {state.error && <p className="font-mono text-sm text-orange">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="border-2 border-paper bg-lime px-4 py-2 font-mono text-sm font-extrabold tracking-wider text-ink uppercase disabled:opacity-60"
      >
        {pending ? 'Checking…' : 'Log in'}
      </button>
    </form>
  );
}
