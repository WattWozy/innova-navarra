"use client";

import { useActionState } from "react";
import { updatePassword } from "@/app/actions";

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, null);
  return (
    <form action={action} className="mt-5 space-y-3">
      <input
        type="password"
        name="password"
        required
        minLength={8}
        maxLength={72}
        autoComplete="new-password"
        placeholder="Contraseña nueva (mínimo 8 caracteres)"
        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-base text-ink placeholder:text-ink-4 focus:border-accent focus:outline-none"
      />
      {state && !state.ok && <p className="text-sm text-red-600">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-accent px-4 py-2 text-base font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "Guardando…" : "Guardar contraseña"}
      </button>
    </form>
  );
}
