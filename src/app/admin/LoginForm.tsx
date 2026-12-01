'use client';

import { useActionState } from 'react';
import { login, type LoginState } from './actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="mt-10 flex max-w-sm flex-col gap-4 rounded-[18px] border border-line bg-card p-6">
      <label className="flex flex-col gap-2 text-sm font-semibold">
        Password
        <input
          type="password"
          name="password"
          required
          autoFocus
          autoComplete="current-password"
          className="rounded-lg border border-line bg-bg px-3 py-2 text-base font-normal focus:border-a1 focus:outline-none"
        />
      </label>
      {state.error && <p className="text-sm font-semibold text-[#b3261e]">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="cursor-pointer rounded-[10px] border border-a1 bg-a1 px-4 py-2.5 text-sm font-semibold text-on1 disabled:opacity-60"
      >
        {pending ? 'Checking…' : 'Log in'}
      </button>
    </form>
  );
}
